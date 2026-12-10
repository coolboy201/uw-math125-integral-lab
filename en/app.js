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
  value: "Enter numerical value or precise calculation formula",
  function: "Enter a function of x",
  diverge: "Enter a value or DIVERGES",
  convergence: "input CONVERGES or DIVERGES"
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
function save(){try{localStorage.setItem(KEY,JSON.stringify({version:1,currentId,records}));}catch{persistent=false;}$('#save-status').textContent=persistent?StudyTools.t("Saved in this browser · back up regularly",'Saved in this browser · back up regularly'):"Storage is unavailable. Keep this page open to retain this session.";}
function rich(s) { return s.split(/(<m>.*?<\/m>)/g).map(part => part.startsWith('<m>') ? math(part.slice(3, -4)) : esc(part)).join(''); }
function topic(id) { return topics.find(t => t.id === id); }
function status(r) { return r.mastered ? "Completed independently" : r.needsReview ? "Needs practice" : "Not completed"; }
function stats() {
  return {
    mastered: problems.filter(p => rec(p.id).mastered).length,
    pending: problems.filter(p => rec(p.id).needsReview).length,
    attempts: problems.reduce((s, p) => s + rec(p.id).attempts, 0)
  };
}
function answerKind(p) { return p.type && p.type!=='antiderivative' ? (ANSWER_KIND[p.type] || "Enter an answer") : "Enter an antiderivative; + C is optional"; }
function answerExamples(p) { return p.type ? (ANSWER_EXAMPLES[p.type] || ['x^2/2']) : ANTIDERIVATIVE_EXAMPLES; }
function answerPlaceholder(p) {
  if (p.type === 'diverge') return "For example, DIVERGES or 1/2";
  if (p.type === 'function') return "For example, 2*exp(x)";
  if (p.type === 'value') return "For example, pi/4 or ln(2)";
  return "For example, x*sqrt(16-x^2)/2 + ...";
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
    "<div class=\"drawer-label\">Practice by topic</div>" +
    "<nav class=\"drawer-topics\" aria-label=\"Choose an integration topic\">" + topicListHTML() + '</nav>' +
    "<div class=\"drawer-label\">Course resources</div>" +
    "<a class=\"resource-link\" href=\"stewart-review.html\">Review notes<span>Notes and review PDFs</span></a>" +
    "<a class=\"resource-link\" href=\"math125-materials.html\">Official materials<span>Notes, test preparation and solutions</span></a>" +
    "<a class=\"resource-link\" href=\"chapters.html\">Chapter exercises<span>Practice by Stewart chapter</span></a>" +
    "<div class=\"drawer-foot\"><button id=\"drawer-about\" class=\"text-button\" type=\"button\">Question bank description and official information ↗</button>" +
    '<button id="drawer-export" class="secondary" type="button">'+StudyTools.t("Export progress (JSON)",'Export progress (JSON)')+'</button><button id="drawer-import" class="secondary" type="button">'+StudyTools.t("Import progress",'Import progress')+'</button><small>'+StudyTools.t("Records stay in this browser; back up regularly.",'Records stay in this browser; back up regularly.')+'</small></div>';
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

  $('#breadcrumb').innerHTML = "Practice <i>/</i> " + t.name;
  setContext(
    "<span class=\"context-step\">Question <b>" + (idx + 1) + '</b> / ' + list.length + "</span>" +
    '<span class="context-track" aria-hidden="true"><i style="width:' + Math.round(done / list.length * 100) + '%"></i></span>' +
    "<span class=\"context-note\">This topic: " + done + '/' + list.length + " mastered independently</span>"
  );

  $('#main').innerHTML =
  '<section class="practice-head">' +
    '<div class="practice-topic">' +
      '<span class="topic-heading-icon" aria-hidden="true">' + t.icon + '</span>' +
      '<div><h1>' + t.name + '<span>' + t.en + '</span></h1><p>' + t.note + '</p></div>' +
    '</div>' +
    '<div class="practice-meta"><span class="section-badge">§ ' + t.section + '</span>' +
      '<button class="secondary" type="button" data-problem="' + featured.id + '">' + (midterm ? "Midterm 2 practice" : "New practice") + ' →</button>' +
    '</div>' +
  '</section>' +
  '<div class="practice-layout"><div class="exercise-column">' +
    '<section class="question-card" aria-labelledby="question-title">' +
      '<div class="question-meta">' +
        '<span class="question-index">PROBLEM ' + String(idx + 1).padStart(2, '0') + ' <i>/ ' + String(list.length).padStart(2, '0') + '</i></span>' +
        '<div class="question-tags">' +
          (p.new ? "<b class=\"new-badge\">New</b>" : '') +
          '<span class="difficulty ' + (p.level === "Advanced" ? 'hard' : '') + '">' + p.level + '</span>' +
          '<span class="time">◷ ' + p.minutes + ' min</span>' +
        '</div>' +
      '</div>' +
      '<h2 id="question-title">' + p.title + '</h2>' +
      '<p class="question-instruction">' + (p.description || "Calculate the integral below and write your final answer.") + '</p>' +
      (p.application ? '' :
        "<div class=\"formula\"><div class=\"formula-scroll\" tabindex=\"0\" role=\"region\" aria-label=\"Problem formula; scroll horizontally\"><div class=\"formula-inner\">" + integral(p) + '</div></div></div>') +
      (p.domain ? "<p class=\"domain\">Interval:" + esc(p.domain) + '</p>' : '') +
      (p.instruction ? '<p class="specific-instruction">' + esc(p.instruction) + '</p>' : '') +
      '<div class="answer-section">' +
        '<form id="answer-form" novalidate>' +
          "<div class=\"answer-head\"><label for=\"answer\">Your answer</label><span class=\"answer-kind\">" + esc(answerKind(p)) + '</span></div>' +
          '<div class="answer-input-wrap"><span class="input-icon" aria-hidden="true">=</span>' +
            '<input id="answer" name="answer" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ' +
            'aria-describedby="syntax-tip feedback" placeholder="' + esc(answerPlaceholder(p)) + '" value="' + esc(r.draft) + '">' +
          '</div>' +
          "<div class=\"answer-preview\" id=\"answer-preview\" aria-label=\"Formula preview\"></div>" +
          '<div class="syntax-row" id="syntax-tip">' +
            "<span class=\"syntax-label\">Supported input examples</span>" +
            answerExamples(p).map(ex => '<button type="button" class="syntax-chip" data-insert="' + esc(ex) + '"><code>' + esc(ex) + '</code></button>').join('') +
            "<button type=\"button\" class=\"syntax-help\" id=\"syntax-help\">Input help ?</button>" +
          '</div>' +
          '<div class="answer-actions">' +
            "<button type=\"submit\" class=\"primary\">Submit answer <span>↵</span></button>" +
            '<span class="attempt-count">' + (r.attempts ? "Attempts: " + r.attempts + " times" : "Work independently on paper, then check your answer") + '</span>' +
          '</div>' +
          '<div id="feedback" role="status" aria-live="polite">' + feedbackHTML(r) + '</div>' +
          resultActionsHTML(r) +
        '</form>' +
      '</div>' +
      '<details class="hint-drawer" id="hint-drawer"' + (r.hintOpen ? ' open' : '') + '>' +
        "<summary><span class=\"hint-summary-title\"><span aria-hidden=\"true\">✧</span>Stuck? Try a hint</span>" +
        '<span class="hint-summary-meta">' + (r.hints ? r.hints + "/3 revealed" : "Collapsed by default") + '</span></summary>' +
        '<div class="hint-body">' +
          "<p class=\"hint-intro\">Reveal one clue and try again before reading the entire solution.</p>" +
          '<div class="hint-progress">' + [0, 1, 2].map(i => '<span class="' + (i < r.hints ? 'on' : '') + '"></span>').join('') + '<small>' + r.hints + ' / 3</small></div>' +
          '<div id="hints">' + p.hints.slice(0, r.hints).map((h, i) => '<div class="hint-step"><span>0' + (i + 1) + '</span><p>' + rich(h) + '</p></div>').join('') + '</div>' +
          '<button class="hint-button" type="button" id="hint-btn"' + (r.hints >= 3 ? ' disabled' : '') + '>' +
            (r.hints === 0 ? "Show first hint" : r.hints === 3 ? "All hints shown" : "Show next hint") + ' <span>↗</span></button>' +
          "<small class=\"hint-footnote\">After help, complete two consecutive independent rounds to master the problem.</small>" +
        '</div>' +
      '</details>' +
      '<div class="question-bottom">' +
        '<button class="text-button" type="button" id="solution-toggle">' + (r.solution ? "Hide full solution" : "Show full solution") + ' <span>' + (r.solution ? '−' : '+') + '</span></button>' +
        "<button class=\"text-button\" type=\"button\" id=\"retry-btn\">↺ Try again independently</button>" +
      '</div>' +
      '<div id="solution"' + (r.solution ? '' : ' hidden') + '>' + solutionHTML(p) + '</div>' +
    '</section>' +
    "<section class=\"scratch-card\"><div><h3>Scratchpad <span>SCRATCHPAD</span></h3><span class=\"autosave-dot\">Saved automatically</span></div>" +
      "<textarea id=\"scratch\" rows=\"4\" aria-label=\"Scratchpad for this problem\" placeholder=\"记下你的代换、u 和 dv，或卡住的那一步……\n也可以在纸上解题，这里留一句复盘。\">" + esc(r.note) + '</textarea></section>' +
    '<div class="question-navigation">' +
      '<button class="secondary" type="button" id="prev-btn"' + (idx === 0 ? ' disabled' : '') + ">← Previous question</button>" +
      "<div class=\"problem-dots\" aria-label=\"Problems in this topic\">" + list.map((q, i) =>
        '<button type="button" data-problem="' + q.id + '" class="' + (q.id === p.id ? 'current ' : '') + (rec(q.id).mastered ? 'done' : '') + "\" aria-label=\"Question " + (i + 1) + ": " + q.title + '"' + (q.id === p.id ? ' aria-current="step"' : '') + '>' +
        (rec(q.id).mastered ? '✓' : String(i + 1).padStart(2, '0')) + '</button>').join('') + '</div>' +
      '<button class="secondary" type="button" id="next-btn">' + (idx === list.length - 1 ? "Next topic" : "Next question") + ' →</button>' +
    '</div>' +
  '</div>' +
  '<aside class="study-column">' +
    "<section class=\"progress-card\"><div class=\"small-label\">One step at a time</div>" +
      '<div class="progress-summary"><div class="progress-ring" style="--progress:' + (st.mastered / problems.length * 100) + '%"><span>' + Math.round(st.mastered / problems.length * 100) + '<small>%</small></span></div>' +
      '<div><strong>' + st.mastered + " problems</strong><small>Completed independently</small></div></div>" +
      '<div class="progress-caption"><span>' + st.pending + " to practice</span><button type=\"button\" id=\"go-review\">Review mistakes ↗</button></div></section>" +
    "<div class=\"study-note\"><span aria-hidden=\"true\">✎</span><p>Show your work on the midterm.<br>Once your answer is correct, ask yourself:<br><strong>“Why does this substitution work?”</strong></p></div>" +
    "<p class=\"check-note\">Answers are checked by numerical differentiation or evaluation. This does not replace grading your written work.</p>" +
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
    if (r.solution) { StudyState.markReview(r); r.lastError = r.lastError || "Solution viewed; solve again independently"; }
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
        StudyState.markReview(r); r.lastError = r.lastError || "Solution viewed; solve again independently";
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
  catch { box.innerHTML = "<span>A formula preview will appear when the expression is complete</span>"; box.classList.add('is-empty'); }
}
function feedbackHTML(r) {
  if (!r.feedback) return '';
  const ok = r.feedback.ok;
  const invalid = r.feedback.invalid;
  const cls = invalid ? 'neutral' : ok ? 'success' : 'error';
  const icon = invalid ? '?' : ok ? '✓' : '↺';
  const title = ok ? (r.mastered ? "Completed independently!" : "Correct answer — continue your independent retry rounds") : invalid ? "Check input format" : "Not quite. Try again";
  const note = ok && !r.mastered ? "<p class=\"feedback-note\">Review problems need two consecutive independent rounds. Rechecking one round does not count.</p>" : '';
  const link = !ok && !invalid ? "<a class=\"feedback-link\" href=\"#review\" data-view=\"review\">Added to mistake review →</a>" : '';
  return '<div class="feedback ' + cls + '"><span class="feedback-icon" aria-hidden="true">' + icon + '</span>' +
    '<div class="feedback-body"><strong>' + title + '</strong><p>' + esc(r.feedback.message) + '</p>' + note + link + '</div></div>';
}
function resultActionsHTML(r) {
  if (!r.feedback) return '';
  const ok = r.feedback.ok;
  return '<div class="result-actions" id="result-actions">' +
    '<button type="button" class="' + (ok ? 'secondary' : 'primary') + "\" data-action=\"retry\">Retry</button>" +
    "<button type=\"button\" class=\"secondary\" data-action=\"solution\">View solution</button>" +
    '<button type="button" class="' + (ok ? 'primary' : 'secondary') + "\" data-action=\"next\">Next problem →</button>" +
  '</div>';
}
function submit(){const p=problems.find(p=>p.id===currentId),r=rec(p.id);if(!r.draft.trim()){r.feedback={invalid:true,message:"Enter your answer first, then click Check."};save();$('#feedback').innerHTML=feedbackHTML(r);return;}const result=check(p,r.draft);StudyState.recordAttempt(r,result);if(!result.invalid&&!result.ok){r.lastError=result.message;r.lastAnswer=r.draft;}if(result.ok&&(r.hints||r.solution))r.lastError=StudyTools.t("Solved with help; retry independently",'Solved with help; retry independently');r.feedback=result;r.updatedAt=Date.now();if(!result.invalid&&!result.ok){r.errorTags=StudyState.diagnose(p,r.draft,result,MathLab);r.tagSource=r.errorTags[0]==='unclassified'?'unclassified':'verified';r.retryStatus='ready';}if(result.ok&&r.mastered)r.retryStatus='cleared';save();render();}
function solutionHTML(p) {
  return "<div class=\"solution-content\"><div class=\"small-label\">Full solution · Understand it, then close it and try again</div><ol>" +
    p.steps.map(s => '<li>' + rich(s) + '</li>').join('') + '</ol>' +
    "<p>Input examples:<code>" + esc(p.answer) + (!p.type || p.type === 'antiderivative' ? ' + C' : '') + '</code></p></div>';
}

