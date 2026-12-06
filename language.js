(() => {
  'use strict';
  const key = 'integral-lab-language';
  const url = new URL(location.href);
  // Resolve against this script so project Pages sites work under /repository/.
  const base = new URL('.', document.currentScript.src).pathname;
  const relative = url.pathname.slice(base.length);
  const english = relative.startsWith('en/');
  const explicit = url.searchParams.get('lang');
  let saved;
  try { saved = localStorage.getItem(key); } catch { /* URL selection still works. */ }
  const requested = ['zh','en'].includes(explicit) ? explicit : saved;
  const target = requested || (english ? 'en' : ((navigator.language || 'zh').startsWith('zh') ? 'zh' : 'en'));
  function languageURL(lang) {
    const next = new URL(location.href);
    const page = next.pathname.slice(base.length).replace(/^en\//, '');
    next.pathname = base + (lang === 'en' ? 'en/' : '') + page;
    next.searchParams.set('lang', lang);
    return next;
  }
  if (english !== (target === 'en')) {
    location.replace(languageURL(target).href);
    return;
  }
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  document.addEventListener('DOMContentLoaded', () => {
    if (english) {
      function translateSavedMessages() {
        const catalog = window.IntegralEnglishMessages || {};
        document.querySelectorAll('#feedback, .review-details, .cse-feedback, .cse-review').forEach(container => {
          const walk = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
          const nodes = [];
          while (walk.nextNode()) nodes.push(walk.currentNode);
          for (const node of nodes) {
            if (node.parentElement.closest('math, pre, code, textarea, input')) continue;
            const key = node.data.trim();
            if (/[\u3400-\u9fff]/.test(key) && Object.hasOwn(catalog, key)) node.data = node.data.replace(key, catalog[key]);
          }
        });
      }
      translateSavedMessages();
      new MutationObserver(translateSavedMessages).observe(document.body, {childList:true, subtree:true});
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'language-toggle';
    button.id = 'language-toggle';
    button.textContent = english ? '中文' : 'English';
    button.lang = english ? 'zh-CN' : 'en';
    button.setAttribute('aria-label', english ? '切换为中文' : 'Switch to English');
    button.title = english ? 'Switch to Chinese' : '切换为英文';
    button.onclick = () => {
      const next = english ? 'zh' : 'en';
      try { localStorage.setItem(key, next); } catch { /* Preference also travels in the URL. */ }
      location.assign(languageURL(next).href);
    };
    const host = document.querySelector('.topbar-right, .chapter-bar nav, .cse-top nav, .cse-header nav, header nav, header');
    (host || document.body).append(button);
    // Keep the selection when browser storage is unavailable, including dynamic links.
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || link.hasAttribute('download')) return;
      const dest = new URL(link.href, location.href);
      if (dest.origin !== location.origin || !dest.pathname.startsWith(base) || /\.(?:pdf|java)$/i.test(dest.pathname) || dest.pathname.startsWith('/api/')) return;
      dest.searchParams.set('lang', english ? 'en' : 'zh');
      link.href = dest.href;
    }, true);
  });
})();
