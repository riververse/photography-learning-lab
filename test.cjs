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
const updates=JSON.parse(load('updates.json'));
assert.equal(load('field-index.json').replace(/\r\n/g,'\n'),require('./build-index.cjs'),'请先运行 node build-index.cjs 更新外拍练习搜索目录');
assert.equal(updates.length,6);
assert.equal(chapters.length,updates.length);
assert.equal(new Set(chapters.map(x=>x.id)).size,chapters.length);
for(const [i,item] of chapters.entries()){
  const record=updates[i];
  assert.equal(item.id,record.id);assert.equal('#'+item.id,record.href);assert.equal(item.headline,record.title);
  assert(item.read.length>=4&&item.quiz[1][item.quiz[2]]&&item.task&&item.limits&&item.tip);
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
