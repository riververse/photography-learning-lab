/* 路由只保存公开章节 ID。拍摄练习以草稿形式留在本机，和正式自评各自独立。 */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id),main=$('content'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const num=i=>String(i+1).padStart(2,'0');
  const pic=(id,small=false)=>'assets/'+id+(small?'-small':'')+'.webp';
  const archive=$('credits');
  const sourceLine=p=>[p.mm,p.f,p.shutter,'ISO '+p.iso].join('　');
  const icons={arrow:'<svg width="21" height="19" viewBox="0 0 21 19" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 9.5h18m-7-7 7 7-7 7"/></svg>',aperture:'<img src="aperture.svg" alt="" width="25" height="25">'};
  let current=0,shown=null,entry;
  try{
    const last=sessionStorage.getItem('river.photo.last');
    if(chapters.some(ch=>ch.id===last))current=chapters.findIndex(ch=>ch.id===last);
  }catch{}
  $('files').innerHTML=Object.entries(prints).map(([key,p])=>`<div><img src="${pic(key,true)}" alt="${p.alt}"><div><a href="${p.url}" rel="noreferrer" target="_blank">${p.name} ↗</a><p>${p.author} · ${p.camera}</p><small>${sourceLine(p)}</small></div></div>`).join('');
  $('sources').onclick=()=>archive.showModal();
  archive.querySelector('button').onclick=()=>archive.close();

  function catalog(){
    return '<div class="contact">'+chapters.map((c,i)=>`<a href="#${c.id}" data-idx="${i}"><div class="thumb"><img loading="lazy" src="${pic(c.photo,true)}" alt=""><small>${num(i)}</small></div><span>${c.label}</span></a>`).join('')+'</div>';
  }
  /** 用同一片叶片的八次旋转构成光阑。扇区两边与相邻叶片共线，收合时不会留下透光缝。
   * 大图换片与光圈拨杆借用同一套图形，后者仅表示开口大小的变化方向。 */
  function diaphragm(id,span=760){
    return `<svg class="iris" aria-hidden="true" viewBox="${-span/2} ${-span/2} ${span} ${span}">
      <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-40" y1="120" x2="360" y2="45">
        <stop stop-color="#181a18"/><stop offset=".52" stop-color="#2d302c"/><stop offset="1" stop-color="#101211"/>
      </linearGradient></defs>
      <g fill="url(#${id})" stroke="#78674c" stroke-width="1.2">${Array.from({length:8},(_,k)=>
        '<path transform="rotate('+k*45+')" d="M100 0 70.711 70.711 -2990.756 7461.747 3161.467 7391.036Z"/>').join('')}</g>
    </svg>`;
  }
  let revision=0;
  function expose(old,next,direction){
    if(reduce.matches||!next.animate){old.remove();return}
    const plate=$('plate'),box=next.getBoundingClientRect(),ring=$('finder').getBoundingClientRect();
    const x=ring.left+ring.width/2-box.left,y=ring.top+ring.height/2-box.top;
    const open=Math.hypot(Math.max(x,box.width-x),Math.max(y,box.height-y))/90;
    const stop=ring.width*.006;
    plate.insertAdjacentHTML('beforeend',diaphragm('blade-metal'));
    const mask=plate.lastElementChild;
    mask.style.left=x+'px';mask.style.top=y+'px';
    // 静态叶片只变换一个图层，照片保持原有构图。最窄处交接，开片时间稍长以便重新辨识。
    const frame=(scale,rotation,offset)=>({transform:'translate(-50%,-50%) rotate('+direction*rotation+'deg) scale('+scale+')',offset});
    const shutter=mask.animate([
      {...frame(open,-18,0),easing:'cubic-bezier(.45,.12,.27,1)'},
      frame(stop,8,.385),
      {...frame(stop,8,.445),easing:'cubic-bezier(.56,.01,.18,1)'},
      frame(open,-16,1)
    ],{duration:825});
    const dark=next.animate([{opacity:0},{opacity:0,offset:.365},{opacity:1,offset:.46},{opacity:1}],{duration:825});
    const clean=()=>{old.remove();mask.remove()};
    shutter.finished.then(clean,clean);
    dark.finished.catch(()=>{});
  }
  /** 移动选片轨。手机有两排底片，换排或首尾跳转时仅在当前位置展开，避免扫过相邻图片。 */
  function contactSheet(i,direction){
    const film=$('film'),last=film.querySelector('[aria-current] .thumb')?.getBoundingClientRect();
    film.querySelectorAll('[data-idx]').forEach((a,k)=>{
      if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    });
    if(!direction||reduce.matches||!last)return;
    const frame=film.querySelector('[aria-current] .slide-rail'),now=frame.getBoundingClientRect();
    const delta=last.left-now.left,adjacent=Math.abs(delta)<1.5*now.width&&Math.abs(last.bottom-now.top)<10;
    frame.animate?.([{transform:adjacent?'translateX('+delta+'px)':'scaleX(.12)'},{transform:'none'}],{duration:580,easing:'cubic-bezier(.2,.84,.25,1.05)'});
  }
  /** 快速选片时同时检查路由、序号和请求代次，慢解码的旧照片不能覆盖当前画面。 */
  function project(i,direction=0){
    const ch=chapters[i],p=prints[ch.photo];
    const ticket=++revision;
    current=i;
    try{sessionStorage.setItem('river.photo.last',ch.id)}catch{}
    if(!direction){$('picture').alt=p.alt;$('picture').src=pic(ch.photo)}
    else{
      const next=new Image();next.alt=p.alt;next.src=pic(ch.photo);next.id='picture';next.className='hero-image image-'+ch.photo;
      next.decode().catch(()=>{}).then(()=>{
        const old=$('picture');
        if(ticket!==revision||i!==current||!old||!next.naturalWidth)return;
        document.querySelectorAll('#plate .departing,#plate .iris').forEach(n=>n.remove());
        old.getAnimations?.().forEach(anim=>anim.cancel());
        old.removeAttribute('id');old.classList.add('departing');
        old.style.viewTransitionName='none';
        old.after(next);
        expose(old,next,direction);
      });
    }
    $('cover-copy').innerHTML=`<p class="eyebrow"><i></i> 第 ${num(i)} 课　/　${ch.label}</p>
     <h2 class="headline">${ch.headline.replace('，','，<br>')}</h2><p class="summary">${ch.intro}</p>
     <div class="cover-actions"><a class="start" href="#${ch.id}">进入取景器 ${icons.arrow}</a>
       <a class="compose-jump" href="#compose/${ch.photo}">拆解这张照片 ↗</a></div>`;
    $('stamp').innerHTML=`<b>${p.name}</b><span>${sourceLine(p)}</span>`;
    $('slide-index').innerHTML=`<strong>${num(i)}</strong> / ${num(chapters.length-1)}`;
    contactSheet(i,direction);
    // 从末张跨回首张时仍只前进一格，避免刻度环反向绕行大半圈。
    const ring=$('finder').style,step=360/chapters.length;
    const turn=direction?parseFloat(ring.getPropertyValue('--frame-angle'))+direction*step:i*step;
    ring.setProperty('--frame-angle',turn+'deg');
    if(direction&&!reduce.matches){
      $('cover-copy').animate?.([{opacity:.05,transform:'translateX('+direction*14+'px)'},{opacity:1,transform:'none'}],{duration:510,easing:'cubic-bezier(.22,1,.36,1)'});
      $('finder').animate?.([{opacity:.8},{opacity:.08,offset:.35},{opacity:1}],{duration:960,easing:'ease-in-out'});
    }
  }
  function gallery(){
    document.documentElement.dataset.theme='dark';
    document.title='光影实验室 · RIVER';
    main.innerHTML=`<section class="hero" aria-label="实拍课选片" aria-roledescription="轮播" tabindex="0">
      <div id="plate"><img class="hero-image image-${chapters[current].photo}" id="picture" alt="" fetchpriority="high"></div>
      <div class="wrap hero-inside">
        <h1><span>光影</span>实验室<span class="period">.</span></h1>
        <div id="finder" aria-hidden="true"><i></i><b></b></div>
        <div id="cover-copy" aria-live="polite" aria-atomic="true"></div>
        <div class="base"><div id="stamp"></div><div class="pager"><button id="prev" aria-label="上一幅">${icons.arrow}</button><span id="slide-index"></span><button id="next" aria-label="下一幅">${icons.arrow}</button></div></div>
      </div>
    </section>
    <section class="wrap course-index" id="courses" tabindex="-1">
      <div class="title-line"><h2>摄影练习簿</h2><span>六堂实拍课</span><a class="field-jump" href="#practice">外拍练习 ↓</a></div>
      <div id="film">${catalog()}</div>
      <div class="pick-note">${icons.aperture}<div><strong>第一次拿起相机？</strong><span>从曝光开始，再试构图。每课都有一张实拍样片、一台可调的取景器和一道外拍任务。</span></div></div>
    </section><section class="field" id="practice" tabindex="-1" aria-label="外拍练习"></section>`;
    $('film').querySelectorAll('.thumb').forEach(thumb=>thumb.insertAdjacentHTML('afterend','<i class="slide-rail" aria-hidden="true"></i>'));
    const shift=dir=>project((current+dir+chapters.length)%chapters.length,dir);
    $('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);
    const hero=main.querySelector('.hero');
    hero.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1)}
    };
    let start;
    hero.onpointerdown=e=>{if(!e.target.closest('a,button')&&e.button===0){start=[e.clientX,e.clientY,e.pointerId];hero.setPointerCapture(e.pointerId)}};
    hero.onpointercancel=()=>{start=null};
    hero.onpointerup=e=>{
      if(!start||e.pointerId!==start[2])return;
      const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25)shift(dx>0?-1:1);
    };
    project(current);
    RiverPractice.show();
  }
  /** 在原控件外补充刻度、叶片及分段滑块。只读取原控件状态，画布计算和事件入口仍由取景器持有。 */
  function fitControls(){
    const dials=$('dials');
    dials.querySelectorAll('input').forEach(input=>{
      const max=Number(input.max);
      input.parentElement.style.setProperty('--ticks',max<=18?max:20);
      if(input.id==='dial-ap')input.closest('.dial').querySelector('label').insertAdjacentHTML('beforeend',
        '<span class="aperture-window" aria-hidden="true">'+diaphragm('dial-metal',248)+'</span>');
    });
    function refresh(){
      const ap=$('dial-ap');
      if(ap){
        const stop=ap.value/ap.max;
        dials.querySelector('.iris').style.transform='rotate('+(stop*49)+'deg) scale('+(1-.8*stop)+')';
      }
      dials.querySelectorAll('.steps').forEach(group=>{
        const steps=[...group.children],pressed=steps.findIndex(b=>b.getAttribute('aria-pressed')==='true');
        group.style.setProperty('--options',steps.length);
        group.style.setProperty('--index',Math.max(0,pressed));
      });
    }
    refresh();
    const dialObserver=new MutationObserver(refresh);
    dialObserver.observe(dials,{attributes:true,subtree:true,attributeFilter:['aria-valuetext','aria-pressed']});
    // 直方图响应原图处理结果。只在读数真的改变时强调刻度，不平滑、不延迟数值。
    const readout=$('readout'),hist=$('hist');
    let last,flash;
    const monitor=new MutationObserver(()=>{
      if(readout.textContent===last)return;
      if(last&&!hist.hidden&&!reduce.matches){
        flash?.cancel();
        flash=hist.animate?.([{backgroundColor:'#ffc17e24'},{backgroundColor:'transparent'}],{duration:430,easing:'ease-out'});
      }
      last=readout.textContent;
    });
    monitor.observe(readout,{childList:true});
    return ()=>{dialObserver.disconnect();monitor.disconnect()};
  }
  let releaseControls;
  function lesson(i){
    current=i;const c=chapters[i],p=prints[c.photo],next=chapters[(i+1)%chapters.length];
    try{sessionStorage.setItem('river.photo.last',c.id)}catch{}
    document.documentElement.dataset.theme='paper';
    document.title=c.headline+' · 光影实验室';
    main.innerHTML=`<section class="lab" id="lab">
      <div class="wrap">
        <div class="backrail"><a href="#courses">← 全部课程</a><span>第 ${num(i)} 课　/　${c.label}</span><a href="#${next.id}">下一课 →</a></div>
        <h1>${c.headline}</h1>
        <p class="lab-question">${c.before}</p>
        <div class="console">
          <figure>
            <div id="scene" class="scene scene-${c.photo}"><canvas id="screen" role="img" aria-label="${p.alt}互动模拟"></canvas></div>
            <figcaption><button id="credit" title="查看作品来源">${p.name} ↗</button><span>原片　${sourceLine(p)}</span></figcaption>
          </figure>
          <div class="panel"><div class="panel-title"><h2>模拟取景器</h2><button id="reset">↺　复位</button></div>
            <div id="dials"></div>
            <div class="report">
              <div class="reading"><strong id="readout">—</strong><canvas id="hist" width="384" height="90" role="img" aria-label="像素亮度直方图" hidden></canvas></div>
              <div id="depth" hidden><span>0</span><strong></strong><span></span></div>
              <p id="result" role="status"></p>
            </div>
          </div>
          <div class="try"><b>试试看</b><p>${c.tip}</p></div>
        </div>
        <details class="limits"><summary>模拟方法与局限</summary><p>${c.limits}</p></details>
        <a class="compose-jump" href="#compose/${c.photo}">拆解同一幅作品，比较两种取景 ↗</a>
      </div>
    </section>
    <article class="wrap reader">
      <aside><h2>读片笔记</h2><ol>${c.read.map(([title],j)=>`<li><button data-part="p${j}">${title}</button></li>`).join('')}<li><button data-part="quiz">拍之前，想一想</button></li><li><button data-part="shoot">带着相机出门</button></li></ol></aside>
      <div class="body">
        ${c.read.map(([title,text],j)=>`<section id="p${j}" tabindex="-1"><h2>${title}</h2><p>${text}</p></section>`).join('')}
        <section class="quiz" id="quiz" tabindex="-1"><b>拍之前，想一想</b><h2>${c.quiz[0]}</h2>${c.quiz[1].map((v,k)=>`<button type="button" aria-pressed="false"><small>${'ABC'[k]}</small>${v}</button>`).join('')}<p role="status" id="why"></p></section>
        <section class="shoot" id="shoot" tabindex="-1"><h2>带着相机出门</h2><p>${c.task}</p>
          <label for="note">我的试拍记录</label><textarea rows="3" maxlength="2400" id="note" placeholder="拍摄条件、两张照片的差别、下次想改的地方…"></textarea><small id="saved" role="status">保存在当前浏览器，刷新后仍可查看。</small>
        </section>
        <div data-river-lesson="${c.headline}"></div>
        ${RiverPractice.related(c.id)}
        <a class="next-class" href="#${next.id}"><span>下一课　·　${next.label}</span><strong>${next.headline} ${icons.arrow}</strong><p>${next.intro}</p></a>
      </div>
    </article>`;
    $('credit').onclick=()=>archive.showModal();
    main.querySelectorAll('[data-part]').forEach(btn=>btn.onclick=()=>{
      const target=$(btn.dataset.part);
      target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
    });
    const answers=[...$('quiz').querySelectorAll('button')];
    answers.forEach((b,j)=>b.onclick=()=>{
      answers.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
      $('why').textContent=(j===c.quiz[2]?'判断正确。':'再对照一下。')+c.quiz[3];
    });
    const key='river.photo.note.'+c.id;
    try{$('note').value=localStorage.getItem(key)||''}catch{$('saved').textContent='当前浏览器无法读取保存的笔记。'}
    $('note').oninput=e=>{
      try{localStorage.setItem(key,e.target.value);$('saved').textContent='已保存在本机，不影响学习自评。'}
      catch{$('saved').textContent='浏览器未能保存，请在离开前复制笔记。'}
    };
    mountLab(c);
    releaseControls=fitControls();
  }
  function navigate(event){
    const route=location.hash.slice(1);
    if(route==='content')return;
    const i=chapters.findIndex(c=>c.id===route);
    const composing=/^compose(?:\/|$)/.test(route);
    const page=composing?route:i<0?'gallery':route;
    const render=()=>{
      if(page!==shown){
        releaseControls?.();releaseControls=null;
        if(composing)RiverCompose.mount(main,route.split('/')[1]);
        else if(i<0)gallery();
        else lesson(i);
        shown=page;
      }
      if(/^practice(?:\/|$)/.test(route)){
        RiverPractice.show(route.split('/')[1]);
        const section=$('practice');
        if(event)section.focus({preventScroll:true});
        section.scrollIntoView({block:'start'});
        return;
      }
      if(event)main.focus({preventScroll:true});
      if(route==='courses')$('courses').scrollIntoView({block:'start'});
      else window.scrollTo(0,0);
    };
    // 章节转场以同一张照片为锚点，文字不参与图像变形。切课中过早收到新导航时立即让出。
    if(event&&page!==shown&&!reduce.matches&&document.startViewTransition){
      entry?.skipTransition();
      entry=document.startViewTransition(render);
    }else render();
  }
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  window.addEventListener('hashchange',navigate);navigate();
})();
