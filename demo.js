/* 模拟取景器下方的独立对照图。所有图形由几何和光学模型生成，不向实拍样片叠加虚构效果。 */
(()=>{
  'use strict';
  const W=480,H=300,tau=Math.PI*2;
  const {cos,sin,sqrt,min,max,abs,round}=Math;
  const disk=(c,x,y,r,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  };
  const background=(c,top,bottom)=>{
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,W,H);
  };
  // 固定随机序列。只改 ISO 时保留同一组光子计数，防止把随机跳动误解为新增噪声。
  function sequence(){
    let seed=9035;
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)+.5)/4294967296;
  }

  /** 以 2 米/秒水平运动的圆片。对每一行求亮色圆片扫过该像素的时间比例。
   * 积分后用同一个曝光时间归一化，把形状变化与照片明暗分离。 */
  function shutter(c,speed){
    const distance=2000/speed,trail=W*distance/120;
    background(c,'#273a3e','#0b2025');
    c.fillStyle='#739194';
    for(let i=0;i<=24;i++)c.fillRect(i*20,253,1.5,i%4?10:23);
    const raster=c.getImageData(0,0,W,H),p=raster.data;
    for(let y=85;y<=185;y++){
      const half=sqrt(2500-(y-135)**2);
      for(let x=0;x<W;x++){
        const d=x-W/2;
        const fraction=max(0,min(d+half,trail/2)-max(d-half,-trail/2))/trail;
        for(let j=0;j<3;j++){
          const i=4*(y*W+x)+j,value=[255,167,62][j];
          p[i]=sqrt(p[i]*p[i]*(1-fraction)+value*value*fraction);
        }
      }
    }
    c.putImageData(raster,0,0);
    c.strokeStyle='#ffdc96';c.lineWidth=2;
    c.beginPath();c.moveTo(240-trail/2,219);c.lineTo(240+trail/2,219);c.stroke();
    for(const x of [240-trail/2,240+trail/2])c.fillRect(x-1,211,2,17);
  }

  /** 暗部计数示意。参考灰块平均产生 100 个光电子，暗面只有其四分之一。
   * 小计数直接抽取泊松样本，大计数用相同均值与方差的正态近似。忽略读出噪声与降噪。 */
  function grain(c,light,iso){
    const rnd=sequence();
    function count(n){
      if(n>=30)return max(0,round(n+sqrt(-2*n*Math.log(rnd()))*cos(tau*rnd())));
      const limit=Math.exp(-n);
      let k=0,p=rnd();
      while(p>limit){k++;p*=rnd()}
      return k;
    }
    for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3){
      const moon=(x-311)**2+(y-111)**2<59**2;
      const ridge=155+34*cos(x*.014)+22*sin(x*.035);
      const base=y>228+32*sin(.016*x)?25:y>ridge?58:moon?310:100;
      const v=sqrt(count(base*light)*iso/100)*11;
      const rgb=moon&&y<ridge?[1.19,.99,.71]:[.84,1,1.06];
      c.fillStyle='rgb('+rgb.map(a=>min(255,round(v*a))).join(',')+')';
      c.fillRect(x,y,3,3);
    }
  }

  /** 理想薄透镜。焦平面距离 s，背景距镜头 u，入瞳直径 f/N。
   * 相似三角形得感光面上的离焦斑直径 f²(u−s)/(Nu(s−f))，所有长度先换成毫米。 */
  function circle(f,n,d,gap){
    const s=d*1000,u=s+gap*1000;
    return f*f*(u-s)/(n*u*(s-f));
  }
  function blossom(c,diameter){
    background(c,'#183c3e','#518568');
    const rnd=sequence(),r=max(1.5,min(120,diameter*20));
    // 固定点位与色彩，强调点光源在焦外扩散的几何轮廓，弱化明暗对判断的干扰。
    for(let j=0;j<43;j++)disk(c,rnd()*W,rnd()*H,r,j%3?'#fffbd330':'#ffe6b961');
    c.save();c.translate(212,152);
    c.strokeStyle='#1c3829';c.lineWidth=10;c.beginPath();
    c.moveTo(0,0);c.quadraticCurveTo(-4,126,50,164);c.stroke();
    c.beginPath();c.moveTo(13,92);c.bezierCurveTo(45,28,98,68,128,30);
    c.quadraticCurveTo(94,119,13,92);c.fillStyle='#1d513c';c.fill();
    for(let j=0;j<15;j++){
      c.save();c.rotate(tau*j/15);
      const h=94+rnd()*19;
      const g=c.createLinearGradient(0,0,0,-h);
      g.addColorStop(0,'#ea812c');g.addColorStop(1,j%2?'#fff3d7':'#ffdfb8');
      c.fillStyle=g;c.beginPath();c.moveTo(0,-12);
      c.bezierCurveTo(-24,-38,-32,-h,-4,-h);c.bezierCurveTo(30,-h-2,20,-51,0,-12);
      c.fill();c.strokeStyle='#e6a257';c.lineWidth=.9;c.stroke();
      c.restore();
    }
    disk(c,0,0,32,'#713f1f');
    for(let i=0;i<132;i++){
      const a=i*2.39996,d=2.61*sqrt(i);
      disk(c,cos(a)*d,sin(a)*d,1.95,i%3?'#ffbb52':'#ef702f');
    }
    c.restore();
  }

  /** 同一个陶球与接收阴影的平面。固定正交相机，灯在物体上方 34°。
   * 小光源按单一方向处理。大光源在圆盘等面积采样，每个方向都做球体遮挡判断。
   * 只比较光向、明暗过渡和阴影边界，保留少量恒定的环境填充光。 */
  function sphere(c,azimuth,soft){
    const count=soft?42:1,lights=[],a=azimuth*Math.PI/180;
    const co=cos(a),si=sin(a),h=.56,v=sqrt(1-h*h);
    for(let i=0;i<count;i++){
      const r=soft?.48*sqrt((i+.5)/count):0;
      const u=r*cos(i*2.39996),w=r*sin(i*2.39996),k=1/sqrt(1+r*r);
      lights.push([(si*(v-h*w)+co*u)*k,(h+w*v)*k,(co*(v-h*w)-si*u)*k]);
    }
    const raster=c.createImageData(W,H),p=raster.data;
    const eye=.34,up=sqrt(1-eye*eye);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const x=(i-230)/92,y=(144-j)/92,d=1-x*x-y*y;
      const ball=d>0,z=ball?sqrt(d):(-1-y*up)/eye;
      const Y=y*up+z*eye,Z=-y*eye+z*up,r2=x*x+Z*Z;
      let light=0;
      for(let b=0;b<count;b++){
        const L=lights[b],dp=x*L[0]+Y*L[1]+Z*L[2];
        if(ball)light+=max(0,dp);
        else if(dp>=0||dp*dp<=r2)light+=L[1];
      }
      const value=light/count+(ball?.055+.055*(Y+1):.085+.14*min(1,r2));
      const k=4*(j*W+i),tone=sqrt(value);
      p[k]=(ball?247:245)*tone;
      p[k+1]=(ball?132:221)*tone;
      p[k+2]=(ball?74:187)*tone;
      p[k+3]=255;
    }
    c.putImageData(raster,0,0);
  }

  /** 正面拱廊的左右几何关于 x 对称。只平移画框，保留建筑的比例和消失点关系。 */
  function arcade(c,percent){
    const x=W*percent/100;
    background(c,'#203444','#ffdc92');
    c.save();c.translate(x,0);
    disk(c,0,167,21,'#ffdc88');
    c.fillStyle='#c37d50';c.fillRect(-W,201,W*2,99);
    for(let j=0;j<12;j++){
      const f=(j-6)*.72;
      c.fillStyle=j%2?'#e6ad70':'#b97345';
      c.beginPath();c.moveTo(0,201);c.lineTo(f*100,301);c.lineTo((f+.72)*100,301);c.fill();
    }
    for(const scale of [.23,.37,.59,.92,1.41]){
      const r=199*scale,y=201-66*scale;
      c.fillStyle=scale<.5?'#ac6540':scale<1?'#7e3926':'#4f211b';
      c.beginPath();c.moveTo(-W,201+115*scale);c.lineTo(-r,201+115*scale);c.lineTo(-r,y);
      c.arc(0,y,r,Math.PI,tau);c.lineTo(r,201+115*scale);c.lineTo(W,201+115*scale);
      c.lineTo(W,-H);c.lineTo(-W,-H);c.closePath();c.fill();
      c.strokeStyle='#edb271';c.lineWidth=6*scale;
      c.beginPath();c.arc(0,y,r+7*scale,Math.PI,tau);c.stroke();
      for(const sign of [-1,1]){
        c.fillStyle='#edb271';c.fillRect(sign*(r+8*scale)-4*scale,y,8*scale,172*scale);
        c.fillStyle='#ffcf91';c.fillRect(sign*r-21*scale,y,42*scale,10*scale);
      }
    }
    c.restore();
    c.setLineDash([8,7]);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();
    c.moveTo(W/2,0);c.lineTo(W/2,H);c.stroke();c.setLineDash([]);
    c.fillStyle='#ffbd43';c.fillRect(x-1.5,0,3,H);
    disk(c,x,21,8,'#ffdc8d');disk(c,x,21,4,'#5c3520');
  }
  /** 由 mountLab 在原始控件建好后调用。返回 draw(state)、reset() 供原有渲染与复位流程调用。
   * 只有曝光、景深预设回写取景器。布光和画框比较拥有独立的局部状态。 */
  window.mountPhotoDemo=function(field,container,math,setPreset){
    if(!container)return;
    const options={
      exposure:{
        title:'亮度相同，动作和颗粒呢？',
        note:'先比较两档快门，留意 ISO 怎样跟着变。左边的圆片每秒横移 2 米，右边的夜景只模拟收光时的随机起伏。',
        labels:['运动拖影','暗部颗粒'],buttons:['1/250 秒','1/1000 秒','只提 ISO'],
        limits:'预设统一使用 f/4。左图按 120 毫米宽的实物范围画出位移，固定亮度以观察轮廓。右图假设起点天空平均有 100 个光电子，按光子散粒噪声估算起伏，不含读出噪声、降噪或多帧合成。'
      },
      focus:{
        title:'把背景推远，花会更突出吗？',
        note:'两朵花都在焦点上。左图的灯在花后 10 厘米，拖动滑杆改变右图的灯与花的间距。',
        labels:['近背景','可调背景'],buttons:['f/2.8','f/4','f/11'],
        limits:'以理想薄透镜估算点光源的离焦斑直径。图中展示传感器上约 12 毫米宽的局部，花朵大小、光点位置和明暗固定。极小光点至少画 3 像素，超过 6 毫米的光斑以数值为准。'
      },
      light:{
        title:'同一只陶球，两种光源',
        note:'切换灯的位置，看球上哪一面亮。再沿着桌面上的投影找边缘，哪一侧更容易画出轮廓？',
        labels:['小光源 · 硬光','大光源 · 柔光'],buttons:['顺光','侧光','逆光'],
        limits:'灯从上方约 34° 照向球体。小光源用单束平行光近似，大光源从多个方向照明。比较的是光源在主体看来有多大。上面的测光参数只影响实拍样片。'
      },
      frame:{
        title:'对称的拱廊，放在哪里更稳？',
        note:'左边把拱廊居中。拖动右图或滑杆，让金色的建筑对称轴靠近白色的画框中线。',
        labels:['居中取景','平移取景'],buttons:['左三分','居中','右三分'],
        limits:'示意只移动取景边界。站在过道一侧拍摄，左右柱子的大小还会受机位影响，回到过道中线才能恢复相同的透视。'
      }
    }[field];
    if(!options)return;
    const focus=field==='focus',frame=field==='frame',light=field==='light';
    const block=document.createElement('section');
    block.className='proof-panel';block.setAttribute('aria-labelledby','proof-title');
    block.innerHTML=`<header><span>独立示意</span><h2 id="proof-title">${options.title}</h2></header>
      <div class="proof-pair">${options.labels.map(label=>`<div><canvas role="img" width="${W}" height="${H}" aria-label="${label}"></canvas><div><b>${label}</b><span></span></div></div>`).join('')}</div>
      <div class="proof-adjust"><p>${options.note}</p><div class="proof-choices" role="group" aria-label="${options.title}">
      ${options.buttons.map(text=>`<button type="button" aria-pressed="false">${text}</button>`).join('')}</div>
      ${focus||frame?`<label for="proof-adjust">${focus?'背景在花后':'对称轴位置'}<output for="proof-adjust"></output></label>
        <input id="proof-adjust" type="range" min="${focus?1:15}" max="${focus?100:85}" step="1">`:''}
      <p class="proof-comment" role="status"></p>
      <details><summary>示意条件</summary><p>${options.limits}</p></details></div>`;
    container.after(block);
    // 两幅小图尺寸恒定。统一用可读像素缓冲，避免色阶积分时切换绘制后端造成边缘抗锯齿差异。
    const canvases=[...block.querySelectorAll('canvas')],ctx=canvases.map(canvas=>canvas.getContext('2d',{willReadFrequently:true}));
    const labels=block.querySelectorAll('.proof-pair span'),buttons=block.querySelectorAll('button');
    const slider=block.querySelector('input'),output=block.querySelector('output'),comment=block.querySelector('.proof-comment');
    const apertures=[2.8,4,11],positions=[33,50,67];
    const shots=[{ap:4,sh:250,iso:100},{ap:4,sh:1000,iso:400},{ap:4,sh:250,iso:400}];
    let state,angle,previous;
    function reset(){
      angle=1;
      if(slider)slider.value=focus?30:67;
      previous='';
    }
    reset();
    function draw(s){
      state=s;
      const key=light?String(angle):frame?slider.value:focus?[s.fl,s.ap,s.dist,slider.value].join(','):[s.ap,s.sh,s.iso].join(',');
      if(previous===key)return;
      previous=key;
      let choice,text,left,right;
      if(light){
        choice=angle;
        sphere(ctx[0],[0,-90,180][angle],false);
        sphere(ctx[1],[0,-90,180][angle],true);
        left='边界清晰';right='边缘渐变';
        text=['顺光下，亮面朝向镜头，大部分阴影躲在球后。换到侧光，观察球体的起伏。','侧光从左边照来，右边落下阴影。右图有些位置只能看到部分光源，于是形成一段柔和的过渡。','逆光下，正面偏暗，球的上沿发亮，投影朝向镜头。柔光仍然可以有明确的方向。'][angle];
      }else if(frame){
        const value=+slider.value;
        choice=positions.indexOf(value);
        arcade(ctx[0],50);arcade(ctx[1],value);
        left='50%';right=value+'%';output.textContent=right;
        text=value===50?'两条线重合了。沿着拱门两边往下看，柱子与画框之间的空隙现在一样宽。':
          '对称轴在中心'+(value<50?'左':'右')+'侧，偏移了画宽的 '+abs(50-value)+'%。先看两侧柱子，再看太阳与画框的位置。';
      }else if(focus){
        choice=apertures.indexOf(s.ap);
        const d=1+s.dist/10,gap=slider.value/10;
        const near=circle(s.fl,s.ap,d,.1),far=circle(s.fl,s.ap,d,gap);
        blossom(ctx[0],near);blossom(ctx[1],far);
        output.textContent=gap.toFixed(1)+' 米';
        const fmt=x=>(x<.001?'<0.001':x.toFixed(3))+' mm';
        left=fmt(near);right=fmt(far);
        text=s.fl+' mm，f/'+s.ap+'，对焦 '+d.toFixed(1)+' 米。'+(gap===.1?'两组灯距相同，两边光斑一样大。':
          '右侧光斑直径约为左侧的 '+(far/near).toFixed(1)+' 倍。'+(far<=.03?'两者仍在 0.03 毫米清晰标准以内。':'试着收小光圈，看两边的光斑一起缩小。'));
      }else{
        choice=shots.findIndex(x=>x.sh===s.sh&&x.iso===s.iso&&x.ap===s.ap);
        const gain=math.gain(s.ap,s.sh,100);
        shutter(ctx[0],s.sh);grain(ctx[1],gain,s.iso);
        left=(2000/s.sh).toFixed(1)+' mm';right='ISO '+s.iso;
        text='f/'+s.ap+'，1/'+s.sh+' 秒。天空每个像素平均约 '+(100*gain).toFixed(1)+' 个光电子。'+
          (choice===2?'在第一组基础上只提高 ISO，明暗起伏随画面一起放大，收光量保持不变。':
          choice===1?'相比第一组，亮度相近，拖影缩短到四分之一。收光量也只剩四分之一，颗粒的相对起伏约加倍。':
          choice===0?'切到 1/1000 秒，比较圆片边缘和天空里的颗粒。':'上方的参数已同步到两幅图。提高 ISO 可以调亮画面，却补不回减少的进光量。');
      }
      if(output)slider.setAttribute('aria-valuetext',output.textContent);
      labels[0].textContent=left;labels[1].textContent=right;comment.textContent=text;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)));
    }
    buttons.forEach((button,i)=>button.onclick=()=>{
      if(light){angle=i;draw(state)}
      else if(frame){slider.value=positions[i];draw(state)}
      else setPreset(focus?{ap:apertures[i]}:shots[i]);
    });
    if(slider)slider.oninput=()=>draw(state);
    if(frame){
      const target=canvases[1];
      target.className='proof-slide';
      function move(e){
        const box=target.getBoundingClientRect();
        slider.value=round(100*(e.clientX-box.left)/box.width);draw(state);
      }
      target.onpointerdown=e=>{if(e.button===0){target.setPointerCapture(e.pointerId);move(e)}};
      target.onpointermove=e=>{if(target.hasPointerCapture(e.pointerId))move(e)};
    }
    return {draw,reset};
  };
})();
