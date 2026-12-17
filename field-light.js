/* 光线练习的原创示意图。每组保持同一机位下的画面尺寸，方便切换时盯住同一处细节。
 * 颜色、阴影长度用于定性比较，不能据此反推拍摄参数。每层都可独立嵌入 640 × 320 取景框。 */
window.RiverLights=(()=>{
  'use strict';
  const repeat=(count,fn)=>Array.from({length:count},(_,n)=>fn(n)).join('');
  const stops=colors=>colors.map((c,n)=>`<stop offset="${n/(colors.length-1)}" stop-color="#${c}"/>`).join('');
  const linear=(id,colors,down=false)=>`<linearGradient id="${id}" ${down?'x2="0" y2="1"':''}>${stops(colors)}</linearGradient>`;
  const radial=(id,colors,x=.5,y=.5,r=.7)=>`<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops(colors)}</radialGradient>`;
  const blur=(id,n)=>`<filter id="${id}" x="-70%" y="-120%" width="240%" height="340%"><feGaussianBlur stdDeviation="${n}"/></filter>`;
  const bg=fill=>`<rect width="640" height="320" fill="${fill}"/>`;
  const oval=(x,y,w,h,color,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}" ${extra}/>`;

  // 同一练习的底片和变体会叠放；给每组渐变和滤镜加上题号及图层号，避免交叉引用。
  function scene(key,labels,notes,render){
    return {labels,notes,draw:i=>render(i).replaceAll('@',`rv-light-${key}-${i}-`)};
  }

  const direction=scene('glass',['顺光','侧光','逆光'],[
    '光从身后打过来，杯身正面均匀。盯住字母 R 的边缘，再切到侧光。',
    '光从左侧擦过，凸起笔画的右边多了一道小影子。它让人看出字有厚度。',
    '换个角度，让窗户出现在杯后。杯沿透亮，正面的字却难辨了。拍轮廓可以利用这个反差。'
  ],i=>{
    const glass=[['796b59','d3bf9a','e5d8bd','c2b191','736855'],['efdca9','f8e3b3','ae9574','5b5045','353939'],['fff9d6','917249','453d39','886342','fff1b9']][i];
    const text=(x,y,color)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" letter-spacing="4" font-size="29" font-weight="bold" fill="${color}">RIVER</text>`;
    return `<defs>${linear('@cup',glass)}${linear('@window',[['716958','988b71','736754'],['fff1cf','c0a57d','453f38'],['b19776','fff6ca','b9986d']][i])}${blur('@soft',7)}</defs>
      ${bg('url(#@window)')}
      <g opacity=".13" filter="url(#@soft)">${repeat(16,n=>`<path d="M${40*n} 0l12 220" stroke="white" stroke-width="13"/>`)}</g>
      <path d="M0 213H640V320H0Z" fill="${['#c4a07c','#b28e67','#9d7952'][i]}"/>
      ${oval([320,428,320][i],[233,252,292][i],[90,171,96][i],[23,18,47][i],'#342d26','opacity=".52" filter="url(#@soft)"')}
      <path d="M215 65Q216 135 239 251C244 282 396 282 401 251Q424 135 425 65Z" fill="url(#@cup)" stroke="${i===2?'#fff6ce':'#645e53'}" stroke-width="3"/>
      ${oval(320,65,105,22,'url(#@cup)','stroke="#fff5d4" stroke-width="4"')}
      ${oval(320,66,96,16,'#392e23','opacity=".47"')}
      <path d="M232 87Q233 136 250 227M406 86Q402 149 393 197M248 245Q313 269 392 245" fill="none" stroke="#fff7d7" stroke-width="8" opacity="${i===0?.35:.69}"/>
      ${text(i===1?325:321,173,i===2?'#443b36':'#837057')}
      ${text(320,171,['#f7eacf','#fff2c9','#735d49'][i])}`;
  });

  const softness=scene('egg',['台灯直照','白墙反光'],[
    '沿着蛋壳往右看。影子尽头的深灰很快变成白纸，像画了一道线。',
    '灯打在白墙上，整片墙都能照到鸡蛋。影子远端渐渐变浅，贴着蛋底的那一小块仍然很深。'
  ],i=>`<defs>${linear('@paper',['fffdf4','f1eada','e5dece'])}
      ${radial('@shell',i?['fffef4','f8e5c7','cba988','84654f']:['fffef5','fce9ca','e4bb8e','845d43','49372e'],.24,.27,.83)}
      ${blur('@edge',i?17:1)}${blur('@base',4)}</defs>
    ${bg('url(#@paper)')}
    <g transform="rotate(-7 250 230)">${oval(366,230,167,31,'#524442',`opacity="${i?.5:.75}" filter="url(#@edge)"`)}</g>
    ${oval(242,241,61,13,'#504034','filter="url(#@base)"')}
    <path d="M242 48C193 48 162 130 162 175C162 273 320 273 320 175C320 128 287 48 242 48Z" fill="url(#@shell)"/>`);

  const golden=scene('bench',['太阳还高','太阳渐低','接近日落'],[
    '从左侧椅腿开始，沿着影子往右数。现在它还没跨过两块砖。',
    '太阳低了，同一根椅腿的影子伸得更远。看两张椅子之间还剩多少亮地。',
    '颜色更暖，左边的影子已经越过第二张椅子的左腿。想保留两片影子间的亮地，可以回看上一张。'
  ],i=>{
    const reach=[48,135,257][i];
    function bench(x){
      return `<g transform="translate(${x} 0)">
        <path fill="none" stroke="#374042" stroke-width="8" d="M18 224V87M130 224V87M28 191V231M140 191V231"/>
        ${repeat(4,n=>`<rect y="${89+20*n}" width="150" height="17" rx="3" fill="url(#@wood)"/>`)}
        <path d="M-2 175H150L166 189H14Z" fill="#efb36e"/><path d="M14 189H166V198H14Z" fill="#784531"/></g>`;
    }
    function shadow(x){
      return `<g transform="translate(${x} 0)" stroke="#493c45" fill="none">
        ${[18,130].map(k=>`<path stroke-width="7" d="M${k} 224l${reach} 50M${k+10} 231l${reach*.33} 14"/>`).join('')}
        ${repeat(4,n=>`<path stroke-width="5" d="M${reach*(1-.14*n)} ${274-7*n}h150"/>`)}
        <path stroke-width="11" d="M${reach*.33+12} 245h150"/></g>`;
    }
    return `<defs>${linear('@wood',['ffe2a0','bb7037','844329'],true)}${linear('@floor',[['ebe2d4','d5c2a2'],['ffe1ac','d9aa77'],['ffc27a','ce794b']][i],true)}</defs>
      ${bg('url(#@floor)')}
      <path d="M0 0H640V138H0Z" fill="#4b5548"/>${repeat(23,n=>oval(n*31,105+(n*19)%25,45,40,n%3?'#657252':'#8c8d58'))}
      <path d="M0 141H640V154H0Z" fill="#a19b80"/>
      <path d="${repeat(12,n=>`M${n*60} 154v166`)}${repeat(4,n=>`M0 ${158+52*n}H640`)}" fill="none" stroke="#796348" opacity=".48"/>
      <g opacity=".61">${shadow(62)}${shadow(400)}</g>${bench(62)}${bench(400)}`;
  });

  const blue=scene('cafe',['灯刚亮','还有暮光','天黑了'],[
    '窗灯亮了，天边也很亮。先看招牌，再记住屋顶的轮廓。',
    '灯光从蓝色里跳出来，屋顶和天空仍能分开。招牌没调亮，变暗的是周围的天。',
    '招牌仍然醒目，屋脊却快和天空融在一起。想同时留下两处细节，试着早几分钟拍。'
  ],i=>`<defs>${linear('@sky',[['87b7d9','fad1a9'],['163368','548ec7'],['0e1826','1c2634']][i],true)}
      ${linear('@shop',['f49e43','ffdc91','b06034'],true)}${blur('@glow',7)}</defs>
    ${bg('url(#@sky)')}
    <path d="M0 135H75V105H126V172H520V123H574V98H640V320H0Z" fill="#182638" opacity=".64"/>
    <path d="M110 320V139L319 62L530 139V320Z" fill="${['#71605b','#394353','#232f3b'][i]}"/>
    <path d="M89 151L319 64L551 151M437 113V68" stroke="#172332" stroke-width="20" fill="none"/>
    <rect x="221" y="123" width="198" height="49" rx="3" fill="#192837"/>
    <g fill="#ffdb8a" font-family="serif" font-weight="bold" font-size="31" letter-spacing="8" text-anchor="middle">
      <text x="324" y="158" filter="url(#@glow)">河畔书店</text><text x="324" y="158">河畔书店</text></g>
    ${repeat(5,n=>`<rect x="${146+n*71}" y="191" width="64" height="118" fill="url(#@shop)" stroke="#1e2933" stroke-width="6"/>
      <path d="M${146+n*71} 226h63" stroke="#1e2933" stroke-width="5"/>`)}
    ${repeat(4,n=>`<path d="M${155+n*71+(n>1?71:0)} 299V266h13v33m4 0v-24h10v24m16 0l-8-28" stroke="#472f29" fill="#472f29" stroke-width="6"/>`)}
    <path d="M0 307H640V320H0Z" fill="#16202b"/>`);

  const temperature=scene('dish',['偏冷','接近中性','偏暖'],[
    '同一束光下，灰卡和碟沿都透蓝。两者一起变色，先考虑整张照片的白平衡。',
    '灰卡接近不带颜色的灰，碟沿也回到白色。记住这版，再试试保留暖意。',
    '白平衡设得更暖，灰卡也带了黄。想还原瓷色和想留下灯下的气氛，可能会选不同的版本。'
  ],i=>`<defs>${linear('@table',['70584a','ad8566'])}${radial('@dish',['faf9f4','edeae5','c4beb5','f4f3f0','fffefa'],.45,.48,.52)}${blur('@shadow',9)}</defs>
    ${bg('url(#@table)')}
    <path d="${repeat(7,n=>`M0 ${n*51}h640`)}" stroke="#55382c" opacity=".35" stroke-width="3"/>
    ${oval(253,172,133,132,'#32221c','filter="url(#@shadow)"')}${oval(240,159,133,133,'url(#@dish)')}
    ${oval(240,159,124,124,'none','stroke="#c2bcb0" stroke-width="2"')}
    <g transform="rotate(9 480 160)"><rect x="419" y="85" width="122" height="160" fill="#503626" filter="url(#@shadow)"/>
      <rect x="414" y="77" width="122" height="160" fill="#858585" stroke="#303030" stroke-width="5"/></g>
    <g opacity=".31">${i===1?'':bg(i?'#ffab2d':'#3589ec')}</g>`);

  const contrast=scene('teapot',['不补光','白纸稍远','白纸靠近'],[
    '光从左边来。壶嘴有一线反光，右边壶腹却接近黑色，横纹很难分辨。',
    '在右边放一张白纸，把窗光反射回来。看右侧横纹，再看左边壶嘴的亮线有没有变。',
    '白纸靠近后，右侧纹路更清楚，明暗反差也变小。回到上一张，比较你更喜欢哪一版的弧度。'
  ],i=>`<defs>${linear('@wall',['e9d1ae','775e50'])}${linear('@clay',['c7915a','895239','482d26','21191b',['151214','50382d','987059'][i]])}
      ${linear('@rib',['b98052','583423','35221b',['161314','886049','bc9172'][i]])}${blur('@under',6)}</defs>
    ${bg('url(#@wall)')}<path d="M0 224H640V320H0Z" fill="#bc9471"/>
    ${oval(377,257,184,19,'#644231','filter="url(#@under)"')}
    <path d="M406 132C546 34 533 246 415 223" stroke="${['#1c1516','#432d25','#75503b'][i]}" fill="none" stroke-width="26"/>
    <path d="M238 159Q182 166 153 101L119 96Q155 196 223 216Z" fill="#895134"/>
    <path d="M123 99Q163 102 181 138" stroke="#f5d8a2" stroke-width="7" fill="none"/>
    <path d="M256 101C194 117 162 222 261 256H385C480 217 447 116 388 101Z" fill="url(#@clay)"/>
    <path d="${repeat(7,n=>`M${209+Math.pow(n-3,2)*1.4} ${143+n*13}q${114-Math.pow(n-3,2)*1.4} 23 ${228-Math.pow(n-3,2)*2.8} 0`)}" stroke="url(#@rib)" fill="none" stroke-width="3"/>
    ${oval(322,101,89,15,'#301a14')}
    <path d="M234 98Q322 23 410 98Q322 121 234 98Z" fill="url(#@clay)"/>${oval(322,58,20,15,'url(#@clay)')}`);

  const indoors=scene('shirt',['窗光和台灯','只留窗光','窗光加白卡'],[
    '先看两只袖口。左边偏蓝，右边偏黄，一次调色很难同时照顾两边。',
    '关掉台灯，黄色消失了。右袖少了一束光，比左袖暗得多。',
    '白卡把同一束窗光送回右侧。两边袖口的亮度更接近，再看看右边领口的针脚。'
  ],i=>`<defs>${linear('@desk',['a48c75','614a39'])}
      ${linear('@fabric',[['b0cdf0','e9e6d8','ffbb65'],['eef6ff','c2c6c9','727679'],['eef6ff','dedfe1','d5d9dc']][i])}
      ${blur('@drop',6)}</defs>
    ${bg('url(#@desk)')}
    <g transform="translate(6 9)" opacity=".45" filter="url(#@drop)"><path d="M84 206L220 62H420L555 206L503 242L425 158V288H215V158L139 244Z"/></g>
    <path d="M80 203L210 64L274 45H366L430 64L560 203L504 249L423 160V285Q320 305 217 285V160L136 249Z" fill="url(#@fabric)"/>
    <g stroke="#4e5358" fill="none" opacity=".45" stroke-width="2"><path d="M105 176l56 47M535 176l-56 47M310 100V292M330 100V292M217 160L210 64M423 160L430 64"/>
      <path d="M358 130H406V171L382 186L358 171Z" stroke-dasharray="4 3"/></g>
    <path d="M268 40H372L320 109Z" fill="#68717b"/>
    <path d="M268 40L320 102L274 116L246 57ZM372 40L320 102L366 116L394 57Z" fill="url(#@fabric)" stroke="#858990" stroke-width="2"/>
    <path d="M252 59L276 110L309 100M388 59L364 110L331 100" fill="none" stroke="#6f747b" stroke-width="2.5" stroke-dasharray="5 4"/>
    ${repeat(5,n=>oval(320,123+n*36,5,5,'#f8f8fa','stroke="#9a9893" stroke-width="2"'))}`);

  return {direction,softness,golden,blue,temperature,contrast,indoors};
})();
