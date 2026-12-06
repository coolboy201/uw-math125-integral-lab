/* Small expression parser + forward-mode differentiation. No eval or external services. */
(function(root){
'use strict';
const FUNCS=['sin','cos','tan','sec','csc','cot','asin','acos','atan','sqrt','ln','log','abs','exp'];
function tokenize(raw){
 let s=String(raw).trim().replace(/−|–/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/\*\*/g,'^').replace(/arcsin/gi,'asin').replace(/arccos/gi,'acos').replace(/arctan/gi,'atan').replace(/＋/g,'+');
 if(!s || s.length>600) throw Error("Please enter an expression that does not exceed 600 characters.");
 const out=[];let i=0;
 while(i<s.length){let c=s[i];if(/\s/.test(c)){i++;continue;}let m=s.slice(i).match(/^(?:\d*\.\d+|\d+\.?\d*)/);if(m){out.push({t:'num',v:Number(m[0])});i+=m[0].length;continue;}
 m=s.slice(i).match(/^[a-zA-Z]+/);if(m){let w=m[0].toLowerCase();if(!['x','c','pi','e',...FUNCS].includes(w))throw Error("Don’t know “"+m[0]+"”. Please use x, ln, sqrt, sin, etc., and connect the letters with *.");out.push({t:'id',v:w});i+=m[0].length;continue;}
 if('+-*/^()'.includes(c)){out.push({t:c});i++;continue;}throw Error("cannot be recognized \""+c+"”. Please write abs(...) for the absolute value and sqrt(...) for the root number.");}
 out.push({t:'end'});return out;
}
function parse(s){const ts=tokenize(s);let i=0;const peek=()=>ts[i].t;const take=()=>ts[i++];
 function expr(min=0){let token=take(),a;
 if(token.t==='num')a={k:'num',v:token.v};
 else if(token.t==='+'||token.t==='-')a={k:'unary',op:token.t,a:expr(25)};
 else if(token.t==='('){a=expr();if(take().t!==')')throw Error("The brackets are not paired.");}
 else if(token.t==='id'){
  if(FUNCS.includes(token.v)){
   let pow=null;if(peek()==='^'){take();const p=take();if(p.t!=='num')throw Error("Please write the power of function as sin(x)^2.");pow={k:'num',v:p.v};}
   if(take().t!=='(')throw Error(token.v+"Parentheses are required after , for example "+token.v+'(x)。');const arg=expr();if(take().t!==')')throw Error("The function's parentheses are not paired.");a={k:'fn',name:token.v,a:arg};if(pow)a={k:'binary',op:'^',a,b:pow};
  }else a={k:'var',name:token.v};
 }else throw Error("The expression is incomplete, please check the operators and parentheses.");
 while(true){const t=peek();const implicit=t==='num'||t==='id'||t==='(';const op=implicit?'*':t;const bp={'+':10,'-':10,'*':20,'/':20,'^':30}[op];if(bp===undefined||bp<min)break;if(!implicit)take();let b=expr(op==='^'?bp:bp+1);a={k:'binary',op,a,b};}return a;}
 const tree=expr();if(peek()!=='end')throw Error("There are extra characters after the expression.");return tree;
}
function dual(t,x){
 if(t.k==='num')return [t.v,0];if(t.k==='var')return t.name==='x'?[x,1]:[t.name==='pi'?Math.PI:t.name==='e'?Math.E:0,0];
 let [a,ad]=dual(t.a,x);if(t.k==='unary')return t.op==='-'?[-a,-ad]:[a,ad];
 if(t.k==='binary'){let[b,bd]=dual(t.b,x);switch(t.op){case '+':return[a+b,ad+bd];case '-':return[a-b,ad-bd];case '*':return[a*b,ad*b+a*bd];case '/':return[a/b,(ad*b-a*bd)/(b*b)];case '^':{let v=a**b;return[v,bd===0?b*(a**(b-1))*ad:v*(bd*Math.log(a)+b*ad/a)];}}}
 const f=t.name;switch(f){case 'sin':return[Math.sin(a),Math.cos(a)*ad];case 'cos':return[Math.cos(a),-Math.sin(a)*ad];case 'tan':return[Math.tan(a),ad/(Math.cos(a)**2)];case 'sec':return[1/Math.cos(a),Math.sin(a)*ad/(Math.cos(a)**2)];case 'csc':return[1/Math.sin(a),-Math.cos(a)*ad/(Math.sin(a)**2)];case 'cot':return[1/Math.tan(a),-ad/(Math.sin(a)**2)];case 'asin':return[Math.asin(a),ad/Math.sqrt(1-a*a)];case 'acos':return[Math.acos(a),-ad/Math.sqrt(1-a*a)];case 'atan':return[Math.atan(a),ad/(1+a*a)];case 'sqrt':return[Math.sqrt(a),ad/(2*Math.sqrt(a))];case 'ln':case 'log':return[Math.log(a),ad/a];case 'abs':return[Math.abs(a),Math.sign(a)*ad];case 'exp':return[Math.exp(a),Math.exp(a)*ad];}throw Error("unknown function");
}
function validConstant(t){if(!has(t,'x')||!has(t,'c'))return true;if(t.k==='unary')return validConstant(t.a);if(t.k==='binary'&&['+','-'].includes(t.op))return validConstant(t.a)&&validConstant(t.b);return false;}
function has(t,name){return t.k==='var'&&t.name===name || !!(t.a&&has(t.a,name)) || !!(t.b&&has(t.b,name));}
const esc=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
function mnode(t){if(t.k==='num')return '<mn>'+t.v+'</mn>';if(t.k==='var')return '<mi>'+(t.name==='pi'?'π':t.name==='c'?'C':t.name)+'</mi>';if(t.k==='unary')return '<mrow><mo>'+t.op+'</mo>'+mnode(t.a)+'</mrow>';if(t.k==='fn'){if(t.name==='sqrt')return '<msqrt>'+mnode(t.a)+'</msqrt>';if(t.name==='abs')return '<mrow><mo>|</mo>'+mnode(t.a)+'<mo>|</mo></mrow>';return '<mrow><mi mathvariant="normal">'+({asin:'arcsin',acos:'arccos',atan:'arctan'}[t.name]||t.name)+'</mi><mo>(</mo>'+mnode(t.a)+'<mo>)</mo></mrow>';}
 if(t.op==='/')return '<mfrac>'+mnode(t.a)+mnode(t.b)+'</mfrac>';if(t.op==='^')return '<msup>'+wrap(t.a)+mnode(t.b)+'</msup>';if(t.op==='*')return '<mrow>'+wrap(t.a)+'<mo>·</mo>'+wrap(t.b)+'</mrow>';return '<mrow>'+mnode(t.a)+'<mo>'+t.op+'</mo>'+(t.op==='-'?wrap(t.b):mnode(t.b))+'</mrow>';}
function wrap(t){return t.k==='binary'&&['+','-'].includes(t.op)?'<mrow><mo>(</mo>'+mnode(t)+'<mo>)</mo></mrow>':mnode(t);}
function math(s,block=false){try{return '<math xmlns="http://www.w3.org/1998/Math/MathML"'+(block?' display="block"':'')+'>'+mnode(parse(s))+'</math>';}catch{return '<code>'+esc(s)+'</code>';}}
function integral(p){const sign=p.lower!==undefined?'<msubsup><mo>∫</mo>'+mnode(parse(p.lower))+(p.upper==='infinity'?'<mi>∞</mi>':mnode(parse(p.upper)))+'</msubsup>':'<mo>∫</mo>';return '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">'+sign+'<mrow>'+mnode(parse(p.integrand))+'</mrow><mspace width="0.25em"/><mi mathvariant="normal">d</mi><mi>x</mi></math>';}
function checkFunction(problem,input){
 let candidate;
 try{candidate=parse(input.replace(/^\s*(?:y|p)(?:\(x\))?\s*=\s*/i,''));}
 catch(error){return {ok:false,invalid:true,message:error.message};}
 if(has(candidate,'c'))return {ok:false,message:"Please use initial conditions to determine the constant."};
 const expected=parse(problem.answer);
 for(const x of [0,-2.1,-1.3,-.63,.17,.54,1.12,1.69,2.37]){
  const [actualValue,actualSlope]=dual(candidate,x);
  const [value,slope]=dual(expected,x);
  const matches=(actual,target)=>Number.isFinite(actual)&&Math.abs(actual-target)<1e-7*Math.max(1,Math.abs(target));
  if(!matches(actualValue,value)||!matches(actualSlope,slope)){
   return {ok:false,message:"results are inconsistent. Please check the separation variables, integration constants, and initial conditions."};
  }
 }
 return {ok:true,message:"The function agrees with the values ​​and derivatives of the reference solution at multiple points."};
}
function check(p,input){
 if(p.type==='convergence'){
  const normalized=input.trim().toLowerCase();
  const expected=p.answer.toLowerCase();
  const accepted=expected==='converges'?/^(converges?|convergent|收敛)$/:/^(diverges?|divergent|发散|不收敛)$/;
  const ok=accepted.test(normalized);
  return {ok,message:ok?"is correctly identified.":"Check the convergence judgment and reasons."};
 }
 if(p.type==='function')return checkFunction(p,input);
 if(p.type==='diverge'){if(/^(diverges?|divergent|发散|不收敛|infinity|∞)$/i.test(input.trim()))return {ok:true,message:"The judgment is correct: this Improper integral diverges."};try{parse(input);}catch(e){return {ok:false,message:"If it is judged to be divergent, please enter DIVERGES."};}return {ok:false,message:"Check the upper limit of integration again. Finite antiderivative values ​​do not equal anomalous integration convergence."};}
 let t;try{t=parse(input);}catch(e){return {ok:false,invalid:true,message:e.message};}
 if(!validConstant(t))return {ok:false,invalid:true,message:"integration constant should be placed at the end alone with + C. Do not multiply it with x or put it into a function."};
 if(p.type==='value'){
 if(has(t,'x')||has(t,'c'))return {ok:false,message:"This question requires a numerical result and cannot contain x or C."};let actual=dual(t,0)[0],expected=dual(parse(p.answer),0)[0];if(!Number.isFinite(actual))return {ok:false,invalid:true,message:"result is not defined, please check ln, root or denominator."};
 let ok=Math.abs(actual-expected)<(p.tolerance||1e-7)*Math.max(1,Math.abs(expected));return {ok,message:ok?"Correct. Keep your setup and calculations on paper as well.":p.feedback||"Results are inconsistent. Check the coefficients, boundary substitution, and order of operations and try again."};}
 const target=parse(p.integrand);const ranges=p.ranges||[[-2.8,-.25],[.3,2.8]];let count=0;
 for(const [lo,hi]of ranges)for(let i=0;i<9;i++){let x=lo+(hi-lo)*(.07+.86*(i+.31)/9),actual=dual(t,x)[1],expected=dual(target,x)[0];if(!Number.isFinite(expected))continue;if(!Number.isFinite(actual))return {ok:false,message:"Your expression has undefined points within the interval given in the question. Please check the root sign, logarithm and denominator."};count++;if(Math.abs(actual-expected)>2e-7*Math.max(1,Math.abs(expected)))return {ok:false,message:p.feedback||"The result after differentiation is not equal to the integrand. Check the negative sign, chain rule, and constant coefficients and try again."};}
 if(count<7)return {ok:false,invalid:true,message:"This expression cannot be reliably checked at the moment. Please change it to an equivalent way of writing."};
 return {ok:true,message:"The antiderivative is checked through multi-point derivatives. Remember to write + C when answering on paper and show the process."};
}
const api={parse,dual,math,integral,check,esc,has};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MathLab=api;
})(typeof window!=='undefined'?window:globalThis);
