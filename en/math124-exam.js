'use strict';
const EXAM_COURSE='math124';

const EXAM_KEY = 'uw-math124-exams-v1';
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
  if (question.type === 'function') return "Enter a function of x";
  if (question.type === 'antiderivative') return "Enter an antiderivative; + C is optional";
  if (question.type === 'convergence') return "input CONVERGES or DIVERGES";
  return "Enter numerical value or precise calculation formula";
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

  $('#breadcrumb').textContent = "Mock exam / " + exam.title;
  $('#main').innerHTML = `
    <section class="page-heading">
      <div><div class="eyebrow">PRACTICE EXAMS</div><h1>Practice exams<span>.</span></h1>
      <p>Show your work on paper, then enter your final answers. After submitting, review each solution.</p></div>
    </section>
    <div class="exam-tabs" aria-label="Select practice exam">
      ${ExamData.map(set => `<button class="secondary" data-exam="${set.id}" aria-pressed="${set.id === exam.id}">${set.title}</button>`).join('')}
    </div>
    <section class="exam-overview">
      <div><h2>${exam.title}</h2><p>${groupCount} question groups · ${exam.questions.length} answer fields · ${total} points · ${exam.minutes} minutes</p>
      <p>${exam.reference}</p>${StudyTools.examSetup(EXAM_COURSE,exam)}</div>
      ${!attempt ? "<button id=\"start-exam\" class=\"primary\">Start timing →</button>" : ''}
    </section>
    ${attempt ? `
      <div class="exam-sticky">
        <strong>${results ? `answer check ${score} / ${total} points` : '<span id="exam-answered"></span> · <span id="exam-time" role="timer"></span>'}</strong>
        ${results ? "<button id=\"restart-exam\" class=\"secondary\">Clear this attempt and retry</button>" : "<button id=\"submit-exam\" class=\"primary\">Submit and view solutions</button>"}
      </div>
      <p class="exam-help">${results ? "The final correct answer to the question will be awarded full marks. Use step-by-step analysis to check the equations, calculations and reasons on the paper." : "Papers will be handed in automatically when the countdown ends. Progress is saved in the current browser."}</p>
      ${results ? StudyTools.examReport(EXAM_COURSE,exam,results,attempt) : ''}
      <div class="exam-questions">${exam.questions.map((question, index) => {
        const result = results?.[index];
        return `<article class="question-card exam-question">
          <div class="exam-question-heading"><h3>${question.number} · ${question.title}</h3><span>${question.points} points</span></div>
          <p>${rich(question.description)}</p>
          ${results ? `
            <p class="exam-result ${result.correct ? 'right' : ''}"><strong>${result.correct ? "correct" : result.answer ? "To be revised" : "Not answered"}</strong>
              ${result.answer ? `<span>Your answer ${math(result.answer)}</span>` : ''}</p>
            <details class="exam-solution"><summary>Expand step by step analysis</summary>${solutionHTML(question)}</details>
          ` : `
            <label for="exam-${question.number}">${examInputHint(question)}</label>
            <input id="exam-${question.number}" data-exam-answer="${question.number}" maxlength="600" autocomplete="off" spellcheck="false"
              value="${esc(attempt.answers[question.number] || '')}">
          `}
        </article>`;
      }).join('')}</div>` : "<p class=\"exam-help\">The entire set of questions will be displayed after starting. The answers and explanations to each question will be released after handing in the paper.</p>"}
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
    $('#exam-answered').textContent = "Answered " + answered + ' / ' + exam.questions.length;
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
