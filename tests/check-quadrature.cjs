// Independent check: compare antiderivative differences with composite quadrature,
// rather than using the answer checker's differentiation path.
const assert=require('node:assert/strict');const M=require('../math-engine.js');const{problems}=require('../problems.js');
function integrate(expr,a,b,n=10000){const t=M.parse(expr),f=x=>M.dual(t,x)[0],h=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(a+i*h);return s*h/3;}
let count=0;for(const p of problems.filter(p=>!p.type)){for(const [lo,hi]of p.ranges||[[-2.8,-.25],[.3,2.8]]){const a=lo+(hi-lo)*.17,b=lo+(hi-lo)*.81,t=M.parse(p.answer),actual=M.dual(t,b)[0]-M.dual(t,a)[0],expected=integrate(p.integrand,a,b);assert.ok(Math.abs(actual-expected)<1e-7*Math.max(1,Math.abs(expected)),p.id);count++;}}
const values={p4:integrate('ln(x)^2',1,Math.E),m1:integrate('x*exp(-2*x)',0,30),m3:integrate('1/(1+x^2)',0,2,4),m4:3*12*12/2,t6:integrate('sin(x)^2',0,Math.PI/2),f6:integrate('(x+2)/(x+1)^2',0,1),m5:integrate('2*(20-x)',0,10),m6:integrate('9800*pi*4*(4-x)',0,3),m7:integrate('200*x',.1,.3)};for(const[id,v]of Object.entries(values)){const p=problems.find(x=>x.id===id),expected=M.dual(M.parse(p.answer),0)[0];assert.ok(Math.abs(v-expected)<1e-7,id);count++;}
console.log(`${count} independent quadrature and application checks passed.`);
