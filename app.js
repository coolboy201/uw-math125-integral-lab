'use strict';
const COURSE='math125';

/* Integral Lab 应用外壳：顶部导航、练习室、错题回顾、方法速查。
   判题沿用 MathLab.check；进度仍保存在浏览器键 uw-math125-lab-v1。 */

const topics = [...LabData.topics, ...FinalData.topics];
const problems = [...LabData.problems, ...FinalData.problems, ...MidtermProblems];
const { esc, math, integral, check } = MathLab;
const KEY = 'uw-math125-lab-v1';
const midtermIds = new Set(MidtermProblems.map(p => p.id));
const SECTIONS = ['practice', 'exams', 'review', 'guide'];
const $ = s => document.querySelector(s);

let persistent = true;
let records = {};
let initialId = 's1';
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (saved && saved.version === 1 && saved.records && typeof saved.records === 'object') {
    records = saved.records;
    if (problems.some(p => p.id === saved.currentId)) initialId = saved.currentId;
  }
} catch { persistent = false; }

let currentId = initialId;
let view = 'practice';
let reviewFilter = 'pending';
let pendingScroll = false;

/* 输入说明只展示解析器真正支持的写法。 */
const ANSWER_KIND = {
  value: '输入数值或精确算式',
  function: '输入 x 的函数',
  diverge: '输入结果，或 DIVERGES',
  convergence: '输入 CONVERGES 或 DIVERGES'
};
const ANSWER_EXAMPLES = {
  value: ['1/4', 'pi/4', 'ln(2)', 'e-2'],
  function: ['2*exp(x)', 'x^2/3', 'y=2*x+1'],
  diverge: ['DIVERGES', '1/2'],
  convergence: ['CONVERGES', 'DIVERGES']
};
const ANTIDERIVATIVE_EXAMPLES = ['x^2/2', 'sqrt(16-x^2)', '3*ln(abs(x))', 'x*exp(2*x)'];

function rec(id) {
  return records[id] || (records[id] = {
    draft: '', note: '', attempts: 0, correct: 0, hints: 0, solution: false,
    needsReview: false, mastered: false, everWrong: false, feedback: null, hintOpen: false
  });
}
function save(){try{localStorage.setItem(KEY,JSON.stringify({version:1,currentId,records}));}catch{persistent=false;}$('#save-status').textContent=persistent?StudyTools.t('保存在此浏览器 · 请定期备份','Saved in this browser · back up regularly'):'当前无法持久保存，请保持此页面打开';}
function rich(s) { return s.split(/(<m>.*?<\/m>)/g).map(part => part.startsWith('<m>') ? math(part.slice(3, -4)) : esc(part)).join(''); }
function topic(id) { return topics.find(t => t.id === id); }
function status(r) { return r.mastered ? '已独立完成' : r.needsReview ? '待巩固' : '未完成'; }
function stats() {
  return {
    mastered: problems.filter(p => rec(p.id).mastered).length,
    pending: problems.filter(p => rec(p.id).needsReview).length,
    attempts: problems.reduce((s, p) => s + rec(p.id).attempts, 0)
  };
}
function answerKind(p) { return p.type && p.type!=='antiderivative' ? (ANSWER_KIND[p.type] || '输入答案') : '输入原函数，+ C 可省略'; }
function answerExamples(p) { return p.type ? (ANSWER_EXAMPLES[p.type] || ['x^2/2']) : ANTIDERIVATIVE_EXAMPLES; }
function answerPlaceholder(p) {
  if (p.type === 'diverge') return '例如 DIVERGES 或 1/2';
  if (p.type === 'function') return '例如 2*exp(x)';
  if (p.type === 'value') return '例如 pi/4 或 ln(2)';
  return '例如 x*sqrt(16-x^2)/2 + ...';
}

/* ---------- 导航 ---------- */

