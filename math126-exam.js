'use strict';
const EXAM_COURSE='math126';

const EXAM_KEY = 'uw-math126-exams-v1';
let examAttempts = {};
try {
  examAttempts = JSON.parse(localStorage.getItem(EXAM_KEY) || '{}') || {};
} catch {}
let activeExam = 'midterm2';
try {
  const lastExam = localStorage.getItem(EXAM_KEY + '-selected');
  if (ExamData.some(exam => exam.id === lastExam)) activeExam = lastExam;
} catch {}
let examClock;

function saveExams() {
  try {
    localStorage.setItem(EXAM_KEY, JSON.stringify(examAttempts));
  } catch {}
}

function examInputHint(question) {
  if (question.type === 'function') return '输入 x 的函数';
  if (question.type === 'antiderivative') return '输入原函数，+ C 可省略';
  if (question.type === 'convergence') return '输入 CONVERGES 或 DIVERGES';
  return '输入数值或精确算式';
}

function renderExams() {
  clearInterval(examClock);
  const exam = ExamData.find(set => set.id === activeExam);
  const attempt = examAttempts[exam.id];
  if (attempt && !attempt.submitted && Date.now() >= attempt.deadline) {
    attempt.submitted = true;
    attempt.finishedAt = Math.min(Date.now(), attempt.deadline);
    saveExams();
  }
  const total = exam.questions.reduce((sum, question) => sum + question.points, 0);
  const groupCount = new Set(exam.questions.map(question => question.number.match(/^\d+/)[0])).size;
  const results = attempt?.submitted ? exam.questions.map(question => {
    const answer = attempt.answers[question.number]?.trim() || '';
    return {answer, correct: Boolean(answer && check(question, answer).ok)};
  }) : null;
  const score = results?.reduce((sum, result, index) =>
    sum + (result.correct ? exam.questions[index].points : 0), 0);

  $('#breadcrumb').textContent = '模拟考试 / ' + exam.title;
  $('#main').innerHTML = `
    <section class="page-heading">
      <div><div class="eyebrow">PRACTICE EXAMS</div><h1>模拟考试<span>。</span></h1>
      <p>用纸写出过程，再录入最终答案。交卷后逐题核对。</p></div>
    </section>
    <div class="exam-tabs" aria-label="选择模拟卷">
      ${ExamData.map(set => `<button class="secondary" data-exam="${set.id}" aria-pressed="${set.id === exam.id}">${set.title}</button>`).join('')}
    </div>
    <section class="exam-overview">
      <div><h2>${exam.title}</h2><p>${groupCount} 组题 · ${exam.questions.length} 个答题栏 · ${total} 分 · ${exam.minutes} 分钟</p>
      <p>${exam.reference}</p>${StudyTools.examSetup(EXAM_COURSE,exam)}</div>
      ${!attempt ? '<button id="start-exam" class="primary">开始计时 →</button>' : ''}
    </section>
    ${attempt ? `
      <div class="exam-sticky">
        <strong>${results ? `答案核对 ${score} / ${total} 分` : '<span id="exam-answered"></span> · <span id="exam-time" role="timer"></span>'}</strong>
        ${results ? '<button id="restart-exam" class="secondary">清空本卷并重做</button>' : '<button id="submit-exam" class="primary">交卷并看解析</button>'}
      </div>
      <p class="exam-help">${results ? '最终答案正确的小题计满分。用逐步解析核对纸上的设式、计算和理由。' : '倒计时结束会自动交卷。进度保存在当前浏览器。'}</p>
      ${results ? StudyTools.examReport(EXAM_COURSE,exam,results,attempt) : ''}
      <div class="exam-questions">${exam.questions.map((question, index) => {
        const result = results?.[index];
        return `<article class="question-card exam-question">
          <div class="exam-question-heading"><h3>${question.number} · ${question.title}</h3><span>${question.points} 分</span></div>
          <p>${rich(question.description)}</p>
          ${results ? `
            <p class="exam-result ${result.correct ? 'right' : ''}"><strong>${result.correct ? '正确' : result.answer ? '待订正' : '未作答'}</strong>
              ${result.answer ? `<span>你的答案 ${math(result.answer)}</span>` : ''}</p>
            <details class="exam-solution"><summary>展开逐步解析</summary>${solutionHTML(question)}</details>
          ` : `
            <label for="exam-${question.number}">${examInputHint(question)}</label>
            <input id="exam-${question.number}" data-exam-answer="${question.number}" maxlength="600" autocomplete="off" spellcheck="false"
              value="${esc(attempt.answers[question.number] || '')}">
          `}
        </article>`;
      }).join('')}</div>` : '<p class="exam-help">开始后会显示整套题。每道题的答案与解析在交卷后开放。</p>'}
  `;

  document.querySelectorAll('[data-exam]').forEach(button => {
    button.onclick = () => {
      activeExam = button.dataset.exam;
      try { localStorage.setItem(EXAM_KEY + '-selected', activeExam); } catch {}
      renderExams();
    };
  });

  const start = $('#start-exam');
  if (start) {
    start.onclick = () => {
      examAttempts[exam.id] = {startedAt: Date.now(), deadline: Date.now() + exam.minutes * 60000, answers:{}, submitted:false};
      saveExams();
      renderExams();
    };
    return;
  }
  const restart = $('#restart-exam');
  if (restart) {
    restart.onclick = () => {
      delete examAttempts[exam.id];
      saveExams();
      renderExams();
    };
    return;
  }

  function finish() {
    attempt.submitted = true;
    attempt.finishedAt = Math.min(Date.now(), attempt.deadline);
    saveExams();
    renderExams();
    $('#main').scrollIntoView();
  }

  function tick() {
    const seconds = Math.max(0, Math.ceil((attempt.deadline - Date.now()) / 1000));
    $('#exam-time').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    const answered = Object.values(attempt.answers).filter(answer => answer.trim()).length;
    $('#exam-answered').textContent = '已答 ' + answered + ' / ' + exam.questions.length;
    if (seconds === 0) finish();
  }

  $('#submit-exam').onclick = finish;
  document.querySelectorAll('[data-exam-answer]').forEach(input => {
    input.oninput = () => {
      if (Date.now() >= attempt.deadline) {
        finish();
        return;
      }
      attempt.answers[input.dataset.examAnswer] = input.value;
      saveExams();
      tick();
    };
  });
  examClock = setInterval(tick, 1000);
  tick();
}
