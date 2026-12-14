// 总站只读取这份公开题目索引，不加载课程脚本，也没有浏览器里保存的进度。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function catalog(){
  const context={window:{}};
  for(const name of ['lessons.js','field-basics.js','field-scenes.js']){
    vm.runInNewContext(fs.readFileSync(path.join(__dirname,name),'utf8'),context);
  }
  return context.window.RiverField.map(({id,title,problem,scene})=>({id,title:title+' · '+problem,keywords:scene}));
}
const data=JSON.stringify(catalog(),null,2)+'\n';
if(require.main===module)fs.writeFileSync(path.join(__dirname,'field-index.json'),data);
module.exports=data;
