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
             (i===1?'<a class="field-lab" href="#'+chapter.id+'">打开实验　·　'+chapter.label+'　↗</a>':'')+'</section>').join('')}
          <div data-river-lesson="${item.title} · ${item.problem}" data-river-path="${hash(item)}"></div>
          <a class="field-next" ${href(next)}><b>接着试　·　${next.title} →</b><span>${next.scene}${next.problem}</span></a>
        </article>
      </div></div>`;
    root.querySelector('select').onchange=e=>{location.hash='practice/'+e.target.value};
    if(changing&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      root.querySelector('.field-lesson').animate?.([{opacity:.25,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'});
    }
    progress();
  }
  return {show,related};
})();
