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
      `<p><strong>正确选项</strong> ${esc(q.options[Number(q.answer)])}</p>` : pre(q.answer);
    return `<details class="cse-details" data-solution="${q.id}"><summary>逐步解析与参考答案</summary>
      <ol>${q.steps.map(step => `<li>${esc(step)}</li>`).join("")}</ol>${answer}
      ${q.signature ? '<p>逐项自检：方法签名和返回类型、循环终止、边界输入、是否误读或修改了额外数据。</p>' : ""}
    </details>`;
  }
  function input(q, entry, locked) {
    const value = draft(q, entry);
    const disabled = locked ? "disabled" : "";
    if (q.options) {
      return `<fieldset><legend>选择一个答案</legend>${q.options.map((option, i) =>
        `<label class="cse-option"><input type="radio" name="ans-${q.id}" data-answer="${q.id}" value="${i}" ${String(i) === value ? "checked" : ""} ${disabled}> ${esc(option)}</label>`
      ).join("")}</fieldset>`;
    }
    return `<label for="ans-${q.id}">${q.signature ? "Java 方法编辑区" : "填写输出（按题意换行）"}</label>
      <textarea id="ans-${q.id}" class="cse-answer${q.signature ? " code" : ""}" data-answer="${q.id}" spellcheck="false"
        autocomplete="off" autocapitalize="off" ${locked ? "readonly" : ""}>${esc(value)}</textarea>`;
  }
  function testPanel(q, full) {
    return `<div class="cse-details">
      <strong>${full ? "用 Java 检查代码" : "可见样例测试"}</strong>
      <p>样例 <code>${esc(q.tests[0][0])}</code> → <code>${esc(q.tests[0][1])}</code></p>
      <p>下载后，用 Java 17 或更新版本在终端运行 <code>java Cse121Check.java</code>。如未能编译，终端会指出出错的行。若程序一直运行，可以按 Ctrl+C 停止。</p>
      <div class="cse-actions">${button(full ? "下载完整测试" : "下载样例测试", full ? "full" : "sample", q.id)}</div>
      ${full ? `<label for="result-${q.id}">把终端最后一行（以 CSE121 开头）粘贴到这里</label>
        <input id="result-${q.id}" class="cse-report" type="text" autocomplete="off">
        <div class="cse-actions">${button("核对测试结果", "report", q.id, true)}${button("标记待重做", "manual-wrong", q.id)}</div>` : ""}
    </div>`;
  }
  function status(q, entry, mode) {
    const result = entry.result;
    if (result == null) {
      if (mode !== "submitted") return "";
      if (!hasAnswer(q, entry)) return "未作答";
      return q.signature ? "待运行完整 Java 测试" : "";
    }
    if (q.signature && typeof result === "number") return `Java 测试通过 ${result} / ${q.tests.length}`;
    if (result === "manual-wrong") return "已加入错题回顾";
    return result === true ? "答案正确" : "答案有误，请对照步骤或重做";
  }
  function isCorrect(q, entry) {
    return q.signature ? entry.result === q.tests.length : entry.result === true;
  }
  function card(q, entry, mode, i = 0) {
    const inPractice = mode === "practice";
    const submitted = mode === "submitted";
    const feedback = status(q, entry, mode);
    const hintPanel = inPractice ? `<div class="cse-actions">
      ${entry.hints < q.hints.length ? button(`提示 ${entry.hints + 1} / ${q.hints.length}`, "hint", q.id) : ""}
      ${button("清空后独立重做", "retry", q.id)}</div>
      ${entry.hints ? `<ol class="cse-details">${q.hints.slice(0, entry.hints).map(hint => `<li>${esc(hint)}</li>`).join("")}</ol>` : ""}` : "";
    return `<article class="cse-card" id="question-${q.id}">
      <div class="cse-meta">${inPractice ? topicName(q.topic) : "第 " + (i + 1) + " 题"} · ${q.signature ? "Java 编程" : q.options ? "选择题" : "代码追踪"}</div>
      <h2>${esc(q.title)}</h2><p>${esc(q.prompt)}</p>
      ${q.snippet ? pre(q.snippet) : ""}${input(q, entry, submitted)}
      ${q.signature ? testPanel(q, inPractice || submitted) :
        inPractice ? `<div class="cse-actions">${button("检查答案", "check", q.id, true)}</div>` : ""}
      <div role="status" tabindex="-1" id="feedback-${q.id}" class="cse-feedback${isCorrect(q, entry) ? " pass" : ""}">${feedback}</div>
      ${hintPanel}${inPractice || submitted ? solution(q) : ""}
    </article>`;
  }
  function practicePage({ q, topic }) {
    if (q) {
      const peers = practice.filter(item => item.topic === q.topic);
      const i = peers.indexOf(q);
      return heading("CSE 121 / 专项练习", "写出你的解法", "先独立作答。卡住时按顺序打开提示，核对后可以把题留到错题回顾。") +
        `<div class="cse-actions">${link("← " + topicName(q.topic), "practice/" + q.topic)}${i >= 0 && peers[i + 1] ? link("下一题 →", "practice/" + peers[i + 1].id) : ""}</div>` +
        card(q, practiceEntry(q.id), "practice");
    }
    if (topic) {
      const group = practice.filter(item => item.topic === topic[0]);
      return heading("CSE 121 / 专项练习", topic[1], topic[2]) +
        link("← 所有主题", "practice") + `<div class="cse-grid">${group.map(item =>
          `<article class="cse-card"><h3>${item.title}</h3>
           <p>${isCorrect(item, practiceEntry(item.id)) ? "已答对" : item.signature ? "Java 编程" : item.options ? "选择题" : "代码追踪"}</p>${link("开始练习 →", "practice/" + item.id)}</article>`
        ).join("")}</div>`;
    }
    return heading("UW SEATTLE / CSE 121", "Java 练习室", "从表达式、循环与方法，到 Scanner、一维数组、引用语义与二维数组。题目用中文讲解，保留 Java 术语和代码。") +
      `<div class="cse-actions">${link("打开 Computer Quiz 1 →", "exams/cq1", true)}${link("浏览全部模拟 Quiz", "exams")}</div>
       <div class="cse-grid">${topics.map(([id, name, desc]) => {
         const items = practice.filter(item => item.topic === id);
         const solved = items.filter(item => isCorrect(item, practiceEntry(item.id))).length;
         return `<article class="cse-card"><div class="cse-meta">已答对 ${solved} / ${items.length}</div><h2>${name}</h2><p>${desc}</p>${link("按主题练习 →", "practice/" + id)}</article>`;
       }).join("")}</div>`;
  }
  function submit(exam, run) {
    run.submitted = true;
    run.finishedAt = Math.min(Date.now(), run.deadline);
    for (const id of exam[3]) {
      const q = questions[id];
      const entry = run.answers[id] ??= {};
      if (!q.signature) entry.result = check.matches(q, draft(q, entry));
      if (!isCorrect(q, entry)) review(q, q.signature && hasAnswer(q, entry) ? "模拟卷编程题待核对" : "模拟卷错题或未作答");
    }
    save();
  }
  function examPage(exam) {
    if (!exam) {
      return heading("CSE 121 / 模拟 Quiz", "按 45 分钟做一套", "每套 4 题，按 UW 2026 秋季的题型与节奏编排。Paper Quiz 3 对应期末时段。页面显示练习结果，UW 课程使用 E / S / N 评分。") +
        `<div class="cse-grid">${exams.map(([id, name, desc]) =>
          `<article class="cse-card"><div class="cse-meta">45 分钟 · 4 题</div><h2>${name}</h2><p>${desc}</p>${link(state.exams[id]?.submitted ? "回看结果 →" : state.exams[id] ? "继续作答 →" : "打开模拟卷 →", "exams/" + id)}</article>`
        ).join("")}</div>`;
    }
    const [id, title, desc, ids] = exam;
    const run = state.exams[id];
    const intro = heading("CSE 121 / 模拟 Quiz", title, desc) + link("← 所有模拟卷", "exams");
    if (!run) return intro + `<div class="cse-card"><h2>45 分钟 · 4 题</h2><p>开始后即计时，刷新或切换课程仍会继续。到时间自动交卷，交卷后可以逐题展开解析。</p>
      <p>${id.startsWith("cq") ? "模拟机考可在本地 Java 运行公开样例。交卷后再使用完整测试。题目是原创。" + (id === "cq3" ? "P3 尚未公布，本套按期末阶段主题出题。" : "") : "可以在纸上追踪代码，再把结果填到网页里。"}</p>${button("开始计时", "start", id, true)}</div>`;
    if (!run.submitted && run.deadline <= Date.now()) submit(exam, run);
    const ready = ids.filter(qid => hasAnswer(questions[qid], run.answers[qid] ?? {})).length;
    const correct = ids.filter(qid => isCorrect(questions[qid], run.answers[qid] ?? {})).length;
    const pending = ids.filter(qid => questions[qid].signature && hasAnswer(questions[qid], run.answers[qid] ?? {}) && run.answers[qid]?.result == null).length;
    return intro + (run.submitted ?
      `<section class="cse-card"><h2>已交卷 · ${correct} / ${ids.length} 题通过</h2><p>填写 ${ready} 题${pending ? " · " + pending + " 道编程题待回填测试结果" : ""}。</p>${button("重新计时做一遍", "restart", id)}</section>` :
      `<section class="cse-card cse-clock"><strong>剩余 <span id="cse-time" role="timer"></span></strong><span id="cse-filled">已填写 ${ready} / ${ids.length}</span>${button("交卷并查看解析", "submit", id, true)}</section>`) +
      (run.submitted ? StudyTools.cseExamReport(exam,run,questions,topics,isCorrect) : "") +
      ids.map((qid, i) => card(questions[qid], run.answers[qid] ?? {}, run.submitted ? "submitted" : "timed", i)).join("");
  }
  function reviewPage() {
    const items = Object.entries(state.review).filter(([id]) => Object.hasOwn(questions, id));
    return heading("CSE 121 / 错题回顾", "再独立做一次", "答错、查看提示或解析的题会进入这里。清空后独立重做通过，题目就会从列表移除。") +
      (items.length ? `<div class="cse-grid">${items.map(([id, why]) =>
        `<article class="cse-card"><div class="cse-meta">${esc(why)}</div><h2>${questions[id].title}</h2>${link("打开并重做 →", "practice/" + id, true)}</article>`
      ).join("")}</div>` : '<div class="cse-card">当前没有待重做的题。</div>');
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
      document.querySelector("#cse-filled").textContent = `已填写 ${count} / ${ids.length}`;
    } else {
      document.getElementById("feedback-" + id).textContent = "";
    }
    save();
  }
  function grade(q, entry, result, mode) {
    entry.result = result;
    if (!isCorrect(q, entry)) review(q, "答错或测试未通过");
    else if (!mode && (entry.hints || entry.viewed)) review(q, "已使用提示或解析");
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
    review(questions[id], "查看过解析");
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
      if (action === "restart" && !confirm("要用新的 45 分钟模拟替换这套卷的答卷吗？")) return;
      state.exams[id] = { startedAt: Date.now(), deadline: Date.now() + 45 * 60000, answers: {} };
      render();
      return;
    }
    if (action === "submit") {
      if (confirm("确认交卷并查看解析？")) { submit(exam, run); render(); window.scrollTo(0, 0); }
      return;
    }
    const q = questions[id];
    const entry = activeEntry(id, exam);
    if (action === "hint") {
      entry.hints++;
      review(q, "使用过提示");
      render();
    } else if (action === "retry") {
      state.practice[id] = { hints: 0 };
      review(q, "准备独立重做");
      render("ans-" + id);
    } else if (action === "check") {
      if (!hasAnswer(q, entry)) return feedback(id, "先填写答案或选择一项。");
      grade(q, entry, check.matches(q, draft(q, entry)), exam);
    } else if (action === "manual-wrong") {
      grade(q, entry, "manual-wrong", exam);
    } else if (action === "report") {
      const result = check.report(q, draft(q, entry), document.getElementById("result-" + id).value);
      if (result == null) return feedback(id, "请使用当前代码下载完整测试，并粘贴终端最后一行。编译失败时可以先标记待重做。");
      grade(q, entry, result, exam);
    } else if (action === "sample" || action === "full") {
      if (!hasAnswer(q, entry)) return feedback(id, "先在编辑区写入或修改你的 Java 方法。");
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
