(function(root){
  'use strict';
  const banks=typeof module!=='undefined'?require('./study-banks.js'):root.StudyBanks;
  const courses=['math124','math125','math126','cse121'];
  const keys=Object.fromEntries(courses.map(c=>[c,c==='cse121'?{practice:'uw-cse121-java-lab-v1'}:{practice:'uw-'+c+'-lab-v1',exams:'uw-'+c+'-exams-v1',selected:'uw-'+c+'-exams-v1-selected'}]));
  const tags=['sign','coefficient','method','bounds','domain','calculation','constant','format','unclassified','loop','index','reference','input','return','backsub','convergence'];
  const fail=code=>{throw Error(code);};
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
  function safe(v,depth=0){
    if(depth>16)fail('invalid-data');
    if(typeof v==='number'&&!Number.isFinite(v))fail('invalid-data');
    if(typeof v==='string'&&v.length>60000)fail('too-large');
    if(v&&typeof v==='object')for(const k of Object.keys(v)){if(['__proto__','prototype','constructor'].includes(k))fail('invalid-data');safe(v[k],depth+1);}
  }
  function dictionary(v,allowed,validate){if(!object(v)||Object.keys(v).some(k=>!allowed.includes(k)))fail('foreign-id');for(const [k,item]of Object.entries(v))validate(item,k);}
  function entry(v){
    if(!object(v))fail('invalid-data');
    for(const k of ['draft','note','lastAnswer','lastError','value'])if(own(v,k)&&typeof v[k]!=='string')fail('invalid-data');
    for(const k of ['attempts','correct','hints','independentStreak','reviewRound','countedRound'])if(own(v,k)&&(!Number.isInteger(v[k])||v[k]<0||v[k]>100000))fail('invalid-data');
    for(const k of ['solution','needsReview','mastered','everWrong','viewed','reviewedBefore'])if(own(v,k)&&typeof v[k]!=='boolean')fail('invalid-data');
    if(own(v,'errorTags')&&(!Array.isArray(v.errorTags)||v.errorTags.some(t=>!tags.includes(t))))fail('invalid-data');
    if(own(v,'feedback')&&v.feedback!==null&&(!object(v.feedback)||typeof v.feedback.message!=='string'))fail('invalid-data');
    if(own(v,'result')&&v.result!==null&&typeof v.result!=='boolean'&&v.result!=='manual-wrong'&&!(Number.isInteger(v.result)&&v.result>=0&&v.result<=10000))fail('invalid-data');
    if(own(v,'updatedAt')&&(!Number.isFinite(v.updatedAt)||v.updatedAt<0))fail('invalid-data');
  }
  function attempt(v,ids,cse){
    if(!object(v)||!Number.isFinite(v.deadline)||v.deadline<0||!object(v.answers))fail('invalid-data');
    if(own(v,'submitted')&&typeof v.submitted!=='boolean')fail('invalid-data');
    dictionary(v.answers,ids,item=>{if(cse)entry(item);else if(typeof item!=='string'||item.length>600)fail('invalid-data');});
  }
  function validateCourse(course,data){
    if(!courses.includes(course)||!object(data)||Object.keys(data).some(k=>!['practice','exams','selected'].includes(k)))fail('invalid-course');
    const b=banks[course];
    if(data.practice!==null&&data.practice!==undefined){
      const p=data.practice;
      if(course==='cse121'){
        if(!object(p)||!object(p.practice)||!object(p.exams)||!object(p.review))fail('invalid-data');
        dictionary(p.practice,b.practice,entry);
        dictionary(p.exams,Object.keys(b.exams),(a,id)=>attempt(a,b.exams[id],true));
        dictionary(p.review,b.practice,v=>{if(typeof v!=='string')fail('invalid-data');});
      }else{
        if(!object(p)||p.version!==1||!object(p.records))fail('invalid-data');
        dictionary(p.records,b.practice,entry);
        if(p.currentId!==undefined&&!b.practice.includes(p.currentId))fail('foreign-id');
      }
    }
    if(data.exams!==null&&data.exams!==undefined){if(course==='cse121')fail('invalid-course');dictionary(data.exams,Object.keys(b.exams),(a,id)=>attempt(a,b.exams[id],false));}
    if(data.selected!==null&&data.selected!==undefined&&!own(b.exams,data.selected))fail('foreign-id');
  }
  function validate(backup){
    safe(backup);
    if(!object(backup)||backup.format!=='integral-lab-backup'||backup.version!==2||!object(backup.courses))fail('invalid-file');
    for(const [c,v]of Object.entries(backup.courses))validateCourse(c,v);
    return backup;
  }
  function parse(text){
    if(typeof text!=='string'||text.length>8000000)fail('too-large');
    let b;try{b=JSON.parse(text);}catch{fail('invalid-json');}
    safe(b);
    if(b?.version===1&&object(b.records)&&!b.format){
      const ids=Object.keys(b.records),matches=courses.filter(c=>c!=='cse121'&&ids.length&&ids.every(id=>banks[c].practice.includes(id)));
      if(matches.length!==1)fail('legacy-course');
      b={format:'integral-lab-backup',version:2,courses:{[matches[0]]:{practice:{version:1,records:b.records}}}};
    }
    return validate(b);
  }
  function snapshot(storage,validateLocal=true){
    const data={};
    for(const c of courses){const v={};for(const [mode,key]of Object.entries(keys[c])){const raw=storage.getItem(key);if(raw!==null){try{v[mode]=mode==='selected'?raw:JSON.parse(raw);}catch{fail('invalid-local');}}}if(Object.keys(v).length)data[c]=v;}
    const b={format:'integral-lab-backup',version:2,exportedAt:new Date().toISOString(),courses:data};
    if(validateLocal&&Object.keys(data).length)validate(b);
    return b;
  }
  function active(e){return Boolean(e&&(e.draft||e.note||e.value||e.attempts||e.hints||e.solution||e.viewed||e.mastered||e.needsReview||e.errorTags?.length||e.result!==undefined));}
  function mergeRecords(local,incoming){const out={...local};for(const [id,v]of Object.entries(incoming)){if(!own(out,id)||!active(out[id]))out[id]=v;}return out;}
  function mergeCourse(c,local,incoming){
    const out={...local};
    if(incoming.practice){
      if(c==='cse121'){
        const old=local.practice||{practice:{},exams:{},review:{}};
        const accepted=new Set(Object.keys(incoming.practice.practice).filter(id=>!active(old.practice[id])));
        out.practice={...old,practice:mergeRecords(old.practice,incoming.practice.practice),exams:{...incoming.practice.exams,...old.exams},review:{...old.review}};
        for(const [id,why]of Object.entries(incoming.practice.review))if(!own(old.practice,id)||accepted.has(id))out.practice.review[id]=why;
      }else{
        const old=local.practice||{version:1,records:{}};
        out.practice={...incoming.practice,...old,records:mergeRecords(old.records,incoming.practice.records)};
      }
    }
    if(incoming.exams)out.exams={...incoming.exams,...local.exams};
    if(!out.selected&&incoming.selected)out.selected=incoming.selected;
    return out;
  }
  function apply(storage,backup,mode='merge'){
    validate(backup);if(!['merge','replace'].includes(mode))fail('invalid-mode');
    const before=snapshot(storage),writes=[];
    for(const [c,v]of Object.entries(backup.courses)){
      const next=mode==='replace'?v:mergeCourse(c,before.courses[c]||{},v);
      validateCourse(c,next);
      for(const [field,key]of Object.entries(keys[c])){const item=next[field];if(mode==='replace'||item!==undefined)writes.push([key,item==null?null:field==='selected'?item:JSON.stringify(item)]);}
    }
    const original=writes.map(([key])=>[key,storage.getItem(key)]);
    try{for(const [key,value]of writes)value===null?storage.removeItem(key):storage.setItem(key,value);}
    catch(error){for(const [key,value]of original){try{value===null?storage.removeItem(key):storage.setItem(key,value);}catch{}}fail('storage-failed');}
    return before;
  }
  function counts(backup){return Object.entries(backup.courses).map(([course,data])=>{const p=data.practice;return {course,practice:Object.values(course==='cse121'?p?.practice||{}:p?.records||{}).filter(active).length,exams:Object.keys(course==='cse121'?p?.exams||{}:data.exams||{}).length};});}
  function diagnose(q,input,result,math){
    if(result.invalid)return ['format'];if(result.ok)return [];
    try{
      const actual=math.parse(input),expected=math.parse(q.answer);
      if(q.type==='value'){
        const a=math.dual(actual,0)[0],b=math.dual(expected,0)[0];
        if(Math.abs(b)>1e-8&&Math.abs(a+b)<1e-7*Math.max(1,Math.abs(b)))return ['sign'];
      }else if(!q.type||q.type==='antiderivative'){
        const source=math.parse(q.integrand),ratios=[];
        for(const [a,b]of q.ranges||[[-2.8,-.25],[.3,2.8]])for(let i=1;i<=5;i++){
          const x=a+(b-a)*i/6,y=math.dual(source,x)[0],d=math.dual(actual,x)[1];
          if(Number.isFinite(y)&&Number.isFinite(d)&&Math.abs(y)>1e-7)ratios.push(d/y);
        }
        if(ratios.length>=5&&ratios.every(r=>Math.abs(r+1)<1e-6))return ['sign'];
        if(ratios.length>=5&&Math.abs(ratios[0]-1)>1e-5&&Math.abs(ratios[0])>1e-7&&ratios.every(r=>Math.abs(r-ratios[0])<1e-6))return ['coefficient'];
      }
    }catch{}
    return ['unclassified'];
  }
  // Review mastery counts independent rounds, never repeated clicks on one answer.
  function markReview(r){r.reviewedBefore=true;r.needsReview=true;r.mastered=false;r.independentStreak=0;r.retryStatus='ready';delete r.countedRound;}
  function startRound(r){r.reviewRound=(r.reviewRound||0)+1;Object.assign(r,{draft:'',hints:0,solution:false,feedback:null,retryStatus:'in-progress'});}
  function recordAttempt(r,result){
    if(result.invalid)return;
    r.attempts=(r.attempts||0)+1;
    if(!result.ok){markReview(r);r.everWrong=true;return;}
    r.correct=(r.correct||0)+1;
    if(r.hints||r.solution){markReview(r);return;}
    if(!r.needsReview){r.mastered=true;r.retryStatus='cleared';return;}
    const round=r.reviewRound||0;
    if(r.countedRound!==round){r.independentStreak=Math.min(2,(r.independentStreak||0)+1);r.countedRound=round;}
    r.mastered=r.independentStreak>=2;r.needsReview=!r.mastered;r.retryStatus=r.mastered?'cleared':'first-pass';
  }
  const api={banks,courses,keys,tags,parse,validate,snapshot,apply,counts,diagnose,active,markReview,startRound,recordAttempt};
  if(typeof module!=='undefined')module.exports=api;else root.StudyState=api;
})(typeof window!=='undefined'?window:globalThis);
