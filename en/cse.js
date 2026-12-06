"use strict";
(() => {
  const { topics, practice, questions, exams } = window.CseData;
  const check = window.CseCheck;
  const main = document.querySelector("#content");
  const storageKey = "uw-cse121-java-lab-v1";
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { /* Storage may be blocked. */ }
  const state = saved && saved.practice && saved.exams && saved.review ? saved :
    { practice: {}, exams: {}, review: {} };
  const practiceEntry = id => state.practice[id] ??= { hints: 0 };
  const topicName = id => topics.find(topic => topic[0] === id)[1];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch =>
    ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[ch]);
  const pre = s => `<pre class="cse-code"><code>${esc(s)}</code></pre>`;
  const button = (label, action, id, primary = false) =>
    `<button class="cse-btn${primary ? " main" : ""}" data-action="${action}" data-id="${id}">${label}</button>`;
  const link = (label, hash, primary = false) =>
    `<a class="cse-btn${primary ? " main" : ""}" href="#${hash}">${label}</a>`;
  const heading = (label, title, description) =>
    `<div class="cse-eyebrow">${label}</div><h1>${title}</h1><p class="cse-desc">${description}</p>`;
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* This session can still be used. */ }
    document.querySelector("#cse-review-count").textContent = Object.keys(state.review).length || "";
  }
  function route() {
    const [page, raw] = location.hash.slice(1).split("/");
    if (page === "exams") return { page, exam: exams.find(exam => exam[0] === raw) };
    if (page === "review") return { page };
    return { page: "practice", q: Object.hasOwn(questions, raw) ? questions[raw] : null,
      topic: topics.find(topic => topic[0] === raw) };
  }
  function review(q, reason) {
    if (reason) state.review[q.id] = reason;
    else delete state.review[q.id];
  }
  function draft(q, entry) {
    return entry.value ?? (q.signature ? q.snippet || q.signature + " {\n    \n}" : "");
  }
  function hasAnswer(q, entry) {
    const value = draft(q, entry);
    if (!q.signature) return Boolean(value.trim());
    return Boolean(value.trim()) && value !== draft(q, {});
  }
  function solution(q) {
    const answer = q.signature ? pre(check.solution(q)) : q.options ?
      `<p><strong>Correct option</strong> ${esc(q.options[Number(q.answer)])}</p>` : pre(q.answer);
    return `<details class="cse-details" data-solution="${q.id}"><summary>Step-by-step solution and reference answer</summary>
      <ol>${q.steps.map(step => `<li>${esc(step)}</li>`).join("")}</ol>${answer}
      ${q.signature ? "<p>Item-by-item self-check: method signature and return type, loop termination, boundary input, whether extra data has been misread or modified.</p>" : ""}
    </details>`;
  }
  function input(q, entry, locked) {
    const value = draft(q, entry);
    const disabled = locked ? "disabled" : "";
    if (q.options) {
      return `<fieldset><legend>Select an answer</legend>${q.options.map((option, i) =>
        `<label class="cse-option"><input type="radio" name="ans-${q.id}" data-answer="${q.id}" value="${i}" ${String(i) === value ? "checked" : ""} ${disabled}> ${esc(option)}</label>`
      ).join("")}</fieldset>`;
    }
    return `<label for="ans-${q.id}">${q.signature ? "Java method editor" : "Enter the output (use line breaks as specified)"}</label>
      <textarea id="ans-${q.id}" class="cse-answer${q.signature ? " code" : ""}" data-answer="${q.id}" spellcheck="false"
        autocomplete="off" autocapitalize="off" ${locked ? "readonly" : ""}>${esc(value)}</textarea>`;
  }
  function testPanel(q, full) {
    return `<div class="cse-details">
      <strong>${full ? "Check code with Java" : "visible sample test"}</strong>
      <p>sample <code>${esc(q.tests[0][0])}</code> → <code>${esc(q.tests[0][1])}</code></p>
      <p>After downloading, run it in the terminal with Java 17 or newer version <code>java Cse121Check.java</code>. If it fails to compile, the terminal will point out the error line. If the program keeps running, you can press Ctrl+C to stop it.</p>
      <div class="cse-actions">${button(full ? "Download full tests" : "Download sample tests", full ? "full" : "sample", q.id)}</div>
      ${full ? `<label for="result-${q.id}"> Paste the last line of the terminal (starting with CSE121) here</label>
        <input id="result-${q.id}" class="cse-report" type="text" autocomplete="off">
        <div class="cse-actions">${button("Check test results", "report", q.id, true)}${button("Mark for review", "manual-wrong", q.id)}</div>` : ""}
    </div>`;
  }
  function status(q, entry, mode) {
    const result = entry.result;
    if (result == null) {
      if (mode !== "submitted") return "";
      if (!hasAnswer(q, entry)) return "Not answered";
      return q.signature ? "Run the full Java tests to check this answer" : "";
    }
    if (q.signature && typeof result === "number") return `Java tests passed: ${result} / ${q.tests.length}`;
    if (result === "manual-wrong") return "Added to review";
    return result === true ? "Correct" : "Not correct. Review the steps or try again";
  }
  function isCorrect(q, entry) {
    return q.signature ? entry.result === q.tests.length : entry.result === true;
  }
  function card(q, entry, mode, i = 0) {
    const inPractice = mode === "practice";
    const submitted = mode === "submitted";
    const feedback = status(q, entry, mode);
    const hintPanel = inPractice ? `<div class="cse-actions">
      ${entry.hints < q.hints.length ? button(`Hint ${entry.hints + 1} / ${q.hints.length}`, "hint", q.id) : ""}
      ${button("Clear and try independently", "retry", q.id)}</div>
      ${entry.hints ? `<ol class="cse-details">${q.hints.slice(0, entry.hints).map(hint => `<li>${esc(hint)}</li>`).join("")}</ol>` : ""}` : "";
    return `<article class="cse-card" id="question-${q.id}">
      <div class="cse-meta">${inPractice ? topicName(q.topic) : "Question " + (i + 1) + ""} · ${q.signature ? "Java Programming" : q.options ? "Multiple choice" : "Code tracing"}</div>
      <h2>${esc(q.title)}</h2><p>${esc(q.prompt)}</p>
      ${q.snippet ? pre(q.snippet) : ""}${input(q, entry, submitted)}
      ${q.signature ? testPanel(q, inPractice || submitted) :
        inPractice ? `<div class="cse-actions">${button("Check answer", "check", q.id, true)}</div>` : ""}
      <div role="status" tabindex="-1" id="feedback-${q.id}" class="cse-feedback${isCorrect(q, entry) ? " pass" : ""}">${feedback}</div>
      ${hintPanel}${inPractice || submitted ? solution(q) : ""}
    </article>`;
  }
  function practicePage({ q, topic }) {
    if (q) {
      const peers = practice.filter(item => item.topic === q.topic);
      const i = peers.indexOf(q);
      return heading("CSE 121 / Special exercises", "Write your solution", "Answer independently first. When you are stuck, open the prompts in order. After checking, you can save the questions for review of wrong questions.") +
        `<div class="cse-actions">${link("← " + topicName(q.topic), "practice/" + q.topic)}${i >= 0 && peers[i + 1] ? link("Next question →", "practice/" + peers[i + 1].id) : ""}</div>` +
        card(q, practiceEntry(q.id), "practice");
    }
    if (topic) {
      const group = practice.filter(item => item.topic === topic[0]);
      return heading("CSE 121 / Special exercises", topic[1], topic[2]) +
        link("← All topics", "practice") + `<div class="cse-grid">${group.map(item =>
          `<article class="cse-card"><h3>${item.title}</h3>
           <p>${isCorrect(item, practiceEntry(item.id)) ? "Answered correctly" : item.signature ? "Java Programming" : item.options ? "Multiple choice" : "Code tracing"}</p>${link("Start practicing →", "practice/" + item.id)}</article>`
        ).join("")}</div>`;
    }
    return heading("UW SEATTLE / CSE 121", "Java Practice", "From expressions, loops, and methods to Scanner, one-dimensional arrays, reference semantics, and two-dimensional arrays. Read the explanations in your preferred language; Java code and terminology stay the same.") +
      `<div class="cse-actions">${link("Open Computer Quiz 1 →", "exams/cq1", true)}${link("View all simulations Quiz", "exams")}</div>
       <div class="cse-grid">${topics.map(([id, name, desc]) => {
         const items = practice.filter(item => item.topic === id);
         const solved = items.filter(item => isCorrect(item, practiceEntry(item.id))).length;
         return `<article class="cse-card"><div class="cse-meta">Answered correctly ${solved} / ${items.length}</div><h2>${name}</h2><p>${desc}</p>${link("Practice by topic →", "practice/" + id)}</article>`;
       }).join("")}</div>`;
  }
  function submit(exam, run) {
    run.submitted = true;
    run.finishedAt = Math.min(Date.now(), run.deadline);
    for (const id of exam[3]) {
      const q = questions[id];
      const entry = run.answers[id] ??= {};
      if (!q.signature) entry.result = check.matches(q, draft(q, entry));
      if (!isCorrect(q, entry)) review(q, q.signature && hasAnswer(q, entry) ? "Practice-exam code needs testing" : "Practice-exam answer incorrect or missing");
    }
    save();
  }
  function examPage(exam) {
    if (!exam) {
      return heading("CSE 121 / Analog Quiz", "Take a 45-minute practice quiz", "Each set of 4 questions is arranged according to the question type and rhythm of UW 2026 autumn. Paper Quiz 3 corresponds to the period-end period. The page displays the exercise results, and the UW course is graded using E / S / N.") +
        `<div class="cse-grid">${exams.map(([id, name, desc]) =>
          `<article class="cse-card"><div class="cse-meta">45 minutes · 4 questions</div><h2>${name}</h2><p>${desc}</p>${link(state.exams[id]?.submitted ? "Review the results →" : state.exams[id] ? "Continue to answer →" : "Open practice quiz →", "exams/" + id)}</article>`
        ).join("")}</div>`;
    }
    const [id, title, desc, ids] = exam;
    const run = state.exams[id];
    const intro = heading("CSE 121 / Analog Quiz", title, desc) + link("← All practice quizzes", "exams");
    if (!run) return intro + `<div class="cse-card"><h2>45 minutes · 4 questions</h2><p>The timer starts as soon as it starts. Refreshing or switching courses will still continue. The paper will be handed in automatically when the time comes, and you can analyze the questions one by one after handing in the paper.</p>
      <p>${id.startsWith("cq") ? "The simulated computer test can run public samples on the local Java. Use the full test after handing in the paper. The title is original." + (id === "cq3" ? "P3 has not been announced yet. This set of questions is based on the theme of the final stage." : "") : "You can trace the code on paper and then fill in the results on the web page."}</p>${button("Start timing", "start", id, true)}</div>`;
    if (!run.submitted && run.deadline <= Date.now()) submit(exam, run);
    const ready = ids.filter(qid => hasAnswer(questions[qid], run.answers[qid] ?? {})).length;
    const correct = ids.filter(qid => isCorrect(questions[qid], run.answers[qid] ?? {})).length;
    const pending = ids.filter(qid => questions[qid].signature && hasAnswer(questions[qid], run.answers[qid] ?? {}) && run.answers[qid]?.result == null).length;
    return intro + (run.submitted ?
      `<section class="cse-card"><h2>Submitted · ${correct} / ${ids.length} passed</h2><p>Fill in ${ready}${pending ? " · " + pending + " programming questions to be backfilled with test results" : ""}。</p>${button("Re-time and do it again", "restart", id)}</section>` :
      `<section class="cse-card cse-clock"><strong>remaining <span id="cse-time" role="timer"></span></strong><span id="cse-filled">Filled out ${ready} / ${ids.length}</span>${button("Submit and view solutions", "submit", id, true)}</section>`) +
      (run.submitted ? StudyTools.cseExamReport(exam,run,questions,topics,isCorrect) : "") +
      ids.map((qid, i) => card(questions[qid], run.answers[qid] ?? {}, run.submitted ? "submitted" : "timed", i)).join("");
  }
  function reviewPage() {
    const items = Object.entries(state.review).filter(([id]) => Object.hasOwn(questions, id));
    return heading("CSE 121 / Review of wrong questions", "Do it independently again", "Questions with incorrect answers, prompts or analysis will be entered here. After clearing and passing the independent redo, the question will be removed from the list.") +
      (items.length ? `<div class="cse-grid">${items.map(([id, why]) =>
        `<article class="cse-card"><div class="cse-meta">${esc(why)}</div><h2>${questions[id].title}</h2>${link("Open and redo →", "practice/" + id, true)}</article>`
      ).join("")}</div>` : "<div class=\"cse-card\">No problems need review right now.</div>");
  }
  function render(focusId) {
    const view = route();
    document.querySelectorAll("[data-tab]").forEach(a => {
      if (a.dataset.tab === view.page) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    main.innerHTML = view.page === "practice" ? practicePage(view) : view.page === "exams" ? examPage(view.exam) : reviewPage();
    if(view.page === "practice" && view.q) StudyTools.cseCard(view.q,practiceEntry(view.q.id),save);
    if(view.page === "review") StudyTools.cseReview(questions,state);
    save();
    tick();
    if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
  }
  function tick() {
    const clock = document.querySelector("#cse-time");
    if (!clock) return;
    const { exam } = route();
    if (!exam) return;
    const run = state.exams[exam[0]];
    if (run.deadline <= Date.now()) { submit(exam, run); render(); return; }
    const s = Math.ceil((run.deadline - Date.now()) / 1000);
    const text = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    if (clock.textContent !== text) clock.textContent = text;
  }
  function activeEntry(id, exam) {
    if (!exam) return practiceEntry(id);
    return state.exams[exam[0]].answers[id] ??= {};
  }
  function saveAnswer(event) {
    const id = event.target.dataset.answer;
    if (!id) return;
    const { exam } = route();
    const run = exam && state.exams[exam[0]];
    if (run?.submitted) return;
    if (run && run.deadline <= Date.now()) { tick(); return; }
    const entry = activeEntry(id, exam);
    if (entry.value !== event.target.value) delete entry.result;
    entry.value = event.target.value;
    if (run) {
      const ids = exam[3];
      const count = ids.filter(qid => hasAnswer(questions[qid], run.answers[qid] ?? {})).length;
      document.querySelector("#cse-filled").textContent = `Filled out ${count} / ${ids.length}`;
    } else {
      document.getElementById("feedback-" + id).textContent = "";
    }
    save();
  }
  function grade(q, entry, result, mode) {
    entry.result = result;
    if (!isCorrect(q, entry)) review(q, "Wrong answer or failed test");
    else if (!mode && (entry.hints || entry.viewed)) review(q, "Hint or solution used");
    else review(q, "");
    save();
    render("feedback-" + q.id);
  }
  function feedback(id, message) {
    const el = document.getElementById("feedback-" + id);
    el.classList.remove("pass");
    el.textContent = message;
    el.focus({ preventScroll: true });
  }
  main.addEventListener("input", saveAnswer);
  main.addEventListener("toggle", event => {
    const id = event.target.dataset.solution;
    if (!id || !event.target.open || route().page !== "practice") return;
    practiceEntry(id).viewed = true;
    review(questions[id], "Solution viewed");
    save();
  }, true);
  main.addEventListener("click", event => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const { action, id } = target.dataset;
    const { exam } = route();
    const run = exam && state.exams[exam[0]];
    if (run && !run.submitted && run.deadline <= Date.now()) { tick(); return; }
    if (action === "start" || action === "restart") {
      if (action === "restart" && !confirm("Do you want to replace the answer sheets for this set with the new 45 minute simulation?")) return;
      state.exams[id] = { startedAt: Date.now(), deadline: Date.now() + 45 * 60000, answers: {} };
      render();
      return;
    }
    if (action === "submit") {
      if (confirm("Confirm submission and view analysis?")) { submit(exam, run); render(); window.scrollTo(0, 0); }
      return;
    }
    const q = questions[id];
    const entry = activeEntry(id, exam);
    if (action === "hint") {
      entry.hints++;
      review(q, "Hint used");
      render();
    } else if (action === "retry") {
      state.practice[id] = { hints: 0 };
      review(q, "is ready to be redone independently");
      render("ans-" + id);
    } else if (action === "check") {
      if (!hasAnswer(q, entry)) return feedback(id, "Fill in the answer first or select one.");
      grade(q, entry, check.matches(q, draft(q, entry)), exam);
    } else if (action === "manual-wrong") {
      grade(q, entry, "manual-wrong", exam);
    } else if (action === "report") {
      const result = check.report(q, draft(q, entry), document.getElementById("result-" + id).value);
      if (result == null) return feedback(id, "Please download the complete test with the current code and paste the last line in the terminal. When compilation fails, you can first mark it for redo.");
      grade(q, entry, result, exam);
    } else if (action === "sample" || action === "full") {
      if (!hasAnswer(q, entry)) return feedback(id, "First write or modify your Java method in the editing area.");
      const blob = new Blob([check.harness(q, draft(q, entry), action === "full")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Cse121Check.java";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
  });
  window.addEventListener("hashchange", () => { render(); main.focus(); window.scrollTo(0, 0); });
  setInterval(tick, 500);
  render();
})();
