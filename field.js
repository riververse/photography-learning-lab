/* 外拍练习把场景与六个取景器一一关联。地址中只放静态题号，
 * 切换、返回、刷新时按编号恢复。读者的自评留在本机的 RiverStudy 中。 */
window.RiverPractice=(()=>{
  'use strict';
  const entries=window.RiverField;
  const groups={A:'参数与曝光',B:'镜头与光学',C:'摄影构图',D:'光线与色彩',E:'实战拍摄'};
  const hash=item=>'#practice/'+item.id;
  const number=i=>String(i+1).padStart(2,'0');
  let recent;
  try{recent=entries.find(item=>item.id===sessionStorage.getItem('river.photo.exercise'))}catch{}
  function progress(){
    const badge=document.getElementById('field-count'),store=window.RiverStudy;
    if(!badge||!store)return;
    const done=entries.filter(item=>store.get(store.canonical(hash(item)))?.state==='done');
    badge.textContent='已看懂 '+done.length+' / '+entries.length;
    document.querySelectorAll('[data-field-id]').forEach(a=>{
      const complete=done.some(item=>item.id===a.dataset.fieldId);
      a.classList.toggle('learned',complete);
      if(complete)a.setAttribute('aria-label',a.textContent+'，已看懂');
      else a.removeAttribute('aria-label');
    });
  }
  document.addEventListener('river-study-change',progress);
  document.addEventListener('DOMContentLoaded',progress);
  // 实验课保留刚才选中的拍摄题。单独进入实验时，推荐同一知识点可立即试拍的场景。
  function related(lab){
    const item=recent?.lab===lab?recent:entries.find(item=>item.lab===lab);
    return item?'<a class="field-back" href="'+hash(item)+'"><b>'+(item===recent?'回到外拍练习':'用这节课练一练')+'　·　'+item.title+' ↗</b><span>'+item.scene+item.problem+'</span></a>':'';
  }
  // 数值题的输入和输出放在原题旁边。共用取景器的公式，切换条件不切路由，
  // 不修改相机模拟器或读者的进度。每组第一项是本题基准，不能跨题比较倍数。
  function compareHere(id,host,view){
    const samples={
      aperture:[['f/4',4],['f/8',8]],
      motion:[['1/125 秒',125],['1/250 秒',250],['1/1000 秒',1000]],
      noise:[['起点',4,250,100],['缩短快门',4,1000,100],['再提高 ISO',4,1000,400]],
      triangle:[['起点',4,250,100],['延长时间',5.6,125,100],['提高 ISO',5.6,250,200]],
      angle:[['24 mm',24],['50 mm',50]],
      focal:[['35 mm',35],['70 mm',70]]
    }[id]||view?.labels?.map(label=>[label]);
    if(!samples)return;
    const group=document.createElement('div'),result=document.createElement('p');
    group.className='field-compare';
    group.setAttribute('role','group');
    group.setAttribute('aria-label','切换拍摄条件，比较模拟结果');
    result.setAttribute('role','status');
    const buttons=samples.map(([label,x,sh,iso],i)=>{
      const button=document.createElement('button');
      button.type='button';button.textContent=label;group.append(button);
      button.onclick=()=>{
        buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
        view?.select(i);
        if(id==='aperture'){
          const [near,far]=PhotoMath.depth(50,x,3);
          result.textContent='模拟清晰范围 '+near.toFixed(3)+' 至 '+far.toFixed(3)+' 米。3.6 米处的后排'+(far>=3.6?'也落在范围内。':'还在范围外。');
        }else if(id==='motion'){
          result.textContent='手移动了 2000 ÷ '+x+'＝'+(2000/x)+' 毫米。进光量'+(i?'剩起点的 1/'+x/125+'。':'作为比较起点。');
        }else if(id==='angle'){
          result.textContent='水平视角约 '+PhotoMath.angle(x,36).toFixed(1)+'°。拍进的宽度约 2 × 36 ÷ '+x+'＝'+(72/x).toFixed(2)+' 米，'+(72/x>=2.2?'放得下':'放不下')+'两边留好空隙的桌子。';
        }else if(id==='focal'){
          result.textContent='相对 24 mm，保留宽度约为 '+(2400/x).toFixed(1)+'%。假设某座山在 35 mm 时占画面宽度的 25%，现在就占 '+(25*x/35)+'%。';
        }else if(id==='triangle'||id==='noise'){
          const light=PhotoMath.gain(x,sh,100),brightness=PhotoMath.gain(x,sh,iso);
          result.textContent='f/'+x+' · 1/'+sh+' 秒 · ISO '+iso+'。进光量为起点的 '+light.toFixed(2)+' 倍，模拟亮度为 '+brightness.toFixed(2)+' 倍。'+
            (id==='noise'?'原来平均收到 400 个光子的位置，现在平均收到 '+Math.round(400*light)+' 个。':'');
        }else result.textContent=view.notes[i];
      };
      return button;
    });
    group.append(result);
    host.before(group);
    buttons[0].click();
  }
  function show(id){
    const root=document.getElementById('practice');
    if(!root)return;
    const item=entries.find(v=>v.id===id)||recent||entries[0];
    if(location.hash.startsWith('#practice')){
      recent=item;
      try{sessionStorage.setItem('river.photo.exercise',item.id)}catch{}
      document.title=item.title+' · 光影实验室';
    }
    if(root.dataset.current===item.id){progress();return}
    const changing=!!root.dataset.current;
    root.dataset.current=item.id;
    const index=entries.indexOf(item),chapter=chapters.find(v=>v.id===item.lab);
    const next=entries[(index+1)%entries.length];
    const list=entries.filter(v=>v.group===item.group);
    const href=v=>'href="'+hash(v)+'"';
    const lines=[['为什么这样拍',item.why],['改动一个条件',item.change],['自己试一遍',item.exercise],['怎么判断',item.check]];
    root.innerHTML=`<div class="wrap">
      <header class="field-head"><h2>外拍练习</h2><span id="field-count">共 ${entries.length} 题</span></header>
      <div class="field-groups" aria-label="练习分类">${Object.entries(groups).map(([key,title])=>
        '<a '+href(entries.find(v=>v.group===key))+(item.group===key?' aria-current="true"':'')+'><small>'+key+'</small>'+title+'</a>').join('')}</div>
      <div class="field-desk">
        <div class="field-list" aria-label="${groups[item.group]}">${list.map((v,i)=>
          '<a '+href(v)+' data-field-id="'+v.id+'"'+(v===item?' aria-current="page"':'')+'><small>'+number(i)+'</small>'+v.title+'</a>').join('')}
        </div>
        <label class="field-select">换一道练习<select aria-label="换一道练习">${list.map(v=>'<option value="'+v.id+'" '+(v===item?'selected':'')+'>'+v.title+'</option>').join('')}</select></label>
        <article class="field-lesson">
          <div class="field-kicker">${groups[item.group]}　 /　${number(index)}　·　${item.title}</div>
          <p class="field-scene">${item.scene}</p><h3>${item.problem}</h3>
          ${lines.map(([heading,text],i)=>'<section><h4>'+heading+'</h4><p>'+text+'</p>'+
             (i===1?'<a class="field-lab" href="#'+chapter.id+'">完整实验　·　'+chapter.label+'　↗</a>':'')+'</section>').join('')}
          <div data-river-lesson="${item.title} · ${item.problem}" data-river-path="${hash(item)}"></div>
          <a class="field-next" ${href(next)}><b>接着试　·　${next.title} →</b><span>${next.scene}${next.problem}</span></a>
        </article>
      </div></div>`;
    const first=root.querySelector('.field-lesson section');
    compareHere(item.id,first,window.RiverFieldView?.mount(item,first));
    root.querySelector('select').onchange=e=>{location.hash='practice/'+e.target.value};
    if(changing&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      root.querySelector('.field-lesson').animate?.([{opacity:.25,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'});
    }
    progress();
  }
  return {show,related};
})();