/* ---------- 错题回顾 ---------- */

function renderReview(){const st=stats(),list=problems.filter(p=>reviewFilter==='pending'?rec(p.id).needsReview:rec(p.id).mastered&&(rec(p.id).everWrong||rec(p.id).lastError||rec(p.id).reviewedBefore));$('#breadcrumb').innerHTML="Review mistakes <i>/</i> Practise the steps that gave you trouble";$('#main').innerHTML=`<section class="page-heading"><div><div class="eyebrow">LEARN FROM EVERY ATTEMPT</div><h1>Turn mistakes into understanding<span>.</span></h1><p>Problems answered incorrectly or solved with help need two consecutive independent rounds to leave the pending queue.</p></div><div class="heading-stat"><strong>${st.pending}<span> questions</span></strong><small>ready to try again</small></div></section><div class="review-toolbar"><div class="tabs"><button data-filter="pending" class="${reviewFilter==='pending'?'active':''}">Needs practice <span>${st.pending}</span></button><button data-filter="resolved" class="${reviewFilter==='resolved'?'active':''}">Completed</button></div><span>Retrying clears this problem’s answer and revealed hints</span></div>${list.length?`<div class="review-list">${list.map(p=>{const r=rec(p.id),t=topic(p.topic);return `<article class="review-card"><div class="review-icon">${t.icon}</div><div class="review-details"><small>${t.name} · ${p.level}</small><h2>${p.title}</h2>${!p.application?`<div class="review-integral">${integral(p)}</div>`:''}<p>${esc(r.lastError||"Used help; complete two consecutive independent rounds")}</p>${r.lastAnswer?`<div class="last-answer">Previous answer ${math(r.lastAnswer)}</div>`:''}</div><div class="review-action"><span>Attempts: ${r.attempts} times</span><button class="primary" data-retry="${p.id}">Try again independently ↗</button></div></article>`;}).join('')}</div>`:`<div class="empty-state"><span>✧</span><h2>${reviewFilter==='pending'?"No problems need review yet":"Your completed reviews will appear here"}</h2><p>${reviewFilter==='pending'?"Continue to practice independently. Stuck questions will be automatically collected here.":"Two consecutive independent rounds record a problem as mastered."}</p><button class="primary" id="empty-practice">Back to practice →</button></div>`}`;document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{reviewFilter=b.dataset.filter;renderReview();});$('#empty-practice')?.addEventListener('click',()=>navigate('practice'));StudyTools.mathReview({problems,rec,selectProblem,reviewFilter,refresh:renderReview});}

