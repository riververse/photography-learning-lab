/* 作品拆解和自由取景都引用站内的原比例照片。坐标以整幅图左上角为原点，
 * 视觉焦点和动线是教学读法，光源箭头是对画面明暗的推断，均不写入原照片。 */
const RiverCompose=(()=>{
  'use strict';
  const studies={
    teton:{
      title:'三座山，先看到哪一座？',ratio:'1950 / 1300',point:[51,22],subject:'主峰的亮面',
      path:'M8 40 Q13 25 24 42 L34 36 45 22 51 16',ray:'M73 8 L56 20',
      focus:'主峰的岩面最亮，尖顶又高出两侧。眯起眼看，冷蓝天空和深色山脚把橘色峰顶托了出来。',
      line:'从左侧亮峰沿山脊下到鞍部，再顺斜坡爬向主峰。左峰较小，仍能给中央峰顶一个高度参照。',
      light:'右侧暖亮的岩面和左下方的阴影把山峰分成几块。箭头示意侧光投向亮面的方向，试着遮住阴影看体积感还剩多少。',
      task:'让主峰比左右两座更突出，同时留住一侧山脊。山顶上方留多少天空才不会显得局促？',
      choices:[
        ['群峰并列',1,.5,.5,'左右两侧都有低一些的山峰，衬得主峰更高。原片保留了阴暗的山脚，画面沉稳，峰顶的岩纹也就没那么突出。'],
        ['只看晨光',1.9,.515,.265,'保留峰顶上方的蓝天，裁掉山脚和两翼。现在可以看清亮面与阴影的交界，代价是失去相邻山峰的尺度参照。']
      ],practice:'weight',next:'视觉重心'
    },
    lake:{
      title:'倒影值得留一半画面吗？',ratio:'1280 / 592',point:[56,30],subject:'湖心上方的山峰',
      path:'M8 27 Q24 16 32 43 L55 26 74 24 84 32',ray:'M81 12 L61 33',
      focus:'右上方的天空很亮，山尖却靠轮廓留住目光。顺着山尖向下看，水面里还有一座颠倒的小山。',
      line:'山脊由左向右起伏，到右边被深色岸线收住。再看下半幅，倒影把这条线折回来，画面因此更静。',
      light:'右方天空偏亮，近岸背向亮处呈黑色，湖面又映出天空的颜色。箭头只表示亮处与山影的相对方向。',
      task:'先让岸线平分画面，再只留一点倒影。哪一版更像平静的清晨？哪一版更像远行的途中？',
      choices:[
        ['上下呼应',1,.5,.5,'原片的岸线横穿中央，山体和倒影的比重接近。眼睛来回核对两边的形状，容易停下来。'],
        ['岸线下移',1.65,.58,.34,'上半幅得到更多空间，倒影不再完整。山脊变得醒目，湖面只留下一条交代环境的线。']
      ],practice:'symmetry',next:'对称构图'
    },
    range:{
      title:'云占了大半幅，山还醒目吗？',ratio:'1950 / 1266',point:[46,82],subject:'云下的亮峰',
      path:'M17 18 Q49 22 34 55 T46 82',ray:'M11 68 L37 81',
      focus:'最亮的暖色落在下方雪山，蓝紫云层面积虽大，边缘却比山尖松散。把山放小，也能靠色差让人看到它。',
      line:'视线可沿粉色云团斜向下，穿过蓝色空隙，在细密的山脊上停住。天空是引子，雪峰是落点。',
      light:'左边山肩上有一道金色亮带，地面仍在阴影里。这里用箭头示意晨光照亮山肩的位置，云层会改变局部的明暗。',
      task:'让人先看到天色，再注意到下面的山。试试裁去上方的粉云，看看画面还能不能传达清晨的空气感。',
      choices:[
        ['等一片云',1,.5,.5,'原片把山压在底部，给天空留出大片空间。山尖很小，但几处暖光足以让它从冷色里跳出来。'],
        ['走近山脚',2.1,.45,.76,'高处云团退出画面，山脊和前景树木变得更大。山的形状更清楚，辽阔感也减弱了。']
      ],practice:'space',next:'留白'
    },
    sunset:{
      title:'留多少黑，暮色才有纵深？',ratio:'1280 / 853',point:[36,43],subject:'山谷缺口',
      path:'M91 33 Q73 44 59 46 T35 48',ray:'M36 22 L36 41',
      focus:'最亮的天光藏在山谷缺口。上方蓝紫色的云和近处几乎全黑的森林，让那一小块天空显得更亮。',
      line:'右上方的树尖像一排由高到低的台阶，沿它走向左下方，就会在远山交叠的位置遇见亮光。',
      light:'光从山后透过云层，树木向着镜头的一面很暗。箭头指向天光集中的区域，云层遮挡下无法据此精确定位太阳。',
      task:'用右侧树林给远山做前景。分别保留、去掉底部的黑色，比较压迫感和安静感来自哪里。',
      choices:[
        ['林中望远',1,.5,.5,'原片的暗部几乎占据下半幅。黑色树影挡在眼前，远处的天光显得更远，气氛也更凝重。'],
        ['留一线山影',1.83,.39,.29,'裁掉底部大片黑色，薄薄的山影留在画面下缘。天空更开阔，层层树林带来的纵深却减少了。']
      ],practice:'layers',next:'前景与背景'
    },
    bee:{
      title:'一朵花里，怎样看见一只蜂？',ratio:'1280 / 853',point:[53,42],subject:'蜂身',
      path:'M6 6 L34 48 Q41 41 52 42',ray:'M71 11 L60 33',
      focus:'橙色花瓣面积最大，蜂身却有密集的深浅条纹。先看颜色，再看纹理，细节能把视线从花瓣带到蜂身上。',
      line:'左上角的绿茎斜向花心。保留一段可以引导目光，留得太长又可能让左上角变成新的视觉中心。',
      light:'右侧花瓣上有亮斑，蜂背也有细小反光。箭头指向亮面，柔和的环境光让暗部仍留有细节。',
      task:'试着让观众第一眼就认出蜂身。移动画面，留意切断哪片花瓣会破坏花朵轮廓。',
      choices:[
        ['花与来客',1,.5,.5,'原片保留花朵的外形和斜向绿茎。蜂是画面中的发现，观众还能看见它停在哪里。'],
        ['纹理特写',2.34,.516,.44,'围着蜂身保留一圈橙色花瓣，排除周围绿茎。条纹一眼就能看清，花朵原本的大小和形状却难以判断。']
      ],practice:'macro',next:'微距摄影'
    }
  };
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  /** 以照片中心在原图中的比例及放大倍数描述取景。可视面积始终在原图内，
   * 位置不绑定像素，屏幕旋转和设备宽度变化都能复用同一范围。 */
  function crop(z=1,x=.5,y=.5){
    z=clamp(z,1,2.6);
    const pad=.5/z;
    return {z,x:clamp(x,pad,1-pad),y:clamp(y,pad,1-pad)};
  }
  function shift({x,y,z}){
    return `translate(${50-x*100*z}%,${50-y*100*z}%) scale(${z})`;
  }
  function locate(box,point){
    return point.map((coord,i)=>50+(coord-100*(i?box.y:box.x))*box.z);
  }
  function comment(box,s){
    const [x,y]=locate(box,s.point);
    if(x<0||y<0||x>100||y>100)return `${s.subject}已经离开画面。如果还想把它作为主角，先缩小一点，再把它移回边框内。`;
    if(Math.min(x,y,100-x,100-y)<8)return `${s.subject}靠近边缘。试着多留一点空间，比较逼仄和舒展两种感受。`;
    const horizontal=x<40?'左侧':x>60?'右侧':'中间';
    const vertical=y<40?'偏上':y>60?'偏下':'居中';
    return `${s.subject}在画面${horizontal}，高度${vertical}。${box.z>1.65?'主体占比更大。回看原片，有什么能交代环境的线索被裁掉了？':'还留着不少环境。遮住一侧，再比较第一眼停留的位置。'}`;
  }
  const layers=[['focus','视觉中心'],['line','观看动线'],['light','光线方向']];
  const drafts=new Map();
  /** 按当前作品一次性挂载。指针监听器只绑定舞台，离开路由时不会继续接收事件。 */
  function mount(main,requested){
    const id=Object.hasOwn(studies,requested)?requested:'teton';
    const s=studies[id],p=prints[id],keys=Object.keys(studies);
    const source=`assets/${id}.webp`;
    const $=name=>main.querySelector('#compose-'+name);
    const sample=(title,desc,box,index)=>`<figure>
      <div class="crop-view"><img src="${source}" alt="${p.name} · ${title}" style="transform:${shift(box)}"></div>
      <h3>${title}</h3><p>${desc}</p>
      ${index!==undefined?`<button data-ref="${index}">试用这个裁法 ↗</button>`:''}
    </figure>`;
    let box=drafts.get(id)||crop(1.12,.5,.5),layer='focus',drag;
    document.documentElement.dataset.theme='dark';
    document.title=`${s.title} · 作品拆解 · 光影实验室`;
    main.innerHTML=`<section class="compose wrap" style="--photo-ratio:${s.ratio}">
      <div class="backrail"><a href="#courses">← 全部课程</a><span>作品拆解　0${keys.indexOf(id)+1} / 05</span><a href="#frame">构图课 →</a></div>
      <div class="compose-head"><h1>${s.title}</h1>
        <div class="compose-prints" aria-label="切换作品">${keys.map(key=>`<a data-print="${key}" href="#compose/${key}" ${key===id?'aria-current="page"':''} title="${prints[key].name}"><img src="assets/${key}-small.webp" alt="${prints[key].name}"></a>`).join('')}</div>
      </div>
      <div class="compose-bench">
        <figure>
          <div id="compose-stage" class="crop-view" tabindex="0" role="group" aria-label="拖动照片改变取景，也可用方向键移动照片" aria-describedby="compose-help">
            <div id="compose-surface">
              <img src="${source}" alt="${p.alt}" draggable="false">
              <i id="compose-focus" style="left:${s.point[0]}%;top:${s.point[1]}%"></i>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <defs><marker id="compose-arrow" markerUnits="userSpaceOnUse" markerWidth="3" markerHeight="4" orient="auto" refX="2.8" refY="2"><path fill="#ffe0a5" d="M0 0L3 2 0 4 .6 2Z"/></marker></defs>
                <path id="compose-line" d="${s.path}" pathLength="1"/>
                <path id="compose-light" d="${s.ray}" pathLength="1"/>
              </svg>
            </div>
            <div id="compose-grid" hidden></div>
          </div>
          <figcaption><a href="${p.url}" target="_blank" rel="noreferrer">${p.name} · ${p.author} ↗</a><span>${p.mm}　${p.f}　${p.shutter}　ISO ${p.iso}</span></figcaption>
        </figure>
        <div class="compose-side">
          <div class="compose-layers" role="group" aria-label="读片提示，再点一次隐藏">${layers.map(([key,label])=>`<button data-layer="${key}">${label}</button>`).join('')}</div>
          <p id="compose-reading" aria-live="polite"></p>
          <div class="compose-crop">
            <div class="compose-tools"><label for="compose-zoom">裁剪取景</label><button id="compose-thirds" aria-pressed="false">三分线</button><button id="compose-reset">↺ 原片</button></div>
            <div class="compose-row"><input type="range" min="1" max="2.6" step=".01" id="compose-zoom"><output for="compose-zoom" id="compose-size"></output></div>
            <p id="compose-help">拖动照片或按方向键平移。再点已选提示可隐藏标记。</p>
            <p class="compose-task">${s.task}</p>
            <button id="compose-compare" aria-controls="compose-pair" aria-expanded="false">对照两种取景 <span>↓</span></button>
          </div>
        </div>
      </div>
      <section id="compose-pair" tabindex="-1" hidden>
        <h2>同一张底片，三种选择</h2>
        <div class="compose-takes">
          ${sample('你的取景',comment(box,s),box)}
          ${s.choices.map(([name,z,x,y,desc],n)=>sample(name,desc,crop(z,x,y),n)).join('')}
        </div>
        <button id="compose-again">↑　回去再裁一次</button>
      </section>
      <div class="compose-foot">
        <p>读片提示是对画面的解读，光线方向由明暗推测。对比图使用同一原片裁剪，机位与曝光均未改变。</p>
        <a href="#practice/${s.practice}">外拍练习　·　${s.next} →</a>
      </div>
      <div data-river-lesson="作品拆解 · ${s.title}" data-river-path="#compose/${id}"></div>
    </section>`;
    const stage=$('stage'),surface=$('surface'),zoom=$('zoom'),pair=$('pair');
    const overlay=()=>{
      for(const [key] of layers){
        $(key).style.display=layer===key?'':'none';
        main.querySelector(`[data-layer="${key}"]`).setAttribute('aria-pressed',String(layer===key));
      }
      $('reading').textContent=s[layer]||'先看三秒，记住第一眼停留的位置。再打开提示，看看找到的是不是同一处。';
    };
    function refresh(){
      drafts.set(id,box);
      surface.style.transform=shift(box);
      zoom.value=box.z;
      $('size').textContent=box.z.toFixed(2)+'×';
      zoom.setAttribute('aria-valuetext',`放大 ${box.z.toFixed(2)} 倍，保留原片面积的 ${Math.round(100/box.z**2)}%`);
      const first=pair.querySelector('figure');
      first.querySelector('img').style.transform=shift(box);
      first.querySelector('p').textContent=comment(box,s);
    }
    main.querySelectorAll('[data-layer]').forEach(btn=>btn.onclick=()=>{
      layer=layer===btn.dataset.layer?'':btn.dataset.layer;
      overlay();
    });
    $('thirds').onclick=e=>{
      $('grid').hidden=!$('grid').hidden;
      e.currentTarget.setAttribute('aria-pressed',String(!$('grid').hidden));
    };
    zoom.oninput=()=>{box=crop(Number(zoom.value),box.x,box.y);refresh()};
    $('reset').onclick=()=>{box=crop();layer='';overlay();$('grid').hidden=true;$('thirds').setAttribute('aria-pressed','false');refresh()};
    // 一次拖动只跟随一个指针。位移除以放大倍数还原成原片坐标，松手、取消、失去捕获都结束手势。
    stage.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      stage.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,box};
    };
    stage.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const b=drag.box;
      box=crop(b.z,b.x-(e.clientX-drag.x)/stage.clientWidth/b.z,b.y-(e.clientY-drag.y)/stage.clientHeight/b.z);
      refresh();
    };
    stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
    stage.onkeydown=e=>{
      const step=(e.shiftKey ? .08 : .02)/box.z;
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      box=crop(box.z,box.x+({ArrowLeft:step,ArrowRight:-step}[e.key]||0),box.y+({ArrowUp:step,ArrowDown:-step}[e.key]||0));
      refresh();
    };
    const moveTo=el=>{
      el.focus({preventScroll:true});
      el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    };
    $('compare').onclick=e=>{
      pair.hidden=!pair.hidden;
      e.currentTarget.setAttribute('aria-expanded',String(!pair.hidden));
      e.currentTarget.innerHTML=pair.hidden?'对照两种取景 <span>↓</span>':'收起对照 <span>↑</span>';
      if(!pair.hidden)moveTo(pair);
    };
    $('again').onclick=()=>moveTo(stage);
    pair.querySelectorAll('[data-ref]').forEach(btn=>btn.onclick=()=>{
      const [,z,x,y]=s.choices[btn.dataset.ref];
      box=crop(z,x,y);layer='';overlay();refresh();moveTo(stage);
    });
    overlay();refresh();
  }
  return {mount,studies,crop,locate,comment};
})();
