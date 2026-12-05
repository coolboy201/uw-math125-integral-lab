(() => {
  const page = document.currentScript.dataset.page;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;

  function recordWhenVisible() {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", recordWhenVisible);
    fetch("/api/page-view/" + page, {
      method: "POST",
      credentials: "omit",
      keepalive: true,
    }).catch(() => {});
  }

  document.addEventListener("visibilitychange", recordWhenVisible);
  recordWhenVisible();
})();
