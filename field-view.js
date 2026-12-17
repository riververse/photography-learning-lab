/* 外拍题的第一幅图只回答这道题。几何、光量和运动用图解，
 * 取景和显影用本地实拍样片。每张练习独立生成画面，不更新主实验与学习记录。 */
window.RiverFieldView=(()=>{
  'use strict';
  const sky='<rect width="640" height="320" fill="#20333b"/>';
  const label=(x,y,text,color='#fff2dc')=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="24" font-family="sans-serif">${text}</text>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const blur=(i,n)=>`<defs><filter id="f-blur${i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n}"/></filter></defs>`;
  const person=(x,y,color,filter='')=>`<g transform="translate(${x} ${y})" ${filter}>
    <path d="M-44 53Q-42 8 0 10Q42 8 44 53" fill="${color}"/><circle r="26" fill="#f6c695"/>
    <path d="M-27 2A27 29 0 1 1 27 1Q12 -1 5 -16Q0 -2 -27 2" fill="#241e27"/>
    <circle cx="-10" cy="4" r="2.6"/><circle cx="10" cy="4" r="2.6"/><path d="M-7 12Q0 18 7 12" stroke="#8b4d42" fill="none" stroke-width="2"/></g>`;
  const diagrams={
    aperture:{draw:i=>{
      // 前后排在同一个距离标尺上，绿色段直接来自这道题的光学计算。
      const [a,b]=PhotoMath.depth(50,[4,8][i],3),px=m=>45+(m-2)*224;
      return sky+blur(i,i?0:3)+`<rect x="${px(a)}" y="22" width="${px(b)-px(a)}" height="216" fill="#40675f" rx="7"/>
        <path d="M30 239H610" stroke="#c6d1c8" stroke-width="2"/>
        ${[3,3.6].map((m,k)=>`<path d="M${px(m)} 76V250" stroke="white" stroke-dasharray="3 6"/>
        ${label(px(m),283,m+' 米')}${person(px(m),129,k?'#e99456':'#90c8c2',k?'filter="url(#f-blur'+i+')"':'')}`).join('')}
        ${label((px(a)+px(b))/2,57,'清晰范围')}`;
    }},
    motion:{draw:i=>{
      const d=[16,8,2][i],end=88+d*29;
      return sky+`<path d="M88 165H${end}" stroke="#f1ac63" stroke-width="44" opacity=".46"/>
        ${repeat(12,n=>`<circle cx="${88+d*29*n/11}" cy="165" r="22" fill="#ffc481" opacity=".18"/>`)}
        <circle cx="88" cy="165" r="22" stroke="#fff" fill="none"/><circle class="fv-dot" style="--start:${88-end}px" cx="${end}" cy="165" r="22" fill="#ffc481"/>
        ${repeat(17,n=>`<path stroke="white" d="M${88+n*29} 214v${n%4?8:18}"/>`)}
        ${repeat(5,n=>label(88+n*116,263,n*4))}${label(320,68,'手上一个点的移动距离（毫米）')}`;
    }},
    noise:{draw:i=>{
      // 固定四块光子分布。相同的光子集合在第二、三幅中只改输出亮度。
      const dots=count=>repeat(count,n=>`<circle cx="${55+(n*97%223)}" cy="${46+((n*n*7+n*31)%207)}" r="2.7" fill="#ffcd83"/>`);
      return sky+dots(i?100:400)+repeat(16,n=>`<rect x="${371+(n%4)*54}" y="${44+Math.floor(n/4)*54}" width="54" height="54" fill="#e9cc96" opacity="${(.65+Math.sin(n*83)*(i?.18:.09))*(i===1?.25:1)}"/>`)
        +label(164,297,(i?'100':'400')+' 个光子')+label(478,297,'暗部放大示意');
    }},
    triangle:{draw:i=>{
      const flower=(x,c,filter)=>`<g transform="translate(${x} 136)" ${filter}><path d="M0 93V0M0 72q-38 -4 -47 -35q36 1 47 35M0 53q34 0 44 -37q-36 0 -44 37" fill="#89a48b" stroke="#637e63" stroke-width="4"/>
        ${repeat(8,n=>`<ellipse rx="14" ry="31" cy="-28" transform="rotate(${n*45})" fill="${c}"/>`)}<circle r="16" fill="#fbd476"/></g>`;
      return sky+blur(i,i===1?'6 0':i?0:4)+`<rect x="0" y="229" width="640" height="91" fill="#8e5b3c"/>
        ${flower(220,'#fff2cc',i===1?'filter="url(#f-blur1)"':'')}
        ${flower(424,'#fa9c76','filter="url(#f-blur'+i+')"')}
        ${label(220,280,'近处')}${label(424,280,i===1?'风吹拖影':i?'快门不变':'远处失焦')}`;
    }},
    angle:{draw:i=>{
      const d=i?113:234;
      return sky+`<path d="M320 286L${320-d} 70H${320+d}Z" fill="#477768" stroke="#9bd6bb" stroke-width="2"/>
        <rect x="164" y="53" width="312" height="20" fill="#ffa85f"/>
        <path d="M148 41V96M492 41V96" stroke="#fff" stroke-dasharray="4 4"/>
        <rect x="286" y="276" width="68" height="29" rx="7" fill="#c8dad9"/>
        ${label(320,36,'桌子宽 2 米')}${label(320,139,i?'1.44 米':'3 米')}${label(114,241,'距离 2 米')}`;
    }},
    'fast-lens':{labels:['f/5.6 · 慢','f/2.8 · 快','f/5.6 · 快'],notes:[
      '1/250 秒。看右边鼓槌扫过的弧线，这一小段运动都被记了下来。',
      '1/1000 秒。开口直径加倍，面积变成四倍。时间缩到四分之一，画面仍能保持相近亮度。',
      '1/1000 秒。只把光圈收回去，轨迹仍然短，收到的光却只剩上一张的四分之一。'
    ],draw:i=>sky+`<circle cx="165" cy="145" r="111" fill="#0f2127" stroke="#a0b6b5" stroke-width="3"/>
      <circle cx="165" cy="145" r="${i===1?84:42}" fill="#ffe0a0"/>
      <g opacity="${i===2?.25:1}"><ellipse cx="457" cy="200" rx="120" ry="30" fill="#d78457"/>
      ${repeat(14,n=>`<path d="M572 63L369 97" stroke="#f8d294" stroke-width="14" opacity=".3" stroke-linecap="round" transform="rotate(${-n*(i?.65:2.6)} 572 63)"/>`)}</g>
      ${label(165,294,'镜头开口')}${label(457,294,i?'1/1000 秒':'1/250 秒')}`},
    perspective:{labels:['原机位','原地放大','后退再取景'],notes:[
      '近牌离你 2 米，远牌离你 10 米。远牌看起来只有近牌的五分之一宽。',
      '原地把焦距加倍，两块牌子一起放大，宽度比仍是五分之一。',
      '后退 8 米，再调焦距保持近牌最初的大小。距离变成 10 米和 18 米，远牌的宽度已是近牌的约 56%。'
    ],draw:i=>{
      const w=i===1?224:112;
      function sign(x,size){
        return `<path d="M${x} 154V320" stroke="#88999b" stroke-width="${size/14}"/><rect x="${x-size/2}" y="${145-size/2}" width="${size}" height="${size}" rx="6" fill="#e59b54" stroke="#ffe6c2" stroke-width="3"/>`;
      }
      return sky+sign(i===1?128:224,w)+sign([416,512,587][i],w*(i===2?10/18:1/5));
    }},
    distortion:{labels:['边线弯曲','直线会聚'],notes:[
      '看立柱中间和两端。中间偏到参考线外侧，是桶形畸变的线索。',
      '楼顶更窄，墙边仍是一条直线。先把相机摆平、调整机位，再决定还要不要校正。'
    ],draw:i=>sky+`<path d="M170 18H470Q${i?'510 160 550':'590 160 470'} 302H${i?90:170}Q${i?130:50} 160 170 18Z" fill="#aa6840" stroke="#e4b285" stroke-width="10"/>
      ${repeat(4,n=>`<path d="M${i?164-n*25:156} ${50+n*66}H${i?476+n*25:484}" stroke="#462e2d" stroke-width="22"/>`)}
      <path d="M170 10V310M470 10V310" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>`}
  };
  // 这里的焦距按取景器的 24 mm 起点等比例裁切，与图片的真实拍摄参数分开。
  const photos={
    compensation:{file:'sunset',labels:['自动建议','减 1 档'],ev:[1.2,.2],notes:[
      '整体测光建议约 +1.2 档。想保留剪影，先看云里还有没有粉紫色的变化。',
      '补偿 −1 档后，总读数依然是 +0.2 档。把注意力放回天空，看看树梢是否还分得开。']},
    metering:{file:'sunset',labels:['测亮云','测暗林'],ev:[-.3,4],notes:[
      '小圈对准云层，建议约 −0.3 档。山谷沉下去了，天空层次还在。',
      '小圈移到暗林，建议达到本实验的上限 +4 档。树影变亮时，观察云层有多少处已经连成白色。']},
    balance:{file:'lake',labels:['偏冷','原色','偏暖'],warm:[-.5,0,.5],notes:[
      '盯住山脊上方的云。蓝色增强会让清晨显得冷，连倒影也一起变了。',
      '这张样片本就偏金。若要判断物体的真实颜色，还需要同一束光下的中性参照。',
      '暖色可以交代日出时间。切回原色，再看雪峰和湖面是否都变得过黄。']},
    histogram:{file:'teton',labels:['ISO 100','ISO 200','ISO 400'],ev:[0,1,2],notes:[
      '角落里的图统计画面从黑到白的像素数量。先在雪峰上找一条细小的山脊。',
      '亮度加一档，观察横轴右边的变化，再回头检查刚才那条山脊。',
      '亮度加两档。最亮一列明显堆高时，多种不同的亮度都可能变成同一种白。']},
    'raw-jpeg':{file:'lake',labels:['保留底图','导出暖调','从底图重调'],warm:[0,1,-.45],notes:[
      '先留住一份不改动的底图。网页样片只演示工作流程，无法还原相机的原始数据。',
      '把这版暖调成片分享出去。若只保存它，下次调整时会从已经偏黄的颜色开始。',
      '重新从同一张底图生成冷调。两份成片各自处理，不必先抵消上一次的暖色。']},
    focal:{file:'lake',zoom:[35/24,70/24]},
    prime:{file:'lake',labels:['24 mm','50 mm','70 mm'],zoom:[1,50/24,70/24],notes:[
      '两边山坡都在画面里。记住中央山峰与倒影的位置关系。',
      '对照中央山峰。画框收紧了，它与自己倒影的对齐关系没有改变。',
      '峰顶变大，容易忽略被画框排除的岸线。回到 24 mm，看看自己更想保留什么。']},
    formats:{file:'lake',labels:['全幅 70','半幅 70','全幅 105'],zoom:[1,1.5,1.5],notes:[
      '这里以全画幅 70 mm 为比较起点。注意远处山坡在左右边界的位置。',
      '换成宽 24 mm 的 APS-C，焦距仍是 70 mm。底图的中央三分之二填满了画面。',
      '全画幅用 105 mm，边界与上一张一致。只有视角相同，不能据此推断画质或景深。']},
    blur:{file:'bee',labels:['看全图','看花心','看背景'],zoom:[1,3,3],pos:[[.5,.5],[.53,.43],[.83,.26]],notes:[
      '先看蜜蜂，再看右上角的细枝。你能找到细节从清楚变得柔和的位置吗？',
      '放大后，蜜蜂身上的纹路仍然清楚。试着沿花瓣向外看。',
      '同样放大三倍，细枝后面的颜色已经融在一起。这是样片本来的虚化，放大只帮助观察。']},
    landscape:{file:'range',labels:['多留天空','保留近树'],pos:[[.5,.4],[.5,.65]],notes:[
      '先看这张山景。云层占了大半幅，山脉靠近下边缘，近处的树林几乎没入镜。',
      '向下移动取景框，让暗树进入画面。顺着近树、远山和云层读一遍，再把同样的思路带到湖边。']}
  };
  /** 解码一次本地样片，始终取自原像素。直方图依据当前画幅实时统计。
   * 图片到达前点击也保留最后的选择，换题时断开的节点不再绘制。 */
  function photoView(id,spec,stage){
    const picture=prints[spec.file],image=new Image();
    const canvas=document.createElement('canvas');
    canvas.width=1080;canvas.height=540;
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height;
    stage.append(canvas);
    const credit=document.createElement('a');
    credit.className='fv-credit';credit.href=picture.url;credit.target='_blank';credit.rel='noopener noreferrer';
    credit.textContent=`原片　${picture.author} · ${picture.mm} · ${picture.f} · ${picture.shutter} · ISO ${picture.iso} ↗`;
    stage.after(credit);
    let current=0;
    function paint(i){
      current=i;
      if(!image.naturalWidth||!canvas.isConnected)return;
      const scale=Math.max(w/image.width,h/image.height)*(spec.zoom?.[i]||1);
      const [cx,cy]=spec.pos?.[i]||[.5,.5],sw=w/scale,sh=h/scale;
      const {clamp,decode,encode}=PhotoMath;
      ctx.drawImage(image,clamp(image.width*cx-sw/2,0,image.width-sw),clamp(image.height*cy-sh/2,0,image.height-sh),sw,sh,0,0,w,h);
      if(spec.ev||spec.warm){
        const k=2**(spec.ev?.[i]||0),t=spec.warm?.[i]||0;
        const maps=[k*2**(.62*t),k,k*2**(-.78*t)].map(m=>decode.map(v=>encode(v*m)));
        const pixels=ctx.getImageData(0,0,w,h),data=pixels.data;
        for(let j=0;j<data.length;j+=4){
          data[j]=maps[0][data[j]];data[j+1]=maps[1][data[j+1]];data[j+2]=maps[2][data[j+2]];
        }
        ctx.putImageData(pixels,0,0);
        if(id==='histogram'){
          const bins=new Uint32Array(64);
          for(let j=0;j<data.length;j+=4)bins[Math.floor((.2126*data[j]+.7152*data[j+1]+.0722*data[j+2])/4)]++;
          ctx.fillStyle='#132128d9';ctx.fillRect(714,368,346,152);
          const peak=Math.max(...bins);
          bins.forEach((count,b)=>{ctx.fillStyle=b===63?'#ffa45a':'#ffebbc';ctx.fillRect(727+b*5,507,4,-126*count/peak)});
        }
        if(id==='metering'){
          ctx.beginPath();ctx.arc(w/2,h*(i?.8:.2),25,0,2*Math.PI);
          ctx.strokeStyle='#15222d';ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#fed890';ctx.lineWidth=4;ctx.stroke();
        }
      }
    }
    image.onload=()=>paint(current);
    image.onerror=()=>{stage.textContent='实拍样片未加载，可继续阅读下方讲解。'};
    image.src='assets/'+spec.file+'.webp';
    return paint;
  }
  /** 按题号查找画面定义。构建检查和页面始终使用同一份目录。 */
  function scene(id){
    return photos[id]||diagrams[id]||window.RiverLayouts?.[id]||window.RiverLights?.[id]||window.RiverShoots?.[id];
  }
  /** 第一组参数按钮由原数值实验提供，其他题沿用题内 labels 和 notes。 */
  function mount(item,first){
    const id=item.id,spec=scene(id),photo=photos[id];
    if(!spec)return;
    const frame=document.createElement('figure');
    frame.className='fv-frame';
    const caption=photo?'实拍样片 · 取景与色调模拟':'场景图解 · 教学示意';
    frame.innerHTML=`<div class="fv-stage" role="img"></div><figcaption>${caption}</figcaption>`;
    first.before(frame);
    const stage=frame.firstElementChild;
    const paint=photo?photoView(id,spec,stage):i=>{
      stage.innerHTML=`<svg viewBox="0 0 640 320" aria-hidden="true">${spec.draw(i)}</svg>`;
    };
    let previous=null;
    return {...spec,select(i){
      if(i===previous)return;
      // 保留上一帧淡出，新画面立即就位。快速切换和减弱动态时不堆积图层。
      const animate=previous!==null&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      stage.querySelector('.fv-out')?.remove();
      const old=animate?stage.firstElementChild:null;
      let outgoing;
      if(old instanceof HTMLCanvasElement){
        outgoing=old.cloneNode();outgoing.getContext('2d').drawImage(old,0,0);
      }else if(old)outgoing=old;
      paint(i);
      stage.setAttribute('aria-label',[caption,item.title,photo?prints[photo.file].alt:item.scene,spec.labels?.[i]].filter(Boolean).join('。'));
      if(outgoing){
        outgoing.classList.add('fv-out');stage.append(outgoing);
        const motion=outgoing.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-out',fill:'forwards'});
        const clear=()=>outgoing.remove();
        motion.finished.then(clear,clear);
      }
      previous=i;
    }};
  }
  return {mount,scene};
})();
