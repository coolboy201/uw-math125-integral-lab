(() => {
  "use strict";

  const query = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const catalog = all("#contents [data-chapter-group]");
  const filters = query("#review-filters");

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const currentGlassControls = new Map();
  const switchBlur = query("#review-switch-blur");
  let blurAnimation;
  let switchingTrack;

  function clearSwitchBlur() {
    blurAnimation?.cancel();
    blurAnimation = null;
    switchingTrack?.removeAttribute("data-glass-switching");
    switchingTrack = null;
    switchBlur.hidden = true;
  }

  function animateSwitchBlur(track) {
    if (reducedMotion.matches || !switchBlur.animate) return;
    clearSwitchBlur();
    switchingTrack = track;
    track.setAttribute("data-glass-switching", "");
    switchBlur.hidden = false;
    const duration = parseFloat(getComputedStyle(track).getPropertyValue("--glass-duration"));
    blurAnimation = switchBlur.animate(
      [
        { backdropFilter: "blur(0px)", easing: "ease-out" },
        { backdropFilter: "blur(5px)", offset: .28, easing: "ease-in-out" },
        { backdropFilter: "blur(0px)" },
      ],
      { duration },
    );
    blurAnimation.onfinish = clearSwitchBlur;
  }
  reducedMotion.addEventListener("change", clearSwitchBlur);

  function moveGlass(track, selected) {
    const indicator = query(".glass-indicator", track);
    currentGlassControls.set(track, selected);
    if (!selected || !selected.offsetWidth) {
      track.removeAttribute("data-glass-active");
      return;
    }
    const bounds = track.getBoundingClientRect();
    const item = selected.getBoundingClientRect();
    indicator.style.setProperty("--glass-left", item.left - bounds.left - track.clientLeft + "px");
    indicator.style.setProperty("--glass-top", item.top - bounds.top - track.clientTop + "px");
    indicator.style.setProperty("--glass-width", item.width + "px");
    indicator.style.setProperty("--glass-height", item.height + "px");
    track.setAttribute("data-glass-active", "");
    requestAnimationFrame(() => track.setAttribute("data-glass-ready", ""));
  }
  if (typeof ResizeObserver === "function") {
    const glassResize = new ResizeObserver(entries => {
      for (const { target } of entries) moveGlass(target, currentGlassControls.get(target));
    });
    all(".glass-track").forEach(track => glassResize.observe(track));
  }

  function animateIn(element, keyframes, options) {
    if (!reducedMotion.matches) element.animate?.(keyframes, options);
  }

  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const lightTargets = ".review-hero, #contents [data-chapter-group]";
  let litElement;
  let lightFrame = 0;
  function resetLight() {
    cancelAnimationFrame(lightFrame);
    lightFrame = 0;
    litElement?.removeAttribute("data-lit");
    litElement = null;
  }
  query("#chapters-main").addEventListener("pointermove", event => {
    if (!finePointer.matches || reducedMotion.matches || event.pointerType === "touch") return;
    const target = event.target.closest(lightTargets);
    if (target !== litElement) resetLight();
    if (!target || lightFrame) return;
    litElement = target;
    lightFrame = requestAnimationFrame(() => {
      lightFrame = 0;
      const bounds = target.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      target.style.setProperty("--light-x", x * 100 + "%");
      target.style.setProperty("--light-y", y * 100 + "%");
      target.style.setProperty("--light-dx", (x - .5) * 20 + "px");
      target.style.setProperty("--light-dy", (y - .5) * 20 + "px");
      target.setAttribute("data-lit", "");
    });
  }, { passive: true });
  query("#chapters-main").addEventListener("pointerleave", resetLight);
  reducedMotion.addEventListener("change", resetLight);

  function selectFilter(selected, animate = false) {
    const group = selected.dataset.filter;
    for (const button of all("[data-filter]", filters)) {
      button.setAttribute("aria-pressed", String(button === selected));
    }
    let shown = 0;
    for (const item of catalog) {
      const wasHidden = item.hidden;
      item.hidden = group !== "all" && item.dataset.chapterGroup !== group;
      if (animate && wasHidden && !item.hidden) {
        animateIn(item, [{ opacity: .35, translate: "0 8px" }, { opacity: 1, translate: "0 0" }], {
          duration: 260,
          delay: Math.min(shown++ * 24, 130),
          easing: "cubic-bezier(.2,.78,.22,1)",
          fill: "backwards",
        });
      }
    }
    moveGlass(filters, selected);
  }
  filters.addEventListener("click", event => {
    const selected = event.target.closest("button[data-filter]");
    if (selected && selected.getAttribute("aria-pressed") !== "true") {
      animateSwitchBlur(filters);
      selectFilter(selected, true);
    }
  });
  filters.hidden = false;
  selectFilter(query('[data-filter="core"]', filters));

  const navLinks = all("[data-review-nav]");
  const landmarks = navLinks.map(link => document.getElementById(link.dataset.reviewNav));
  const firstChapter = query("#ch-1");
  const navTrack = query(".review-local nav");
  const navHeight = () => navTrack.getBoundingClientRect().height + 38;
  let lastNav = -2;
  let scrollFrame = 0;
  function updateNav() {
    scrollFrame = 0;
    const top = navHeight();
    let current = -1;
    landmarks.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= top) current = index;
    });
    if (firstChapter.getBoundingClientRect().top <= top) current = 0;
    if (current === lastNav) return;
    lastNav = current;
    navLinks.forEach((link, index) => {
      if (index === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    moveGlass(navTrack, navLinks[current]);
  }
  function scheduleNav() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNav);
  }
  addEventListener("scroll", scheduleNav, { passive: true });
  addEventListener("resize", scheduleNav);
  scheduleNav();

  const modal = query("#review-search");
  const openSearch = query("#open-review-search");
  const closeSearch = query("#close-review-search");
  const searchInput = query("#review-query");
  const results = query("#review-results");
  const status = query("#review-result-status");
  const normalize = value => value.normalize("NFKC").toLowerCase().replace(/[\s§·–—-]/g, "");
  const shortSectionAliases = {
    "sec-6.2": "washers Ring method Disk method",
    "sec-6.3": "shells Cylindrical shell method",
    "sec-7.1": "integration by parts",
    "sec-7.4": "partial fractions",
    "sec-7.7": "simpson Simpson",
    "sec-7.8": "improper integrals p-test Power test method Comparative test method",
    "sec-8.3": "center of mass centroid",
    "sec-9.3": "separable equations",
  };
  const searchIndex = [
    ...catalog.map((item, index) => {
      const target = document.getElementById(item.hash.slice(1));
      return {
        title: "Question " + (index + 1) + " Chapter · " + query("strong", item).textContent,
        terms: query("h2", target).textContent,
        id: target.id,
        preferred: item.dataset.chapterGroup === "core",
      };
    }),
    ...all(".review-lesson[id]").map(item => ({
      title: query("h4", item).textContent,
      terms: shortSectionAliases[item.id] || "",
      id: item.id,
    })),
    { title: "Interactive p-test", terms: "Improper integral 7.8", id: "p-test-lab" },
    { title: "7.8 Special PDF", terms: "Improper integral handouts and exercises download", id: "improper-integrals-pdfs" },
  ].map(item => ({ ...item, key: normalize(item.title + item.terms + item.id) }));

  function search() {
    const tokens = searchInput.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const matches = searchIndex.filter(item => (
      tokens.length ? tokens.every(token => item.key.includes(token)) : item.preferred
    ));
    const items = matches.slice(0, 10).map(item => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + item.id;
      a.textContent = item.title;
      li.append(a);
      return li;
    });
    results.replaceChildren(...items);
    status.textContent = matches.length
      ? (matches.length > items.length ? "display " + items.length + " items, total " + matches.length + "Articles" : matches.length + "Articles")
      : "No results found for . You can try section numbers or shorter keywords.";
  }

  function jumpTo(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const example = query(":scope > .worked-example", target);
    if (example) example.open = true;
    target.scrollIntoView({ block: "start" });
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  function applyFragment() {
    const id = location.hash.slice(1);
    if (document.getElementById(id)?.matches(".review-lesson")) jumpTo(id);
    scheduleNav();
  }

  if (typeof modal.showModal === "function") {
    openSearch.hidden = false;
    openSearch.addEventListener("click", () => {
      search();
      modal.showModal();
      searchInput.focus();
    });
    closeSearch.addEventListener("click", () => modal.close());
    modal.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      modal.close();
    });
    searchInput.addEventListener("input", search);
    searchInput.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        query("a", results)?.click();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        query("a", results)?.focus();
      }
    });
    results.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (!link) return;
      event.preventDefault();
      modal.close();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      jumpTo(link.hash.slice(1));
    });
    document.addEventListener("keydown", event => {
      if (event.key !== "/" || event.altKey || event.ctrlKey || event.metaKey || modal.open) return;
      if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      openSearch.click();
    });
  }
  addEventListener("hashchange", applyFragment);
  applyFragment();
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const fragment = event.target.closest('a[href^="#sec-"]');
    if (fragment?.hash === location.hash) jumpTo(fragment.hash.slice(1));
  });

  const stage = query("#p-lab-controls");
  const canvas = query("#p-lab-plot");
  const ctx = canvas.getContext("2d");
  const power = query("#p-lab-power");
  const cutoff = query("#p-lab-cutoff");
  const powerValue = query("#p-lab-power-value");
  const cutoffValue = query("#p-lab-cutoff-value");
  const readout = query("#p-lab-readout");
  const endpointTrack = query(".review-endpoints", stage);
  const endpointButtons = all("[data-endpoint]", endpointTrack);
  const number = value => new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 3 }).format(value);
  let endpoint = "infinity";

  function draw(a, b, p) {
    if (!ctx) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const pixelRatio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.scale(pixelRatio, pixelRatio);

    const left = 56, right = width - 14, top = 19, bottom = height - 31;
    const ymax = Math.pow(a, -p) * 1.12;
    const x = t => left + (right - left) * t;
    const y = value => bottom - (bottom - top) * value / ymax;
    ctx.strokeStyle = "#78668e";
    ctx.fillStyle = "#eadfff";
    ctx.font = "12px system-ui, sans-serif";
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillText(number(ymax), left - 5, top + 4);
    ctx.fillText("0", left - 5, bottom + 4);

    ctx.beginPath();
    ctx.moveTo(left, bottom);
    for (let i = 0; i <= 240; i++) {
      const t = i / 240;
      ctx.lineTo(x(t), y((a + (b - a) * t) ** -p));
    }
    ctx.lineTo(right, bottom);
    ctx.closePath();
    ctx.fillStyle = "#ab8ddd53";
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i <= 240; i++) {
      const t = i / 240;
      const cx = x(t), cy = y((a + (b - a) * t) ** -p);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.strokeStyle = "#d9c5ff";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = "#eadfff";
    ctx.textAlign = "left";
    ctx.fillText(number(a), left, bottom + 19);
    ctx.textAlign = "right";
    ctx.fillText(number(b) + "  x", right, bottom + 19);
  }

  function renderLab() {
    const p = Number(power.value);
    const k = Number(cutoff.value);
    const toZero = endpoint === "zero";
    const a = toZero ? 2 ** -k : 1;
    const b = toZero ? 1 : 2 ** k;
    const q = 1 - p;
    const area = q === 0 ? Math.log(b / a) : (b ** q - a ** q) / q;
    const converges = toZero ? p < 1 : p > 1;
    const condition = toZero ? "p < 1" : "p > 1";
    powerValue.value = number(p);
    cutoffValue.value = toZero ? "a = 1/" + 2 ** k : "b = " + b;
    cutoff.setAttribute("aria-valuetext", cutoffValue.value);
    readout.textContent = "Truncated area ≈ " + number(area);
    const detail = document.createElement("small");
    detail.textContent = converges
      ? "converges to " + number(1 / Math.abs(q)) + ". Needed here" + condition + "。"
      : (q === 0 ? "Logarithmic divergence when p = 1." : "Divergent. Needed here " + condition + " has just converged.");
    readout.append(detail);
    canvas.setAttribute("aria-label", "function 1 divided by x " + p + " power, from " + number(a) + "to" + number(b) + ": truncated-area plot");
    draw(a, b, p);
  }

  stage.hidden = false;
  moveGlass(endpointTrack, query('[aria-pressed="true"]', endpointTrack));
  for (const button of endpointButtons) {
    button.addEventListener("click", () => {
      if (endpoint === button.dataset.endpoint) return;
      animateSwitchBlur(endpointTrack);
      endpoint = button.dataset.endpoint;
      endpointButtons.forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
      moveGlass(endpointTrack, button);
      renderLab();
      animateIn(canvas, [{ opacity: .43, scale: ".985" }, { opacity: 1, scale: "1" }], {
        duration: 270,
        easing: "cubic-bezier(.2,.78,.22,1)",
      });
    });
  }
  power.addEventListener("input", renderLab);
  cutoff.addEventListener("input", renderLab);
  if (typeof ResizeObserver === "function") new ResizeObserver(renderLab).observe(canvas);
  else addEventListener("resize", renderLab);
  renderLab();
})();
