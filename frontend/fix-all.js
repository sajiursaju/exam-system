const fs=require('fs');
const path=require('path');
function walk(dir){
  let out=[];
  for(const f of fs.readdirSync(dir,{withFileTypes:true})){
    const p=path.join(dir,f.name);
    if(f.isDirectory()){
      if(['node_modules','.next','.git'].includes(f.name)) continue;
      out.push(...walk(p));
    } else if(/\.(ts|tsx|js|jsx)$/.test(f.name)){
      out.push(p);
    }
  }
  return out;
}
let files=walk('frontend');
let changed=0;
for(const file of files){
  let t=fs.readFileSync(file,'utf8');
  let orig=t;
  // LABEL ONLY - URL /tutorials/ stays same
  t=t.split('Class 9-10').join('SSC (9-10)');
  t=t.split('HSC 11-12').join('HSC (11-12)');
  t=t.split('All Job Prep').join('All Job Preparation');
  t=t.split('Tutorials').join('Courses');
  t=t.split('TUTORIALS').join('COURSES');
  t=t.split('Tutorial').join('Course');
  t=t.split('tutorial').join('course');
  // FIX: /courses/ back to /tutorials/ - we keep old URL, don't break links
  t=t.split('/courses/').join('/tutorials/');
  t=t.split('"/courses"').join('"/tutorials"');
  t=t.split("'/courses'").join("'/tutorials'");
  if(t!==orig){ fs.writeFileSync(file,t); changed++; console.log('CHANGED',file); }
}
console.log('DONE - files changed:',changed);
