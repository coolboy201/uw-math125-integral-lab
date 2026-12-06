(() => {
  const page = document.currentScript.dataset.page;
  // GitHub Pages is static. Analytics is disabled unless a backend is configured.
  const endpoint = document.querySelector('meta[name="integral-analytics-endpoint"]')?.content;
  if (!endpoint) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;

  function recordWhenVisible() {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", recordWhenVisible);
    fetch(endpoint.replace(/\/$/, '') + '/' + encodeURIComponent(page), {
      method: "POST",
      credentials: "omit",
      keepalive: true,
    }).catch(() => {});
  }

  document.addEventListener("visibilitychange", recordWhenVisible);
  recordWhenVisible();
})();
