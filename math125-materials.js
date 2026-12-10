(() => {
'use strict';
const data=window.Math125Materials;
const group=document.getElementById('resource-group'),kind=document.getElementById('resource-kind'),search=document.getElementById('resource-search');
const results=document.getElementById('resource-results'),count=document.getElementById('resource-count');
const groups=[...new Set(data.map(r=>r.group))];
const kinds=[...new Set(data.map(r=>r.kind))];
let route='';
function option(text){const node=document.createElement('option');node.value=text;node.textContent=text;return node;}
groups.forEach(g=>group.append(option(g)));kinds.forEach(k=>kind.append(option(k)));
const params=new URLSearchParams(location.search);
// Numeric indices keep filters stable across the Chinese and English catalogs.
if(params.has('group'))group.selectedIndex=Math.min(Number(params.get('group'))||0,groups.length);
if(params.has('kind'))kind.selectedIndex=Math.min(Number(params.get('kind'))||0,kinds.length);
search.value=params.get('q')||'';route=['midterm','final','paired'].includes(params.get('route'))?params.get('route'):'';
const stats=document.getElementById('materials-stats');
stats.textContent=data.length+' 组精选资料 · '+data.reduce((n,r)=>n+1+r.solutions.length,0)+' 份 PDF · '+groups.length+' 个分类';
function matches(r){
 const q=search.value.trim().toLocaleLowerCase();
 if(group.value&&r.group!==group.value||kind.value&&r.kind!==kind.value)return false;
 if(q&&!JSON.stringify(r).toLocaleLowerCase().includes(q))return false;
 if(route==='paired'&&!r.solutions.length)return false;
 if(route==='midterm'&&!/6\.4|6\.5|7\.[1-5]/.test(r.sections))return false;
 if(route==='final'&&!([groups[4],groups[5],groups[6]].includes(r.group)||r.id==='158'||r.id==='159'))return false;
 return true;
}
function link(url,label){const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';return a;}
function render(){
 const found=data.filter(matches);results.replaceChildren();
 count.textContent='显示 '+found.length+' / '+data.length+' 组资料';
 if(!found.length){const p=document.createElement('p');p.className='no-resources';p.textContent='没有匹配的资料，请调整搜索词或重置筛选。';results.append(p);}
 groups.forEach(g=>{
  const rows=found.filter(r=>r.group===g);if(!rows.length)return;
  const section=document.createElement('section');section.className='resource-section';const h2=document.createElement('h2');h2.textContent=g;section.append(h2);
  const grid=document.createElement('div');grid.className='resource-grid';
  rows.forEach(r=>{
   const card=document.createElement('article');card.className='resource-card';
   const tag=document.createElement('span');tag.className='resource-tag';tag.textContent=r.kind+' · §'+r.sections;
   const title=document.createElement('h3');title.textContent=r.title;
   const meta=document.createElement('p');meta.textContent=r.pages+' 页 · 英文原版 PDF';
   const actions=document.createElement('div');actions.className='resource-links';actions.append(link(r.url,r.solutions.length?'题目 PDF':'打开 PDF'));
   r.solutions.forEach(s=>actions.append(link(s.url,s.label+' PDF')));
   card.append(tag,title,meta,actions);grid.append(card);
  });section.append(grid);results.append(section);
 });
 document.querySelectorAll('[data-route]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.route===route)));
 const url=new URL(location.href);['group','kind','q','route'].forEach(k=>url.searchParams.delete(k));
 if(group.selectedIndex)url.searchParams.set('group',group.selectedIndex);if(kind.selectedIndex)url.searchParams.set('kind',kind.selectedIndex);if(search.value.trim())url.searchParams.set('q',search.value.trim());if(route)url.searchParams.set('route',route);
 history.replaceState(null,'',url);
}
[group,kind].forEach(el=>el.addEventListener('change',render));search.addEventListener('input',render);
document.querySelectorAll('[data-route]').forEach(b=>b.addEventListener('click',()=>{route=route===b.dataset.route?'':b.dataset.route;render();}));
document.getElementById('resource-reset').addEventListener('click',()=>{group.selectedIndex=0;kind.selectedIndex=0;search.value='';route='';render();});render();
})();
