/* Small expression parser + forward-mode differentiation. No eval or external services. */
(function(root){
'use strict';
const FUNCS=['sin','cos','tan','sec','csc','cot','asin','acos','atan','sqrt','ln','log','abs','exp'];
function tokenize(raw){
 let s=String(raw).trim().replace(/−|–/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/\*\*/g,'^').replace(/arcsin/gi,'asin').replace(/arccos/gi,'acos').replace(/arctan/gi,'atan').replace(/＋/g,'+');
 if(!s || s.length>600) throw Error('请输入一个不超过 600 字符的表达式。');
 const out=[];let i=0;
 while(i<s.length){let c=s[i];if(/\s/.test(c)){i++;continue;}let m=s.slice(i).match(/^(?:\d*\.\d+|\d+\.?\d*)/);if(m){out.push({t:'num',v:Number(m[0])});i+=m[0].length;continue;}
 m=s.slice(i).match(/^[a-zA-Z]+/);if(m){let w=m[0].toLowerCase();if(!['x','c','pi','e',...FUNCS].includes(w))throw Error('不认识 “'+m[0]+'”。请使用 x、ln、sqrt、sin 等，并用 * 连接字母。');out.push({t:'id',v:w});i+=m[0].length;continue;}
 if('+-*/^()'.includes(c)){out.push({t:c});i++;continue;}throw Error('不能识别 “'+c+'”。绝对值请写 abs(...)，根号请写 sqrt(...)。');}
 out.push({t:'end'});return out;
}
function parse(s){const ts=tokenize(s);let i=0;const peek=()=>ts[i].t;const take=()=>ts[i++];
 function expr(min=0){let token=take(),a;
 if(token.t==='num')a={k:'num',v:token.v};
 else if(token.t==='+'||token.t==='-')a={k:'unary',op:token.t,a:expr(25)};
 else if(token.t==='('){a=expr();if(take().t!==')')throw Error('括号没有配对。');}
 else if(token.t==='id'){
  if(FUNCS.includes(token.v)){
   let pow=null;if(peek()==='^'){take();const p=take();if(p.t!=='num')throw Error('函数的幂请写成 sin(x)^2。');pow={k:'num',v:p.v};}
   if(take().t!=='(')throw Error(token.v+' 后需要括号，例如 '+token.v+'(x)。');const arg=expr();if(take().t!==')')throw Error('函数的括号没有配对。');a={k:'fn',name:token.v,a:arg};if(pow)a={k:'binary',op:'^',a,b:pow};
  }else a={k:'var',name:token.v};
 }else throw Error('表达式不完整，请检查运算符和括号。');
 while(true){const t=peek();const implicit=t==='num'||t==='id'||t==='(';const op=implicit?'*':t;const bp={'+':10,'-':10,'*':20,'/':20,'^':30}[op];if(bp===undefined||bp<min)break;if(!implicit)take();let b=expr(op==='^'?bp:bp+1);a={k:'binary',op,a,b};}return a;}
 const tree=expr();if(peek()!=='end')throw Error('表达式后还有多余字符。');return tree;
}
function dual(t,x){
 if(t.k==='num')return [t.v,0];if(t.k==='var')return t.name==='x'?[x,1]:[t.name==='pi'?Math.PI:t.name==='e'?Math.E:0,0];
 let [a,ad]=dual(t.a,x);if(t.k==='unary')return t.op==='-'?[-a,-ad]:[a,ad];
 if(t.k==='binary'){let[b,bd]=dual(t.b,x);switch(t.op){case '+':return[a+b,ad+bd];case '-':return[a-b,ad-bd];case '*':return[a*b,ad*b+a*bd];case '/':return[a/b,(ad*b-a*bd)/(b*b)];case '^':{let v=a**b;return[v,bd===0?b*(a**(b-1))*ad:v*(bd*Math.log(a)+b*ad/a)];}}}
 const f=t.name;switch(f){case 'sin':return[Math.sin(a),Math.cos(a)*ad];case 'cos':return[Math.cos(a),-Math.sin(a)*ad];case 'tan':return[Math.tan(a),ad/(Math.cos(a)**2)];case 'sec':return[1/Math.cos(a),Math.sin(a)*ad/(Math.cos(a)**2)];case 'csc':return[1/Math.sin(a),-Math.cos(a)*ad/(Math.sin(a)**2)];case 'cot':return[1/Math.tan(a),-ad/(Math.sin(a)**2)];case 'asin':return[Math.asin(a),ad/Math.sqrt(1-a*a)];case 'acos':return[Math.acos(a),-ad/Math.sqrt(1-a*a)];case 'atan':return[Math.atan(a),ad/(1+a*a)];case 'sqrt':return[Math.sqrt(a),ad/(2*Math.sqrt(a))];case 'ln':case 'log':return[Math.log(a),ad/a];case 'abs':return[Math.abs(a),Math.sign(a)*ad];case 'exp':return[Math.exp(a),Math.exp(a)*ad];}throw Error('未知函数');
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
 if(has(candidate,'c'))return {ok:false,message:'请用初始条件确定常数。'};
 const expected=parse(problem.answer);
 for(const x of [0,-2.1,-1.3,-.63,.17,.54,1.12,1.69,2.37]){
  const [actualValue,actualSlope]=dual(candidate,x);
  const [value,slope]=dual(expected,x);
  const matches=(actual,target)=>Number.isFinite(actual)&&Math.abs(actual-target)<1e-7*Math.max(1,Math.abs(target));
  if(!matches(actualValue,value)||!matches(actualSlope,slope)){
   return {ok:false,message:'结果不一致。请检查分离变量、积分常数和初始条件。'};
  }
 }
 return {ok:true,message:'函数与参考解在多个点的值和导数相符。'};
}
function check(p,input){
 if(p.type==='convergence'){
  const normalized=input.trim().toLowerCase();
  const expected=p.answer.toLowerCase();
  const accepted=expected==='converges'?/^(converges?|convergent|收敛)$/:/^(diverges?|divergent|发散|不收敛)$/;
  const ok=accepted.test(normalized);
  return {ok,message:ok?'判别正确。':'检查收敛性判别及理由。'};
 }
 if(p.type==='function')return checkFunction(p,input);
 if(p.type==='diverge'){if(/^(diverges?|divergent|发散|不收敛|infinity|∞)$/i.test(input.trim()))return {ok:true,message:'判断正确：这个反常积分发散。'};try{parse(input);}catch(e){return {ok:false,message:'若判断发散，请输入 DIVERGES。'};}return {ok:false,message:'再检查积分的上限极限。有限的原函数值并不等于反常积分收敛。'};}
 let t;try{t=parse(input);}catch(e){return {ok:false,invalid:true,message:e.message};}
 if(!validConstant(t))return {ok:false,invalid:true,message:'积分常数请以 + C 单独放在末尾，不要与 x 相乘或放入函数中。'};
 if(p.type==='value'){
 if(has(t,'x')||has(t,'c'))return {ok:false,message:'这题需要一个数值结果，不能包含 x 或 C。'};let actual=dual(t,0)[0],expected=dual(parse(p.answer),0)[0];if(!Number.isFinite(actual))return {ok:false,invalid:true,message:'结果没有定义，请检查 ln、根号或分母。'};
 let ok=Math.abs(actual-expected)<(p.tolerance||1e-7)*Math.max(1,Math.abs(expected));return {ok,message:ok?'结果正确。把纸上的设式和运算过程也保留下来。':p.feedback||'结果还不一致。检查系数、边界代入和运算顺序后再试一次。'};}
 const target=parse(p.integrand);const ranges=p.ranges||[[-2.8,-.25],[.3,2.8]];let count=0;
 for(const [lo,hi]of ranges)for(let i=0;i<9;i++){let x=lo+(hi-lo)*(.07+.86*(i+.31)/9),actual=dual(t,x)[1],expected=dual(target,x)[0];if(!Number.isFinite(expected))continue;if(!Number.isFinite(actual))return {ok:false,message:'你的表达式在题目给定区间内有未定义的点，请检查根号、对数和分母。'};count++;if(Math.abs(actual-expected)>2e-7*Math.max(1,Math.abs(expected)))return {ok:false,message:p.feedback||'求导后的结果还不等于被积函数。检查负号、链式法则和常数系数，再试一次。'};}
 if(count<7)return {ok:false,invalid:true,message:'暂时无法可靠核对这个表达式，请换一种等价写法。'};
 return {ok:true,message:'原函数通过多点导数核对。纸上作答时记得写 + C，并展示过程。'};
}
const api={parse,dual,math,integral,check,esc,has};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MathLab=api;
})(typeof window!=='undefined'?window:globalThis);
