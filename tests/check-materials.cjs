const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const {parseHTML}=require(process.env.LINKEDOM_PATH||'linkedom');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const catalog=JSON.parse(read('docs/math125-materials-verification.json'));
for(const prefix of ['', 'en/']){
 const {window}=parseHTML(read(prefix+'math125-materials.html'));
 const document=window.document;
 // LinkeDOM lacks select value/selectedIndex setters; emulate native selection.
 document.querySelectorAll('select').forEach(select=>{
  let selected=0;
  Object.defineProperty(select,'selectedIndex',{get:()=>selected,set:v=>{selected=v;}});
  Object.defineProperty(select,'value',{get:()=>select.querySelectorAll('option')[selected]?.value||''});
 });
 const loc={href:'https://example.com/lab/'+prefix+'math125-materials.html?lang='+(prefix?'en':'zh')};
 const context={window,document,location:loc,history:{replaceState:(_a,_b,u)=>loc.href=String(u)},URL,URLSearchParams};
 vm.createContext(context);vm.runInContext(read(prefix+'math125-materials-data.js'),context);
 const rows=window.Math125Materials;assert.equal(rows.length,63);
 const urls=rows.flatMap(r=>[r.url,...r.solutions.map(s=>s.url)]);
 assert.equal(urls.length,74);assert.equal(new Set(urls).size,74);
 for(const row of rows){assert.ok(Number.isInteger(row.pages)&&row.pages>0);for(const u of [row.url,...row.solutions.map(s=>s.url)]){
  assert.ok(u.startsWith('https://sites.math.washington.edu/~aloveles/Math125Materials/'));
  assert.ok(catalog.files.some(f=>f.url===u&&f.pages>0));
 }}
 vm.runInContext(read(prefix+'math125-materials.js'),context);
 const cards=()=>document.querySelectorAll('.resource-card');assert.equal(cards().length,63);
 document.querySelector('[data-route="paired"]').click();assert.equal(cards().length,10);
 assert.equal(document.querySelectorAll('.resource-card .resource-links a').length,21);
 document.querySelector('#resource-reset').click();assert.equal(cards().length,63);
 const input=document.querySelector('#resource-search');input.value='nonexistent-qz123';input.dispatchEvent(new window.Event('input'));assert.equal(cards().length,0);assert.ok(document.querySelector('.no-resources'));
 input.value='7.3';input.dispatchEvent(new window.Event('input'));assert.ok(cards().length>0);assert.equal(new URL(loc.href).searchParams.get('q'),'7.3');
 document.querySelector('#resource-reset').click();document.querySelector('[data-route="midterm"]').click();assert.ok(cards().length>10);assert.equal(new URL(loc.href).searchParams.get('route'),'midterm');
 document.querySelector('[data-route="final"]').click();assert.ok(cards().length>10);
 assert.ok([...document.querySelectorAll('.resource-links a')].every(a=>a.target==='_blank'&&a.rel.includes('noopener')));
 assert.ok(read(prefix+'index.html').includes('href="math125-materials.html"'));
 assert.ok(read(prefix+'stewart-review.html').includes('href="math125-materials.html"'));
 console.log('PASS materials: '+(prefix?'English':'Chinese')+' catalog, source audit, filters, search, paired solutions and navigation');
}
