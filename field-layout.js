/* 八组构图示意图。draw(0) 为第一张，draw(1) 为对照，返回 640 × 320
 * 取景框中的 SVG 内容。每组尽量保留相同的主体与光线，方便来回比较。 */
window.RiverLayouts=(()=>{
  'use strict';
  const repeat=(n,draw)=>Array.from({length:n},(_,k)=>draw(k)).join('');
  const grad=(id,a,b)=>`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const ground=(id,a,b)=>grad(id,a,b)+`<rect width="640" height="320" fill="url(#${id})"/>`;
  const ripples=repeat(34,j=>`<path d="M${(j*109)%640} ${(j*13)%150+5}h${13+j%6*6}" stroke="#fff7cc" stroke-width="2" opacity=".46"/>`);
  const roof=`<path fill="#283f44" d="M-76 -91Q-49 -85 0 -134Q49 -85 76 -91L58 -79H-58Z"/>
    <path fill="#cb5e35" d="M-53 -79H53V-72H-53Z"/>
    <path stroke="#663e30" stroke-width="9" d="M-47 -73V-13M47 -73V-13M-16 -73V-13M16 -73V-13"/>
    <path fill="#4c4940" d="M-63 -16H63L70 0H-70Z"/>
    <path stroke="#283f44" stroke-width="5" d="M0 -127V-145"/>
    <path stroke="#b64c27" stroke-width="4" d="M-54 -39H54M-54 -25H54"/>`;
  // 亭子位于伸入水面的平台，倒影以平台边缘为轴，远岸与平台有前后之分。
  function thirds(i){
    const shore=i?107:160;
    return ground('dawn'+i,'#c7d9d8','#fff0cd')+`
      <g transform="translate(0 ${shore})">
        <circle cx="465" cy="-63" r="32" fill="#fff2bc"/>
        <path d="M0 -46Q85 -86 216 -32T440 -25Q544 -4 640 -56V0H0" fill="#8fa9a4"/>
        <path d="M0 -22Q72 -80 175 -12Q243 -24 320 -9Q490 -55 640 -26V0H0" fill="#587879"/>
        ${grad('pond'+i,'#d2e1cf','#619897')}<rect width="640" height="235" fill="url(#pond${i})"/>
        <path d="M0 0H260L315 42H0" fill="#747359"/>
        <g transform="translate(213 42)">${roof}<g transform="scale(1 -1)" opacity=".52">${roof}</g></g>
        <g transform="translate(0 42)">${ripples}</g>
      </g>
      <path d="M213 0V320M427 0V320M0 107H640M0 213H640" stroke="#fff" opacity=".72" fill="none" stroke-dasharray="6 5" stroke-width="1.5"/>`;
  }

  // 书架从走廊两侧向远端收窄，改变近端宽度，保持取景中心在同一扇窗。
  function shelf(n,far){
    const books=['#ad6c43','#bc984f','#724535','#455853','#dbc090','#8b4e32'];
    return `<path d="M0 0H${n}L${far} 72V225L${n} 320H0" fill="#463028"/>`+
      repeat(4,j=>repeat(14,k=>{
        const x=n+(far-n)*(1-Math.pow(.89,k))/.805;
        const w=(far-n)*.134*Math.pow(.89,k);
        const bottom=78*(j+1),tip=72+38*(j+1);
        const y=bottom+(x-n)/(far-n)*(tip-bottom);
        // 近端书更高，远端书更矮。
        const height=(62-34*(x-n)/(far-n))*(1-(j+2*k)%3*.08);
        return `<rect x="${x}" y="${y-height}" width="${w}" height="${height}" fill="${books[(k+2*j)%6]}"/>`;
      })+`<path d="M${n} ${78*(j+1)}L${far} ${72+38*(j+1)}" stroke="#c79157" stroke-width="5"/>`);
  }
  function symmetry(i){
    return ground('aisle'+i,'#a37d5f','#ffdeaf')+`
      <path d="M0 320L270 222H370L640 320Z" fill="#d39f6a"/>
      <path d="M${i?320:416} 320L320 222" stroke="#8c6749" stroke-width="3"/>
      <path d="M230 320L296 222H344L410 320" fill="#ffdda0" opacity=".6"/>
      <rect x="277" y="98" width="86" height="86" fill="#fff2c5" stroke="#684435" stroke-width="6"/>
      <path d="M320 98V184M277 141H363" stroke="#9f6c4c" stroke-width="4"/>
      ${shelf(i?68:36,i?261:274)}<g transform="translate(640) scale(-1 1)">${shelf(i?68:77,i?261:202)}</g>
      <path d="M0 0H640L379 72H261" fill="#654432"/>
      <path d="M231 0H409L350 54H290Z" fill="#ffe1a3"/>
      <path d="M320 0V320" stroke="#fff" stroke-dasharray="6 5"/>`;
  }

  function lines(i){
    return ground('garden'+i,'#f9cd83','#edf3c1')+`
      <path d="M0 158Q190 44 420 139Q562 68 640 107V320H0" fill="#838d51"/>
      ${repeat(13,k=>`<circle cx="${k*57}" cy="${94+k%3*14}" r="${44+k%4*5}" fill="${['#7b742f','#bb802e','#ae9b46'][k%3]}"/>`)}
      <path d="M0 151Q210 131 640 150V320H0" fill="#94a35b"/>
      <path d="${i?'M0 344C173 182 481 258 407 163L425 163C554 273 352 209 225 344Z':'M0 344C173 182 481 258 655 164V193C550 272 368 228 225 344Z'}" fill="#f8d093" stroke="#665e39" stroke-width="4"/>
      <path d="M389 138V169M455 138V169" stroke="#302d28" stroke-width="7"/>
      <path d="M374 115H470V138H374ZM370 144H474V154H370Z" fill="#893a24"/>
      <path d="M374 115H470M370 144H474" stroke="#ffbe75" stroke-width="4"/>
      <path d="M60 160L53 0H84L79 160ZM530 172L560 0H585L549 172Z" fill="#59432c"/>`;
  }

  function framing(i){
    return ground('wall'+i,'#a6d1cb','#fff4b6')+`
      <path d="M0 229H640V320H0" fill="#dda25b"/>
      <path d="M450 225V50H590V225M500 50V72L463 96H537L500 72" stroke="#73634c" stroke-width="5" fill="none"/>
      <path d="M287 213Q313 168 242 99M300 195L325 70M300 210L352 124" stroke="#376445" stroke-width="6" fill="none"/>
      ${repeat(9,k=>`<ellipse cx="${248+(k*35)%110}" cy="${130+k*7}" rx="32" ry="12" fill="${k%2?'#497d51':'#2d6047'}" transform="rotate(${k%2?-26:35} ${248+(k*35)%110} ${130+k*7})"/>`)}
      ${[[242,99],[325,70],[352,124]].map(([x,y])=>`<g transform="translate(${x} ${y})">${repeat(7,k=>`<ellipse cy="-15" rx="10" ry="15" transform="rotate(${k*51})" fill="#d84d30"/>`)}<circle r="10" fill="#ffce57"/></g>`).join('')}
      <ellipse cx="354" cy="258" rx="101" ry="12" fill="#874d38" opacity=".6"/>
      <path d="M240 193H360L346 256H254Z" fill="#b9502c"/><path d="M233 187H367V203H233Z" fill="#ec8344"/>
      <path fill="#483529" fill-rule="evenodd" d="M0 0H640V320H0Z M${i?161:244} 24H${i?431:574}V289H${i?161:244}Z"/>
      <path stroke="#976646" stroke-width="7" fill="none" d="M${i?157:240} 289V20H${i?435:578}V289"/>`;
  }

  function space(i){
    return ground('wood'+i,'#4b7169','#152f32')+`
      <path d="M0 176L640 127V320H0" fill="#385650"/>
      <g transform="translate(${i?67:368} 100)">
        <ellipse cx="118" cy="122" rx="144" ry="11" fill="#132e31"/>
        <path d="M0 92L7 51H37L55 8Q57 1 69 1H132Q150 1 179 48L235 58Q247 62 247 97H0" fill="#ef9030"/>
        <path d="M53 48L67 12H94V48ZM104 12H133L165 48H104" fill="#173e43"/>
        <path d="M3 66H225M8 54H40" stroke="#ffd89a" stroke-width="4"/>
        <path d="M0 89H247V104H0Z" fill="#b04424"/><rect x="229" y="65" width="17" height="16" rx="5" fill="#fff2b4"/>
        ${[49,197].map(x=>`<circle cx="${x}" cy="98" r="26" fill="#192129"/><circle cx="${x}" cy="98" r="13" fill="#dfcaaa"/><circle cx="${x}" cy="98" r="6" fill="#aa7962"/>`).join('')}
      </g>`;
  }

  function layers(i){
    return ground('distance'+i,'#92c0c4','#fff7c5')+`
      <path d="M0 139L161 75L282 138L448 64L640 154V229H0" fill="#628780"/>
      <path d="M0 167Q110 83 255 163Q420 94 640 160V229H0" fill="#325f5b"/>
      <g transform="translate(${i?427:351} 95)">
        <rect width="102" height="105" fill="#f9e8cc"/>
        ${repeat(6,k=>`<rect x="${12+k%3*31}" y="${16+36*Math.floor(k/3)}" width="13" height="24" fill="#86918a"/>`)}
      </g>
      <g transform="translate(${i?302:330} 0)">
        <path d="M0 30L12 67H-12Z" fill="#ae6038"/>
        ${repeat(4,k=>`<path d="M${-21-k*3} ${61+k*35}h${42+k*6}v35h${-42-k*6}Z" fill="#f9e8cc"/><path d="M${-33-k*3} ${66+k*35}H${33+k*3}L0 ${44+k*35}Z" fill="#33484b"/><path d="M0 ${74+k*35}v13" stroke="#926147" stroke-width="8"/>`)}
      </g>
      <path d="M0 201H640V320H0" fill="#659492"/><g transform="translate(0 201)">${ripples}</g>
      <g transform="translate(${i?-222:0})" fill="#173e32">
        <path d="M0 0Q190 92 348 28" stroke="#173e32" stroke-width="15" fill="none"/>
        ${repeat(11,k=>`<ellipse rx="55" ry="21" cx="${k*33}" cy="${k%2?20:62}" transform="rotate(${k%2?-53:32} ${k*33} ${k%2?20:62})"/>`)}
      </g>`;
  }

  function weight(i){
    return ground('desk'+i,'#593321','#251816')+`
      ${repeat(12,k=>`<path d="M0 ${26*k}q116 12 326 6T641 ${26*k}" fill="none" stroke="#92522e" opacity=".28"/>`)}
      <g transform="rotate(-7 306 165)">
        <path d="M106 58H506V282H106Z" fill="#a65635"/>
        <path d="M115 51Q230 34 306 56Q404 34 498 51V266Q414 246 306 271Q216 248 115 266Z" fill="#ead0a0"/>
        <path d="M306 56V271" stroke="#9f8062" stroke-width="5"/>
        <rect x="144" y="78" width="137" height="133" fill="#729493"/>
        <circle cx="194" cy="120" r="25" fill="#ffb34e"/>
        <path d="M144 165L231 110L281 153V211H144Z" fill="#294744"/>
        <path d="M144 153L212 189L281 162V211H144Z" fill="#b55f31"/>
        ${repeat(10,k=>`<path d="M330 ${79+13*k}h${k%4===3?85:141}" stroke="#a08663" stroke-width="3"/>`)}
      </g>
      <g transform="translate(${i?'407 201':'540 31'}) rotate(16)">
        <rect y="6" width="64" height="32" rx="5" fill="#1a1110" opacity=".35"/><rect width="64" height="30" rx="5" fill="#fffbeb"/>
      </g>`;
  }

  function palette(i){
    return ground('cloth'+i,i?'#ffdbac':'#6098ba',i?'#d47a48':'#21416c')+`
      ${repeat(70,k=>`<path d="M${k*11} 0l-127 320" stroke="#fff" opacity=".05" stroke-width="4"/>`)}
      <defs><radialGradient id="fruit${i}" cx=".32" cy=".27" r=".76">
        <stop stop-color="#ffcd62"/><stop offset=".57" stop-color="#fc871c"/><stop offset="1" stop-color="#b9430b"/>
      </radialGradient></defs>
      <ellipse cx="369" cy="232" rx="132" ry="38" fill="#291926" opacity=".33"/>
      <ellipse cx="306" cy="166" rx="108" ry="98" fill="url(#fruit${i})"/>
      ${repeat(115,k=>{
        const r=Math.sqrt(k)*8.6;
        return `<circle cx="${306+r*Math.cos(k*2.4)}" cy="${166+r*Math.sin(k*2.4)}" r="1.75" fill="#9c3300" opacity=".23"/>`;
      })}
      <path d="M306 78L312 43" stroke="#66562b" stroke-width="8"/>
      <path d="M310 61Q344 2 407 48Q355 91 310 61" fill="#345634"/>
      <path d="M310 61Q341 43 395 48" fill="none" stroke="#89a958" stroke-width="3"/>`;
  }

  return {
    thirds:{draw:thirds,labels:['远岸居中','远岸在上三分线'],notes:[
      '顺着亭柱向下看，倒影的尖顶被下边缘切掉了。','镜头稍向下转。注意亭子的大小没变，水面多出一段，倒影下方也有了余地。']},
    symmetry:{draw:symmetry,labels:['偏左看窗','站回中线'],notes:[
      '窗框中心对准了虚线。再看近处，左边书架占了更多画幅。','地砖中缝和窗户中心对齐了。比较两侧书架的宽度，走廊看起来平衡了吗？']},
    lines:{draw:lines,labels:['路沿出画','路沿指向长椅'],notes:[
      '从左下角沿浅色小路往前走，视线会先穿出画面右边。','换个角度让小径在椅脚旁边拐弯。试试从同一起点出发，目光会停在哪里？']},
    framing:{draw:framing,labels:['门框切花','门框挡杂物'],notes:[
      '左边的花被挡去一半，右边还看得到衣架。','横移后，右侧门框刚好遮住衣架，左边的花也露了出来。']},
    space:{draw:space,labels:['车尾留白','车头留白'],notes:[
      '车头快碰到右边缘，大片空桌面都在身后。','车的大小和朝向都没变。把空桌面留给前方，像不像才刚上路？']},
    layers:{draw:layers,labels:['三层重叠','沿岸换机位'],notes:[
      '叶子遮住塔尖，塔的右侧轮廓也融进了白楼。','把塔和白楼分开，再让树叶移到角落。对比一下近叶和远楼各移动了多远。']},
    weight:{draw:weight,labels:['橡皮在桌角','移到浅色页边'],notes:[
      '眯起眼看，右上角的白块在深色桌面上有多显眼？','橡皮与纸页的明暗差缩小了。再看一眼，先注意到山峰插图了吗？']},
    palette:{draw:palette,labels:['蓝布','浅橙色餐垫'],notes:[
      '蓝色和橙色差别大，沿着果皮的亮边也能看清轮廓。','只换衬底。观察橘子左上和右下的边缘，哪一侧靠明暗差拉开了距离？']}
  };
})();
