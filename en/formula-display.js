(function (root) {
  'use strict';
  const converter = typeof module !== 'undefined' ? require('./vendor/asciimath.js') : root.asciiToLatex;
  const supers = '⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ';
  const extraSup={'ˣ':'x','⁻':'-','⁺':'+','ᵃ':'a','ᵇ':'b','ᶜ':'c','ᵗ':'t'};
  const subs = '₀₁₂₃₄₅₆₇₈₉';
  function normalize(value) {
    return value.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿˣ⁻⁺ᵃᵇᶜᵗ]+/g, s => '^('+[...s].map(c=>extraSup[c]||(c==='ⁿ'?'n':supers.indexOf(c))).join('')+')')
      .replace(/[₀₁₂₃₄₅₆₇₈₉ₐ]+/g,s=>'_('+[...s].map(c=>c==='ₐ'?'a':subs.indexOf(c)).join('')+')')
      .replace(/[−–]/g,'-').replace(/×/g,' xx ').replace(/·/g,' * ').replace(/÷/g,'/')
      .replace(/√/g,'sqrt ').replace(/∫/g,' int ').replace(/Σ|∑/g,' sum ')
      .replace(/∞/g,'infty ').replace(/π/g,' pi ').replace(/θ/g,' theta ').replace(/λ/g,' lambda ')
      .replace(/κ/g,' kappa ').replace(/∇/g,' grad ').replace(/→/g,' -> ')
      .replace(/≤/g,' <= ').replace(/≥/g,' >= ').replace(/≠/g,' != ')
      .replace(/′/g,"'").replace(/″/g,"''").replace(/asin\(/g,'arcsin(')
      .replace(/acos\(/g,'arccos(').replace(/atan\(/g,'arctan(')
      .replace(/\bexp\(([^()]*)\)/g,'e^($1)')
      .replace(/\b(fxx|fyy|fxy|fx|fy)\b/g,s=>'f_('+s.slice(1).split('').join(' ')+')');
  }
  function latex(value) {
    let normalized=normalize(value).replace(/\b([a-zA-Z])([0-9])\b/g,'$1_$2');
    const names=new Set(['sin','cos','tan','sec','csc','cot','sinh','cosh','tanh','arcsin','arccos','arctan','ln','log','sqrt','abs','lim','sum','int','infty','pi','theta','lambda','kappa','grad','xx','exp']);
    normalized=normalized.replace(/[A-Za-z]{2,}/g,word=>names.has(word)?word:word.split('').join(' '));
    return converter(normalized);
  }
  // Math runs terminate at prose punctuation or Chinese text. Preserve code and editable fields.
  const runs = /(?:\(|\[)*[A-Za-z0-9√∫Σ∑∇πθλκ∞][A-Za-z0-9_⁰¹²³⁴⁵⁶⁷⁸⁹ⁿˣ⁻⁺ᵃᵇᶜᵗ₀₁₂₃₄₅₆₇₈₉ₐ√∫Σ∑∇πθλκ∞+−–*/^=<>!|()[\]{}.,′″'×·÷→≤≥≠ −]*/g;
  function scan(text) {
    const result=[]; let last=0;
    const mathWords=new Set(['sin','cos','tan','sec','csc','cot','sinh','cosh','tanh','arcsin','arccos','arctan','asin','acos','atan','ln','log','sqrt','abs','lim','sum','int','infty','pi','theta','lambda','kappa','grad','exp','dx','dy','dz','dt','du','dv','ds','df','dr','uv','xy','xz','yz','nx','ny','nz','ky','kt','kP','Ae','Be','AB','AC','fx','fy','fxx','fyy','fxy','xx']);
    const matches=[];
    for(const run of text.matchAll(runs)) {
      let start=0;
      // English prose can sit beside a formula in the same text node. Treat prose
      // words as boundaries so a full sentence never becomes one math expression.
      for(const word of run[0].matchAll(/[A-Za-z]{2,}/g)) {
        if(mathWords.has(word[0]))continue;
        if(word.index>start)matches.push({0:run[0].slice(start,word.index),index:run.index+start});
        start=word.index+word[0].length;
      }
      if(start<run[0].length)matches.push({0:run[0].slice(start),index:run.index+start});
    }
    for(const match of matches) {
      const raw=match[0], value=raw.trim();
      const startIndex=match.index+raw.length-raw.trimStart().length;
      if(typeof document!=='undefined' && document.documentElement.lang==='en' && /^[\s]*[aAI][\s]*$/.test(value))continue;
      if(/^[A-Za-z]$/.test(value) && /[A-Za-zÀ-ÖØ-öø-ÿ'’]/.test((text[startIndex-1]||' ')+(text[startIndex+value.length]||' ')))continue;
      if(!/^[A-Za-z]$/.test(value) && !/[=<>+−*/^⁰¹²³⁴⁵⁶⁷⁸⁹ⁿˣ⁻⁺ᵃᵇᶜᵗ₀₁₂₃₄₅₆₇₈₉ₐ√∫Σ∑∇′″×·→≤≥≠]|\b(?:sin|cos|tan|ln|sqrt|lim)(?:\(|\s+[a-z])/.test(value))continue;
      result.push({text:text.slice(last,startIndex)});
      result.push({math:value});
      last=startIndex+value.length;
    }
    result.push({text:text.slice(last)});return result;
  }
  const api={normalize,latex,scan};
  if(typeof module!=='undefined') { module.exports=api;return; }
  root.FormulaDisplay=api;
  const exclude='.context-progress, .question-index, .hint-summary-meta, .study-table, .study-bank-summary, .study-review-tools, .study-retry-progress, .study-status, .study-backup-actions, .hint-progress, .heading-stat, .question-meta, .question-navigation, .progress-summary, .exam-overview, .exam-sticky, .study-exam-pace, header,footer,nav,math, .formula-typeset, .katex, script, style, pre, code, input, textarea, select, button, .syntax-tip, .syntax-help, #modal-body table';
  function render(container) {
    const nodes=[];
    const walk=document.createTreeWalker(container,NodeFilter.SHOW_TEXT);
    while(walk.nextNode()) {
      const node=walk.currentNode;
      if(node.parentElement && !node.parentElement.closest(exclude) && !/§|UW Seattle|MATH [0-9]/.test(node.data))nodes.push(node);
    }
    for(const node of nodes) {
      const segments=scan(node.data);
      if(!segments.some(s=>s.math))continue;
      const fragment=document.createDocumentFragment();
      for(const segment of segments) {
        if(segment.math) {
          const span=document.createElement('span');span.className='formula-typeset';
          try { root.katex.render(latex(segment.math),span,{output:'mathml',throwOnError:true,strict:'ignore',trust:false}); }
          catch { span.textContent=segment.math;span.dataset.formulaError='true'; }
          fragment.append(span);
        } else fragment.append(document.createTextNode(segment.text));
      }
      node.replaceWith(fragment);
    }
  }
  let queued=false;
  const observer=new MutationObserver(()=>{
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{observer.disconnect();render(document.body);observe();queued=false;});
  });
  function observe(){observer.observe(document.body,{childList:true,subtree:true,characterData:true});}
  render(document.body);observe();
})(typeof window!=='undefined'?window:globalThis);
