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
    loop:()=>T('循环边界（自评）','Loop boundaries (self-assessed)'),index:()=>T('数组下标（自评）','Array indices (self-assessed)'),reference:()=>T('引用与别名（自评）','References / aliases (self-assessed)'),input:()=>T('输入消费（自评）','Input consumption (self-assessed)'),return:()=>T('返回值与作用域（自评）','Returns / scope (self-assessed)'),
    backsub:()=>T('三角换元回代遗漏（自评）','Missing trig back-substitution (self-assessed)'),convergence:()=>T('反常积分敛散性（自评）','Improper integral convergence (self-assessed)')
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
  function backupPanel(focusImport=false){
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
    if(focusImport)d.querySelector('#study-import').focus();
  }
  function tagControls(record,save,kind='math'){
    const box=document.createElement('fieldset');box.className='study-tags';
    box.innerHTML='<legend>'+T('错因复盘 / 可多选','Reflect on the error / choose any')+'</legend><p>'+(kind==='cse'?T('对照代码追踪或测试结果，自评卡住的原因。','Use code traces and test results to reflect on the cause.'):T('只有反号或固定系数差能从答案中自动核对；方法、上下限和运算步骤需结合纸上过程自评。输入框允许省略 + C，纸上仍要写。','Only an opposite sign or a constant factor can be checked automatically from the answer. Review your written method, bounds, and algebra yourself. + C is optional in the input but belongs in written work.'))+'</p>'+(kind==='math'?['sign','coefficient','method','backsub','bounds','convergence','domain','calculation','constant']:['loop','index','reference','input','return','calculation']).map(tag=>'<label><input type="checkbox" value="'+tag+'" '+(record.errorTags?.includes(tag)?'checked':'')+'>'+esc(labels[tag]())+'</label>').join('');
    box.onchange=()=>{record.errorTags=[...box.querySelectorAll('input:checked')].map(i=>i.value);record.tagSource='self';record.updatedAt=Date.now();save();};return box;
  }
  const formulas={
    parts:[String.raw`\int u\,dv=uv-\int v\,du`],
    trig:[String.raw`\sin^2\theta=\frac{1-\cos(2\theta)}2,\qquad\cos^2\theta=\frac{1+\cos(2\theta)}2`,String.raw`1+\tan^2\theta=\sec^2\theta`,String.raw`\int\sec^3\theta\,d\theta=\frac12\left(\sec\theta\tan\theta+\ln|\sec\theta+\tan\theta|\right)+C`],
    sub:[String.raw`\sqrt{a^2-x^2}:\quad x=a\sin\theta,\quad dx=a\cos\theta\,d\theta`,String.raw`\sqrt{a^2+x^2}:\quad x=a\tan\theta,\quad dx=a\sec^2\theta\,d\theta`,String.raw`\sqrt{x^2-a^2}:\quad x=a\sec\theta,\quad dx=a\sec\theta\tan\theta\,d\theta`,String.raw`\sin^2\theta=\frac{1-\cos(2\theta)}2`],
    fractions:[String.raw`\frac{P(x)}{(x-a)^2(x-b)}=\frac{A}{x-a}+\frac{B}{(x-a)^2}+\frac{D}{x-b}`,String.raw`\frac{Bx+D}{x^2+px+q}\quad\left(q-\frac{p^2}{4}>0\right)`,String.raw`\int\frac{dx}{x-a}=\ln|x-a|+C`],
    mixed:[String.raw`\int_a^\infty f(x)\,dx=\lim_{b\to\infty}\int_a^b f(x)\,dx`,String.raw`\int_1^\infty\frac{dx}{x^p}\text{ converges iff }p>1`,String.raw`\int_0^1\frac{dx}{x^p}\text{ converges iff }p<1`],
    foundations:[String.raw`\frac{d}{dx}\int_a^{g(x)} f(t)\,dt=f(g(x))g'(x)`,String.raw`A=\int_a^b |f(x)-g(x)|\,dx`],
    volumes:[String.raw`V=\pi\int_a^b\left(R(x)^2-r(x)^2\right)dx`,String.raw`V=2\pi\int_a^b (\text{radius})(\text{height})\,dx`],
    arc:[String.raw`L=\int_a^b\sqrt{1+\left(f'(x)\right)^2}\,dx`],
    mass:[String.raw`A=\int_a^b(f-g)\,dx,\qquad M_y=\int_a^b x(f-g)\,dx`,String.raw`M_x=\frac12\int_a^b(f^2-g^2)\,dx,\qquad\bar x=\frac{M_y}{A},\quad\bar y=\frac{M_x}{A}`],
    ode:[String.raw`\frac{dy}{dx}=g(x)h(y)\quad\Longrightarrow\quad\int\frac{dy}{h(y)}=\int g(x)\,dx+C`]
  };
  function formulaHTML(topic){
    const rows=formulas[topic]||[];
    return '<div class="study-formula-block">'+rows.map(latex=>window.katex?window.katex.renderToString(latex,{displayMode:true,output:'mathml',throwOnError:true,trust:false}):'<p>'+T('公式正在加载。','Loading formula.')+'</p>').join('')+'</div>';
  }
  function methodNote(id){
    if(id==='sub')return T('设 a > 0；根据 x 的区间选择角度范围，再处理根式的正负号。每次都写出 dx，最后回代 x；定积分可以改用角度上下限，不能混用两种变量。','Assume a > 0. Choose the angle interval from the domain of x and check square-root signs. Write dx and back-substitute; definite integrals may use angle bounds, but never mix variables.');
    if(id==='fractions')return T('第一式要求 a ≠ b 且分子次数小于 3；否则先长除法。重复因子的每一阶都要列项；不可约二次因子的分子用一次式。A、B、D 是待定系数，不是原题给定值。','The first template assumes a ≠ b and numerator degree below 3; otherwise divide first. Include every repeated-factor power and a linear numerator for each irreducible quadratic. A, B, and D are unknown coefficients.');
    if(id==='mass')return T('这里假设均匀薄片、f(x) ≥ g(x) 且面积 A > 0；曲线交换上下位置时先分段。密度不均匀时要另设质量与矩的积分。','Assume a uniform lamina, f(x) ≥ g(x), and A > 0. Split intervals when the curves exchange positions. Nonuniform density requires separate mass and moment integrals.');
    if(id==='ode')return T('除以 h(y) 前，先检查 h(y) = 0 给出的平衡解。积分后代入初值，检查定义域。','Before dividing by h(y), check equilibrium solutions where h(y) = 0. Apply the initial value after integrating and check the domain.');
    if(id==='mixed')return T('遇到内部奇点必须拆成两个反常积分，两边都收敛才算收敛。不能用对称抵消代替收敛性。','Split at interior singularities. Both improper integrals must converge; symmetric cancellation is not convergence.');
    return T('先核对公式的变量、区间与适用条件，再代入本题。公式卡片不代替本题的完整步骤。','Check variables, intervals, and conditions before applying a formula. The card does not replace this problem’s worked solution.');
  }
  function enhanceGuide(course,topics){
    const main=document.getElementById('main'),grid=main.querySelector('.method-grid')||main;
    topics.forEach(t=>{
      let card=document.getElementById('method-'+t.id);
      if(!card){card=document.createElement('article');card.className='method-card';card.id='method-'+t.id;card.innerHTML='<h2>'+esc(t.name)+'</h2><p>'+esc(t.note)+'</p>';grid.append(card);}
      card.tabIndex=-1;
      if(course==='math125'&&!card.querySelector('.study-formula-block')){card.insertAdjacentHTML('beforeend',formulaHTML(t.id)+'<p>'+esc(methodNote(t.id))+'</p>');}
    });
    if(!main.querySelector('#study-return-problem')){const b=document.createElement('button');b.id='study-return-problem';b.className='secondary';b.textContent=T('返回刚才的题目','Return to your problem');b.onclick=()=>document.getElementById('practice-nav').click();main.prepend(b);}
  }
  function focusMethod(id){const card=document.getElementById('method-'+id);if(card){card.scrollIntoView({block:'center',behavior:'auto'});card.focus({preventScroll:true});card.classList.add('study-method-focus');}}
  function bankOverview(ctx){
    const {problems,topics}=ctx,levels=new Map();problems.forEach(p=>levels.set(p.level,(levels.get(p.level)||0)+1));
    panel(T('题库分布与考试节奏','Question bank and exam pacing'),'<p>'+T('题量来自当前课程的实际题库；难度为本站编辑标注，不是 UW 官方评级。建议用时仅供练习安排。','Counts come from the current course bank. Difficulty labels are editorial, not UW ratings. Suggested times are practice estimates.')+'</p><div class="study-table"><table><thead><tr><th>'+T('主题','Topic')+'</th><th>'+T('题量 / 占比','Count / share')+'</th><th>'+T('单题建议用时','Suggested time per problem')+'</th></tr></thead><tbody>'+topics.map(t=>{const qs=problems.filter(p=>p.topic===t.id),times=qs.map(p=>p.minutes);return '<tr><td>'+esc(t.name)+'</td><td>'+qs.length+' / '+Math.round(qs.length/problems.length*100)+'%</td><td>'+Math.min(...times)+'–'+Math.max(...times)+' min</td></tr>';}).join('')+'</tbody></table></div><h3>'+T('难度分布','Difficulty distribution')+'</h3><ul>'+[...levels].map(([level,n])=>'<li>'+esc(level)+': '+n+'</li>').join('')+'</ul><h3>'+T('整套模拟卷','Complete practice papers')+'</h3><ul>'+(window.ExamData||[]).map(e=>'<li>'+esc(e.title)+' · '+e.questions.length+' '+T('个答题栏','answer fields')+' · '+e.minutes+' min · '+e.questions.reduce((n,q)=>n+q.points,0)+' '+T('分','points')+'</li>').join('')+'</ul><p>'+T('用纸写出过程；先按分值分配时间，再留时间检查符号、上下限和回代。本站仅核对最终答案，不给过程部分分。','Show your work on paper. Allocate time by points and reserve time to check signs, bounds, and back-substitution. The site checks final answers without partial credit for written steps.')+'</p>');
  }
  function mathPractice(ctx){
    const {course,p,r}=ctx,m=taxonomy(course,p),main=document.getElementById('main');
    if(main.querySelector('.study-context'))return;
    const block=document.createElement('section');block.className='study-context';
    block.innerHTML='<p><strong>'+courseName(course)+' · Stewart 9e §'+esc(m.section)+'</strong> · '+esc(p.level)+' · '+p.minutes+' min</p><div class="study-actions"><button type="button" class="secondary" data-method-open>'+T('本题方法速查','Method guide for this problem')+'</button><button type="button" class="secondary" data-source-open>'+T('章节 / 难度 / 题源','Chapters / difficulty / sources')+'</button></div>';
    main.querySelector('.question-instruction')?.after(block);
    block.querySelector('[data-method-open]').onclick=()=>{
      r.hints=Math.max(1,r.hints);S.markReview(r);ctx.save();ctx.refresh();
      const d=panel(T('本题方法与公式','Method and formulas for this problem'),'<p>'+esc(m.name)+' · Stewart 9e §'+esc(m.section)+'</p>'+(course==='math125'?formulaHTML(p.topic):'<p>'+esc(ctx.topics.find(t=>t.id===p.topic)?.note||'')+'</p>')+'<p>'+esc(course==='math125'?methodNote(p.topic):p.hints[0])+'</p><p>'+T('查看公式计为使用提示。之后需要两轮独立答对。','Viewing formulas counts as help. Complete two independent rounds afterward.')+'</p><button class="primary" id="study-guide-card">'+T('前往方法速查对应卡片','Open the matching method card')+'</button>');
      d.querySelector('#study-guide-card').onclick=()=>{d.close();ctx.openGuide(p.topic);};
    };
    block.querySelector('[data-source-open]').onclick=()=>coverage(course,ctx.topics);
    const heading=main.querySelector('.page-heading, .practice-head'),summary=document.createElement('section');summary.className='study-bank-summary';
    const minutes=ctx.problems.map(q=>q.minutes);summary.innerHTML='<strong>'+ctx.problems.length+' '+T('题','problems')+' · '+ctx.topics.length+' '+T('个主题','topics')+' · '+Math.min(...minutes)+'–'+Math.max(...minutes)+' min / '+T('题','problem')+'</strong><button class="secondary">'+T('题库分布与模考用时','Bank distribution and exam timing')+'</button>';summary.querySelector('button').onclick=()=>bankOverview(ctx);heading?.after(summary);
    const levelButton=document.getElementById('hint-btn');if(levelButton)levelButton.textContent=[T('第 1 级：选法提示','Level 1: choose a method'),T('第 2 级：关键代换 / 拆分','Level 2: key substitution / decomposition'),T('第 3 级：展开完整步骤','Level 3: show full steps'),T('完整步骤已展开','Full steps revealed')][Math.min(3,r.hints)];
    if(r.needsReview){const progress=document.createElement('p');progress.className='study-retry-progress';progress.textContent=T('独立重练进度：','Independent retry progress: ')+(r.independentStreak||0)+'/2 · '+T('第一轮答对后，点击重新独立做开始第二轮；重复检查不累计。','After the first pass, start a fresh round. Repeated checks do not count.');block.append(progress);}
    if(r.retryStatus==='first-pass')document.getElementById('retry-btn').textContent=T('开始第 2 轮（清空答案）','Start round 2 (clear answer)');
    const hint=main.querySelector('.hint-intro');if(hint)hint.textContent=T('三级路线：选法提示 → 关键代换 / 拆分 → 完整步骤。每次只展开下一步。','Three levels: choose a method → key substitution / decomposition → full worked steps. Reveal one level at a time.');
    if(r.attempts||r.needsReview){
      const panel=tagControls(r,ctx.save);main.querySelector('.question-bottom')?.after(panel);
      if(r.tagSource==='verified'&&r.errorTags?.length){const note=document.createElement('p');note.className='study-diagnosis';note.textContent=T('答案核对发现：','Answer check detected: ')+r.errorTags.map(t=>labels[t]?.()).join(' · ');panel.prepend(note);}
    }
    if(r.retryStatus){const mark=document.createElement('p');mark.className='study-status';mark.textContent=r.retryStatus==='cleared'?T('重新挑战已完成','Retry completed independently'):r.retryStatus==='first-pass'?T('第 1 轮已答对，请开始第 2 轮','Round 1 passed; start round 2'):r.retryStatus==='in-progress'?T('重新挑战进行中','Retry in progress'):T('等待重新挑战','Ready to retry');block.append(mark);}
    if(r.mastered&&reviewCause!=='all'){const next=ctx.problems.find(q=>q.id!==p.id&&ctx.rec(q.id).needsReview&&(reviewCause==='unclassified'?!ctx.rec(q.id).errorTags?.length||ctx.rec(q.id).errorTags.includes('unclassified'):ctx.rec(q.id).errorTags?.includes(reviewCause)));if(next){const b=document.createElement('button');b.className='primary';b.textContent=T('继续下一道同错因题','Continue to the next problem with this cause');b.onclick=()=>ctx.selectProblem(next.id,true);block.append(b);}}
    const shortcut=document.createElement('p');shortcut.className='study-keyboard';shortcut.textContent=T('快捷键：Ctrl / ⌘ + Enter 检查答案；Ctrl / ⌘ + Shift + H 下一步提示。','Shortcuts: Ctrl / ⌘ + Enter to check; Ctrl / ⌘ + Shift + H for the next hint.');main.querySelector('#syntax-tip')?.after(shortcut);
    const input=document.getElementById('answer');if(input){input.setAttribute('enterkeyhint','done');input.setAttribute('inputmode','text');}
  }
  let reviewCause='all';
  function mathReview(ctx){
    const cards=[...document.querySelectorAll('.review-card')];
    for(const card of cards){
      const id=card.querySelector('[data-retry]')?.dataset.retry,p=ctx.problems.find(q=>q.id===id);if(!p)continue;
      const r=ctx.rec(id),text=document.createElement('p');card.dataset.reviewId=id;text.className='study-review-tags';text.textContent=(r.errorTags?.length?r.errorTags:['unclassified']).map(t=>labels[t]?.()).filter(Boolean).join(' · ');card.querySelector('.review-details').append(text);const progress=document.createElement('p');progress.className='study-retry-progress';progress.textContent=r.mastered&&r.independentStreak===undefined?T('历史已攻克记录（沿用）','Previously mastered record (preserved)'):T('连续独立答对：','Consecutive independent rounds: ')+(r.independentStreak||0)+'/2';card.querySelector('.review-details').append(progress);
      const next=ctx.problems.filter(q=>q.topic===p.topic&&q.id!==p.id).sort((a,b)=>Number(ctx.rec(a.id).mastered)-Number(ctx.rec(b.id).mastered))[0];
      if(next){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=T('同类题挑战','Challenge a related problem');b.onclick=()=>{ctx.rec(next.id).relatedTo=p.id;ctx.selectProblem(next.id,true);};card.querySelector('.review-action').append(b);}
    }
      const toolbar=document.createElement('section');toolbar.className='study-review-tools';
    const tags=['method','backsub','bounds','convergence','sign','coefficient','domain','calculation','constant','format','unclassified'];
    const matches=(card,tag)=>{const r=ctx.rec(card.dataset.reviewId),list=r.errorTags?.length?r.errorTags:['unclassified'];return tag==='all'||list.includes(tag);};
    toolbar.innerHTML='<label for="study-error-filter">'+T('按错因筛选','Filter by error cause')+'</label><select id="study-error-filter"><option value="all">'+T('全部错因','All causes')+' ('+cards.length+')</option>'+tags.map(t=>'<option value="'+t+'">'+esc(labels[t]())+' ('+cards.filter(c=>matches(c,t)).length+')</option>').join('')+'</select><button class="primary" id="study-train-cause">'+T('按该错因开始重练','Start retrying this cause')+'</button><p id="study-filter-status" role="status" aria-live="polite"></p>';
    document.querySelector('.review-toolbar')?.after(toolbar);
    const select=toolbar.querySelector('select');select.value=reviewCause;
    const update=()=>{reviewCause=select.value;cards.forEach(c=>{c.hidden=!matches(c,reviewCause);});const visible=cards.filter(c=>!c.hidden);toolbar.querySelector('button').disabled=!visible.length;toolbar.querySelector('[role="status"]').textContent=visible.length+' '+T('道题匹配；连续两轮独立答对后移出待巩固列表。','matching problems; two independent rounds clear a pending problem.');};
    select.onchange=update;toolbar.querySelector('button').onclick=()=>{const next=cards.find(c=>!c.hidden);if(next)ctx.selectProblem(next.dataset.reviewId,true);};update();
    const empty=document.querySelector('.empty-state');if(empty&&ctx.reviewFilter!=='resolved'){
      const started=ctx.problems.some(p=>{const r=ctx.rec(p.id);return r.attempts||r.hints||r.solution;});
      empty.querySelector('h2').textContent=started?T('当前没有待巩固的题','No pending review problems'):T('还没开始作答，错题本等待第一轮练习','No attempts yet — start your first practice round');
      empty.querySelector('p').textContent=started?T('继续按主题练习；答错或使用提示的题会自动进入这里。','Continue practicing. Incorrect or assisted work automatically enters this queue.'):T('答错、查看公式卡片、使用提示或展开解答，都会自动进入待巩固列表。','Incorrect answers, formula cards, hints, or worked solutions automatically add a problem to this queue.');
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
    const b=document.createElement('button');b.type='button';b.className='language-toggle study-backup-toggle';b.id='study-backup';b.textContent=T('备份 / 导入','Backup / import');b.onclick=()=>backupPanel();
    const sidebar=document.querySelector('.sidebar');
    if(sidebar){const controls=document.createElement('div');controls.className='study-backup-actions';controls.innerHTML='<button type="button" id="study-export-direct">'+T('导出进度（JSON）','Export progress (JSON)')+'</button><button type="button" id="study-import-direct">'+T('导入进度','Import progress')+'</button><span role="status" aria-live="polite"></span>';sidebar.querySelector('.sidebar-label')?.after(controls);controls.querySelector('#study-export-direct').onclick=()=>{try{download(S.snapshot(localStorage,false));controls.querySelector('[role="status"]').textContent=T('已导出当前所有课程记录。','Exported all current course records.');}catch(e){controls.querySelector('[role="status"]').textContent=errorText(e.message);}};controls.querySelector('#study-import-direct').onclick=()=>backupPanel(true);}
    else (host||document.body).append(b);
    document.addEventListener('click',e=>{if(!e.target.closest('.course-menu'))document.querySelectorAll('.course-menu[open]').forEach(menu=>menu.open=false);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.course-menu[open]').forEach(menu=>{menu.open=false;menu.querySelector('summary').focus();});});
    document.addEventListener('click',event=>{if(event.target.closest('#export-data')){event.preventDefault();event.stopImmediatePropagation();backupPanel();}},true);
    document.addEventListener('keydown',event=>{
      if(event.isComposing||!(event.ctrlKey||event.metaKey))return;
      if(event.key==='Enter'&&event.target.id==='answer'){event.preventDefault();document.getElementById('answer-form')?.requestSubmit();}
      if(event.shiftKey&&event.key.toLowerCase()==='h'&&!document.querySelector('dialog[open]')){const b=document.getElementById('hint-btn');if(b&&!b.disabled){event.preventDefault();b.click();}}
    });
  });
  window.StudyTools={t:T,esc,backupPanel,mathPractice,mathReview,coverage,examReport,examSetup,cseCard,cseReview,cseExamReport,taxonomy,enhanceGuide,focusMethod,bankOverview};
})();