/* ---------- 方法速查 ---------- */

const methods = [
  ["Integration by parts", '∫u dv = uv − ∫v du', "Choose u to become simpler when differentiated, such as ln(x), an inverse trigonometric function, or a polynomial. Choose dv so it can be integrated directly. With e^x times a trigonometric function, the original integral may reappear after integrating by parts twice.", 'parts'],
  ["Trigonometric integrals", "Check the powers, then choose an identity", "For an odd power of sin or cos, save one factor for du. If both powers are even, use power-reduction identities. With tan/sec, look for a factor of sec²(x) or sec(x)tan(x).", 'trig'],
  ["Trigonometric substitution", "radical structure, determines the substitution direction", "√(a² − x²): x = a sin(θ); √(a² + x²): x = a tan(θ); √(x² − a²): x = a sec(θ). a > 0. Always write dx, choose θ interval processing notation, and finally use triangle back substitution.", 'sub'],
  ["Partial fractions", "Do long division first, then list the items completely", "Decompose directly only when the numerator has lower degree than the denominator. Include every power of a repeated factor. Use Bx + D over an irreducible quadratic factor. Include absolute values in logarithmic antiderivatives.", 'fractions'],
  ["Comprehensive questions · Mixed practice", "Only if the formula is correct can subsequent calculations be done", "Write an improper integral as a limit; do not substitute ∞ into an antiderivative. Simpson’s rule requires even n, weights 1,4,2,4,…,2,4,1, and a factor of Δx/3. For work, first identify the force and distance for a small element.", 'mixed']
];
function renderGuide(){$('#breadcrumb').innerHTML="Method Quick Check <i>/</i> Read and use";$('#main').innerHTML=`<section class="page-heading"><div><div class="eyebrow">YOUR INTEGRATION TOOLKIT</div><h1>Identify first, then take action<span>.</span></h1><p>When you are not sure which step to start from, first identify the structure of the integrand.</p></div></section><div class="method-grid">${methods.map((m,i)=>`<article class="method-card" id="method-${m[3]}"><span class="method-number">0${i+1}</span><h2>${m[0]}</h2><strong>${m[1]}</strong><p>${m[2]}</p><button class="text-button" data-topic="${m[3]}"> Practice a question on this topic ↗</button></article>`).join('')}</div><div class="source-banner"><span>↗</span><div><strong>is calibrated with official data and practiced with original variations.</strong><p>has been referred to UW 2025 Winter / 2024 Autumn Midterm 2; your specific examination scope shall be subject to the notice of the teacher of this class.</p></div><button id="guide-sources" class="secondary">View information</button></div>`;$('#guide-sources').onclick=showAbout;StudyTools.enhanceGuide(COURSE,topics);}

