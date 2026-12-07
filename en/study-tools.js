(() => {
  'use strict';
  const S=window.StudyState;
  const T=(zh,en)=>document.documentElement.lang==='en'?en:zh;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels={
    sign:()=>T("Sign error",'Sign error'),coefficient:()=>T("Coefficient / chain rule",'Coefficient / chain rule'),
    method:()=>T("Method choice (self-assessed)",'Method choice (self-assessed)'),bounds:()=>T("Bounds / back-substitution (self-assessed)",'Bounds / back-substitution (self-assessed)'),
    domain:()=>T("Domain (self-assessed)",'Domain (self-assessed)'),calculation:()=>T("Algebra (self-assessed)",'Algebra (self-assessed)'),
    constant:()=>T("Missing + C on paper (self-check)",'Missing + C on paper (self-check)'),format:()=>T("Input format",'Input format'),unclassified:()=>T("Not yet diagnosed",'Not yet diagnosed'),
    loop:()=>T("Loop boundaries (self-assessed)",'Loop boundaries (self-assessed)'),index:()=>T("Array indices (self-assessed)",'Array indices (self-assessed)'),reference:()=>T("References / aliases (self-assessed)",'References / aliases (self-assessed)'),input:()=>T("Input consumption (self-assessed)",'Input consumption (self-assessed)'),return:()=>T("Returns / scope (self-assessed)",'Returns / scope (self-assessed)'),
    backsub:()=>T("Missing trig back-substitution (self-assessed)",'Missing trig back-substitution (self-assessed)'),convergence:()=>T("Improper integral convergence (self-assessed)",'Improper integral convergence (self-assessed)')
  };
  const courseName=c=>c==='cse121'?'CSE 121':c.replace('math','MATH ');
  const chapter={
    math124:{limits:'2.1–2.8',derivatives:'3.1–3.6',parametric:'10.1–10.2',applications:'3.9–3.10',optimization:'4.1, 4.3–4.7'},
    math125:{parts:'7.1',trig:'7.2',sub:'7.3',fractions:'7.4',mixed:'6.4, 7.7–7.8',foundations:'4.9, 5.1–5.5, 6.1',volumes:'6.2–6.3',arc:'8.1',mass:'8.3',ode:'9.1, 9.3–9.4',centroid:'8.3',diffeq:'9.1, 9.3–9.4',improper:'7.8',work:'6.4',numeric:'7.7',net:'5.4'},
    math126:{vectors:'12.1–12.6',motion:'13.1–13.4',partials:'14.1, 14.3–14.6',extrema:'14.7–14.8',series:'11.1–11.2, 11.5, 11.9',taylor:'11.10–11.11'}
  };
  const exam125={midterm2:{'1a':'parts','1b':'sub','2':'fractions','3':'improper','4a':'volumes','4b':'numeric','5':'work'},final:{'1a':'parts','1b':'trig','2a':'fractions','2b':'sub','3a':'improper','3b':'improper','4a':'net','4b':'net','5':'volumes','6a':'arc','6b':'numeric','7a':'work','7b':'centroid','8':'diffeq','9a':'diffeq','9b':'diffeq','9c':'diffeq'}};
  const extraNames={improper:()=>T("Improper integrals",'Improper integrals'),work:()=>T("Work",'Work'),numeric:()=>T("Numerical integration",'Numerical integration'),net:()=>T("Net change and distance",'Net change and distance')};
  function taxonomy(course,q,examId){
    const id=course==='math125'&&examId?exam125[examId]?.[q.number]||q.topic:q.topic;
    const topicId=({centroid:'mass',diffeq:'ode'})[id]||id;
    const topic=window.LabData?.topics?.find(t=>t.id===topicId)||window.FinalData?.topics?.find(t=>t.id===topicId);
    return {id:id||'other',section:chapter[course]?.[id]||topic?.section||'—',name:topic?.name||extraNames[id]?.()||q.title};
  }
  function panel(title,body){
    let d=document.getElementById('study-dialog');
    if(!d){d=document.createElement('dialog');d.id='study-dialog';d.className='study-dialog';document.body.append(d);}
    d.innerHTML='<div class="study-dialog-head"><h2>'+esc(title)+'</h2><button type="button" data-study-close aria-label="'+esc(T("Close",'Close'))+'">×</button></div><div class="study-dialog-body">'+body+'</div>';
    d.querySelector('[data-study-close]').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close();};d.showModal();return d;
  }
  function download(data,label='integral-lab-backup'){
    const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=u;a.download=label+'-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
  }
  function errorText(code){
    if(code==='foreign-id'||code==='invalid-course')return T("Course, question ID, or module mismatch. Nothing was imported.",'Course, question ID, or module mismatch. Nothing was imported.');
    if(code==='legacy-course')return T("The old backup has no records or cannot be assigned to one course.",'The old backup has no records or cannot be assigned to one course.');
    if(code==='storage-failed')return T("Browser storage failed. The original records were restored where possible. Free storage space or use a regular browser window.",'Browser storage failed. The original records were restored where possible. Free storage space or use a regular browser window.');
    if(code==='too-large')return T("The backup exceeds the 8 MB limit.",'The backup exceeds the 8 MB limit.');
    return T("Invalid file format or records. No course data was written.",'Invalid file format or records. No course data was written.');
  }
  function backupPanel(focusImport=false){
    const d=panel(T("Back up and transfer study records",'Back up and transfer study records'),`<p>${T("Records stay in this browser. Export JSON and import it on another device, browser, or website origin.",'Records stay in this browser. Export JSON and import it on another device, browser, or website origin.')}</p><p>${T("Backups include all four courses, drafts, reviews, and practice exams. Running exams keep their original deadlines when imported.",'Backups include all four courses, drafts, reviews, and practice exams. Running exams keep their original deadlines when imported.')}</p><button class="secondary" id="study-export">${T("Export all courses as JSON",'Export all courses as JSON')}</button><hr><label for="study-import">${T("Choose a backup (JSON, up to 8 MB)",'Choose a backup (JSON, up to 8 MB)')}</label><input id="study-import" type="file" accept=".json,application/json"><div id="study-import-preview" role="status" aria-live="polite"></div><p class="study-muted">${T("Import affects only the included courses. Other website data stays untouched. Cloud sync is not enabled.",'Import affects only the included courses. Other website data stays untouched. Cloud sync is not enabled.')}</p>`);
    const status=d.querySelector('#study-import-preview');
    d.querySelector('#study-export').onclick=()=>{try{const data=S.snapshot(localStorage,false);download(data);status.textContent=T("Exported. Keep the file somewhere safe; it contains your answers and drafts.",'Exported. Keep the file somewhere safe; it contains your answers and drafts.');}catch(e){status.textContent=errorText(e.message)+' ['+e.message+']';}};
    d.querySelector('#study-import').onchange=async event=>{
      const file=event.target.files[0];if(!file)return;
      try{
        if(file.size>8000000)throw Error('too-large');
        const data=S.parse(await file.text());
        status.innerHTML='<h3>'+T("Import preview",'Import preview')+'</h3><ul>'+S.counts(data).map(row=>'<li>'+courseName(row.course)+': '+row.practice+' '+T("practice records, ",'practice records, ')+row.exams+' '+T("exam attempts",'exam attempts')+'</li>').join('')+'</ul><label for="study-import-mode">'+T("Existing records",'Existing records')+'</label><select id="study-import-mode"><option value="merge">'+T("Merge: keep local work; add missing or blank records",'Merge: keep local work; add missing or blank records')+'</option><option value="replace">'+T("Replace: overwrite local records for included courses",'Replace: overwrite local records for included courses')+'</option></select><p>'+T("A recovery backup of current records is downloaded before import. The page then reloads.",'A recovery backup of current records is downloaded before import. The page then reloads.')+'</p><button class="primary" id="study-apply-import">'+T("Apply import",'Apply import')+'</button>';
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
    box.innerHTML='<legend>'+T("Reflect on the error / choose any",'Reflect on the error / choose any')+'</legend><p>'+(kind==='cse'?T("Use code traces and test results to reflect on the cause.",'Use code traces and test results to reflect on the cause.'):T("Only an opposite sign or a constant factor can be checked automatically from the answer. Review your written method, bounds, and algebra yourself. + C is optional in the input but belongs in written work.",'Only an opposite sign or a constant factor can be checked automatically from the answer. Review your written method, bounds, and algebra yourself. + C is optional in the input but belongs in written work.'))+'</p>'+(kind==='math'?['sign','coefficient','method','backsub','bounds','convergence','domain','calculation','constant']:['loop','index','reference','input','return','calculation']).map(tag=>'<label><input type="checkbox" value="'+tag+'" '+(record.errorTags?.includes(tag)?'checked':'')+'>'+esc(labels[tag]())+'</label>').join('');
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
    return '<div class="study-formula-block">'+rows.map(latex=>window.katex?window.katex.renderToString(latex,{displayMode:true,output:'mathml',throwOnError:true,trust:false}):'<p>'+T("Loading formula.",'Loading formula.')+'</p>').join('')+'</div>';
  }
  function methodNote(id){
    if(id==='sub')return T("Assume a > 0. Choose the angle interval from the domain of x and check square-root signs. Write dx and back-substitute; definite integrals may use angle bounds, but never mix variables.",'Assume a > 0. Choose the angle interval from the domain of x and check square-root signs. Write dx and back-substitute; definite integrals may use angle bounds, but never mix variables.');
    if(id==='fractions')return T("The first template assumes a ≠ b and numerator degree below 3; otherwise divide first. Include every repeated-factor power and a linear numerator for each irreducible quadratic. A, B, and D are unknown coefficients.",'The first template assumes a ≠ b and numerator degree below 3; otherwise divide first. Include every repeated-factor power and a linear numerator for each irreducible quadratic. A, B, and D are unknown coefficients.');
    if(id==='mass')return T("Assume a uniform lamina, f(x) ≥ g(x), and A > 0. Split intervals when the curves exchange positions. Nonuniform density requires separate mass and moment integrals.",'Assume a uniform lamina, f(x) ≥ g(x), and A > 0. Split intervals when the curves exchange positions. Nonuniform density requires separate mass and moment integrals.');
    if(id==='ode')return T("Before dividing by h(y), check equilibrium solutions where h(y) = 0. Apply the initial value after integrating and check the domain.",'Before dividing by h(y), check equilibrium solutions where h(y) = 0. Apply the initial value after integrating and check the domain.');
    if(id==='mixed')return T("Split at interior singularities. Both improper integrals must converge; symmetric cancellation is not convergence.",'Split at interior singularities. Both improper integrals must converge; symmetric cancellation is not convergence.');
    return T("Check variables, intervals, and conditions before applying a formula. The card does not replace this problem’s worked solution.",'Check variables, intervals, and conditions before applying a formula. The card does not replace this problem’s worked solution.');
  }
  function enhanceGuide(course,topics){
    const main=document.getElementById('main'),grid=main.querySelector('.method-grid')||main;
    topics.forEach(t=>{
      let card=document.getElementById('method-'+t.id);
      if(!card){card=document.createElement('article');card.className='method-card';card.id='method-'+t.id;card.innerHTML='<h2>'+esc(t.name)+'</h2><p>'+esc(t.note)+'</p>';grid.append(card);}
      card.tabIndex=-1;
      if(course==='math125'&&!card.querySelector('.study-formula-block')){card.insertAdjacentHTML('beforeend',formulaHTML(t.id)+'<p>'+esc(methodNote(t.id))+'</p>');}
    });
    if(!main.querySelector('#study-return-problem')){const b=document.createElement('button');b.id='study-return-problem';b.className='secondary';b.textContent=T("Return to your problem",'Return to your problem');b.onclick=()=>document.getElementById('practice-nav').click();main.prepend(b);}
  }
  function focusMethod(id){const card=document.getElementById('method-'+id);if(card){card.scrollIntoView({block:'center',behavior:'auto'});card.focus({preventScroll:true});card.classList.add('study-method-focus');}}
  function bankOverview(ctx){
    const {problems,topics}=ctx,levels=new Map();problems.forEach(p=>levels.set(p.level,(levels.get(p.level)||0)+1));
    panel(T("Question bank and exam pacing",'Question bank and exam pacing'),'<p>'+T("Counts come from the current course bank. Difficulty labels are editorial, not UW ratings. Suggested times are practice estimates.",'Counts come from the current course bank. Difficulty labels are editorial, not UW ratings. Suggested times are practice estimates.')+'</p><div class="study-table"><table><thead><tr><th>'+T("Topic",'Topic')+'</th><th>'+T("Count / share",'Count / share')+'</th><th>'+T("Suggested time per problem",'Suggested time per problem')+'</th></tr></thead><tbody>'+topics.map(t=>{const qs=problems.filter(p=>p.topic===t.id),times=qs.map(p=>p.minutes);return '<tr><td>'+esc(t.name)+'</td><td>'+qs.length+' / '+Math.round(qs.length/problems.length*100)+'%</td><td>'+Math.min(...times)+'–'+Math.max(...times)+' min</td></tr>';}).join('')+'</tbody></table></div><h3>'+T("Difficulty distribution",'Difficulty distribution')+'</h3><ul>'+[...levels].map(([level,n])=>'<li>'+esc(level)+': '+n+'</li>').join('')+'</ul><h3>'+T("Complete practice papers",'Complete practice papers')+'</h3><ul>'+(window.ExamData||[]).map(e=>'<li>'+esc(e.title)+' · '+e.questions.length+' '+T("answer fields",'answer fields')+' · '+e.minutes+' min · '+e.questions.reduce((n,q)=>n+q.points,0)+' '+T("points",'points')+'</li>').join('')+'</ul><p>'+T("Show your work on paper. Allocate time by points and reserve time to check signs, bounds, and back-substitution. The site checks final answers without partial credit for written steps.",'Show your work on paper. Allocate time by points and reserve time to check signs, bounds, and back-substitution. The site checks final answers without partial credit for written steps.')+'</p>');
  }
  function mathPractice(ctx){
    const {course,p,r}=ctx,m=taxonomy(course,p),main=document.getElementById('main');
    if(main.querySelector('.study-context'))return;
    const block=document.createElement('section');block.className='study-context';
    block.innerHTML='<p><strong>'+courseName(course)+' · Stewart 9e §'+esc(m.section)+'</strong> · '+esc(p.level)+' · '+p.minutes+' min</p><div class="study-actions"><button type="button" class="secondary" data-method-open>'+T("Method guide for this problem",'Method guide for this problem')+'</button><button type="button" class="secondary" data-source-open>'+T("Chapters / difficulty / sources",'Chapters / difficulty / sources')+'</button></div>';
    main.querySelector('.question-instruction')?.after(block);
    block.querySelector('[data-method-open]').onclick=()=>{
      r.hints=Math.max(1,r.hints);S.markReview(r);ctx.save();ctx.refresh();
      const d=panel(T("Method and formulas for this problem",'Method and formulas for this problem'),'<p>'+esc(m.name)+' · Stewart 9e §'+esc(m.section)+'</p>'+(course==='math125'?formulaHTML(p.topic):'<p>'+esc(ctx.topics.find(t=>t.id===p.topic)?.note||'')+'</p>')+'<p>'+esc(course==='math125'?methodNote(p.topic):p.hints[0])+'</p><p>'+T("Viewing formulas counts as help. Complete two independent rounds afterward.",'Viewing formulas counts as help. Complete two independent rounds afterward.')+'</p><button class="primary" id="study-guide-card">'+T("Open the matching method card",'Open the matching method card')+'</button>');
      d.querySelector('#study-guide-card').onclick=()=>{d.close();ctx.openGuide(p.topic);};
    };
    block.querySelector('[data-source-open]').onclick=()=>coverage(course,ctx.topics);
    const heading=main.querySelector('.page-heading, .practice-head'),summary=document.createElement('section');summary.className='study-bank-summary';
    const minutes=ctx.problems.map(q=>q.minutes);summary.innerHTML='<strong>'+ctx.problems.length+' '+T("problem",'problems')+' · '+ctx.topics.length+' '+T("topics",'topics')+' · '+Math.min(...minutes)+'–'+Math.max(...minutes)+' min / '+T("problem",'problem')+'</strong><button class="secondary">'+T("Bank distribution and exam timing",'Bank distribution and exam timing')+'</button>';summary.querySelector('button').onclick=()=>bankOverview(ctx);heading?.after(summary);
    const levelButton=document.getElementById('hint-btn');if(levelButton)levelButton.textContent=[T("Level 1: choose a method",'Level 1: choose a method'),T("Level 2: key substitution / decomposition",'Level 2: key substitution / decomposition'),T("Level 3: show full steps",'Level 3: show full steps'),T("Full steps revealed",'Full steps revealed')][Math.min(3,r.hints)];
    if(r.needsReview){const progress=document.createElement('p');progress.className='study-retry-progress';progress.textContent=T("Independent retry progress: ",'Independent retry progress: ')+(r.independentStreak||0)+'/2 · '+T("After the first pass, start a fresh round. Repeated checks do not count.",'After the first pass, start a fresh round. Repeated checks do not count.');block.append(progress);}
    if(r.retryStatus==='first-pass')document.getElementById('retry-btn').textContent=T("Start round 2 (clear answer)",'Start round 2 (clear answer)');
    const hint=main.querySelector('.hint-intro');if(hint)hint.textContent=T("Three levels: choose a method → key substitution / decomposition → full worked steps. Reveal one level at a time.",'Three levels: choose a method → key substitution / decomposition → full worked steps. Reveal one level at a time.');
    if(r.attempts||r.needsReview){
      const panel=tagControls(r,ctx.save);main.querySelector('.question-bottom')?.after(panel);
      if(r.tagSource==='verified'&&r.errorTags?.length){const note=document.createElement('p');note.className='study-diagnosis';note.textContent=T("Answer check detected: ",'Answer check detected: ')+r.errorTags.map(t=>labels[t]?.()).join(' · ');panel.prepend(note);}
    }
    if(r.retryStatus){const mark=document.createElement('p');mark.className='study-status';mark.textContent=r.retryStatus==='cleared'?T("Retry completed independently",'Retry completed independently'):r.retryStatus==='first-pass'?T("Round 1 passed; start round 2",'Round 1 passed; start round 2'):r.retryStatus==='in-progress'?T("Retry in progress",'Retry in progress'):T("Ready to retry",'Ready to retry');block.append(mark);}
    if(r.mastered&&reviewCause!=='all'){const next=ctx.problems.find(q=>q.id!==p.id&&ctx.rec(q.id).needsReview&&(reviewCause==='unclassified'?!ctx.rec(q.id).errorTags?.length||ctx.rec(q.id).errorTags.includes('unclassified'):ctx.rec(q.id).errorTags?.includes(reviewCause)));if(next){const b=document.createElement('button');b.className='primary';b.textContent=T("Continue to the next problem with this cause",'Continue to the next problem with this cause');b.onclick=()=>ctx.selectProblem(next.id,true);block.append(b);}}
    const shortcut=document.createElement('p');shortcut.className='study-keyboard';shortcut.textContent=T("Shortcuts: Ctrl / ⌘ + Enter to check; Ctrl / ⌘ + Shift + H for the next hint.",'Shortcuts: Ctrl / ⌘ + Enter to check; Ctrl / ⌘ + Shift + H for the next hint.');main.querySelector('#syntax-tip')?.after(shortcut);
    const input=document.getElementById('answer');if(input){input.setAttribute('enterkeyhint','done');input.setAttribute('inputmode','text');}
  }
  let reviewCause='all';
  function mathReview(ctx){
    const cards=[...document.querySelectorAll('.review-card')];
    for(const card of cards){
      const id=card.querySelector('[data-retry]')?.dataset.retry,p=ctx.problems.find(q=>q.id===id);if(!p)continue;
      const r=ctx.rec(id),text=document.createElement('p');card.dataset.reviewId=id;text.className='study-review-tags';text.textContent=(r.errorTags?.length?r.errorTags:['unclassified']).map(t=>labels[t]?.()).filter(Boolean).join(' · ');card.querySelector('.review-details').append(text);const progress=document.createElement('p');progress.className='study-retry-progress';progress.textContent=r.mastered&&r.independentStreak===undefined?T("Previously mastered record (preserved)",'Previously mastered record (preserved)'):T("Consecutive independent rounds: ",'Consecutive independent rounds: ')+(r.independentStreak||0)+'/2';card.querySelector('.review-details').append(progress);
      const next=ctx.problems.filter(q=>q.topic===p.topic&&q.id!==p.id).sort((a,b)=>Number(ctx.rec(a.id).mastered)-Number(ctx.rec(b.id).mastered))[0];
      if(next){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=T("Challenge a related problem",'Challenge a related problem');b.onclick=()=>{ctx.rec(next.id).relatedTo=p.id;ctx.selectProblem(next.id,true);};card.querySelector('.review-action').append(b);}
    }
      const toolbar=document.createElement('section');toolbar.className='study-review-tools';
    const tags=['method','backsub','bounds','convergence','sign','coefficient','domain','calculation','constant','format','unclassified'];
    const matches=(card,tag)=>{const r=ctx.rec(card.dataset.reviewId),list=r.errorTags?.length?r.errorTags:['unclassified'];return tag==='all'||list.includes(tag);};
    toolbar.innerHTML='<label for="study-error-filter">'+T("Filter by error cause",'Filter by error cause')+'</label><select id="study-error-filter"><option value="all">'+T("All causes",'All causes')+' ('+cards.length+')</option>'+tags.map(t=>'<option value="'+t+'">'+esc(labels[t]())+' ('+cards.filter(c=>matches(c,t)).length+')</option>').join('')+'</select><button class="primary" id="study-train-cause">'+T("Start retrying this cause",'Start retrying this cause')+'</button><p id="study-filter-status" role="status" aria-live="polite"></p>';
    document.querySelector('.review-toolbar')?.after(toolbar);
    const select=toolbar.querySelector('select');select.value=reviewCause;
    const update=()=>{reviewCause=select.value;cards.forEach(c=>{c.hidden=!matches(c,reviewCause);});const visible=cards.filter(c=>!c.hidden);toolbar.querySelector('button').disabled=!visible.length;toolbar.querySelector('[role="status"]').textContent=visible.length+' '+T("matching problems; two independent rounds clear a pending problem.",'matching problems; two independent rounds clear a pending problem.');};
    select.onchange=update;toolbar.querySelector('button').onclick=()=>{const next=cards.find(c=>!c.hidden);if(next)ctx.selectProblem(next.dataset.reviewId,true);};update();
    const empty=document.querySelector('.empty-state');if(empty&&ctx.reviewFilter!=='resolved'){
      const started=ctx.problems.some(p=>{const r=ctx.rec(p.id);return r.attempts||r.hints||r.solution;});
      empty.querySelector('h2').textContent=started?T("No pending review problems",'No pending review problems'):T("No attempts yet — start your first practice round",'No attempts yet — start your first practice round');
      empty.querySelector('p').textContent=started?T("Continue practicing. Incorrect or assisted work automatically enters this queue.",'Continue practicing. Incorrect or assisted work automatically enters this queue.'):T("Incorrect answers, formula cards, hints, or worked solutions automatically add a problem to this queue.",'Incorrect answers, formula cards, hints, or worked solutions automatically add a problem to this queue.');
    }
  }
  function coverage(course,topics){
    const code=course.replace('math','');
    panel(T("Course mapping, difficulty, and sources",'Course mapping, difficulty, and sources'),'<p>'+T("Section references use Stewart, Calculus: Early Transcendentals, 9th edition. This table describes this question bank; your instructor determines the actual schedule and exam scope.",'Section references use Stewart, Calculus: Early Transcendentals, 9th edition. This table describes this question bank; your instructor determines the actual schedule and exam scope.')+'</p><div class="study-table"><table><thead><tr><th>'+T("Topic",'Topic')+'</th><th>Stewart 9e</th></tr></thead><tbody>'+topics.map(t=>'<tr><td>'+esc(t.name)+'</td><td>§'+esc(chapter[course]?.[t.id]||t.section)+'</td></tr>').join('')+'</tbody></table></div><h3>'+T("Difficulty",'Difficulty')+'</h3><p>'+T("Foundation problems check concepts and method selection. Midterm/final-level problems require multiple steps or a mathematical setup. Advanced problems combine methods, cases, or boundary analysis. These are editorial labels, not UW ratings.",'Foundation problems check concepts and method selection. Midterm/final-level problems require multiple steps or a mathematical setup. Advanced problems combine methods, cases, or boundary analysis. These are editorial labels, not UW ratings.')+'</p><h3>'+T("Original work and references",'Original work and references')+'</h3><p>'+T("The questions and PDF notes are original study materials. Official exam archives are linked as format and pacing references; entire official papers are not copied into the bank. Answer checks do not reproduce UW grading of written work.",'The questions and PDF notes are original study materials. Official exam archives are linked as format and pacing references; entire official papers are not copied into the bank. Answer checks do not reproduce UW grading of written work.')+'</p><p><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m'+code+'/">'+T("Official UW syllabus and exam archives",'Official UW syllabus and exam archives')+'</a></p><p>'+T("The foundation papers for MATH 124/126 cover only the first two bank topics and are not full Midterm 2 papers. Finals are selected-topic practice papers; no paper is guaranteed to match a particular UW exam.",'The foundation papers for MATH 124/126 cover only the first two bank topics and are not full Midterm 2 papers. Finals are selected-topic practice papers; no paper is guaranteed to match a particular UW exam.')+'</p>');
  }
  function examReport(course,exam,results,attempt){
    const groups=new Map();exam.questions.forEach((q,i)=>{const m=taxonomy(course,q,exam.id),row=groups.get(m.id)||{...m,total:0,score:0,answered:0,count:0};row.total+=q.points;row.score+=results[i].correct?q.points:0;row.count++;row.answered+=Boolean(results[i].answer);groups.set(m.id,row);});
    const finished=attempt.finishedAt||Math.min(Date.now(),attempt.deadline),started=attempt.startedAt||attempt.deadline-exam.minutes*60000;
    const minutes=Math.max(0,Math.min(exam.minutes,(finished-started)/60000));
    return '<section class="study-exam-report"><h3>'+T("Review by topic and chapter",'Review by topic and chapter')+'</h3><p>'+T("Time used",'Time used')+': '+minutes.toFixed(1)+' / '+exam.minutes+' min · '+T("Answered",'Answered')+': '+results.filter(r=>r.answer).length+' / '+results.length+'</p><div class="study-table"><table><thead><tr><th>'+T("Topic",'Topic')+'</th><th>Stewart 9e</th><th>'+T("Answer-based score",'Answer-based score')+'</th><th>'+T("Answered",'Answered')+'</th></tr></thead><tbody>'+[...groups.values()].map(r=>'<tr><td>'+esc(r.name)+'</td><td>§'+esc(r.section)+'</td><td>'+r.score+'/'+r.total+' ('+Math.round(r.score/r.total*100)+'%)</td><td>'+r.answered+'/'+r.count+'</td></tr>').join('')+'</tbody></table></div><p>'+T("Scores use final answers, with no partial credit for written steps; blanks score zero. Elapsed time is estimated for old attempts without a submission timestamp.",'Scores use final answers, with no partial credit for written steps; blanks score zero. Elapsed time is estimated for old attempts without a submission timestamp.')+'</p></section>';
  }
  function examSetup(course,exam){
    const types=[...new Set(exam.questions.map(q=>taxonomy(course,q,exam.id).name))];
    return '<p class="study-exam-pace">'+T("Suggested pace per answer field",'Suggested pace per answer field')+' '+(exam.minutes/exam.questions.length).toFixed(1)+' min · '+T("Covers",'Covers')+': '+types.map(esc).join(' · ')+'. '+T("Show your work on paper. The timer keeps running when you change language or course.",'Show your work on paper. The timer keeps running when you change language or course.')+'</p>';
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
      const next=Object.values(questions).find(n=>n.id!==id&&n.topic===q.topic);if(next){const a=document.createElement('a');a.className='cse-btn';a.href='#practice/'+next.id;a.textContent=T("Challenge a related problem",'Challenge a related problem');card.append(a);}
    });
  }
  function cseExamReport(exam,run,questions,topics,isCorrect){
    const groups=new Map();for(const id of exam[3]){const q=questions[id],e=run.answers[id]||{},r=groups.get(q.topic)||{total:0,correct:0,pending:0};r.total++;r.correct+=Number(isCorrect(q,e));r.pending+=Number(Boolean(q.signature&&e.value&&e.result==null));groups.set(q.topic,r);}
    const start=run.startedAt||run.deadline-45*60000,end=run.finishedAt||Math.min(Date.now(),run.deadline),minutes=Math.max(0,Math.min(45,(end-start)/60000));
    return '<section class="study-exam-report"><h3>'+T("Review by topic",'Review by topic')+'</h3><p>'+T("Time used",'Time used')+': '+minutes.toFixed(1)+' / 45 min</p><div class="study-table"><table><thead><tr><th>'+T("Topic",'Topic')+'</th><th>'+T("Passed / total",'Passed / total')+'</th><th>'+T("Pending verification",'Pending verification')+'</th></tr></thead><tbody>'+[...groups].map(([id,r])=>'<tr><td>'+esc(topics.find(t=>t[0]===id)?.[1]||id)+'</td><td>'+r.correct+'/'+r.total+'</td><td>'+r.pending+'</td></tr>').join('')+'</tbody></table></div><p>'+T("These are practice checks, not UW E / S / N grades. Programming questions need full test results; unverified work is not a failure. Time is estimated for old attempts.",'These are practice checks, not UW E / S / N grades. Programming questions need full test results; unverified work is not a failure. Time is estimated for old attempts.')+'</p></section>';
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const host=document.querySelector('.topbar-right, .chapter-bar, .cse-top nav, header nav, header');
    const b=document.createElement('button');b.type='button';b.className='language-toggle study-backup-toggle';b.id='study-backup';b.textContent=T("Backup / import",'Backup / import');b.onclick=()=>backupPanel();
    const sidebar=document.querySelector('.sidebar');
    if(sidebar){const controls=document.createElement('div');controls.className='study-backup-actions';controls.innerHTML='<button type="button" id="study-export-direct">'+T("Export progress (JSON)",'Export progress (JSON)')+'</button><button type="button" id="study-import-direct">'+T("Import progress",'Import progress')+'</button><span role="status" aria-live="polite"></span>';sidebar.querySelector('.sidebar-label')?.after(controls);controls.querySelector('#study-export-direct').onclick=()=>{try{download(S.snapshot(localStorage,false));controls.querySelector('[role="status"]').textContent=T("Exported all current course records.",'Exported all current course records.');}catch(e){controls.querySelector('[role="status"]').textContent=errorText(e.message);}};controls.querySelector('#study-import-direct').onclick=()=>backupPanel(true);}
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
