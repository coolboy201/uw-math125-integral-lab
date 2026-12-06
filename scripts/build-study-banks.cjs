const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function load(file){const c={window:{},module:{exports:{}}};vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),c);return Object.keys(c.window).length?c.window:c.module.exports;}
const bank={};
for(const course of ['math124','math125','math126']){
 let practice,exams;
 if(course==='math125'){practice=[...load('problems.js').problems,...load('final-data.js').problems,...load('midterm-data.js')];exams=load('exam-data.js');}
 else{const d=load(course+'-data.js');practice=[...d.LabData.problems,...d.FinalData.problems,...d.MidtermProblems];exams=d.ExamData;}
 bank[course]={practice:practice.map(q=>q.id),exams:Object.fromEntries(exams.map(e=>[e.id,e.questions.map(q=>q.number)]))};
}
const cse=load('cse-data.js').CseData;
bank.cse121={practice:Object.keys(cse.questions),exams:Object.fromEntries(cse.exams.map(e=>[e[0],e[3]]))};
fs.writeFileSync(path.join(root,'study-banks.js'),'// Stable IDs used to validate portable study backups.\n(function(root){const bank='+JSON.stringify(bank)+';if(typeof module!=="undefined")module.exports=bank;else root.StudyBanks=bank;})(typeof window!=="undefined"?window:globalThis);\n');
