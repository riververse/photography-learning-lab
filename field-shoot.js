/* 实战练习的取景图。draw(0 / 1) 返回同一场景两种拍法的 SVG 内部元素。
 * 图中只强调要观察的差别，不模拟特定镜头的成像。两幅画会同时存在，
 * 渐变、遮罩和滤镜各用独立编号，以免前后画面互相借用。 */
window.RiverShoots = (() => {
  'use strict';
  const repeat = (n, make) => Array.from({length:n}, (_,i)=>make(i)).join('');
  const stops = colors => colors.map((c,i)=>
    `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('');
  const light = (id, ...colors) => `<linearGradient id="${id}">${stops(colors)}</linearGradient>`;
  const glow = (id, ...colors) => `<radialGradient id="${id}" cx="30%" cy="25%" r="80%">${stops(colors)}</radialGradient>`;
  const blur = (id, radius) => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${radius}"/></filter>`;
  const back = color => `<rect width="640" height="320" fill="${color}"/>`;

  // 用眼睛作固定参照。后退裁切后眼距不变，鼻翼与耳廓的相对大小才方便比较。
  function portrait(i) {
    const key='face'+i;
    return `<defs>
      ${light(key+'wall','#fff7db','#ecc59b','#6a6961','#3d5351')}
      ${glow(key+'skin','#ffe3bb','#ecad82','#bf684f')}
      ${light(key+'hair','#754231','#33232a','#251e25')}
      ${blur(key+'soft',7)}
    </defs>
    ${back('url(#'+key+'wall)')}
    <g filter="url(#${key}soft)">
      <path fill="#fff8dd" d="M0 0H172V320H0Z"/>
      <path stroke="#dfba94" stroke-width="13" d="M70 0V320M0 111H175"/>
      <circle cx="540" cy="78" r="35" fill="#fce3b8" opacity=".25"/>
      <circle cx="500" cy="205" r="22" fill="#ffa567" opacity=".32"/>
      <path fill="#293d34" d="M640 302Q500 230 497 310Q519 254 577 254Q505 160 606 208Q589 67 659 72Z"/>
    </g>
    <path fill="url(#${key}hair)" d="M206 261Q226 228 220 141Q208 18 310 14Q434 12 420 161Q415 220 445 273Z"/>
    <path fill="#ba6a4c" d="M284 188H356L367 253L400 270L320 318L240 270L274 253Z"/>
    <path fill="#9a4a38" d="M283 204L359 205L362 232Q321 255 279 240Z"/>
    <path fill="#124a4a" d="M274 249Q322 302 367 249Q493 272 502 325H141Q157 272 274 249"/>
    <path fill="none" stroke="#91b59c" stroke-width="4" d="M248 257Q319 328 393 257"/>
    ${[1,-1].map(side=>`<g transform="translate(320 134) scale(${side} 1)">
      <ellipse cx="${i?91:77}" cy="5" rx="17" ry="26" fill="#dc906e"/>
      <path d="M${i?99:85} -6q-9 -12 -12 8t7 11" fill="none" stroke="#a95949" stroke-width="4"/>
    </g>`).join('')}
    <g transform="translate(320 0) scale(${i?1.03:.96} 1)">
      <path fill="url(#${key}skin)" d="M-87 99C-87 19 87 14 87 99Q86 173 56 199Q18 234 0 232Q-24 232 -60 196Q-91 164 -87 99"/>
    </g>
    <path fill="url(#${key}hair)" d="M227 128Q202 36 305 24Q403 12 410 118Q379 84 353 53Q318 96 253 82L236 135Z"/>
    <path fill="none" stroke="#d89360" stroke-width="2.3" d="M222 125Q197 14 311 16M231 85Q305 93 339 49" opacity=".72"/>
    ${[1,-1].map(side=>`<g transform="translate(320 128) scale(${side} 1)">
      <path d="M18 -18Q39 -34 65 -20Q49 -24 22 -13Z" fill="#482727"/>
      <path d="M20 0Q39 -14 59 -2Q39 12 20 0" fill="#fff2d7"/>
      <circle cx="39" r="7.5" fill="#4b2920"/><circle cx="39" r="4" fill="#261f22"/>
      <circle cx="36" cy="-3" r="1.9" fill="white"/>
      <path d="M20 0Q39 -15 62 -4" fill="none" stroke="#482529" stroke-width="3"/>
    </g>`).join('')}
    <g transform="translate(320 155) scale(${i?1:1.33} ${i?1:1.16})">
      <path fill="#b9674c" d="M6 -29Q9 -2 18 3Q18 10 5 11Q-5 17 -16 7Q5 5 4 -2Z"/>
      <path d="M-16 6q3 -5 8 0M9 6q3 -5 7 -1" stroke="#994930" stroke-width="2.5" fill="none"/>
    </g>
    <path d="M292 185Q308 184 314 181L320 183L326 181L348 185Q318 209 292 185" fill="#ae4a42"/>
    <path d="M294 186Q320 192 346 186" fill="none" stroke="#7b3832" stroke-width="2"/>`;
  }

  // 纸标签不随黑卡变化。卡纸留在取景框外，右侧只画玻璃映出的窄暗线。
  function still(i) {
    const key='flask'+i;
    return `<defs>
      ${light(key+'glass','#e6e5dc','#fff','#f8f7f0','#fff','#efeee6','#fff')}
      ${light(key+'lid','#805c32','#edd09b','#af834d','#7d532d')}
      ${light(key+'label','#d1b88b','#fff2ce','#ecd5a0')}
      ${blur(key+'soft',6)}
    </defs>
    ${back('#fffefa')}
    <ellipse cx="362" cy="286" rx="130" ry="10" fill="#a29079" opacity=".24" filter="url(#${key}soft)"/>
    <path fill="url(#${key}glass)" stroke="#edece6" d="M292 53H348V94C348 119 393 117 393 163V266Q393 286 373 286H267Q247 286 247 266V163C247 117 292 119 292 94Z"/>
    <path d="M300 60L300 99Q300 113 282 122M259 165V265Q260 277 276 277H366" fill="none" stroke="#fff" stroke-width="6"/>
    <path d="M343 59V95C343 124 387 119 387 163V263Q387 280 370 281" stroke="${i?'#484a43':'#f1f1eb'}" stroke-width="5" fill="none"/>
    <path d="M338 64V97C338 129 381 124 381 162V260" stroke="#deddd5" stroke-width="2" fill="none"/>
    <ellipse cx="320" cy="279" rx="66" ry="6" fill="none" stroke="#d4d3c9" stroke-width="3"/>
    <rect x="287" y="35" width="66" height="24" rx="5" fill="url(#${key}lid)"/>
    ${repeat(15,j=>`<path d="M${292+4*j} 39v14" stroke="#76532a" opacity=".4"/>`)}
    <rect x="259" y="153" width="122" height="95" rx="2" fill="url(#${key}label)"/>
    <path fill="#22534a" d="M310 184Q275 184 295 168Q305 166 310 184M314 182Q307 161 340 164Q331 182 314 182"/>
    <circle cx="337" cy="181" r="9" fill="#db713a"/>
    <text x="320" y="216" fill="#244d42" font-size="23" font-family="serif" text-anchor="middle" letter-spacing="3">青 柚</text>
    <path d="M285 229H355" stroke="#8c764c" stroke-width="2"/>`;
  }

  // 斜拍时先压缩桌面，再单独绘制垂直切面，保留盘子宽度和配菜位置。
  function food(i) {
    const key='plate'+i, scale=i ? 0.7 : 1;
    return `<defs>
      ${light(key+'oak','#eac197','#c48b67','#925b3c')}
      ${glow(key+'crumb','#fff1c5','#f0b761','#cb7334')}
      ${glow(key+'china','#fff9e8','#f8f0dc','#caaa81')}
      ${blur(key+'shadow',7)}
    </defs>
    ${back('url(#'+key+'oak)')}
    <path d="M0 40L208 0L289 320H0Z" fill="#59837a"/>
    ${repeat(14,j=>`<path d="M${j*16-40} 0l80 320" stroke="#ecf4d5" opacity=".3" stroke-width="2"/>`)}
    <g transform="translate(320 160) scale(1 ${scale})">
      <ellipse cx="15" cy="15" rx="152" ry="148" fill="#693618" opacity=".65" filter="url(#${key}shadow)"/>
      <circle r="151" fill="url(#${key}china)" stroke="#fff8ea" stroke-width="5"/>
      <circle r="127" fill="#f9efd9" stroke="#ba9b70" stroke-width="2"/>
      ${repeat(3,j=>`<g transform="translate(${59+j*21} ${-65+j*35}) rotate(${-22+j*18})">
        <circle r="30" fill="#fff1bc" stroke="#cb6f27" stroke-width="3"/>
        <circle r="25" fill="#ffac36"/>
        ${repeat(8,k=>`<path d="M0 0v25" transform="rotate(${45*k})" stroke="#ffe9ac" stroke-width="2.5"/>`)}
      </g>`)}
      ${repeat(4,j=>`<circle cx="${53+j*15}" cy="${72-j%2*18}" r="11" fill="#35374c" stroke="#606580" stroke-width="3"/>`)}
      <path d="M-99 62L-21 -92L62 62Z" fill="#9d623c" filter="url(#${key}shadow)"/>
    </g>
    <g transform="translate(301 ${i?202:212}) scale(1 ${i?0.88:1})">
      ${i?`<rect x="-85" y="-94" width="170" height="94" fill="#af572d" rx="9"/>
      <rect x="-82" y="-21" width="164" height="17" fill="#ffc670" rx="5"/>
      <path d="M-89 -28L-74 -43L-35 -32L-2 -40L46 -34L90 -43L77 -19L50 -25L16 -19L-19 -27L-57 -20Z" fill="#62862f"/>
      <rect x="-82" y="-57" width="164" height="22" fill="#fff8df" rx="10"/>
      <ellipse cx="-22" cy="-46" rx="29" ry="11" fill="#ffa322"/>
      <rect x="-83" y="-68" width="166" height="12" rx="6" fill="#be3b2d"/>
      <rect x="-82" y="-91" width="164" height="20" fill="#ffd481" rx="5"/>`:''}
      <g transform="translate(0 ${i?-93:0}) scale(1 ${scale})">
        <path d="M-80 0Q-89 -1 -83 -12L-6 -148Q0 -160 7 -148L84 -12Q90 0 80 0Z" fill="url(#${key}crumb)" stroke="#a35328" stroke-width="6"/>
        ${repeat(33,j=>`<ellipse cx="${Math.sin(j*4)*j*1.93}" cy="${-133+j*3.8}" rx="3" ry="2" fill="#a25020" opacity=".35"/>`)}
      </g>
    </g>`;
  }

  function street(i) {
    const key='road'+i;
    return `<defs>${light(key,'#ffdfab','#f1bd80','#d78753')}</defs>
    ${back('url(#'+key+')')}
    <path d="M0 0H328L193 266H0Z" fill="#374955"/>
    <path d="M0 236H640V266H0Z" fill="#5e3728" opacity=".29"/>
    <path d="M0 266H640V320H0Z" fill="#bd9777"/>
    <path d="M0 266H193L98 320H0Z" fill="#414756"/>
    <path d="M0 297H640M87 266L36 320M281 266L268 320M454 266L489 320M580 266L635 320" fill="none" stroke="#403d3a" stroke-width="2" opacity=".35"/>
    <path d="M159 265V58" stroke="#c3b8a5" stroke-width="8"/>
    <rect x="89" y="55" width="129" height="48" fill="#216363" stroke="#e3e0c3" stroke-width="4" rx="4"/>
    <path d="M113 80H194L177 68M194 80L177 91" fill="none" stroke="white" stroke-width="6"/>
    <g transform="translate(${i?350:171} 0)">
      <path d="M-43 276L-229 320H-115L54 276Z" fill="#38353b" opacity=".55"/>
      <path d="M0 183L-18 231L-49 267M-8 184L25 231L42 272" stroke="#202a37" stroke-width="22" fill="none" stroke-linejoin="round"/>
      <path d="M-54 261L-36 273L-30 284L-44 282L-62 270ZM30 268H50L64 279H32Z" fill="#fff3d6"/>
      <path d="M-9 88L-9 117H12V99L21 97L22 77Z" fill="#aa5840"/>
      <path d="M-11 104Q-38 68 -5 59Q21 56 24 77L9 79L5 94Z" fill="#2c252a"/>
      <path d="M12 112L29 148L50 142" fill="none" stroke="#923429" stroke-width="14" stroke-linejoin="round"/>
      <path d="M-15 103L11 106Q28 128 26 186L-35 191Q-28 126 -15 103Z" fill="#e45b30"/>
      <path d="M-8 118L-28 151L-52 159" stroke="#b63926" fill="none" stroke-width="16" stroke-linejoin="round"/>
      <path d="M-25 108L12 167" stroke="#362e2c" stroke-width="4"/>
      <rect x="-6" y="154" width="33" height="24" rx="5" fill="#e9c091"/>
    </g>`;
  }

  // 斜拍只让近侧失焦。把清晰与模糊画面连续过渡，避免把失焦画成一道硬边。
  function macro(i) {
    const key='coin'+i;
    return `<defs>
      ${light(key+'table','#90644b','#52372d','#352726')}
      ${light(key+'bronze','#b5753e','#ffdf8f','#dc9a49','#ffe2a4','#bf8140')}
      ${blur(key+'blur',4)}
      <linearGradient id="${key}focus" x2="0%" y2="100%">${stops(['white','white','black','black'])}</linearGradient>
      <mask id="${key}mask"><rect x="-150" y="-150" width="300" height="300" fill="url(#${key}focus)"/></mask>
      <g id="${key}detail" fill="#855328" stroke="#885326">
        <circle r="142" fill="url(#${key}bronze)" stroke-width="6"/>
        ${repeat(100,j=>`<path d="M0 -138v8" stroke-width="2.6" transform="rotate(${3.6*j})"/>`)}
        <circle r="86" stroke-width="4" fill="none"/>
        <path d="M-73 23L-27 -41L-4 -13L21 -57L72 23ZM-66 34H66L32 42H-24Z"/>
        <path d="M-14 -3L21 -57L39 -30L21 -38Z" fill="#ffda8d" stroke="none"/>
        ${repeat(16,j=>`<text transform="rotate(${22.5*j})" y="-99" text-anchor="middle" font-family="serif" font-size="28" font-weight="bold">${j%10}</text>`)}
      </g>
    </defs>
    ${back('url(#'+key+'table)')}
    <g transform="translate(320 158) scale(1 ${i?1:0.8})">
      <circle cy="9" r="146" fill="#301f17"/>
      ${i?'':`<use href="#${key}detail" filter="url(#${key}blur)"/>`}
      <use href="#${key}detail" ${i?'':`mask="url(#${key}mask)"`}/>
    </g>`;
  }

  return {
    portrait:{labels:['一臂远','两臂远再裁切'],notes:['先记住两眼的间距，再看鼻翼有多宽、耳廓露出多少。','眼距保持相同，鼻翼显得窄些，耳朵露得更多。透视变化来自后退。'],draw:portrait},
    still:{labels:['只放白背景','右侧加黑卡'],notes:['顺着瓶盖右边往下看，玻璃和白背景几乎融在一起。','玻璃映出一条深色弧线。对照标签，检查暗线有没有遮住字。'],draw:still},
    food:{labels:['正上方','斜上方约 45°'],notes:['能数出几片橙子吗？再试试辨认面包下面夹了什么。','盘子看起来扁了。沿切面从上往下看，番茄、鸡蛋和菜叶都露出来了。'],draw:food},
    street:{labels:['经过路牌','走入亮区'],notes:['路牌横穿头部，深色头发也和墙影混在一起。','机位不动，等人走到亮墙前。看头部轮廓，再看右边还留了多远的路。'],draw:street},
    macro:{labels:['斜对币面','平行拍摄'],notes:['上沿的数字清楚，下沿却模糊。先判断是整枚失焦，还是只有一侧。','让手机背面与硬币平行，沿着外圈再读一遍数字，看上下是否同样清楚。'],draw:macro}
  };
})();
