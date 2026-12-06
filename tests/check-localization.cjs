const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const pub = path.resolve(__dirname,'..');
function load(folder, file) {
  const context={window:{},module:{exports:{}},console};
  vm.runInNewContext(fs.readFileSync(path.join(pub,folder,file),'utf8'),context);
  return {window:context.window,exports:context.module.exports};
}
let questions=0;
for (const file of ['problems.js','final-data.js','midterm-data.js','exam-data.js','math124-data.js','math126-data.js','cse-data.js']) {
  const zh=load('',file),en=load('en',file);
  function compare(a,b,key='') {
    if (a == null || typeof a !== 'object') {
      // These fields drive grading and mathematical questions, rather than prose.
      if (['id','answer','expr','a','b','topic','type','signature','snippet','points','minutes','number','initial','target','tolerance'].includes(key))assert.equal(b,a,file+' '+key);
      return;
    }
    if ('answer' in a) questions++;
    assert.equal(Array.isArray(a),Array.isArray(b));
    assert.deepEqual(Object.keys(b),Object.keys(a),file+' object keys');
    for(const name of Object.keys(a))compare(a[name],b[name],Array.isArray(a)?key:name);
  }
  compare(zh,en);
}
for(const file of fs.readdirSync(path.join(pub,'en'))) {
  const source=fs.readFileSync(path.join(pub,'en',file),'utf8');
  assert.ok(!/ZXQ[MI]\d/.test(source),file+' unresolved translation placeholder');
  if(file.endsWith('.js'))new vm.Script(source,{filename:file});
  if(!file.endsWith('.html'))continue;
  assert.match(source,/<html lang="en">/);
  assert.match(source,/src="\.\.\/language.js"/);
  assert.match(source,/src="messages.js"/);
  for(const match of source.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const ref=match[1];if(/^(?:https?:|data:|mailto:|tel:)/.test(ref))continue;
    const url=new URL(ref,'https://lab.test/en/'+file);
    let local=path.join(pub,url.pathname);
    if(url.pathname.endsWith('/'))local=path.join(local,'index.html');
    assert.ok(fs.existsSync(local),file+' missing asset '+ref);
  }
}
const formulas=require('../formula-display.js');
const pieces=formulas.scan('First, integrate x^2 + 1 with respect to x.');
assert.ok(pieces.some(p=>p.math==='x^2 + 1'));
assert.equal(pieces.map(p=>p.math??p.text).join(''),'First, integrate x^2 + 1 with respect to x.');
function selectLanguage(href, saved, browserLanguage='en-US',scriptPath='/language.js') {
  const url=new URL(href);let redirect,assigned,button;
  const events={};const attrs={};
  const context={window:{},URL,navigator:{language:browserLanguage},location:{href:url.href,replace:v=>redirect=v,assign:v=>assigned=v},
    localStorage:{getItem:()=>{if(saved instanceof Error)throw saved;return saved;},setItem:()=>{}},
    MutationObserver:class {observe(){}},
    document:{currentScript:{src:new URL(href).origin+scriptPath},documentElement:{},body:{},addEventListener:(name,fn)=>events[name]=fn,querySelectorAll:()=>[],
      querySelector:()=>({append:v=>button=v}),createElement:()=>({setAttribute:(k,v)=>attrs[k]=v})}};
  vm.runInNewContext(fs.readFileSync(path.join(pub,'language.js'),'utf8'),context);
  return {redirect, mount(){events.DOMContentLoaded();}, toggle(){button.onclick();return assigned;}};
}
assert.equal(new URL(selectLanguage('https://lab.test/review124.html#ch-3',null).redirect).pathname,'/en/review124.html');
assert.equal(selectLanguage('https://lab.test/?lang=zh','en').redirect,undefined);
assert.equal(selectLanguage('https://lab.test/',null,'zh-CN').redirect,undefined);
const blocked=selectLanguage('https://lab.test/en/cse.html?lang=en#exams/cq1',new Error('storage blocked'));
assert.equal(blocked.redirect,undefined);blocked.mount();
const switched=new URL(blocked.toggle());
assert.equal(switched.pathname,'/cse.html');assert.equal(switched.hash,'#exams/cq1');assert.equal(switched.searchParams.get('lang'),'zh');
const project=selectLanguage('https://lab.test/uw-math125-integral-lab/en/review126.html?lang=en#ch-14',null,'en-US','/uw-math125-integral-lab/language.js');
assert.equal(project.redirect,undefined);project.mount();const projectToggle=new URL(project.toggle());assert.equal(projectToggle.pathname,'/uw-math125-integral-lab/review126.html');assert.equal(projectToggle.hash,'#ch-14');
console.log(`${questions} localized question records preserve grading fields; English scripts, links, and formula/prose boundaries passed.`);
