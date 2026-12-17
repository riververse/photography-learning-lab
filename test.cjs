// 不依赖浏览器的课程结构和光学模型回归测试。可在部署前通过 node test.cjs 执行。
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const model=require('./optics.js');
const load=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const {chapters,prints}=vm.runInNewContext(load('lessons.js')+';({chapters,prints});');
const {RiverField:exercises}=vm.runInNewContext(['lessons.js','field-basics.js','field-scenes.js'].map(load).join('\n')+'; window',{window:{}});
assert.deepEqual([...('ABCDE')].map(group=>exercises.filter(e=>e.group===group).length),[9,8,8,7,6]);
assert.equal(new Set(exercises.map(e=>e.id)).size,38);
for(const item of exercises){
  assert.match(item.id,/^[\w-]+$/);
  for(const field of ['title','scene','problem','why','change','exercise','check'])assert(item[field].trim().length>=2,item.id+' 缺少 '+field);
  assert(chapters.some(ch=>ch.id===item.lab),item.id+' 缺少对应取景器');
}
console.log('通过 38 道外拍练习的场景、判断标准和实验关联检查。');
// 与浏览器共用画面定义，确保新增题目拥有完整状态和对应说明。
const modules=['field-layout.js','field-light.js','field-shoot.js','field-view.js'];
const views=vm.runInNewContext(modules.map(load).join('\n')+';window.RiverFieldView',{window:{},PhotoMath:model});
const calculators={aperture:2,motion:3,noise:3,triangle:3,angle:2,focal:2};
for(const {id} of exercises){
  const spec=views.scene(id);
  assert(spec,id+' 缺少画面');
  const count=calculators[id]||spec.labels.length;
  assert(count>=2,id+' 缺少对照');
  if(!calculators[id])assert.equal(spec.notes.length,count,id+' 缺少观察提示');
  if(spec.file){
    assert(prints[spec.file]?.url,id+' 缺少实拍出处');
    assert.equal((spec.ev||spec.warm||spec.zoom||spec.pos).length,count,id+' 缺少取景参数');
  }else{
    const drawings=Array.from({length:count},(_,i)=>spec.draw(i));
    assert.equal(new Set(drawings).size,count,id+' 画面没有变化');
    for(const svg of drawings)assert.doesNotMatch(svg,/undefined|NaN|Infinity/,id+' 图形参数异常');
  }
}
console.log('通过外拍图解、样片来源、对照状态和观察提示检查。');
const updates=JSON.parse(load('updates.json'));
assert.equal(load('field-index.json').replace(/\r\n/g,'\n'),require('./build-index.cjs'),'请先运行 node build-index.cjs 更新外拍练习搜索目录');
assert.equal(chapters.length,6);
assert.equal(updates.length,chapters.length+1);
assert.equal(updates[0].href,'#compose');
assert.equal(new Set(chapters.map(x=>x.id)).size,chapters.length);
for(const [i,item] of chapters.entries()){
  const record=updates.find(row=>row.id===item.id);
  assert.equal(item.id,record.id);assert.equal('#'+item.id,record.href);assert.equal(item.headline,record.title);
  assert(item.read.length>=4&&item.quiz[1][item.quiz[2]]&&item.task&&item.limits&&item.tip);
  assert(item.before?.length>24, item.id+' 缺少动手前的场景和概念解释');
  assert(prints[item.photo]?.author&&prints[item.photo].url.startsWith('https://commons.wikimedia.org/'));
}
for(const name of Object.keys(prints)){
  for(const suffix of ['','-small']){
    const file=path.join(__dirname,'assets',name+suffix+'.webp');
    const bytes=fs.readFileSync(file);
    assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length>400);
  }
}
assert.equal(model.gain(4,250,100),1);
assert.equal(model.gain(8,125,200),1);
assert(Math.abs(model.gain(5.6,125,100)-1)<.03);
assert.equal(model.angle(75,36),model.angle(50,24));
assert(Math.abs(model.angle(24,36)-73.74)<.01);
for(const f of [35,50,135,200,300,400])for(const n of [2.8,4,8,13,22])for(const d of [1,3,8,10]){
  const [near,far]=model.depth(f,n,d);
  assert(near>0&&near<d&&far>d);
  const [closer,further]=model.depth(f,n*2,d);assert(closer<near&&further>=far);
}
assert.equal(model.depth(35,22,10)[1],Infinity);
for(let i=0;i<256;i++)assert.equal(model.encode(model.decode[i]),i);
console.log('通过六课目录、五件作品、曝光、视角、景深与颜色编码检查。');

// 核验原片坐标、参考取景和越界反馈。相同坐标在各终端都应指向同一处细节。
const {studies,crop,locate,comment}=vm.runInNewContext(load('compose.js')+';RiverCompose');
assert.deepEqual(Object.keys(studies).sort(),Object.keys(prints).sort());
for(const [id,s] of Object.entries(studies)){
  assert(exercises.some(entry=>entry.id===s.practice));
  const bytes=fs.readFileSync(path.join(__dirname,'assets',id+'.webp'));
  // 五个现有 WebP 都是有损 VP8 编码，宽高字段位于 26、28 字节。
  assert.equal(bytes.toString('ascii',12,16),'VP8 ');
  assert.equal(s.ratio,bytes.readUInt16LE(26)+' / '+bytes.readUInt16LE(28));
  assert.equal(s.choices.length,2);
  for(const key of ['focus','line','light','task'])assert(s[key].length>16);
  for(const [,z,x,y,desc] of s.choices){
    const box=crop(z,x,y);
    assert(locate(box,s.point).every(v=>v>=0&&v<=100),id+' 参考取景丢失主体');
    assert(desc.length>20);
  }
}
for(const z of [.6,1,1.12,2,2.6,4])for(const x of [-1,0,.5,1,2]){
  const b=crop(z,x,1-x);
  assert(b.z>=1&&b.z<=2.6);
  for(const v of [b.x,b.y])assert(v>=.5/b.z&&v<=1-.5/b.z);
}
assert.match(comment(crop(2.6,.5,1),studies.teton),/离开画面/);
assert.match(comment(crop(),studies.teton),/偏上/);
console.log('通过五幅作品的坐标、十组取景、图层文案和外拍跳转检查。');