/* ---------- 弹层 ---------- */

function modal(title, body) {
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = body;
  $('#modal').showModal();
}
function showSyntax() {
  modal("How to enter the answer?", "<p>supports common equivalent writing methods. All trigonometric functions use radians. First look at the formula preview below the input box.</p>" +
    "<table><thead><tr><th>Mathematical meaning</th><th>Type this</th></tr></thead><tbody>" +
    [["multiplication", "2*x or 2x"], ["Fractions", '(x+1)/(x-1)'], ["Powers", 'x^2、sin(x)^2'], ["square root", 'sqrt(9-x^2)'],
     ["Natural logarithm and absolute value", 'ln(abs(x))'], ["Inverse trigonometric function", 'asin(x)、atan(x)、acos(x)'], ["Exponentials and pi", 'exp(2*x)、e^(2*x)、pi'],
     ["integration constant", "+ C (can be omitted)"]].map(row => '<tr><td>' + row[0] + '</td><td><code>' + row[1] + '</code></td></tr>').join('') +
    "</tbody></table><p>Antiderivatives are checked by numerical derivatives at several points, allowing an additive constant. Definite integrals use numerical values; initial-value solutions use function values and derivatives." +
    "These checks provide practice feedback. They do not verify proofs or reproduce grading of written steps. Invalid input is not counted as a mathematical mistake.</p>");
}
function showAbout(){modal("About the question bank and official resources",`<p>This is a personal learning and practice tool, not an official product of UW. Current total ${problems.length} original practice problems, plus Midterm 2 and Final practice exams. Problem formats, points, and expected steps draw on the following official resources.</p><ul><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/Quizzes/Q8.php">UW MATH 125 · Midterm 2 Official test paper file ↗</a></li><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/Quizzes/week8/win25_Camacho_mid2.pdf">Winter 2025 · Camacho Midterm 2 ↗</a></li><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/Quizzes/week8/aut24_pezzoli_mid2.pdf">Autumn 2024 · Pezzoli Midterm 2 ↗</a></li><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/Quizzes/Q10.php">UW MATH 125 · Final Official test paper file ↗</a></li><li><a target="_blank" rel="noopener" href="https://sites.math.washington.edu/~m125/index.php">Autumn 2026 Official course schedule ↗</a></li></ul><p>The range may vary between teachers and semesters. The exam scope is subject to the announcement of your class.</p><p>Practice progress, drafts and wrong questions are only saved in the current browser and will not be synchronized to other devices. Clearing your browser data will delete these records. Public links are available to anyone.</p><div class="data-controls"><button class="secondary" id="export-data">Export practice records</button></div>`);$('#export-data').onclick=()=>{const blob=new Blob([JSON.stringify({version:1,exported:new Date().toISOString(),records},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='math125-practice-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};}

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
