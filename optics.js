/* 取景器的数值模型只使用教学设定。输出经过显示色彩空间编码，不对原片声称物理还原。 */
const PhotoMath=(()=>{
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const decode=Array.from({length:256},(_,i)=>i/255<=.04045?i/255/12.92:((i/255+.055)/1.055)**2.4);
  const encode=value=>Math.round(255*(value<=.0031308?12.92*value:1.055*Math.min(1,value)**(1/2.4)-.055));
  /** 光圈和快门决定相对进光量，ISO 只参与显示亮度比例。输入均采用快门分母。 */
  function gain(f,speed,iso){return 16/(f*f)*250/speed*iso/100}
  function angle(f,width){return Math.atan(width/(2*f))*360/Math.PI}
  /** 距离统一用毫米计算，返回米。分母非正时远界延伸到无穷远。 */
  function depth(f,n,d){
    const s=d*1000,a=f*f/(n*.03),b=s-f;
    return [a*d/(a+b),a>b?a*d/(a-b):Infinity];
  }
  return {clamp,decode,encode,gain,angle,depth}
})();
if(typeof module!=='undefined')module.exports=PhotoMath;

/** 每次进入课程时创建独立实例。先注册原生控件，图片解码完成后再做第一次采样。
 * 学习者用键盘、触屏和鼠标均共用同一组状态，重置不动个人笔记。 */