function renderNav() {
  const st = stats();
  $('#total-count').textContent = problems.length;
  const reviewCount = $('#review-count');
  reviewCount.textContent = st.pending;
  reviewCount.classList.toggle('is-empty', st.pending === 0);
  document.querySelectorAll('.section-item').forEach(item => {
    if (item.dataset.view === view) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
}
function topicListHTML() {
  const current = problems.find(p => p.id === currentId);
  const activeTopic = view === 'practice' && current ? topic(current.topic).id : null;
  return topics.map(t => {
    const list = problems.filter(p => p.topic === t.id);
    const done = list.filter(p => rec(p.id).mastered).length;
    return '<button class="topic-item ' + (activeTopic === t.id ? 'selected' : '') + '" type="button" data-topic="' + t.id + '">' +
      '<span class="topic-icon" aria-hidden="true">' + t.icon + '</span>' +
      '<span>' + t.name + '<small>' + t.en + '</small></span>' +
      '<span class="topic-fraction">' + done + '/' + list.length + '</span></button>';
  }).join('');
}
function renderSidebar() {
  $('#topic-nav').innerHTML = topicListHTML();
  $('#drawer-body').innerHTML =
    '<div class="drawer-label">按主题练习</div>' +
    '<nav class="drawer-topics" aria-label="选择积分主题">' + topicListHTML() + '</nav>' +
    '<div class="drawer-label">本课资源</div>' +
    '<a class="resource-link" href="stewart-review.html">复习专区<span>讲义与复习 PDF</span></a>' +
    '<a class="resource-link" href="math125-materials.html">官方资料库<span>讲义、考前练习与答案</span></a>' +
    '<a class="resource-link" href="chapters.html">全册练习<span>Stewart 章节配套练习</span></a>' +
    '<div class="drawer-foot"><button id="drawer-about" class="text-button" type="button">题库说明与官方资料 ↗</button>' +
    '<button id="drawer-export" class="secondary" type="button">'+StudyTools.t('导出进度（JSON）','Export progress (JSON)')+'</button><button id="drawer-import" class="secondary" type="button">'+StudyTools.t('导入进度','Import progress')+'</button><small>'+StudyTools.t('记录保存在此浏览器，请定期备份。','Records stay in this browser; back up regularly.')+'</small></div>';
  $('#drawer-export').onclick=()=>{closeDrawer();$('#study-export-direct')?.click();};
  $('#drawer-import').onclick=()=>{closeDrawer();StudyTools.backupPanel(true);};
  $('#drawer-about').onclick = () => { closeDrawer(); showAbout(); };
}
function navigate(v) {
  view = v;
  if (location.hash.slice(1) !== v) location.hash = v;
  render();
}
function selectProblem(id, retry = false) {
  currentId = id;
  if (retry) { StudyState.startRound(rec(id)); rec(id).hintOpen = false; }
  pendingScroll = true;
  save();
  navigate('practice');
}
function setContext(html) {
  const box = $('#context-progress');
  if (!box) return;
  box.hidden = !html;
  box.innerHTML = html || '';
}

function render() {
  clearInterval(examClock);
  renderNav();
  renderSidebar();
  setContext(null);
  if (view === 'practice') renderPractice();
  else if (view === 'review') renderReview();
  else if (view === 'exams') renderExams();
  else renderGuide();
  if (pendingScroll) {
    pendingScroll = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/* ---------- 练习室 ---------- */

function renderPractice() {
  const p = problems.find(p => p.id === currentId);
  const t = topic(p.topic);
  const r = rec(p.id);
  const list = problems.filter(q => q.topic === p.topic);
  const idx = list.findIndex(q => q.id === p.id);
  const st = stats();
  const done = list.filter(q => rec(q.id).mastered).length;
  const midterm = list.find(q => midtermIds.has(q.id));
  const featured = midterm || list.find(q => q.new);

  $('#breadcrumb').innerHTML = '练习室 <i>/</i> ' + t.name;
  setContext(
    '<span class="context-step">第 <b>' + (idx + 1) + '</b> / ' + list.length + ' 题</span>' +
    '<span class="context-track" aria-hidden="true"><i style="width:' + Math.round(done / list.length * 100) + '%"></i></span>' +
    '<span class="context-note">本主题 ' + done + '/' + list.length + ' 已独立完成</span>'
  );

  $('#main').innerHTML =
  '<section class="practice-head">' +
    '<div class="practice-topic">' +
      '<span class="topic-heading-icon" aria-hidden="true">' + t.icon + '</span>' +
      '<div><h1>' + t.name + '<span>' + t.en + '</span></h1><p>' + t.note + '</p></div>' +
    '</div>' +
    '<div class="practice-meta"><span class="section-badge">§ ' + t.section + '</span>' +
      '<button class="secondary" type="button" data-problem="' + featured.id + '">' + (midterm ? 'Midterm 2 加练' : '新增加练') + ' →</button>' +
    '</div>' +
  '</section>' +
  '<div class="practice-layout"><div class="exercise-column">' +
    '<section class="question-card" aria-labelledby="question-title">' +
      '<div class="question-meta">' +
        '<span class="question-index">PROBLEM ' + String(idx + 1).padStart(2, '0') + ' <i>/ ' + String(list.length).padStart(2, '0') + '</i></span>' +
        '<div class="question-tags">' +
          (p.new ? '<b class="new-badge">新增</b>' : '') +
          '<span class="difficulty ' + (p.level === '进阶' ? 'hard' : '') + '">' + p.level + '</span>' +
          '<span class="time">◷ ' + p.minutes + ' min</span>' +
        '</div>' +
      '</div>' +
      '<h2 id="question-title">' + p.title + '</h2>' +
      '<p class="question-instruction">' + (p.description || '计算下面的积分，写出你的最终答案。') + '</p>' +
      (p.application ? '' :
        '<div class="formula"><div class="formula-scroll" tabindex="0" role="region" aria-label="题目公式，可左右滑动"><div class="formula-inner">' + integral(p) + '</div></div></div>') +
      (p.domain ? '<p class="domain">区间：' + esc(p.domain) + '</p>' : '') +
      (p.instruction ? '<p class="specific-instruction">' + esc(p.instruction) + '</p>' : '') +
      '<div class="answer-section">' +
        '<form id="answer-form" novalidate>' +
          '<div class="answer-head"><label for="answer">你的答案</label><span class="answer-kind">' + esc(answerKind(p)) + '</span></div>' +
          '<div class="answer-input-wrap"><span class="input-icon" aria-hidden="true">=</span>' +
            '<input id="answer" name="answer" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ' +
            'aria-describedby="syntax-tip feedback" placeholder="' + esc(answerPlaceholder(p)) + '" value="' + esc(r.draft) + '">' +
          '</div>' +
          '<div class="answer-preview" id="answer-preview" aria-label="输入预览"></div>' +
          '<div class="syntax-row" id="syntax-tip">' +
            '<span class="syntax-label">可以这样写</span>' +
            answerExamples(p).map(ex => '<button type="button" class="syntax-chip" data-insert="' + esc(ex) + '"><code>' + esc(ex) + '</code></button>').join('') +
            '<button type="button" class="syntax-help" id="syntax-help">输入说明 ?</button>' +
          '</div>' +
          '<div class="answer-actions">' +
            '<button type="submit" class="primary">提交答案 <span>↵</span></button>' +
            '<span class="attempt-count">' + (r.attempts ? '已检查 ' + r.attempts + ' 次' : '先在纸上独立完成，再核对答案') + '</span>' +
          '</div>' +
          '<div id="feedback" role="status" aria-live="polite">' + feedbackHTML(r) + '</div>' +
          resultActionsHTML(r) +
        '</form>' +
      '</div>' +
      '<details class="hint-drawer" id="hint-drawer"' + (r.hintOpen ? ' open' : '') + '>' +
        '<summary><span class="hint-summary-title"><span aria-hidden="true">✧</span>卡住了？一点提示</span>' +
        '<span class="hint-summary-meta">' + (r.hints ? r.hints + '/3 已展开' : '默认收起') + '</span></summary>' +
        '<div class="hint-body">' +
          '<p class="hint-intro">不必一次看完整个解法。先拿一个线索，继续自己试。</p>' +
          '<div class="hint-progress">' + [0, 1, 2].map(i => '<span class="' + (i < r.hints ? 'on' : '') + '"></span>').join('') + '<small>' + r.hints + ' / 3</small></div>' +
          '<div id="hints">' + p.hints.slice(0, r.hints).map((h, i) => '<div class="hint-step"><span>0' + (i + 1) + '</span><p>' + rich(h) + '</p></div>').join('') + '</div>' +
          '<button class="hint-button" type="button" id="hint-btn"' + (r.hints >= 3 ? ' disabled' : '') + '>' +
            (r.hints === 0 ? '给我第一个提示' : r.hints === 3 ? '提示已全部展开' : '再看一步提示') + ' <span>↗</span></button>' +
          '<small class="hint-footnote">使用提示后，需连续两轮独立答对才计为已攻克。</small>' +
        '</div>' +
      '</details>' +
      '<div class="question-bottom">' +
        '<button class="text-button" type="button" id="solution-toggle">' + (r.solution ? '收起完整解答' : '查看完整解答') + ' <span>' + (r.solution ? '−' : '+') + '</span></button>' +
        '<button class="text-button" type="button" id="retry-btn">↺ 重新独立做</button>' +
      '</div>' +
      '<div id="solution"' + (r.solution ? '' : ' hidden') + '>' + solutionHTML(p) + '</div>' +
    '</section>' +
    '<section class="scratch-card"><div><h3>解题草稿 <span>SCRATCHPAD</span></h3><span class="autosave-dot">自动保存</span></div>' +
      '<textarea id="scratch" rows="4" aria-label="本题解题草稿" placeholder="记下你的代换、u 和 dv，或卡住的那一步……\n也可以在纸上解题，这里留一句复盘。">' + esc(r.note) + '</textarea></section>' +
    '<div class="question-navigation">' +
      '<button class="secondary" type="button" id="prev-btn"' + (idx === 0 ? ' disabled' : '') + '>← 上一题</button>' +
      '<div class="problem-dots" aria-label="当前主题的题目">' + list.map((q, i) =>
        '<button type="button" data-problem="' + q.id + '" class="' + (q.id === p.id ? 'current ' : '') + (rec(q.id).mastered ? 'done' : '') + '" aria-label="第 ' + (i + 1) + ' 题：' + q.title + '"' + (q.id === p.id ? ' aria-current="step"' : '') + '>' +
        (rec(q.id).mastered ? '✓' : String(i + 1).padStart(2, '0')) + '</button>').join('') + '</div>' +
      '<button class="secondary" type="button" id="next-btn">' + (idx === list.length - 1 ? '下一主题' : '下一题') + ' →</button>' +
    '</div>' +
  '</div>' +
  '<aside class="study-column">' +
    '<section class="progress-card"><div class="small-label">慢慢来，也在向前</div>' +
      '<div class="progress-summary"><div class="progress-ring" style="--progress:' + (st.mastered / problems.length * 100) + '%"><span>' + Math.round(st.mastered / problems.length * 100) + '<small>%</small></span></div>' +
      '<div><strong>' + st.mastered + ' 道题</strong><small>已独立完成</small></div></div>' +
      '<div class="progress-caption"><span>' + st.pending + ' 道待巩固</span><button type="button" id="go-review">去回顾 ↗</button></div></section>' +
    '<div class="study-note"><span aria-hidden="true">✎</span><p>期中考试要展示过程。<br>答案对了，再问自己一句：<br><strong>“我为什么这样代换？”</strong></p></div>' +
    '<p class="check-note">答案检查采用多点导数或数值核对，不能替代书面过程评分。</p>' +
  '</aside></div>';

  const answer = $('#answer');
  answer.addEventListener('input', e => {
    r.draft = e.target.value;
    r.feedback = null;
    save();
    const feedback = $('#feedback');
    if (feedback) feedback.innerHTML = '';
    const actions = $('#result-actions');
    if (actions) actions.remove();
    previewAnswer();
  });
  answer.addEventListener('keydown', e => { if(e.key==='Enter' && e.isComposing)e.preventDefault(); });
  $('#scratch').addEventListener('input', e => { r.note = e.target.value; save(); });
  $('#answer-form').addEventListener('submit', e => { e.preventDefault(); submit(); });
  $('#hint-btn').onclick = () => {
    r.hints = Math.min(3, r.hints + 1);
    r.hintOpen = true;
    if(r.hints===3)r.solution=true;StudyState.markReview(r);
    save();
    render();
  };
  const hintDrawer = $('#hint-drawer');
  if (hintDrawer) hintDrawer.addEventListener('toggle', () => { r.hintOpen = hintDrawer.open; save(); });
  $('#solution-toggle').onclick = () => {
    r.solution = !r.solution;
    if (r.solution) { StudyState.markReview(r); r.lastError = r.lastError || '查看了解答，需要独立重做'; }
    save();
    render();
  };
  $('#retry-btn').onclick = () => selectProblem(p.id, true);
  $('#prev-btn').onclick = () => selectProblem(list[idx - 1].id);
  $('#next-btn').onclick = () => nextProblem();
  $('#go-review').onclick = () => navigate('review');
  $('#syntax-help').onclick = showSyntax;
  document.querySelectorAll('[data-action]').forEach(button => {
    button.onclick = () => {
      const action = button.dataset.action;
      if (action === 'retry') {
        StudyState.startRound(r);
        r.hintOpen = false;
        save();
        render();
        const field = $('#answer');
        if (field) field.focus({ preventScroll: true });
      } else if (action === 'solution') {
        r.solution = true;
        r.hintOpen = false;
        StudyState.markReview(r); r.lastError = r.lastError || '查看了解答，需要独立重做';
        save();
        render();
        const solution = $('#solution');
        if (solution) solution.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (action === 'next') {
        nextProblem();
      }
    };
  });
  document.querySelectorAll('[data-insert]').forEach(button => { button.onclick = () => insertText(button.dataset.insert); });
  previewAnswer();
  StudyTools.mathPractice({course:COURSE,p,r,topics,problems,rec,save,selectProblem,refresh:render,openGuide:id=>{navigate('guide');StudyTools.focusMethod(id);}});
  if (window.matchMedia('(min-width: 861px)').matches) answer.focus({ preventScroll: true });
}
function nextProblem() {
  const p = problems.find(p => p.id === currentId);
  const list = problems.filter(q => q.topic === p.topic);
  const idx = list.findIndex(q => q.id === p.id);
  if (idx < list.length - 1) selectProblem(list[idx + 1].id);
  else {
    const nextTopic = topics[(topics.findIndex(a => a.id === p.topic) + 1) % topics.length];
    selectProblem(problems.find(a => a.topic === nextTopic.id).id);
  }
}
function insertText(text) {
  const input = $('#answer');
  if (!input) return;
  const start = input.selectionStart;
  const end = input.selectionEnd;
  input.value = input.value.slice(0, start) + text + input.value.slice(end);
  input.focus();
  input.setSelectionRange(start + text.length, start + text.length);
  input.dispatchEvent(new Event('input'));
}
function previewAnswer() {
  const box = $('#answer-preview');
  if (!box) return;
  const value = $('#answer')?.value;
  if (!value) { box.innerHTML = ''; box.classList.remove('is-empty'); return; }
  try { MathLab.parse(value); box.innerHTML = math(value); box.classList.remove('is-empty'); }
  catch { box.innerHTML = '<span>完整输入后，这里会显示公式预览</span>'; box.classList.add('is-empty'); }
}
function feedbackHTML(r) {
  if (!r.feedback) return '';
  const ok = r.feedback.ok;
  const invalid = r.feedback.invalid;
  const cls = invalid ? 'neutral' : ok ? 'success' : 'error';
  const icon = invalid ? '?' : ok ? '✓' : '↺';
  const title = ok ? (r.mastered ? '独立完成！' : '答案正确，继续完成独立重练') : invalid ? '检查输入格式' : '还差一点，再试一次';
  const note = ok && !r.mastered ? '<p class="feedback-note">错题需连续两轮独立答对；重复检查同一轮不累计。</p>' : '';
  const link = !ok && !invalid ? '<a class="feedback-link" href="#review" data-view="review">已记入错题回顾 →</a>' : '';
  return '<div class="feedback ' + cls + '"><span class="feedback-icon" aria-hidden="true">' + icon + '</span>' +
    '<div class="feedback-body"><strong>' + title + '</strong><p>' + esc(r.feedback.message) + '</p>' + note + link + '</div></div>';
}
function resultActionsHTML(r) {
  if (!r.feedback) return '';
  const ok = r.feedback.ok;
  return '<div class="result-actions" id="result-actions">' +
    '<button type="button" class="' + (ok ? 'secondary' : 'primary') + '" data-action="retry">重试</button>' +
    '<button type="button" class="secondary" data-action="solution">查看解析</button>' +
    '<button type="button" class="' + (ok ? 'primary' : 'secondary') + '" data-action="next">下一题 →</button>' +
  '</div>';
}
function submit(){const p=problems.find(p=>p.id===currentId),r=rec(p.id);if(!r.draft.trim()){r.feedback={invalid:true,message:'先输入你的答案，再点击检查。'};save();$('#feedback').innerHTML=feedbackHTML(r);return;}const result=check(p,r.draft);StudyState.recordAttempt(r,result);if(!result.invalid&&!result.ok){r.lastError=result.message;r.lastAnswer=r.draft;}if(result.ok&&(r.hints||r.solution))r.lastError=StudyTools.t('借助提示或解答完成，需要独立重做','Solved with help; retry independently');r.feedback=result;r.updatedAt=Date.now();if(!result.invalid&&!result.ok){r.errorTags=StudyState.diagnose(p,r.draft,result,MathLab);r.tagSource=r.errorTags[0]==='unclassified'?'unclassified':'verified';r.retryStatus='ready';}if(result.ok&&r.mastered)r.retryStatus='cleared';save();render();}
function solutionHTML(p) {
  return '<div class="solution-content"><div class="small-label">完整解答 · 先理解，再合上重做</div><ol>' +
    p.steps.map(s => '<li>' + rich(s) + '</li>').join('') + '</ol>' +
    '<p>输入参考：<code>' + esc(p.answer) + (!p.type || p.type === 'antiderivative' ? ' + C' : '') + '</code></p></div>';
}

/* ---------- 错题回顾 ---------- */

function renderReview(){const st=stats(),list=problems.filter(p=>reviewFilter==='pending'?rec(p.id).needsReview:rec(p.id).mastered&&(rec(p.id).everWrong||rec(p.id).lastError||rec(p.id).reviewedBefore));$('#breadcrumb').innerHTML='错题回顾 <i>/</i> 把卡住的地方练熟';$('#main').innerHTML=`<section class="page-heading"><div><div class="eyebrow">LEARN FROM EVERY ATTEMPT</div><h1>错过一次，弄懂一次<span>。</span></h1><p>答错、用过提示或看过解答的题，需要连续两轮独立答对才能移出待巩固列表。</p></div><div class="heading-stat"><strong>${st.pending}<span> 道</span></strong><small>等你重新攻克</small></div></section><div class="review-toolbar"><div class="tabs"><button data-filter="pending" class="${reviewFilter==='pending'?'active':''}">待巩固 <span>${st.pending}</span></button><button data-filter="resolved" class="${reviewFilter==='resolved'?'active':''}">已攻克</button></div><span>重做时会清空本题答案与提示</span></div>${list.length?`<div class="review-list">${list.map(p=>{const r=rec(p.id),t=topic(p.topic);return `<article class="review-card"><div class="review-icon">${t.icon}</div><div class="review-details"><small>${t.name} · ${p.level}</small><h2>${p.title}</h2>${!p.application?`<div class="review-integral">${integral(p)}</div>`:''}<p>${esc(r.lastError||'使用过提示，需要连续两轮独立完成')}</p>${r.lastAnswer?`<div class="last-answer">上次的答案 ${math(r.lastAnswer)}</div>`:''}</div><div class="review-action"><span>已检查 ${r.attempts} 次</span><button class="primary" data-retry="${p.id}">独立重做 ↗</button></div></article>`;}).join('')}</div>`:`<div class="empty-state"><span>✧</span><h2>${reviewFilter==='pending'?'这里还没有待巩固的题':'攻克记录，会慢慢积累'}</h2><p>${reviewFilter==='pending'?'继续独立练习。卡住的题会自动收集在这里。':'每题连续两轮独立答对后，会留下你的攻克记录。'}</p><button class="primary" id="empty-practice">回练习室 →</button></div>`}`;document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{reviewFilter=b.dataset.filter;renderReview();});$('#empty-practice')?.addEventListener('click',()=>navigate('practice'));StudyTools.mathReview({problems,rec,selectProblem,reviewFilter,refresh:renderReview});}

/* ---------- 方法速查 ---------- */

const methods = [
  ['分部积分 · Integration by parts', '∫u dv = uv − ∫v du', 'u 通常选求导后变简单的部分，例如 ln(x)、反三角函数、多项式。dv 要能直接积分。遇到 e^x 与三角函数的乘积，留意第二次分部后原积分会回来。', 'parts'],
  ['三角函数积分 · Trigonometric integrals', '先看幂次，再选恒等式', 'sin 或 cos 有奇数次幂时，保留一个因子给 du。两者都是偶数次幂时，用降幂公式。tan/sec 的组合可留 sec²(x) 或 sec(x)tan(x)。', 'trig'],
  ['三角代换 · Trigonometric substitution', '根式结构，决定代换方向', '√(a² − x²)：x = a sin(θ)；√(a² + x²)：x = a tan(θ)；√(x² − a²)：x = a sec(θ)。a > 0。总是写出 dx，选择 θ 区间处理符号，最后用三角形回代。', 'sub'],
  ['部分分式 · Partial fractions', '先做长除法，再完整列项', '只有分子次数低于分母，才能直接分解。重复因子每一次幂都要列项；不可约二次因子的分子写 Bx + D。对数积分记得绝对值。', 'fractions'],
  ['综合题 · Mixed practice', '设式正确，才有后续计算', '反常积分先写极限，不能直接把 ∞ 代进原函数。Simpson’s rule 要用偶数 n，权重为 1、4、2、4、…、2、4、1，外乘 Δx/3。Work 题先确定微小力和距离。', 'mixed']
];
function renderGuide(){$('#breadcrumb').innerHTML='方法速查 <i>/</i> 随用随看';$('#main').innerHTML=`<section class="page-heading"><div><div class="eyebrow">YOUR INTEGRATION TOOLKIT</div><h1>先识别，再动手<span>。</span></h1><p>不确定从哪一步开始时，先辨认被积函数的结构。</p></div></section><div class="method-grid">${methods.map((m,i)=>`<article class="method-card" id="method-${m[3]}"><span class="method-number">0${i+1}</span><h2>${m[0]}</h2><strong>${m[1]}</strong><p>${m[2]}</p><button class="text-button" data-topic="${m[3]}">练一道这个主题的题 ↗</button></article>`).join('')}</div><div class="source-banner"><span>↗</span><div><strong>以官方资料校准，用原创变式练习</strong><p>已参考 UW 2025 Winter / 2024 Autumn Midterm 2；你的具体考试范围以本节课老师通知为准。</p></div><button id="guide-sources" class="secondary">查看资料</button></div>`;$('#guide-sources').onclick=showAbout;StudyTools.enhanceGuide(COURSE,topics);}

/* ---------- 弹层 ---------- */

function modal(title, body) {
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = body;
  $('#modal').showModal();
}
function showSyntax() {
  modal('答案怎么输入？', '<p>支持常见的等价写法。所有三角函数使用弧度。先看输入框下方的公式预览。</p>' +
    '<table><thead><tr><th>数学含义</th><th>输入方式</th></tr></thead><tbody>' +
    [['乘法', '2*x 或 2x'], ['分数', '(x+1)/(x-1)'], ['次幂', 'x^2、sin(x)^2'], ['平方根', 'sqrt(9-x^2)'],
     ['自然对数与绝对值', 'ln(abs(x))'], ['反三角函数', 'asin(x)、atan(x)、acos(x)'], ['指数与圆周率', 'exp(2*x)、e^(2*x)、pi'],
     ['积分常数', '+ C（可省略）']].map(row => '<tr><td>' + row[0] + '</td><td><code>' + row[1] + '</code></td></tr>').join('') +
    '</tbody></table><p>不定积分用多点导数检查，允许相差常数的答案。定积分检查数值，微分方程的初值解检查函数值和导数。' +
    '此检查是练习反馈，不能验证完整证明，也不能代替老师对过程的评分。错误格式不计入错题。</p>');
}
function showAbout(){modal('题库说明与官方资料',`<p>这是个人学习练习工具，非 UW 官方产品。当前共 ${problems.length} 道原创练习，并附 Midterm 2 和 Final 模拟卷。题型、分值与步骤数参考以下官方材料。</p><ul><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/Quizzes/Q8.php">UW MATH 125 · Midterm 2 官方试卷档案 ↗</a></li><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/Quizzes/week8/win25_Camacho_mid2.pdf">Winter 2025 · Camacho Midterm 2 ↗</a></li><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/Quizzes/week8/aut24_pezzoli_mid2.pdf">Autumn 2024 · Pezzoli Midterm 2 ↗</a></li><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/Quizzes/Q10.php">UW MATH 125 · Final 官方试卷档案 ↗</a></li><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/index.php">Autumn 2026 官方课程安排 ↗</a></li></ul><p>不同教师与学期的范围可能不同。考试范围以你所在班级的公告为准。</p><p>练习进度、草稿和错题只保存在当前浏览器，不会同步到其他设备。清除浏览器数据会删除这些记录。公开链接可供任何人使用。</p><div class="data-controls"><button class="secondary" id="export-data">导出练习记录</button></div>`);$('#export-data').onclick=()=>{const blob=new Blob([JSON.stringify({version:1,exported:new Date().toISOString(),records},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='math125-practice-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};}

/* ---------- 顶部导航交互 ---------- */

function initCourseMenu() {
  const toggle = $('#courses-toggle');
  const panel = $('#courses-panel');
  const items = [...panel.querySelectorAll('[role="menuitem"]')];
  const close = (refocus) => {
    if (panel.hidden) return;
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onOutside, true);
    document.removeEventListener('keydown', onKeydown, true);
    if (refocus) toggle.focus();
  };
  const open = () => {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', onOutside, true);
    document.addEventListener('keydown', onKeydown, true);
    items.forEach(item => item.setAttribute('tabindex', '-1'));
    if (items[0]) items[0].focus();
  };
  const onOutside = e => {
    if (!panel.contains(e.target) && !toggle.contains(e.target)) close(false);
  };
  const onKeydown = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const index = items.indexOf(document.activeElement);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      const next = items[(index + step + items.length) % items.length];
      if (next) next.focus();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };
  toggle.addEventListener('click', () => { if (panel.hidden) open(); else close(true); });
  toggle.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); open(); }
  });
  items.forEach(item => {
    item.addEventListener('keydown', e => {
      if (e.key === ' ' && item.tagName !== 'A') { e.preventDefault(); item.click(); }
    });
  });
}
function closeMenu() {
  const toggle = $('#courses-toggle');
  const panel = $('#courses-panel');
  if (toggle && panel && !panel.hidden) {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }
}
function initDrawer() {
  const toggle = $('#nav-toggle');
  const drawer = $('#drawer');
  toggle.addEventListener('click', () => {
    drawer.showModal();
    toggle.setAttribute('aria-expanded', 'true');
  });
  drawer.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  });
  $('#drawer-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });
}
function closeDrawer() {
  const drawer = $('#drawer');
  if (drawer && drawer.open) drawer.close();
}

document.addEventListener('click', e => {
  const viewButton = e.target.closest('[data-view]');
  if (viewButton) {
    e.preventDefault();
    closeMenu();
    navigate(viewButton.dataset.view);
    return;
  }
  const topicButton = e.target.closest('[data-topic]');
  if (topicButton) {
    const list = problems.filter(p => p.topic === topicButton.dataset.topic);
    selectProblem((list.find(p => !rec(p.id).mastered) || list[0]).id);
    closeDrawer();
    return;
  }
  const problemButton = e.target.closest('[data-problem]');
  if (problemButton) { selectProblem(problemButton.dataset.problem); return; }
  const retryButton = e.target.closest('[data-retry]');
  if (retryButton) { selectProblem(retryButton.dataset.retry, true); closeDrawer(); return; }
});
$('#about-btn').onclick = showAbout;
$('#close-modal').onclick = () => $('#modal').close();
$('#modal').addEventListener('click', e => { if (e.target === $('#modal')) $('#modal').close(); });
window.addEventListener('hashchange', () => {
  const v = location.hash.slice(1);
  if (SECTIONS.includes(v) && v !== view) { view = v; render(); }
});

function initTopbarScrollState() {
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;
  const update = () => topbar.classList.toggle('is-scrolled', window.scrollY > 8);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

initCourseMenu();
initDrawer();
initTopbarScrollState();
if (SECTIONS.includes(location.hash.slice(1))) view = location.hash.slice(1);
save();
render();
