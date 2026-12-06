const assert=require('node:assert/strict');
const S=require('../study-state.js'),math=require('../math-engine.js');
class Storage {
  constructor(data={}){this.data=new Map(Object.entries(data));this.failKey=null;}
  getItem(k){return this.data.get(k)??null;}
  setItem(k,v){if(k===this.failKey){this.failKey=null;throw Error('quota');}this.data.set(k,v);}
  removeItem(k){if(k===this.failKey){this.failKey=null;throw Error('quota');}this.data.delete(k);}
}
const backup=courses=>({format:'integral-lab-backup',version:2,courses});
const p=(id,draft)=>({version:1,currentId:id,records:{[id]:{draft,note:'my notes',attempts:1,errorTags:['sign']}}});
const fixture={};
for(const c of S.courses){
  const id=S.banks[c].practice[0],eid=Object.keys(S.banks[c].exams)[0],qid=S.banks[c].exams[eid][0];
  const exam={deadline:123456,startedAt:456,answers:{[qid]:c==='cse121'?{value:'answer',result:false}:'1'},submitted:false};
  fixture[c]=c==='cse121'?{practice:{practice:{[id]:{value:'code',hints:1}},exams:{[eid]:exam},review:{[id]:'retry'}}}:{practice:p(id,c),exams:{[eid]:exam},selected:eid};
}
const all=backup(fixture),store=new Storage({unrelated:'keep'});
S.apply(store,S.parse(JSON.stringify(all)),'replace');
assert.deepEqual(S.snapshot(store).courses,fixture);
assert.equal(store.getItem('unrelated'),'keep');
assert.equal(new Set(Object.values(S.keys).flatMap(Object.values)).size,10);
const id=S.banks.math125.practice[0],id2=S.banks.math125.practice[1],key=S.keys.math125.practice;
const before124=store.getItem(S.keys.math124.practice);
const imported=backup({math125:{practice:{version:1,records:{[id]:{draft:'incoming'},[id2]:{draft:'fresh'}}}}});
let local=JSON.parse(store.getItem(key));local.records[id2]={draft:'',attempts:0,hints:0,feedback:null};store.setItem(key,JSON.stringify(local));
S.apply(store,imported);
local=JSON.parse(store.getItem(key));assert.equal(local.records[id].draft,'math125');assert.equal(local.records[id2].draft,'fresh');
assert.equal(store.getItem(S.keys.math124.practice),before124);
assert.equal(JSON.parse(store.getItem(S.keys.math125.exams)).midterm2.deadline,123456);
S.apply(store,imported,'replace');assert.equal(JSON.parse(store.getItem(key)).records[id].draft,'incoming');assert.equal(store.getItem(S.keys.math125.exams),null);assert.equal(store.getItem(S.keys.math125.selected),null);
assert.deepEqual(S.parse(JSON.stringify(p(id,'legacy'))).courses.math125.practice.records,p(id,'legacy').records);
const unchanged=JSON.stringify([...store.data]);
for(const bad of [backup({math125:{practice:p('m124-1','wrong course')}}),backup({unknown:{}}),JSON.parse('{"format":"integral-lab-backup","version":2,"courses":{"__proto__":{}}}')]){
  assert.throws(()=>S.apply(store,bad));assert.equal(JSON.stringify([...store.data]),unchanged);
}
assert.throws(()=>S.parse('{broken'));assert.throws(()=>S.parse('x'.repeat(8000001)));
const rollback=new Storage();S.apply(rollback,all,'replace');const original=JSON.stringify([...rollback.data]);rollback.failKey=S.keys.math125.exams;
assert.throws(()=>S.apply(rollback,imported,'replace'),/storage-failed/);assert.equal(JSON.stringify([...rollback.data]),original);
const q={integrand:'2*x',answer:'x^2'};
assert.deepEqual(S.diagnose(q,'-x^2',{ok:false},math),['sign']);
assert.deepEqual(S.diagnose(q,'2*x^2',{ok:false},math),['coefficient']);
assert.deepEqual(S.diagnose(q,'x^2',{ok:true},math),[]);
assert.deepEqual(S.diagnose(q,'x^3',{ok:false},math),['unclassified']);
assert.deepEqual(S.diagnose({type:'value',answer:'3'},'-3',{ok:false},math),['sign']);
assert.deepEqual(S.diagnose(q,'sqrt(',{invalid:true},math),['format']);
// Two independent review rounds; duplicate submits, reloads, hints, and mistakes.
let retry={draft:'wrong',attempts:0,hints:0,solution:false};
S.recordAttempt(retry,{ok:false});assert.equal(retry.needsReview,true);
S.startRound(retry);S.recordAttempt(retry,{ok:true});
assert.equal(retry.independentStreak,1);assert.equal(retry.mastered,false);
S.recordAttempt(retry,{ok:true});assert.equal(retry.independentStreak,1);
retry=JSON.parse(JSON.stringify(retry));S.recordAttempt(retry,{ok:true});assert.equal(retry.independentStreak,1);
S.startRound(retry);S.recordAttempt(retry,{ok:true});assert.equal(retry.mastered,true);assert.equal(retry.needsReview,false);
S.markReview(retry);assert.equal(retry.independentStreak,0);assert.equal(retry.mastered,false);
S.startRound(retry);S.recordAttempt(retry,{ok:true});S.startRound(retry);retry.hints=1;S.recordAttempt(retry,{ok:true});assert.equal(retry.independentStreak,0);
S.startRound(retry);S.recordAttempt(retry,{ok:true});S.startRound(retry);S.recordAttempt(retry,{ok:false});assert.equal(retry.independentStreak,0);
const legacy={mastered:true,needsReview:false,attempts:4,correct:2,hints:0,solution:false};S.recordAttempt(legacy,{ok:true});assert.equal(legacy.mastered,true);
const fresh={attempts:0,hints:0,solution:false};S.recordAttempt(fresh,{ok:true});assert.equal(fresh.mastered,true);
S.markReview(retry);S.startRound(retry);S.recordAttempt(retry,{ok:true});
assert.equal(S.parse(JSON.stringify(backup({math125:{practice:{version:1,records:{[id]:retry}}}}))).courses.math125.practice.records[id].independentStreak,1);
const fs=require('node:fs'),vm=require('node:vm'),context={window:{StudyState:S},document:{documentElement:{lang:'en'},addEventListener(){}}};
context.window.LabData={topics:[{id:'parts',name:'Integration by parts'}]};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../study-tools.js'),'utf8'),context);
const report=context.window.StudyTools.examReport('math125',{id:'midterm2',minutes:50,questions:[{number:'1a',points:4},{number:'1a',points:6}]},[{answer:'1',correct:true},{answer:'',correct:false}],{startedAt:0,deadline:3000000,finishedAt:60000});
assert.match(report,/4\/10 \(40%\)/);assert.match(report,/1\/2/);assert.match(report,/§7.1/);
console.log('PASS: four-course backups, isolation, merge/replace, legacy imports, validation, rollback, diagnosis, and chapter scores');
