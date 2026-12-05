(function(root){
const topics=[
 {id:'parts',name:'分部积分',en:'Integration by parts',section:'7.1',icon:'↗',note:'选好 u 与 dv，把复杂度降下来。'},
 {id:'trig',name:'三角函数积分',en:'Trigonometric integrals',section:'7.2',icon:'∿',note:'奇偶次幂决定你要保留哪一项。'},
 {id:'sub',name:'三角代换',en:'Trigonometric substitution',section:'7.3',icon:'△',note:'从根式识别代换，再回到 x。'},
 {id:'fractions',name:'部分分式',en:'Partial fractions',section:'7.4',icon:'⁄',note:'先检查次数，再分解分母。'},
 {id:'mixed',name:'综合与应用',en:'Mixed practice',section:'6.4 · 7.7–7.8',icon:'✳',note:'练习极限、数值近似与设式。'}
];
const problems=[
 {id:'p1',topic:'parts',title:'多项式 × 指数函数',level:'热身',minutes:5,integrand:'x*exp(2*x)',answer:'x*exp(2*x)/2-exp(2*x)/4',hints:['哪一部分求导会变简单？把 <m>x</m> 选为 u。','取 u = x，dv = e^(2x) dx。因此 du = dx，v = <m>exp(2*x)/2</m>。','用 ∫u dv = uv − ∫v du，剩下的指数积分只差一个 1/2。'],steps:['取 u = x，dv = e^(2x) dx，得到 v = e^(2x)/2。','由 du = dx，分部公式给 <m>x*exp(2*x)/2</m> 减去 ∫ e^(2x)/2 dx。令 w = 2x，则 dw = 2dx，所以后一项为 e^(2x)/4。','再积分一次，得到 <m>x*exp(2*x)/2-exp(2*x)/4+C</m>。'],feedback:'检查 e^(2x) 积分时的 1/2：分部后还要再积分一次。'},
 {id:'p2',topic:'parts',title:'对数放在哪一边？',level:'期中标准',minutes:7,integrand:'x^2*ln(x)',ranges:[[.15,4.5]],domain:'x > 0',answer:'x^3*ln(x)/3-x^3/9',hints:['ln(x) 求导会变成 1/x；它更适合当 u。','取 u = ln(x)，dv = x² dx。于是 v = x³/3。','剩余积分为 ∫ x²/3 dx，记得前面的减号。'],steps:['u = ln(x)，du = dx/x；dv = x² dx，v = x³/3。','套公式后是 <m>x^3*ln(x)/3</m> 减去 ∫(x³/3)(1/x)dx。约去 x，得 (1/3)∫x²dx = x³/9。','答案是 <m>x^3*ln(x)/3-x^3/9+C</m>。']},
 {id:'p3',topic:'parts',title:'两次分部，再解方程',level:'进阶',minutes:10,integrand:'exp(x)*cos(x)',answer:'exp(x)*(sin(x)+cos(x))/2',hints:['设原积分为 I。把 cos(x) 作为 u，e^x dx 作为 dv。','第一次分部得到 I = e^x cos(x) + ∫e^x sin(x) dx。对最后一项再分部。','第二次得到 ∫e^x sin(x) dx = e^x sin(x) − I。现在把两个 I 移到一边。'],steps:['设 I = ∫e^x cos(x) dx。取 u = cos x，du = −sin x dx，dv = e^x dx，v = e^x。代入分部公式得 I = e^x cos x + ∫e^x sin x dx。','对新积分取 u = sin x，du = cos x dx，dv = e^x dx，v = e^x。由 uv − ∫v du 得 e^x sin x − ∫e^x cos x dx = e^x sin x − I。','因此 2I = e^x cos(x) + e^x sin(x)。','最终 <m>exp(x)*(sin(x)+cos(x))/2+C</m>。'],feedback:'这题分部两次后原积分会再次出现。移项后别忘除以 2。'},
 {id:'p4',topic:'parts',title:'带上下限的对数平方',level:'期中标准',minutes:8,type:'value',lower:'1',upper:'e',integrand:'ln(x)^2',answer:'e-2',hints:['可以把被积函数看成 ln²(x) · 1。取 u = ln²(x)，dv = dx。','第一次分部后，还需要算 ∫ln(x) dx。','一个原函数是 <m>x*ln(x)^2-2*x*ln(x)+2*x</m>。代入上下限。'],steps:['u = ln²(x)，dv = dx，所以 du = 2ln(x)/x dx，v = x。','原积分的原函数为 x ln²(x) − 2∫ln(x) dx。','求 ∫ln x dx 时取 u = ln x，dv = dx，得 x ln x − ∫x(1/x)dx = x ln x − x。乘 −2 并与第一项合并，得 <m>x*ln(x)^2-2*x*ln(x)+2*x</m>。','在 x = e 处 ln e = 1，代入得 e − 2e + 2e = e。在 x = 1 处 ln 1 = 0，代入得 0 − 0 + 2 = 2。相减得到 <m>e-2</m>。']},
 {id:'t1',topic:'trig',title:'保留一个奇数次因子',level:'期中标准',minutes:7,integrand:'sin(x)^3*cos(x)^2',answer:'-cos(x)^3/3+cos(x)^5/5',hints:['sin 的幂是奇数。拆出一个 sin(x) dx。','用 sin²(x) = 1 − cos²(x)，然后令 u = cos(x)。','du = −sin(x) dx。积分变成 −∫(u² − u⁴) du。'],steps:['把 sin³(x) 写成 (1 − cos²(x))sin(x)。','令 u = cos x，du = −sin x dx。剩余因子 cos²x(1 − cos²x) 变为 u²(1 − u²)，所以得到 −∫(u² − u⁴)du = −u³/3 + u⁵/5 + C。','积分并回代：<m>-cos(x)^3/3+cos(x)^5/5+C</m>。'],feedback:'如果令 u = cos(x)，du 带负号。检查回代后的符号和幂次。'},
 {id:'t2',topic:'trig',title:'两个偶数次幂',level:'期中标准',minutes:8,integrand:'sin(x)^2*cos(x)^2',answer:'x/8-sin(4*x)/32',hints:['没有奇数次因子可保留，考虑二倍角公式。','sin²(x)cos²(x) = sin²(2x)/4 = (1 − cos(4x))/8。','积分 cos(4x) 时，还需要除以 4。'],steps:['由 sin(2x) = 2sin(x)cos(x)，被积函数等于 sin²(2x)/4。','用 sin²(2x) = (1 − cos(4x))/2，连同原先的 1/4 得 (1 − cos(4x))/8。对 cos(4x) 积分时需除以内层导数 4。','积分：<m>x/8-sin(4*x)/32+C</m>。'],feedback:'检查降幂前的 1/4 和积分 cos(4x) 产生的另一个 1/4。'},
 {id:'t3',topic:'trig',title:'寻找 sec(x) 的导数',level:'热身',minutes:5,integrand:'sec(x)^4*tan(x)',ranges:[[-1.1,-.2],[.15,1.1]],answer:'sec(x)^4/4',hints:['sec(x) 的导数是 sec(x)tan(x)。','保留 sec(x)tan(x) dx，剩下 sec³(x)。','令 u = sec(x)，就变成 ∫u³ du。'],steps:['写成 sec³(x) · sec(x)tan(x) dx。','令 u = sec x，du = sec x tan x dx。余下 sec³x 变成 u³，积分为 u⁴/4 + C。','得到 <m>sec(x)^4/4+C</m>。']},
 {id:'t4',topic:'trig',title:'tan 与 sec 的组合',level:'进阶',minutes:9,integrand:'tan(x)^3*sec(x)^3',ranges:[[-1.1,-.2],[.15,1.1]],answer:'sec(x)^5/5-sec(x)^3/3',hints:['tan 的幂是奇数，保留 sec(x)tan(x) dx。','剩下 tan²(x)sec²(x)，用 tan²(x) = sec²(x) − 1。','令 u = sec(x)，积分变成 ∫(u⁴ − u²) du。'],steps:['拆出 sec(x)tan(x)，剩下 tan²(x)sec²(x)。','用 tan²x = sec²x − 1，令 u = sec x、du = sec x tan x dx。余下因子为 (u² − 1)u² = u⁴ − u²，原函数为 u⁵/5 − u³/3 + C。','积分 ∫(u⁴ − u²) du，并回代：<m>sec(x)^5/5-sec(x)^3/3+C</m>。']},
 {id:'s1',topic:'sub',title:'把根号变成三角函数',level:'期中标准',minutes:9,integrand:'sqrt(16-x^2)',ranges:[[-3.8,-.1],[.1,3.8]],domain:'−4 < x < 4',answer:'x*sqrt(16-x^2)/2+8*asin(x/4)',hints:['根号是 a² − x² 的形式。哪条恒等式里有 1 − sin²？','令 x = 4sin(θ)，取 −π/2 ≤ θ ≤ π/2，则 dx = 4cos(θ)dθ，根号等于 4cos(θ)。','积分变成 16∫cos²(θ)dθ。用 cos²(θ) = (1 + cos(2θ))/2，再用 θ = arcsin(x/4) 回代。'],steps:['令 x = 4sin θ，取 −π/2 ≤ θ ≤ π/2，保证 sin θ 可反解。这样 16 − x² = 16(1 − sin²θ) = 16cos²θ。','在选择的 θ 区间内 cos(θ) ≥ 0，因此根号等于 4cos(θ)，同时 dx = 4cos(θ)dθ。','代入得到 16∫cos²θ dθ。用 cos²θ = (1 + cos 2θ)/2 后得 8∫(1 + cos 2θ)dθ = 8θ + 4sin 2θ + C。','用 sin(θ) = x/4、cos(θ) = √(16 − x²)/4 回代。','得到 <m>x*sqrt(16-x^2)/2+8*asin(x/4)+C</m>。'],feedback:'核对 dx = 4cos(θ)dθ；根号和 dx 各有一个 4，合起来是 16。'},
 {id:'s2',topic:'sub',title:'分子多了一个 x²',level:'期中标准',minutes:9,integrand:'x^2/sqrt(9-x^2)',ranges:[[-2.8,-.1],[.1,2.8]],domain:'−3 < x < 3',answer:'9*asin(x/3)/2-x*sqrt(9-x^2)/2',hints:['仍然是 a² − x²，令 x = 3sin(θ)。','dx 的 3cos(θ) 与分母根号抵消，剩下 9∫sin²(θ)dθ。','sin²(θ) = (1 − cos(2θ))/2。注意 sin(2θ) 项的负号。'],steps:['x = 3sin(θ)，dx = 3cos(θ)dθ，根号为 3cos(θ)。','在 −π/2 < θ < π/2，cos θ > 0。代入分子 x² = 9sin²θ，dx 中的 3cos θ 与分母抵消。用 sin²θ = (1 − cos 2θ)/2，积分得到 9θ/2 − 9sin(2θ)/4 + C。','回代 θ = arcsin(x/3)，sin(2θ) = 2x√(9 − x²)/9。','答案 <m>9*asin(x/3)/2-x*sqrt(9-x^2)/2+C</m>。']},
 {id:'s3',topic:'sub',title:'分母含 (a² + x²) 的 3/2 次幂',level:'期中标准',minutes:8,integrand:'1/(x^2+9)^(3/2)',answer:'x/(9*sqrt(x^2+9))',hints:['用 1 + tan²(θ) = sec²(θ)，令 x = 3tan(θ)。','dx = 3sec²(θ)dθ，分母为 27sec³(θ)。积分变成 ∫cos(θ)/9 dθ。','画直角三角形：对边 x，邻边 3，斜边 √(x² + 9)。'],steps:['令 x = 3tan(θ)，取 −π/2 < θ < π/2。','dx = 3sec²θ dθ，分母 (x² + 9)^(3/2) = (9sec²θ)^(3/2) = 27sec³θ，因为 sec θ > 0。相除得到 (1/9)∫cos θ dθ = sin θ/9 + C。','三角形给出 sin(θ) = x/√(x² + 9)。','最终 <m>x/(9*sqrt(x^2+9))+C</m>。'],feedback:'分母是 (x² + 9)^(3/2)，代换后常数为 27；和 dx 的 3 约分后是 1/9。'},
 {id:'s4',topic:'sub',title:'a² 被减去时，换一种代换',level:'进阶',minutes:11,integrand:'sqrt(x^2-16)/x',ranges:[[4.05,10]],domain:'x > 4',answer:'sqrt(x^2-16)-4*acos(4/x)',hints:['根号是 x² − a²。令 x = 4sec(θ)，在 x > 4 时可取 0 < θ < π/2。','根号为 4tan(θ)，dx = 4sec(θ)tan(θ)dθ，约分后为 4∫tan²(θ)dθ。','用 tan²(θ) = sec²(θ) − 1。回代时 tan(θ) = √(x² − 16)/4，θ = arccos(4/x)。'],steps:['令 x = 4sec(θ)，于是 √(x² − 16) = 4tan(θ)。','取 0 < θ < π/2，则 dx = 4sec θ tan θ dθ。将 4tan θ 除以 x = 4sec θ，再乘 dx，得到 4tan²θ dθ。','用 tan²θ = sec²θ − 1，所以积分为 4tan θ − 4θ + C。由 sec θ = x/4 得 θ = arccos(4/x)，tan θ = √(x² − 16)/4。','回代：<m>sqrt(x^2-16)-4*acos(4/x)+C</m>。'],feedback:'检查你是否把 tan²(θ) 换成 sec²(θ) − 1；答案应有一个反三角函数项。'},
 {id:'f1',topic:'fractions',title:'两个不同的一次因子',level:'期中标准',minutes:7,integrand:'(2*x+5)/((x+1)*(x+3))',ranges:[[-5.2,-3.2],[-2.8,-1.2],[-.85,2.5]],domain:'x ≠ −1, −3；在不跨越奇点的区间上作答',answer:'3*ln(abs(x+1))/2+ln(abs(x+3))/2',hints:['写成 A/(x + 1) + B/(x + 3)。','通分比较系数：A + B = 2，3A + B = 5。','解得 A = 3/2，B = 1/2。一次因子的积分是 ln 的绝对值。'],steps:['设 (2x + 5)/((x + 1)(x + 3)) = A/(x + 1) + B/(x + 3)。','两边同乘 (x + 1)(x + 3)，得 2x + 5 = A(x + 3) + B(x + 1)。令 x = −1 得 3 = 2A，令 x = −3 得 −1 = −2B。','逐项积分得到 <m>3*ln(abs(x+1))/2+ln(abs(x+3))/2+C</m>。'],feedback:'重新比较通分后的系数：A + B = 2，3A + B = 5。对数中请用 abs。'},
 {id:'f2',topic:'fractions',title:'重复因子不能漏项',level:'期中标准',minutes:9,integrand:'1/(x*(x+1)^2)',ranges:[[.15,3.8]],domain:'x > 0',answer:'ln(x)-ln(x+1)+1/(x+1)',hints:['分母有重复因子 (x + 1)²，需要同时写 B/(x + 1) 和 D/(x + 1)²。','分解为 1/x − 1/(x + 1) − 1/(x + 1)²。','最后一项按幂函数积分，不是 ln。'],steps:['设 1/(x(x + 1)²) = A/x + B/(x + 1) + D/(x + 1)²。','通分得 1 = A(x + 1)² + Bx(x + 1) + Dx。令 x = 0 得 A = 1，令 x = −1 得 D = −1。x² 系数为 A + B = 0，所以 B = −1。末项 −(x + 1)⁻² 积分为 +(x + 1)⁻¹。','积分：<m>ln(x)-ln(x+1)+1/(x+1)+C</m>。'],feedback:'注意 −1/(x + 1)² 的积分是 +1/(x + 1)，不是对数。'},
 {id:'f3',topic:'fractions',title:'不可约二次因子',level:'进阶',minutes:10,integrand:'(x+2)/(x*(x^2+4))',ranges:[[.15,4.2]],domain:'x > 0',answer:'ln(x)/2-ln(x^2+4)/4+atan(x/2)/2',hints:['二次因子对应的分子必须写 Bx + D，而不是常数。','分解得到 1/(2x) + (−x/2 + 1)/(x² + 4)。','x/(x² + 4) 用 u-substitution；1/(x² + 4) 给出 arctan。'],steps:['设 A/x + (Bx + D)/(x² + 4)。','通分得到 x + 2 = A(x² + 4) + x(Bx + D)。比较常数、x、x² 系数得 4A = 2、D = 1、A + B = 0。积分 −x/[2(x² + 4)] 时用 u = x² + 4，du = 2x dx。剩余 1/(x² + 4) 的原函数为 arctan(x/2)/2。','分别积分，得到 <m>ln(x)/2-ln(x^2+4)/4+atan(x/2)/2+C</m>。']},
 {id:'f4',topic:'fractions',title:'分解之前先做除法',level:'期中标准',minutes:8,integrand:'(x^2+1)/(x^2-1)',ranges:[[-3.6,-1.2],[-.8,.8],[1.2,3.6]],domain:'x ≠ ±1；在不跨越奇点的区间上作答',answer:'x+ln(abs(x-1))-ln(abs(x+1))',hints:['分子次数不低于分母，先长除法。','原式 = 1 + 2/(x² − 1)，而 2/(x² − 1) = 1/(x − 1) − 1/(x + 1)。','逐项积分，别漏掉常数 1 对应的 x。'],steps:['长除法得到 1 + 2/(x² − 1)。','剩余分子为 2，因为 x² + 1 = (x² − 1) + 2。通分验证 1/(x − 1) − 1/(x + 1) 的分子是 (x + 1) − (x − 1) = 2。分别积分常数项和两个一次分式。','答案 <m>x+ln(abs(x-1))-ln(abs(x+1))+C</m>。']},
 {id:'m1',topic:'mixed',title:'反常积分：先写极限',level:'期中标准',minutes:7,type:'value',lower:'0',upper:'infinity',integrand:'x*exp(-2*x)',answer:'1/4',hints:['上限无穷，先把它改成 b，再取 b → ∞。','对 ∫x e^(−2x) dx 做分部积分，原函数为 <m>-x*exp(-2*x)/2-exp(-2*x)/4</m>。','当 b → ∞ 时，b e^(−2b) 和 e^(−2b) 都趋于 0。'],steps:['写成 lim(b → ∞) ∫₀ᵇ x e^(−2x) dx。','分部取 u = x，du = dx，dv = e^(−2x)dx，v = −e^(−2x)/2。得到 −xe^(−2x)/2 + (1/2)∫e^(−2x)dx，后项为 −e^(−2x)/4。','上限处 e^(−2b) → 0，且 b/e^(2b) → 0（用洛必达法则得到 1/(2e^(2b)) → 0）。下限 x = 0 时第一项为 0，第二项为 −1/4。','积分收敛，值为 <m>1/4</m>。']},
 {id:'m2',topic:'mixed',title:'有原函数，不代表收敛',level:'热身',minutes:5,type:'diverge',lower:'2',upper:'infinity',integrand:'1/x',answer:'DIVERGES',hints:['用有限上限 b 代替无穷大。','∫₂ᵇ 1/x dx = ln(b) − ln(2)。','b → ∞ 时，ln(b) 会趋于什么？若发散，输入 DIVERGES。'],steps:['写出 lim(b → ∞) [ln(b) − ln(2)]。','这个极限趋于正无穷，因此反常积分发散。','最终结论：DIVERGES。']},
 {id:'m3',topic:'mixed',title:'Simpson’s rule 的权重',level:'期中标准',minutes:7,type:'value',lower:'0',upper:'2',integrand:'1/(1+x^2)',instruction:'用 Simpson’s rule，n = 4，求近似值。输入精确算式，或保留至少 5 位小数。',answer:'(1/6)*(1+4*(4/5)+2*(1/2)+4*(4/13)+1/5)',tolerance:1e-5,hints:['Δx = (2 − 0)/4 = 1/2。采样点为 0、1/2、1、3/2、2。','Simpson 权重依次为 1、4、2、4、1，外面还有 Δx/3。','函数值为 1、4/5、1/2、4/13、1/5。把它们按权重相加。'],steps:['Δx = 1/2，因此外部系数 Δx/3 = 1/6。','节点为 0、1/2、1、3/2、2，逐点代入 1/(1 + x²) 得到 1、4/5、1/2、4/13、1/5。依次乘权重 1、4、2、4、1。','得到 <m>(1/6)*(1+4*(4/5)+2*(1/2)+4*(4/13)+1/5)</m>，约为 1.10513。'],feedback:'核对 Simpson 的系数 Δx/3 和权重 1、4、2、4、1。'},
 {id:'m4',topic:'mixed',title:'Work：每一段移动多远？',level:'期中标准',minutes:8,type:'value',integrand:'3*(12-x)',lower:'0',upper:'12',application:true,description:'一条长 12 ft、重量密度为 3 lb/ft 的均匀链条垂挂在屋顶边缘。将整条链拉到屋顶，需要做多少功？',instruction:'先在草稿中写出积分，再输入功的数值（单位 ft·lb）。',answer:'216',hints:['可以用已拉上屋顶的长度 x 作变量。还悬挂的长度是多少？','悬挂部分长 12 − x ft，因此拉力 F(x) = 3(12 − x) lb。','功为 ∫₀¹² 3(12 − x) dx。也可以按每小段链条的移动距离积分。'],steps:['当已拉上 x ft 时，还悬挂 12 − x ft，拉力为 3(12 − x) lb。','总功为 ∫₀¹² 3(12 − x) dx。','计算 3[12x − x²/2]₀¹² = 216 ft·lb。'],feedback:'链条逐渐变短，不能始终用整条链的重量乘以 12。平均拉力只有初始拉力的一半。'}
];
problems.push(...[
 {
  "id": "p5",
  "topic": "parts",
  "title": "把 ln(x) 看成乘以 1",
  "integrand": "ln(x)",
  "answer": "x*ln(x)-x",
  "hints": [
   "没有明显的乘积，也可以写成 ln(x) · 1。",
   "取 u = ln(x)，dv = dx。这样 du = dx/x，v = x。",
   "套分部积分公式后，剩余积分是 ∫1 dx。"
  ],
  "steps": [
   "把 ln(x) 写成 ln(x) · 1。取 u = ln(x)，dv = dx。",
   "∫ln(x) dx = x ln(x) − ∫x · (1/x) dx。",
   "最终 <m>x*ln(x)-x+C</m>。"
  ],
  "level": "热身",
  "minutes": 5,
  "new": true,
  "ranges": [
   [
    0.1,
    5
   ]
  ],
  "domain": "x > 0"
 },
 {
  "id": "p6",
  "topic": "parts",
  "title": "连续两次降低多项式次数",
  "integrand": "x^2*exp(-x)",
  "answer": "-exp(-x)*(x^2+2*x+2)",
  "hints": [
   "令 u = x²，dv = e^(−x) dx。注意 v 的负号。",
   "第一次分部得到 −x²e^(−x) + 2∫x e^(−x) dx。",
   "对剩下的积分再分部，得到 −xe^(−x) − e^(−x)。"
  ],
  "steps": [
   "u = x²，du = 2x dx，v = −e^(−x)。",
   "原积分为 −x²e^(−x) + 2∫x e^(−x) dx。",
   "对 J = ∫x e^(−x)dx，取 u = x，du = dx，dv = e^(−x)dx，v = −e^(−x)。所以 J = −xe^(−x) + ∫e^(−x)dx = −xe^(−x) − e^(−x)。把 2J 代回。",
   "合并为 <m>-exp(-x)*(x^2+2*x+2)+C</m>。"
  ],
  "level": "期中标准",
  "minutes": 9,
  "new": true,
  "feedback": "检查 e^(−x) 积分的负号，以及第二次分部后整项前的系数 2。"
 },
 {
  "id": "p7",
  "topic": "parts",
  "title": "反三角函数也能当 u",
  "integrand": "x*atan(x)",
  "answer": "(x^2+1)*atan(x)/2-x/2",
  "hints": [
   "取 u = arctan(x)，dv = x dx。",
   "分部后需要算 ∫x²/(1 + x²) dx。先把分式写成 1 − 1/(1 + x²)。",
   "∫1/(1 + x²) dx = arctan(x)，最后合并同类项。"
  ],
  "steps": [
   "u = arctan(x)，du = dx/(1 + x²)；v = x²/2。",
   "分部得到 x²arctan(x)/2 − (1/2)∫x²/(1 + x²) dx。",
   "将 x² 写成 (1 + x²) − 1，得到 x²/(1 + x²) = 1 − 1/(1 + x²)。其积分为 x − arctan x。乘 −1/2 后把 arctan x 项与第一项合并。",
   "答案 <m>(x^2+1)*atan(x)/2-x/2+C</m>。"
  ],
  "level": "进阶",
  "minutes": 11,
  "new": true
 },
 {
  "id": "t5",
  "topic": "trig",
  "title": "奇数幂：拆一个 sin(x)",
  "integrand": "sin(x)^5",
  "answer": "-cos(x)+2*cos(x)^3/3-cos(x)^5/5",
  "hints": [
   "把 sin⁵(x) 写成 sin⁴(x)sin(x)。",
   "用 sin⁴(x) = (1 − cos²(x))²，再令 u = cos(x)。",
   "积分变为 −∫(1 − 2u² + u⁴) du。"
  ],
  "steps": [
   "保留 sin(x) dx，剩下 (1 − cos²(x))²。",
   "u = cos(x)，du = −sin(x) dx。",
   "原式变成 −∫(1 − 2u² + u⁴)du。将负号乘进去，积分得 −u + 2u³/3 − u⁵/5 + C，再回代 u = cos x。",
   "结果 <m>-cos(x)+2*cos(x)^3/3-cos(x)^5/5+C</m>。"
  ],
  "level": "期中标准",
  "minutes": 9,
  "new": true
 },
 {
  "id": "t6",
  "topic": "trig",
  "title": "偶数幂的定积分",
  "integrand": "sin(x)^2",
  "answer": "pi/4",
  "hints": [
   "不要把 sin²(x) 直接积分成 sin³(x)/3。先降幂。",
   "sin²(x) = (1 − cos(2x))/2。",
   "原函数是 x/2 − sin(2x)/4；在上下限处的正弦项都为 0。"
  ],
  "steps": [
   "用降幂公式把积分改写成 ∫(1 − cos(2x))/2 dx。",
   "原函数 <m>x/2-sin(2*x)/4</m>。",
   "代入 0 与 π/2，结果 <m>pi/4</m>。"
  ],
  "level": "期中标准",
  "minutes": 6,
  "new": true,
  "type": "value",
  "lower": "0",
  "upper": "pi/2"
 },
 {
  "id": "t7",
  "topic": "trig",
  "title": "经典挑战：sec³(x)",
  "integrand": "sec(x)^3",
  "answer": "(sec(x)*tan(x)+ln(abs(sec(x)+tan(x))))/2",
  "hints": [
   "设 I = ∫sec³(x) dx，拆成 sec(x) · sec²(x)。使用分部积分。",
   "取 u = sec(x)，dv = sec²(x) dx。得到 I = sec(x)tan(x) − ∫sec(x)tan²(x) dx。",
   "将 tan²(x) 换成 sec²(x) − 1，右边出现 −I。移项后除以 2。"
  ],
  "steps": [
   "u = sec(x)，du = sec(x)tan(x) dx，v = tan(x)。",
   "I = sec(x)tan(x) − ∫sec(x)(sec²(x) − 1) dx。",
   "因此 2I = sec(x)tan(x) + ∫sec(x) dx。",
   "利用 ∫sec(x) dx = ln|sec(x) + tan(x)| + C。",
   "答案 <m>(sec(x)*tan(x)+ln(abs(sec(x)+tan(x))))/2+C</m>。"
  ],
  "level": "进阶",
  "minutes": 12,
  "new": true,
  "ranges": [
   [
    -1.1,
    -0.1
   ],
   [
    0.1,
    1.1
   ]
  ],
  "domain": "−π/2 < x < π/2"
 },
 {
  "id": "s5",
  "topic": "sub",
  "title": "加号根式与对数回代",
  "integrand": "sqrt(x^2+9)",
  "answer": "x*sqrt(x^2+9)/2+9*ln(abs(x+sqrt(x^2+9)))/2",
  "hints": [
   "根式是 x² + a² 的形式，令 x = 3tan(θ)。",
   "dx = 3sec²(θ)dθ，根号为 3sec(θ)，得到 9∫sec³(θ)dθ。",
   "使用 sec³ 的积分结果，然后用 sec(θ) = √(x² + 9)/3 回代。对数中的常数因子可以并入 C。"
  ],
  "steps": [
   "令 x = 3tan(θ)，−π/2 < θ < π/2。",
   "dx = 3sec²θ dθ，且 √(9 + x²) = 3sec θ（在给定 θ 区间为正）。相乘得到 9∫sec³θ dθ。",
   "设 J = ∫sec³θ dθ。分部取 u = sec θ、dv = sec²θ dθ，得到 J = sec θ tan θ − ∫sec θ tan²θ dθ。换 tan²θ 为 sec²θ − 1，移项得 2J = sec θ tan θ + ∫sec θ dθ，后一项为 ln|sec θ + tan θ|。",
   "回代后，ln 中的因子 1/3 只带来一个常数。",
   "结果 <m>x*sqrt(x^2+9)/2+9*ln(abs(x+sqrt(x^2+9)))/2+C</m>。"
  ],
  "level": "进阶",
  "minutes": 12,
  "new": true
 },
 {
  "id": "s6",
  "topic": "sub",
  "title": "分母里的 x² 与根式",
  "integrand": "1/(x^2*sqrt(x^2-9))",
  "answer": "sqrt(x^2-9)/(9*x)",
  "hints": [
   "根式是 x² − 3²，令 x = 3sec(θ)，并利用题目区间 x > 3。",
   "dx = 3sec(θ)tan(θ)dθ，分母为 27sec²(θ)tan(θ)。",
   "化简为 (1/9)∫cos(θ)dθ。三角形中 sin(θ) = √(x² − 9)/x。"
  ],
  "steps": [
   "取 x = 3sec(θ)，0 < θ < π/2。",
   "dx = 3sec θ tan θ dθ，分母 x²√(x² − 9) = (9sec²θ)(3tan θ) = 27sec²θ tan θ。相除为 dθ/(9sec θ)，即 cos θ dθ/9。",
   "积分得到 sin(θ)/9 + C。",
   "回代：<m>sqrt(x^2-9)/(9*x)+C</m>。"
  ],
  "level": "期中标准",
  "minutes": 9,
  "new": true,
  "ranges": [
   [
    3.1,
    9
   ]
  ],
  "domain": "x > 3"
 },
 {
  "id": "s7",
  "topic": "sub",
  "title": "先处理 4x²，再三角代换",
  "integrand": "sqrt(25-4*x^2)",
  "answer": "x*sqrt(25-4*x^2)/2+25*asin(2*x/5)/4",
  "hints": [
   "根号里的平方是 (2x)²。可以令 2x = 5sin(θ)。",
   "于是 x = (5/2)sin(θ)，dx = (5/2)cos(θ)dθ，根号为 5cos(θ)。",
   "积分变成 (25/2)∫cos²(θ)dθ。先降幂，再回代。"
  ],
  "steps": [
   "令 x = (5/2)sin(θ)，取 −π/2 ≤ θ ≤ π/2。",
   "25 − 4x² = 25(1 − sin²θ) = 25cos²θ。根号为 5cos θ，因为所选区间 cos θ ≥ 0。乘以 dx = (5/2)cos θ dθ 后，得到 (25/2)cos²θ dθ。",
   "降幂 cos²θ = (1 + cos 2θ)/2 得 (25/4)∫(1 + cos 2θ)dθ。用 ∫cos 2θ dθ = sin 2θ/2，得到 25θ/4 + 25sin(2θ)/8 + C。",
   "θ = arcsin(2x/5)，sin(2θ) = 4x√(25 − 4x²)/25。",
   "结果 <m>x*sqrt(25-4*x^2)/2+25*asin(2*x/5)/4+C</m>。"
  ],
  "level": "期中标准",
  "minutes": 9,
  "new": true,
  "ranges": [
   [
    -2.4,
    -0.1
   ],
   [
    0.1,
    2.4
   ]
  ],
  "domain": "−5/2 < x < 5/2",
  "feedback": "检查 dx 中的 5/2。不能直接令 x = 5sin(θ)，因为根号里是 4x²。"
 },
 {
  "id": "f5",
  "topic": "fractions",
  "title": "把两个对数合起来也可以",
  "integrand": "1/(x^2-4)",
  "answer": "ln(abs((x-2)/(x+2)))/4",
  "hints": [
   "分母分解为 (x − 2)(x + 2)。",
   "设 A/(x − 2) + B/(x + 2)，得到 A = 1/4，B = −1/4。",
   "积分得到两个 ln 的差，也可以合并成一个对数。"
  ],
  "steps": [
   "1/(x² − 4) = (1/4)/(x − 2) − (1/4)/(x + 2)。",
   "逐项积分，得到 (1/4)ln|x − 2| − (1/4)ln|x + 2|。",
   "等价答案 <m>ln(abs((x-2)/(x+2)))/4+C</m>。"
  ],
  "level": "期中标准",
  "minutes": 7,
  "new": true,
  "ranges": [
   [
    -5,
    -2.2
   ],
   [
    -1.8,
    1.8
   ],
   [
    2.2,
    5
   ]
  ],
  "domain": "x ≠ ±2；在不跨越奇点的区间上作答"
 },
 {
  "id": "f6",
  "topic": "fractions",
  "title": "重复因子与定积分",
  "integrand": "(x+2)/(x+1)^2",
  "answer": "ln(2)+1/2",
  "hints": [
   "分子 x + 2 可以写成 (x + 1) + 1。",
   "原式等于 1/(x + 1) + 1/(x + 1)²。",
   "原函数为 ln(x + 1) − 1/(x + 1)。代入上下限，注意减去下限值 −1。"
  ],
  "steps": [
   "拆分为 ∫[1/(x + 1) + 1/(x + 1)²] dx。",
   "原函数为 <m>ln(x+1)-1/(x+1)</m>。",
   "在 x = 1 时为 ln(2) − 1/2，在 x = 0 时为 −1。",
   "相减得到 <m>ln(2)+1/2</m>。"
  ],
  "level": "期中标准",
  "minutes": 7,
  "new": true,
  "type": "value",
  "lower": "0",
  "upper": "1"
 },
 {
  "id": "f7",
  "topic": "fractions",
  "title": "一次因子配不可约二次因子",
  "integrand": "1/((x+1)*(x^2+1))",
  "answer": "ln(abs(x+1))/2-ln(x^2+1)/4+atan(x)/2",
  "hints": [
   "应设 A/(x + 1) + (Bx + D)/(x² + 1)。",
   "通分比较系数得到 A = 1/2，B = −1/2，D = 1/2。",
   "拆成对数积分与 arctan 积分；x/(x² + 1) 的积分还需乘 1/2。"
  ],
  "steps": [
   "通分后 1 = A(x² + 1) + (Bx + D)(x + 1)。",
   "令 x = −1，得到 1 = 2A，故 A = 1/2。比较 x² 系数得 A + B = 0，比较 x 系数得 B + D = 0，所以 B = −1/2、D = 1/2。",
   "积分各项得到 <m>ln(abs(x+1))/2-ln(x^2+1)/4+atan(x)/2+C</m>。"
  ],
  "level": "进阶",
  "minutes": 11,
  "new": true,
  "ranges": [
   [
    -4,
    -1.2
   ],
   [
    -0.8,
    3
   ]
  ],
  "domain": "x ≠ −1；在不跨越奇点的区间上作答"
 },
 {
  "id": "m5",
  "topic": "mixed",
  "title": "Work：只拉上半条链",
  "integrand": "2*(20-x)",
  "answer": "300",
  "hints": [
   "用已拉上屋顶的长度 x 作为变量，x 只从 0 到 10。",
   "还悬挂 20 − x ft，所以拉力为 2(20 − x) lb。",
   "所需功为 ∫₀¹⁰ 2(20 − x) dx。不要把上限设成 20。"
  ],
  "steps": [
   "已拉上 x ft 时，悬挂部分的重量为 2(20 − x) lb。",
   "功为 ∫₀¹⁰ 2(20 − x) dx。",
   "计算 [40x − x²]₀¹⁰ = 300 ft·lb。"
  ],
  "level": "期中标准",
  "minutes": 9,
  "new": true,
  "type": "value",
  "lower": "0",
  "upper": "10",
  "application": true,
  "description": "一条长 20 ft、重量密度为 2 lb/ft 的均匀链条垂挂在屋顶边缘。只把其中 10 ft 拉上屋顶，需要做多少功？",
  "instruction": "先写出拉力随已拉长度的变化，再输入功的数值（ft·lb）。",
  "feedback": "这里只拉上 10 ft。积分上限是 10，拉力也随悬挂长度减少，不能始终使用初始重量。"
 },
 {
  "id": "m6",
  "topic": "mixed",
  "title": "Work：把水抽到水箱上方",
  "integrand": "9800*pi*4*(4-x)",
  "answer": "294000*pi",
  "hints": [
   "从水箱底部量高度 x，水位覆盖 0 ≤ x ≤ 3。取厚度 dx 的水平薄片。",
   "薄片体积为 π·2² dx，重量为 9800·4π dx，提升距离为 4 − x。",
   "总功为 ∫₀³ 39200π(4 − x) dx。出水口比水箱顶部还高 1 m。"
  ],
  "steps": [
   "薄片在高度 x 处，面积为 4π m²，厚度为 dx。",
   "水的重量为 9800·4π dx N；薄片需要上升 4 − x m。",
   "功为 ∫₀³ 39200π(4 − x) dx。",
   "展开为 39200π∫₀³(4 − x)dx，原函数括号内为 4x − x²/2。上限给 12 − 9/2 = 15/2，下限给 0。乘回 39200π 得 294000π J。"
  ],
  "level": "期中标准",
  "minutes": 11,
  "new": true,
  "type": "value",
  "lower": "0",
  "upper": "3",
  "application": true,
  "description": "圆柱形水箱半径 2 m、高 3 m，装满水。把水全部抽到距箱底 4 m 的出水口。水的重量密度为 9800 N/m³，需要做多少功？",
  "instruction": "先在草稿中写出薄片的重量与提升距离，再输入总功（J，可含 pi）。"
 },
 {
  "id": "m7",
  "topic": "mixed",
  "title": "Work：先用 Hooke’s law 求 k",
  "integrand": "200*x",
  "answer": "8",
  "hints": [
   "自然长度到伸长量才是 Hooke’s law 的变量。先用 F = kx 求 k。",
   "20 N 对应伸长 0.10 m，因此 k = 200 N/m。",
   "继续拉伸的范围是 x = 0.10 到 0.30，功为 ∫₀.₁⁰.³ 200x dx。"
  ],
  "steps": [
   "F = kx，由 20 = k·0.10 得 k = 200 N/m。",
   "要算的是从伸长 0.10 m 到伸长 0.30 m 的额外功。",
   "W = ∫₀.₁⁰.³ 200x dx = [100x²]₀.₁⁰.³。",
   "结果 100(0.30² − 0.10²) = 8 J。"
  ],
  "level": "期中标准",
  "minutes": 9,
  "new": true,
  "type": "value",
  "lower": "0.1",
  "upper": "0.3",
  "application": true,
  "description": "弹簧自然长度 0.50 m，将它拉到 0.60 m 时需要 20 N 的力。继续从长度 0.60 m 拉到 0.80 m，需要额外做多少功？",
  "instruction": "把长度转换成伸长量后设积分。输入功的数值（J）。",
  "feedback": "Hooke’s law 使用伸长量，不是弹簧总长度。积分上下限应为 0.10 与 0.30。"
 }
]);
const api={topics,problems};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LabData=api;
})(typeof window!=='undefined'?window:globalThis);