function mountLab(model){
  const $=id=>document.getElementById(id),screen=$('screen'),panel=$('dials'),box=$('scene');
  const {clamp,decode,encode,gain,angle,depth}=PhotoMath;
  const ctx=screen.getContext('2d',{willReadFrequently:true});
  const field=model.id;
  const options={exposure:[
    ['ap','光圈',[2,2.8,4,5.6,8,11,16],2,x=>'f/'+x],
    ['sh','快门',[30,60,125,250,500,1000,2000],3,x=>'1/'+x+' s'],
    ['iso','感光度',[100,200,400,800,1600],0,x=>'ISO '+x]
  ],lens:[
    ['fl','镜头焦距',[24,28,35,50,70,85,105,135],0,x=>x+' mm'],
    ['sensor','传感器',['全画幅','APS-C ×1.5'],0]
  ],frame:[
    ['aspect','边框比例',['3 : 2','1 : 1','2.35 : 1'],2],
    ['v','上下取景',100,78,x=>x+'%'],
    ['z','放大',165,16,x=>(1+x/100).toFixed(2)+' 倍'],
    ['grid','辅助线',['三分线','无'],0]
  ],light:[
    ['meter','测光方式',['整体','中央重点','点测光'],2],
    ['x','取样横坐标',100,55,x=>x+'%'],
    ['y','取样纵坐标',100,36,x=>x+'%'],
    ['bias','曝光补偿',18,9,x=>signed((x-9)/3)+' EV']
  ],focus:[
    ['fl','焦距',[35,50,85,135,200,300,400],4,x=>x+' mm'],
    ['ap','光圈',[2.8,4,5.6,8,11,13,16,22],1,x=>'f/'+x],
    ['dist','对焦距离',90,20,x=>(1+x/10).toFixed(1)+' m']
  ],color:[
    ['t','偏冷　/　偏暖',100,74,x=>String(x-50)],
    ['cut','前后对照',100,46,x=>x+'%']
  ]}[field];
  const signed=n=>(n>0?'+':'')+n.toFixed(1);
  const state={},inputs={};
  let src,image,linearY,job,selectedPos,lastCrop,lensJob;
  const hist=$('hist'),plot=hist.getContext('2d');
  function schedule(){cancelAnimationFrame(job);job=requestAnimationFrame(paint)}
  function update(key,val,ring=false){
    const row=inputs[key],arr=row.arr;
    state[key]=arr?arr[val]:val;
    if(row.input){
      row.input.value=val;
      const text=row.format(state[key]);
      row.output.textContent=text;row.input.setAttribute('aria-valuetext',text);
      const x=val/row.max;
      row.track.style.setProperty('--x',100*x+'%');
      row.track.style.setProperty('--offset',9-x*18+'px');
      if(ring&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
        const p=row.track.querySelector('i');
        p.getAnimations?.().forEach(a=>a.cancel());
        p.animate?.([{opacity:.9,transform:'scale(1)'},{opacity:0,transform:'scale(2.25)'}],{duration:420,easing:'ease-out'});
      }
    }else row.buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(val===i)));
    schedule();
  }
  for(const [key,title,values,start,format] of options){
    const row=document.createElement('div'),arr=Array.isArray(values)?values:null,max=arr?arr.length-1:values;
    row.className='dial';panel.append(row);
    const control=inputs[key]={row,arr,max,format};
    if(format){
      row.innerHTML='<label for="dial-'+key+'">'+title+'</label><output for="dial-'+key+'"></output><div class="track"><input type="range" min="0" max="'+max+'" id="dial-'+key+'"><i></i></div>';
      const input=control.input=row.querySelector('input');
      control.output=row.querySelector('output');control.track=row.querySelector('.track');
      input.oninput=()=>update(key,+input.value);
      input.onchange=()=>update(key,+input.value,true);
    }else{
      row.setAttribute('role','group');row.setAttribute('aria-label',title);
      row.innerHTML='<span>'+title+'</span><div class="steps">'+values.map(v=>'<button type="button">'+v+'</button>').join('')+'</div>';
      control.buttons=[...row.querySelectorAll('button')];control.buttons.forEach((b,i)=>b.onclick=()=>update(key,i));
    }
    update(key,start);
  }
  // 示意图只读取当前教学参数。快捷操作也走同一条更新路径，原图、直方图、读数和滑杆保持同步。
  const demo=window.mountPhotoDemo?.(field,box.closest('.console'),PhotoMath,preset=>{
    for(const [key,value] of Object.entries(preset)){
      const control=inputs[key];
      if(!control)continue;
      const step=control.arr?control.arr.indexOf(value):value;
      if(step>=0&&step<=control.max)update(key,step);
    }
  });
  $('reset').onclick=()=>{
    for(const [key,,,start] of options)update(key,start);
    demo?.reset();
  };
  if(field==='light'){
    screen.style.cursor='crosshair';
    screen.onclick=e=>{
      const r=screen.getBoundingClientRect();
      update('meter',2);
      update('x',clamp(Math.round(100*(e.clientX-r.left)/r.width),0,100));
      update('y',clamp(Math.round(100*(e.clientY-r.top)/r.height),0,100));
    };
  }
  // 把缩放、横移与原生滑杆联动，纵向手势保留给浏览器滚动。
  if(field==='color'||field==='lens'){
    screen.style.cursor='ew-resize';screen.style.touchAction='pan-y';
    const drag=e=>{
      const r=screen.getBoundingClientRect();
      const raw=(e.clientX-r.left)/r.width;
      if(field==='color')update('cut',Math.round(clamp(raw,0,1)*100));
      else update('fl',clamp(Math.round(selectedPos.index+7*(raw-selectedPos.raw)),0,7));
    };
    screen.onpointerdown=e=>{
      if(e.button!==0)return;
      const r=screen.getBoundingClientRect();
      selectedPos={index:+(inputs.fl?.input.value||0),raw:(e.clientX-r.left)/r.width};
      screen.setPointerCapture(e.pointerId);drag(e);
    };
    screen.onpointermove=e=>{if(screen.hasPointerCapture(e.pointerId))drag(e)};
  }
  const photo=new Image();
  // 共享元素转场开始时画布可能尚未解码，保留原图直到第一帧出现。
  box.style.backgroundImage='url("assets/'+model.photo+'.webp")';
  box.style.backgroundSize='contain';box.style.backgroundRepeat='no-repeat';box.style.backgroundPosition='center';
  photo.onload=()=>{
    if(!screen.isConnected)return;
    const w=screen.width=Math.min(1280,photo.naturalWidth);
    const h=screen.height=Math.round(photo.naturalHeight*w/photo.naturalWidth);
    ctx.drawImage(photo,0,0,w,h);
    src=ctx.getImageData(0,0,w,h).data;image=ctx.createImageData(w,h);
    if(field==='light'){
      linearY=new Float32Array(w*h);
      for(let i=0;i<w*h;i++)linearY[i]=.2126*decode[src[i*4]]+.7152*decode[src[i*4+1]]+.0722*decode[src[i*4+2]];
    }
    schedule();
  };
  photo.onerror=()=>{$('readout').textContent='照片加载失败，请刷新页面。'};
  photo.src='assets/'+model.photo+'.webp';

  /** 预先构建 256 级映射表。反复调参始终从原图重新计算，避免多次截断累积误差。 */
  function tone(r,g,b,cut=0){
    const tables=[r,g,b].map(k=>decode.map(v=>encode(v*k))),dst=image.data;
    const width=screen.width;
    for(let j=0;j<src.length;j+=4){
      const left=cut&&(j/4%width)<width*cut;
      dst[j]=left?src[j]:tables[0][src[j]];dst[j+1]=left?src[j+1]:tables[1][src[j+1]];dst[j+2]=left?src[j+2]:tables[2][src[j+2]];dst[j+3]=255;
    }
    ctx.putImageData(image,0,0);
    return dst;
  }
  function histogram(data){
    const bins=new Uint32Array(128);
    for(let i=0;i<data.length;i+=12)bins[Math.floor((.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])/2)]++;
    const high=Math.max(...bins),k=hist.height/high;
    plot.clearRect(0,0,hist.width,hist.height);
    plot.fillStyle='#f5bc79';
    bins.forEach((n,i)=>plot.fillRect(i*3,hist.height-Math.max(1,k*n),2.4,k*n));
  }
  function meter(w,h){
    const {meter,x,y}=state;
    const px=w*x/100,py=h*y/100,r=Math.min(w,h)*.04;
    let count=0,total=0;
    for(let j=0;j<h;j+=3)for(let i=0;i<w;i+=3){
      const d=(i-px)**2+(j-py)**2;
      if(meter==='点测光'&&d>r*r)continue;
      const wt=meter==='中央重点'&&((i-w/2)**2+(j-h/2)**2)<(h*.31)**2?6:1;
      count+=wt;total+=wt*linearY[j*w+i];
    }
    return clamp(Math.log2(.18/Math.max(total/count,.0001)),-4,4);
  }
  function paint(){
    if(!screen.isConnected)return;
    demo?.draw(state);
    if(!src)return;
    box.style.backgroundImage='none';
    const {ap,sh,iso,fl,sensor,v,z,aspect,meter:mode,bias,x,y,dist,t,cut}=state;
    const w=screen.width,h=screen.height;
    let big,caption;
    hist.hidden=field!=='exposure'&&field!=='light';
    if(field==='exposure'){
      const k=gain(ap,sh,iso),ev=Math.log2(k);
      histogram(tone(k,k,k));big=(Math.abs(ev)<.04?'0.0':signed(ev))+' EV';
      // 将滑杆值带入相对曝光公式。与光圈、快门分开比较，避免误读为抬高 ISO 能增加入射光。
      const light=gain(ap,sh,100);
      const result=Math.abs(ev)<.04?'亮度接近起点':ev>0?'画面变亮':'画面变暗';
      caption=result+'。进光量为起点的 '+light.toFixed(2)+' 倍，模拟亮度为 '+k.toFixed(2)+' 倍。'+
        (iso!==100?'提高感光度能让画面更亮，但进光量没因此增加。':
         ap===5.6&&sh===250?'开口面积约减半。再试 1/125 秒，让进光时间加倍。':
         ap===5.6&&sh===125?'面积约一半，时间变两倍。雪峰的亮度回来了，但移动的物体更容易拍糊。':
         'EV 表示相差几档。亮一档约为两倍，暗一档约为一半。');
    }else if(field==='light'){
      const point=mode==='点测光';
      for(const key of ['x','y'])inputs[key].row.hidden=!point;
      const base=meter(w,h),k=2**(base+(bias-9)/3);
      histogram(tone(k,k,k));
      if(point||mode==='中央重点'){
        ctx.beginPath();ctx.arc(point?w*x/100:w/2,point?h*y/100:h/2,point?h*.04:h*.31,0,Math.PI*2);
        ctx.strokeStyle='#151816';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#ffc878';ctx.lineWidth=3;ctx.stroke();
      }
      big=signed(Math.log2(k))+' EV';
      caption='测光建议 '+signed(base)+' 档，加上补偿 '+signed((bias-9)/3)+' 档。点击画面可以重新选点。';
    }else if(field==='lens'){
      const small=sensor!=='全画幅',eq=fl*(small?1.5:1),k=24/eq;
      // 沿同一个光心重新取样，不把上一次缩放的像素反复插值。拖动中断时从当前画幅接续。
      cancelAnimationFrame(lensJob);
      const from=lastCrop||k,start=performance.now();
      const duration=from===k||matchMedia('(prefers-reduced-motion:reduce)').matches?0:310;
      function zoom(now){
        if(!screen.isConnected)return;
        const t=duration?clamp((now-start)/duration,0,1):1;
        const a=lastCrop=k+(from-k)*(1-t)**3;
        ctx.drawImage(photo,(1-a)*photo.width/2,(1-a)*photo.height/2,a*photo.width,a*photo.height,0,0,w,h);
        if(t<1)lensJob=requestAnimationFrame(zoom);
      }
      zoom(start);
      big=angle(fl,small?24:36).toFixed(1)+'°';
      caption='水平视角，等效焦距 '+eq+' mm。保留起始宽度的 '+(100*k).toFixed(1)+'%。可横拖照片试焦距。';
    }else if(field==='frame'){
      const ratio={'3 : 2':1.5,'1 : 1':1,'2.35 : 1':2.35}[aspect];
      const cw=Math.min(w,h*ratio)/(1+z/100),ch=cw/ratio,l=(w-cw)/2,top=(h-ch)*v/100;
      ctx.drawImage(photo,0,0,w,h);ctx.fillStyle='#070807db';ctx.beginPath();ctx.rect(0,0,w,h);ctx.rect(l,top,cw,ch);ctx.fill('evenodd');
      ctx.strokeStyle='#ffedc8';ctx.lineWidth=2;ctx.strokeRect(l,top,cw,ch);
      if(state.grid==='三分线'){
        ctx.save();ctx.setLineDash([9,6]);ctx.beginPath();for(let i=1;i<3;i++){
          ctx.moveTo(l+i*cw/3,top);ctx.lineTo(l+i*cw/3,top+ch);ctx.moveTo(l,top+i*ch/3);ctx.lineTo(l+cw,top+i*ch/3);
        }ctx.stroke();ctx.restore();
      }
      inputs.v.input.disabled=h-ch<1;
      big=aspect;caption='画框内保留原画面的 '+(100*cw*ch/w/h).toFixed(0)+'%。'+(h-ch<1?'请先放大照片再上下取景。':'');
    }else if(field==='focus'){
      const d=1+dist/10,[near,far]=depth(fl,ap,d);
      big=(far===Infinity?'∞':((far-near)<.1?((far-near)*1000).toFixed(1)+' mm':(far-near).toFixed(2)+' m'));
      caption='可接受的清晰范围从 '+near.toFixed(3)+' m 到 '+(far===Infinity?'无穷远':far.toFixed(3)+' m')+'。';
      const strip=$('depth');
      strip.hidden=false;
      strip.style.setProperty('--start',Math.max(0,50+50*(near-d)/d)+'%');
      strip.style.setProperty('--end',Math.min(100,50+50*(far-d)/d)+'%');
      strip.querySelector('strong').textContent='对焦 '+d.toFixed(1)+' m';
      strip.lastElementChild.textContent=(2*d).toFixed(1)+' m';
    }else{
      const warm=(t-50)/50;
      tone(2**(warm*.62),1,2**(-warm*.78),cut/100);
      ctx.fillStyle='#fffcec';ctx.fillRect(w*cut/100-2,0,4,h);
      big=warm===0?'原色':(warm>0?'偏暖 ':'偏冷 ')+Math.abs(t-50);
      caption='左侧原图，右侧模拟。横拖照片比较云层和水面。';
    }
    $('readout').textContent=big;$('result').textContent=caption;
  }
}
