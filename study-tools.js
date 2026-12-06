(() => {
  'use strict';
  const S=window.StudyState;
  const T=(zh,en)=>document.documentElement.lang==='en'?en:zh;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels={
    sign:()=>T('符号 / 正负号','Sign error'),coefficient:()=>T('常数系数 / 链式法则','Coefficient / chain rule'),
    method:()=>T('方法选择（自评）','Method choice (self-assessed)'),bounds:()=>T('上下限 / 回代（自评）','Bounds / back-substitution (self-assessed)'),
    domain:()=>T('定义域（自评）','Domain (self-assessed)'),calculation:()=>T('代数运算（自评）','Algebra (self-assessed)'),
    constant:()=>T('纸上漏写 + C（自查）','Missing + C on paper (self-check)'),format:()=>T('输入格式','Input format'),unclassified:()=>T('尚未归因','Not yet diagnosed'),
    loop:()=>T('循环边界（自评）','Loop boundaries (self-assessed)'),index:()=>T('数组下标（自评）','Array indices (self-assessed)'),reference:()=>T('引用与别名（自评）','References / aliases (self-assessed)'),input:()=>T('输入消费（自评）','Input consumption (self-assessed)'),return:()=>T('返回值与作用域（自评）','Returns / scope (self-assessed)')
  };
  const courseName=c=>c==='cse121'?'CSE 121':c.replace('math','MATH ');
  const chapter={
    math124:{limits:'2.1–2.8',derivatives:'3.1–3.6',parametric:'10.1–10.2',applications:'3.9–3.10',optimization:'4.1, 4.3–4.7'},
    math125:{parts:'7.1',trig:'7.2',sub:'7.3',fractions:'7.4',mixed:'6.4, 7.7–7.8',foundations:'4.9, 5.1–5.5, 6.1',volumes:'6.2–6.3',arc:'8.1',mass:'8.3',ode:'9.1, 9.3–9.4',centroid:'8.3',diffeq:'9.1, 9.3–9.4',improper:'7.8',work:'6.4',numeric:'7.7',net:'5.4'},
    math126:{vectors:'12.1–12.6',motion:'13.1–13.4',partials:'14.1, 14.3–14.6',extrema:'14.7–14.8',series:'11.1–11.2, 11.5, 11.9',taylor:'11.10–11.11'}
  };
  const exam125={midterm2:{'1a':'parts','1b':'sub','2':'fractions','3':'improper','4a':'volumes','4b':'numeric','5':'work'},final:{'1a':'parts','1b':'trig','2a':'fractions','2b':'sub','3a':'improper','3b':'improper','4a':'net','4b':'net','5':'volumes','6a':'arc','6b':'numeric','7a':'work','7b':'centroid','8':'diffeq','9a':'diffeq','9b':'diffeq','9c':'diffeq'}};
  const extraNames={improper:()=>T('反常积分','Improper integrals'),work:()=>T('功','Work'),numeric:()=>T('数值积分','Numerical integration'),net:()=>T('净变化与路程','Net change and distance')};
  function taxonomy(course,q,examId){
    const id=course==='math125'&&examId?exam125[examId]?.[q.number]||q.topic:q.topic;
    const topicId=({centroid:'mass',diffeq:'ode'})[id]||id;
    const topic=window.LabData?.topics?.find(t=>t.id===topicId)||window.FinalData?.topics?.find(t=>t.id===topicId);
    return {id:id||'other',section:chapter[course]?.[id]||topic?.section||'—',name:topic?.name||extraNames[id]?.()||q.title};
  }
  function panel(title,body){
    let d=document.getElementById('study-dialog');
    if(!d){d=document.createElement('dialog');d.id='study-dialog';d.className='study-dialog';document.body.append(d);}
    d.innerHTML='<div class="study-dialog-head"><h2>'+esc(title)+'</h2><button type="button" data-study-close aria-label="'+esc(T('关闭','Close'))+'">×</button></div><div class="study-dialog-body">'+body+'</div>';
    d.querySelector('[data-study-close]').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close();};d.showModal();return d;
  }
  function download(data,label='integral-lab-backup'){
    const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=u;a.download=label+'-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
  }
  function errorText(code){
    if(code==='foreign-id'||code==='invalid-course')return T('课程、题号或模块不匹配，文件未导入。','Course, question ID, or module mismatch. Nothing was imported.');
    if(code==='legacy-course')return T('旧版文件无法唯一确定课程，或没有可导入的记录。','The old backup has no records or cannot be assigned to one course.');
    if(code==='storage-failed')return T('浏览器存储写入失败，已尝试恢复原有记录。请先释放空间或使用普通浏览窗口。','Browser storage failed. The original records were restored where possible. Free storage space or use a regular browser window.');
    if(code==='too-large')return T('备份超过 8 MB 限制。','The backup exceeds the 8 MB limit.');
    return T('文件格式或记录内容无效，没有写入任何课程。','Invalid file format or records. No course data was written.');
  }
  function backupPanel(){
    const d=panel(T('备份与迁移学习记录','Back up and transfer study records'),`<p>${T('记录仍保存在本机浏览器。导出 JSON 后，可在另一设备或浏览器导入；不同网站域名也可通过备份迁移。','Records stay in this browser. Export JSON and import it on another device, browser, or website origin.')}</p><p>${T('备份包括三门数学课、CSE 121、草稿、错题与模拟考试。计时中的考试保留原截止时间，导入不会重新计时。','Backups include all four courses, drafts, reviews, and practice exams. Running exams keep their original deadlines when imported.')}</p><button class="secondary" id="study-export">${T('导出全部课程 JSON','Export all courses as JSON')}</button><hr><label for="study-import">${T('选择备份文件（JSON，最多 8 MB）','Choose a backup (JSON, up to 8 MB)')}</label><input id="study-import" type="file" accept=".json,application/json"><div id="study-import-preview" role="status" aria-live="polite"></div><p class="study-muted">${T('导入只操作文件中包含的课程；不会改动其他网站数据。云同步尚未启用。','Import affects only the included courses. Other website data stays untouched. Cloud sync is not enabled.')}</p>`);
    const status=d.querySelector('#study-import-preview');
    d.querySelector('#study-export').onclick=()=>{try{const data=S.snapshot(localStorage,false);download(data);status.textContent=T('已导出。请将文件保存到可靠位置；其中包含你的答案和草稿。','Exported. Keep the file somewhere safe; it contains your answers and drafts.');}catch(e){status.textContent=errorText(e.message)+' ['+e.message+']';}};
    d.querySelector('#study-import').onchange=async event=>{
      const file=event.target.files[0];if(!file)return;
      try{
        if(file.size>8000000)throw Error('too-large');
        const data=S.parse(await file.text());
        status.innerHTML='<h3>'+T('导入预览','Import preview')+'</h3><ul>'+S.counts(data).map(row=>'<li>'+courseName(row.course)+': '+row.practice+' '+T('条练习记录，','practice records, ')+row.exams+' '+T('套考试记录','exam attempts')+'</li>').join('')+'</ul><label for="study-import-mode">'+T('遇到已有记录时','Existing records')+'</label><select id="study-import-mode"><option value="merge">'+T('合并：保留本机已有作答，补入缺失或空白记录','Merge: keep local work; add missing or blank records')+'</option><option value="replace">'+T('替换：覆盖文件中课程的本机记录','Replace: overwrite local records for included courses')+'</option></select><p>'+T('应用前会下载一份当前记录作为恢复备份。应用后刷新页面。','A recovery backup of current records is downloaded before import. The page then reloads.')+'</p><button class="primary" id="study-apply-import">'+T('应用导入','Apply import')+'</button>';
        d.querySelector('#study-apply-import').onclick=()=>{
          try{const before=S.snapshot(localStorage);download(before,'integral-lab-before-import');S.apply(localStorage,data,d.querySelector('#study-import-mode').value);location.reload();}
          catch(e){status.textContent=errorText(e.message);}
        };
      }catch(e){status.textContent=errorText(e.message);}
    };
  }
  function tagControls(record,save,kind='math'){
    const box=document.createElement('fieldset');box.className='study-tags';
    box.innerHTML='<legend>'+T('错因复盘 / 可多选','Reflect on the error / choose any')+'</legend><p>'+(kind==='cse'?T('对照代码追踪或测试结果，自评卡住的原因。','Use code traces and test results to reflect on the cause.'):T('只有反号或固定系数差能从答案中自动核对；方法、上下限和运算步骤需结合纸上过程自评。输入框允许省略 + C，纸上仍要写。','Only an opposite sign or a constant factor can be checked automatically from the answer. Review your written method, bounds, and algebra yourself. + C is optional in the input but belongs in written work.'))+'</p>'+(kind==='math'?['sign','coefficient','method','bounds','domain','calculation','constant']:['loop','index','reference','input','return','calculation']).map(tag=>'<label><input type="checkbox" value="'+tag+'" '+(record.errorTags?.includes(tag)?'checked':'')+'>'+esc(labels[tag]())+'</label>').join('');
    box.onchange=()=>{record.errorTags=[...box.querySelectorAll('input:checked')].map(i=>i.value);record.tagSource='self';record.updatedAt=Date.now();save();};return box;
  }
  function mathPractice(ctx){
    const {course,p,r}=ctx,m=taxonomy(course,p),main=document.getElementById('main');
    if(main.querySelector('.study-context'))return;
    const block=document.createElement('section');block.className='study-context';
    block.innerHTML='<p><strong>'+courseName(course)+' · Stewart 9e §'+esc(m.section)+'</strong> · '+esc(p.level)+' · '+p.minutes+' min</p><div class="study-actions"><button type="button" class="secondary" data-method-open>'+T('本题方法速查','Method guide for this problem')+'</button><button type="button" class="secondary" data-source-open>'+T('章节 / 难度 / 题源','Chapters / difficulty / sources')+'</button></div>';
    main.querySelector('.question-instruction')?.after(block);
    block.querySelector('[data-method-open]').onclick=()=>{
      const d=panel(T('方法路线：先选方法，再换元','Method route: choose a method, then substitute'),'<p>'+esc(m.name)+' · Stewart 9e §'+esc(m.section)+'</p><ol><li>'+T('先判断题型与目标，暂时不看最终答案。','Identify the problem type and goal before viewing the final answer.')+'</li><li>'+T('回到题目，逐次点击提示：方法线索 → 关键关系 → 运算检查。','Return to the problem and reveal hints in order: method clue → key relationship → calculation check.')+'</li><li>'+T('独立完成后，用求导、量纲或初值检验；最后核对完整过程。','After solving independently, check derivatives, units, or initial values, then compare the full written solution.')+'</li></ol><p>'+esc(ctx.topics.find(t=>t.id===p.topic)?.note||'')+'</p><button class="primary" id="study-back-hint">'+T('回到本题的下一步提示','Return to the next hint')+'</button>');
      d.querySelector('#study-back-hint').onclick=()=>{d.close();const hint=document.getElementById('hint-btn');hint?.focus();hint?.scrollIntoView({block:'center'});};
    };
    block.querySelector('[data-source-open]').onclick=()=>coverage(course,ctx.topics);
    const hint=main.querySelector('.hint-intro');if(hint)hint.textContent=T('渐进路线：方法选择 → 关键关系 → 计算与回代。每次只展开下一步。','Hint sequence: choose a method → key relationship → calculation and back-substitution. Reveal one step at a time.');
    if(r.attempts||r.needsReview){
      const panel=tagControls(r,ctx.save);main.querySelector('.question-bottom')?.after(panel);
      if(r.tagSource==='verified'&&r.errorTags?.length){const note=document.createElement('p');note.className='study-diagnosis';note.textContent=T('答案核对发现：','Answer check detected: ')+r.errorTags.map(t=>labels[t]?.()).join(' · ');panel.prepend(note);}
    }
    if(r.retryStatus){const mark=document.createElement('p');mark.className='study-status';mark.textContent=r.retryStatus==='cleared'?T('重新挑战已完成','Retry completed independently'):r.retryStatus==='in-progress'?T('重新挑战进行中','Retry in progress'):T('等待重新挑战','Ready to retry');block.append(mark);}
    const shortcut=document.createElement('p');shortcut.className='study-keyboard';shortcut.textContent=T('快捷键：Ctrl / ⌘ + Enter 检查答案；Ctrl / ⌘ + Shift + H 下一步提示。','Shortcuts: Ctrl / ⌘ + Enter to check; Ctrl / ⌘ + Shift + H for the next hint.');main.querySelector('#syntax-tip')?.after(shortcut);
    const input=document.getElementById('answer');if(input){input.setAttribute('enterkeyhint','done');input.setAttribute('inputmode','text');}
  }
  function mathReview(ctx){
    const cards=[...document.querySelectorAll('.review-card')];
    for(const card of cards){
      const id=card.querySelector('[data-retry]')?.dataset.retry,p=ctx.problems.find(q=>q.id===id);if(!p)continue;
      const r=ctx.rec(id),text=document.createElement('p');text.className='study-review-tags';text.textContent=(r.errorTags?.length?r.errorTags:['unclassified']).map(t=>labels[t]?.()).filter(Boolean).join(' · ');card.querySelector('.review-details').append(text);
      const next=ctx.problems.filter(q=>q.topic===p.topic&&q.id!==p.id).sort((a,b)=>Number(ctx.rec(a.id).mastered)-Number(ctx.rec(b.id).mastered))[0];
      if(next){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=T('同类题挑战','Challenge a related problem');b.onclick=()=>{ctx.rec(next.id).relatedTo=p.id;ctx.selectProblem(next.id,true);};card.querySelector('.review-action').append(b);}
    }
  }
  function coverage(course,topics){
    const code=course.replace('math','');
    panel(T('课程映射、难度与题源','Course mapping, difficulty, and sources'),'<p>'+T('教材对应 Stewart《Calculus: Early Transcendentals》第 9 版。下表标明本题库覆盖的主题，具体课表和考试范围以任课教师为准。','Section references use Stewart, Calculus: Early Transcendentals, 9th edition. This table describes this question bank; your instructor determines the actual schedule and exam scope.')+'</p><div class="study-table"><table><thead><tr><th>'+T('主题','Topic')+'</th><th>Stewart 9e</th></tr></thead><tbody>'+topics.map(t=>'<tr><td>'+esc(t.name)+'</td><td>§'+esc(chapter[course]?.[t.id]||t.section)+'</td></tr>').join('')+'</tbody></table></div><h3>'+T('难度说明','Difficulty')+'</h3><p>'+T('基础题用于识别概念和方法；期中 / 期末标准题要求多步计算或设式；进阶题包含组合方法、分段或边界分析。这些分级是本站编辑标注，不是 UW 官方评级。','Foundation problems check concepts and method selection. Midterm/final-level problems require multiple steps or a mathematical setup. Advanced problems combine methods, cases, or boundary analysis. These are editorial labels, not UW ratings.')+'</p><h3>'+T('原创与引用','Original work and references')+'</h3><p>'+T('本站题目和 PDF 讲义为原创学习材料；官方往年试卷仅作为格式和节奏参考并提供链接，未将其整卷复制进题库。最终答案核对不等于 UW 过程评分。','The questions and PDF notes are original study materials. Official exam archives are linked as format and pacing references; entire official papers are not copied into the bank. Answer checks do not reproduce UW grading of written work.')+'</p><p><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m'+code+'/">'+T('UW 官方课程大纲与考试档案','Official UW syllabus and exam archives')+'</a></p><p>'+T('MATH 124 / 126 的基础阶段卷仅覆盖当前题库的前两个主题，不代表完整 Midterm 2；期末卷为选题练习卷，不保证与任何一学期真题同卷同难度。','The foundation papers for MATH 124/126 cover only the first two bank topics and are not full Midterm 2 papers. Finals are selected-topic practice papers; no paper is guaranteed to match a particular UW exam.')+'</p>');
  }
  function examReport(course,exam,results,attempt){
    const groups=new Map();exam.questions.forEach((q,i)=>{const m=taxonomy(course,q,exam.id),row=groups.get(m.id)||{...m,total:0,score:0,answered:0,count:0};row.total+=q.points;row.score+=results[i].correct?q.points:0;row.count++;row.answered+=Boolean(results[i].answer);groups.set(m.id,row);});
    const finished=attempt.finishedAt||Math.min(Date.now(),attempt.deadline),started=attempt.startedAt||attempt.deadline-exam.minutes*60000;
    const minutes=Math.max(0,Math.min(exam.minutes,(finished-started)/60000));
    return '<section class="study-exam-report"><h3>'+T('按题型 / 章节复盘','Review by topic and chapter')+'</h3><p>'+T('用时','Time used')+': '+minutes.toFixed(1)+' / '+exam.minutes+' min · '+T('已作答','Answered')+': '+results.filter(r=>r.answer).length+' / '+results.length+'</p><div class="study-table"><table><thead><tr><th>'+T('题型','Topic')+'</th><th>Stewart 9e</th><th>'+T('答案得分率','Answer-based score')+'</th><th>'+T('作答','Answered')+'</th></tr></thead><tbody>'+[...groups.values()].map(r=>'<tr><td>'+esc(r.name)+'</td><td>§'+esc(r.section)+'</td><td>'+r.score+'/'+r.total+' ('+Math.round(r.score/r.total*100)+'%)</td><td>'+r.answered+'/'+r.count+'</td></tr>').join('')+'</tbody></table></div><p>'+T('此处只按最终答案计分，不计算纸上步骤的部分分；空白题计 0 分。旧记录缺少交卷时间时，用时仅为估算。','Scores use final answers, with no partial credit for written steps; blanks score zero. Elapsed time is estimated for old attempts without a submission timestamp.')+'</p></section>';
  }
  function examSetup(course,exam){
    const types=[...new Set(exam.questions.map(q=>taxonomy(course,q,exam.id).name))];
    return '<p class="study-exam-pace">'+T('建议节奏：平均每个答题栏','Suggested pace per answer field')+' '+(exam.minutes/exam.questions.length).toFixed(1)+' min · '+T('覆盖','Covers')+': '+types.map(esc).join(' · ')+'. '+T('用纸写过程；开始后持续计时，切换语言或课程不会重置截止时间。','Show your work on paper. The timer keeps running when you change language or course.')+'</p>';
  }
  function cseCard(q,entry,save){
    const card=document.getElementById('question-'+q.id);if(!card)return;
    const area=tagControls(entry,save,'cse');if((entry.result!=null&&(q.signature?entry.result!==q.tests.length:entry.result!==true))||entry.viewed||entry.hints)card.append(area);
  }
  function cseReview(questions,state){
    document.querySelectorAll('.cse-grid .cse-card').forEach(card=>{
      const link=card.querySelector('a[href^="#practice/"]'),id=link?.hash.split('/')[1],q=questions[id];if(!q)return;
      const tags=state.practice[id]?.errorTags||[];
      const p=document.createElement('p');p.className='study-review-tags';p.textContent=tags.map(t=>labels[t]?.()).filter(Boolean).join(' · ');card.append(p);
      const next=Object.values(questions).find(n=>n.id!==id&&n.topic===q.topic);if(next){const a=document.createElement('a');a.className='cse-btn';a.href='#practice/'+next.id;a.textContent=T('同类题挑战','Challenge a related problem');card.append(a);}
    });
  }
  function cseExamReport(exam,run,questions,topics,isCorrect){
    const groups=new Map();for(const id of exam[3]){const q=questions[id],e=run.answers[id]||{},r=groups.get(q.topic)||{total:0,correct:0,pending:0};r.total++;r.correct+=Number(isCorrect(q,e));r.pending+=Number(Boolean(q.signature&&e.value&&e.result==null));groups.set(q.topic,r);}
    const start=run.startedAt||run.deadline-45*60000,end=run.finishedAt||Math.min(Date.now(),run.deadline),minutes=Math.max(0,Math.min(45,(end-start)/60000));
    return '<section class="study-exam-report"><h3>'+T('分主题复盘','Review by topic')+'</h3><p>'+T('用时','Time used')+': '+minutes.toFixed(1)+' / 45 min</p><div class="study-table"><table><thead><tr><th>'+T('主题','Topic')+'</th><th>'+T('通过题数 / 总题数','Passed / total')+'</th><th>'+T('待验证','Pending verification')+'</th></tr></thead><tbody>'+[...groups].map(([id,r])=>'<tr><td>'+esc(topics.find(t=>t[0]===id)?.[1]||id)+'</td><td>'+r.correct+'/'+r.total+'</td><td>'+r.pending+'</td></tr>').join('')+'</tbody></table></div><p>'+T('这是练习通过情况，不是 UW 的 E / S / N 评级。编程题需回填完整测试结果；未验证不等于答错。旧记录用时为估算。','These are practice checks, not UW E / S / N grades. Programming questions need full test results; unverified work is not a failure. Time is estimated for old attempts.')+'</p></section>';
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const host=document.querySelector('.topbar-right, .chapter-bar, .cse-top nav, header nav, header');
    const b=document.createElement('button');b.type='button';b.className='language-toggle study-backup-toggle';b.id='study-backup';b.textContent=T('备份 / 导入','Backup / import');b.onclick=backupPanel;(host||document.body).append(b);
    document.addEventListener('click',event=>{if(event.target.closest('#export-data')){event.preventDefault();event.stopImmediatePropagation();backupPanel();}},true);
    document.addEventListener('keydown',event=>{
      if(event.isComposing||!(event.ctrlKey||event.metaKey))return;
      if(event.key==='Enter'&&event.target.id==='answer'){event.preventDefault();document.getElementById('answer-form')?.requestSubmit();}
      if(event.shiftKey&&event.key.toLowerCase()==='h'&&!document.querySelector('dialog[open]')){const b=document.getElementById('hint-btn');if(b&&!b.disabled){event.preventDefault();b.click();}}
    });
  });
  window.StudyTools={t:T,esc,backupPanel,mathPractice,mathReview,coverage,examReport,examSetup,cseCard,cseReview,cseExamReport,taxonomy};
})();
