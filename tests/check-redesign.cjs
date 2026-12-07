// Optional DOM integration checks; LINKEDOM_PATH can point to an external dev install.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const {parseHTML}=require(process.env.LINKEDOM_PATH||'linkedom');
const root=path.resolve(__dirname,'..');
for(const lang of ['', 'en/'])for(const width of [1440,375]){
 const html=fs.readFileSync(path.join(root,lang,'index.html'),'utf8'),{window}=parseHTML(html),d=window.document,store=new Map();
 window.katex=require(path.join(root,'vendor/katex.min.js'));window.scrollY=0;window.scrollTo=()=>{};window.matchMedia=()=>({matches:width>860});
 window.HTMLElement.prototype.focus=function(){};window.HTMLElement.prototype.scrollIntoView=function(){};window.HTMLElement.prototype.setSelectionRange=function(a,b){this.selectionStart=a;this.selectionEnd=b;};
 window.HTMLElement.prototype.showModal=function(){this.setAttribute('open','');};window.HTMLElement.prototype.close=function(){this.removeAttribute('open');this.dispatchEvent(new window.Event('close'));};
 Object.defineProperty(window.HTMLElement.prototype,'open',{get(){return this.hasAttribute('open');},set(v){v?this.setAttribute('open',''):this.removeAttribute('open');},configurable:true});
 Object.defineProperty(window.HTMLSelectElement.prototype,'value',{get(){return [...this.querySelectorAll('option')].find(o=>o.hasAttribute('selected'))?.getAttribute('value')||this.querySelector('option')?.getAttribute('value');},set(v){this.querySelectorAll('option').forEach(o=>o.getAttribute('value')===v?o.setAttribute('selected',''):o.removeAttribute('selected'));},configurable:true});
 const c={window,document:d,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},location:{hash:'',pathname:'/'+lang},Event:window.Event,console,URL,Blob,setTimeout,clearTimeout,setInterval:()=>1,clearInterval:()=>{},confirm:()=>true};vm.createContext(c);
 for(const el of d.querySelectorAll('script[src]')){
  const src=el.getAttribute('src').split('?')[0];if(/language|page-views|formula-display|vendor|messages/.test(src))continue;
  vm.runInContext(fs.readFileSync(path.join(root,lang,src),'utf8'),c,{filename:lang+src});
  for(const key of ['StudyBanks','StudyState','StudyTools','MathLab','LabData','FinalData','MidtermProblems','ExamData'])if(window[key])c[key]=window[key];
 }
 d.dispatchEvent(new window.Event('DOMContentLoaded'));
 assert.equal(d.querySelectorAll('.section-item').length,4);assert.equal(d.querySelectorAll('.section-item[aria-current="page"]').length,1);
 assert.ok(d.querySelector('#courses-panel a[href="math124.html"]'));assert.ok(d.querySelector('#courses-panel a[href="math126.html"]'));assert.equal(d.querySelectorAll('#courses-panel [aria-disabled]').length,0);
 assert.equal(d.querySelector('#total-count').textContent,'61');assert.ok(d.querySelector('#study-export-direct'));assert.ok(d.querySelector('#drawer-export'));assert.equal(d.querySelector('#hint-drawer').open,false);
 const chip=d.querySelector('[data-insert]'),answer=d.querySelector('#answer'),example=chip.dataset.insert;answer.selectionStart=0;answer.selectionEnd=0;chip.click();assert.equal(answer.value,example,'an example inserts once');
 vm.runInContext("selectProblem('p1');rec('p1').draft='-999';submit();",c);assert.equal(d.querySelector('#review-count').textContent,'1');assert.equal(d.querySelectorAll('#result-actions button').length,3);
 d.querySelector('[data-action="retry"]').click();assert.equal(d.querySelector('#answer').value,'');
 vm.runInContext("rec('p1').draft=problems.find(p=>p.id==='p1').answer;submit();submit();if(rec('p1').independentStreak!==1||rec('p1').mastered)throw Error('duplicate checks advanced mastery');",c);
 d.querySelector('#retry-btn').click();vm.runInContext("rec('p1').draft=problems.find(p=>p.id==='p1').answer;submit();if(!rec('p1').mastered)throw Error('second round did not master');",c);
 d.querySelector('[data-method-open]').click();d.querySelector('#study-guide-card').click();assert.equal(d.querySelector('.study-method-focus').id,'method-parts');assert.ok(d.querySelector('.study-method-focus math'));
 d.querySelector('#study-return-problem').click();d.querySelector('#hint-btn').click();d.querySelector('#hint-btn').click();assert.equal(d.querySelector('#solution').hidden,false);
 vm.runInContext("navigate('review');",c);assert.ok(d.querySelector('#study-error-filter'));
 vm.runInContext("navigate('exams');",c);d.querySelector('#start-exam').click();d.querySelector('#submit-exam').click();assert.ok(d.querySelector('.study-exam-report'));
 d.querySelector('#nav-toggle').click();assert.equal(d.querySelector('#drawer').open,true);d.querySelector('#drawer-close').click();assert.equal(d.querySelector('#nav-toggle').getAttribute('aria-expanded'),'false');
 assert.equal([...store.keys()].some(k=>k.startsWith('uw-math124')||k.startsWith('uw-math126')),false);
 console.log('PASS redesign DOM:',lang||'zh',width,'branch');
}
for(const file of ['math124.html','math126.html','cse.html','review124.html','review126.html','stewart-review.html','chapters.html'])for(const lang of ['', 'en/'])assert.doesNotMatch(fs.readFileSync(path.join(root,lang,file),'utf8'),/math125-redesign\.css/);
console.log('PASS: redesign styles are loaded only by MATH 125');
