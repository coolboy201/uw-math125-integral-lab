(function(root){
const topics=[
 {id:'parts',name:"Integration by parts",en:'Integration by parts',section:'7.1',icon:'↗',note:"Select u and dv to reduce the complexity."},
 {id:'trig',name:"Trigonometric Integrals",en:'Trigonometric integrals',section:'7.2',icon:'∿',note:"The odd and even powers determine which item you want to keep."},
 {id:'sub',name:"Trigonometric substitution",en:'Trigonometric substitution',section:'7.3',icon:'△',note:"Choose a substitution from the radical, then return to x."},
 {id:'fractions',name:"Partial fractions",en:'Partial fractions',section:'7.4',icon:'⁄',note:"Check the number first and then decompose the denominator."},
 {id:'mixed',name:"Mixed Practice",en:'Mixed practice',section:'6.4 · 7.7–7.8',icon:'✳',note:"Practice limits, numerical approximations and formulations."}
];
const problems=[
 {id:'p1',topic:'parts',title:"Polynomial × Exponential function",level:"Warm up",minutes:5,integrand:'x*exp(2*x)',answer:'x*exp(2*x)/2-exp(2*x)/4',hints:["Which part of differentiation will become easier? put <m>x</m> is selected as u.","takes u = x, dv = e^(2x) dx. Therefore du = dx, v = <m>exp(2*x)/2</m>.","uses ∫u dv = uv − ∫v du, and the remaining index integrals are only one difference from 1/2."],steps:["takes u = x and dv = e^(2x) dx to get v = e^(2x)/2.","is given by du = dx, the part formula <m>x*exp(2*x)/2</m> minus ∫ e^(2x)/2 dx. Let w = 2x, then dw = 2dx, so the latter term is e^(2x)/4.","integrates again to get <m>x*exp(2*x)/2-exp(2*x)/4+C</m>."],feedback:"Check 1/2 when integrating e^(2x): After the division, it needs to be integrated again."},
 {id:'p2',topic:'parts',title:"On which side is the logarithm placed?",level:"Midterm level",minutes:7,integrand:'x^2*ln(x)',ranges:[[.15,4.5]],domain:'x > 0',answer:'x^3*ln(x)/3-x^3/9',hints:["The derivative of ln(x) becomes 1/x; it is more suitable as u.","takes u = ln(x), dv = x² dx. So v = x³/3.","The remaining integrals of are ∫ x²/3 dx, remember the minus sign in front."],steps:['u = ln(x)，du = dx/x；dv = x² dx，v = x³/3。',"After the formula is <m>x^3*ln(x)/3</m> minus ∫(x³/3)(1/x)dx. Make an appointment with x and get (1/3)∫x²dx = x³/9.","The answer is <m>x^3*ln(x)/3-x^3/9+C</m>."]},
 {id:'p3',topic:'parts',title:"Divide twice and then solve the equation",level:"Advanced",minutes:10,integrand:'exp(x)*cos(x)',answer:'exp(x)*(sin(x)+cos(x))/2',hints:["Let the original integral be I. Treat cos(x) as u and e^x dx as dv.","The first branch of gets I = e^x cos(x) + ∫e^x sin(x) dx. Subdivide the last item.","got ∫e^x sin(x) dx = e^x sin(x) − I for the second time. Now move the two I aside."],steps:["sets I = ∫e^x cos(x) dx. Take u = cos x, du = −sin x dx, dv = e^x dx, v = e^x. Substitute into the division formula to get I = e^x cos x + ∫e^x sin x dx.","Take u = sin x, du = cos x dx, dv = e^x dx, v = e^x for the new integrals. From uv − ∫v du we get e^x sin x − ∫e^x cos x dx = e^x sin x − I.","therefore 2I = e^x cos(x) + e^x sin(x).","Final <m>exp(x)*(sin(x)+cos(x))/2+C</m>."],feedback:"After dividing this question twice, the original integrals will appear again. Don’t forget to divide by 2 after moving the items."},
 {id:'p4',topic:'parts',title:"Logarithmic square with lower and lower bounds",level:"Midterm level",minutes:8,type:'value',lower:'1',upper:'e',integrand:'ln(x)^2',answer:'e-2',hints:["can be regarded as the integrand as ln²(x) · 1. Take u = ln²(x), dv = dx.","After is divided for the first time, ∫ln(x) dx still needs to be calculated.","A antiderivative is <m>x*ln(x)^2-2*x*ln(x)+2*x</m>. Substitute the upper and lower limits."],steps:["u = ln²(x), dv = dx, so du = 2ln(x)/x dx, v = x.","The antiderivative of the original integral of is x ln²(x) − 2∫ln(x) dx.","When finding ∫ln x dx, take u = ln x and dv = dx to get x ln x − ∫x(1/x)dx = x ln x − x. Multiply −2 and combine with the first term to get <m>x*ln(x)^2-2*x*ln(x)+2*x</m>.","is at x = e and ln e = 1 is substituted to get e − 2e + 2e = e. At x = 1, substitute ln 1 = 0 to get 0 − 0 + 2 = 2. Subtract to get <m>e-2</m>."]},
 {id:'t1',topic:'trig',title:"retains an odd-order factor",level:"Midterm level",minutes:7,integrand:'sin(x)^3*cos(x)^2',answer:'-cos(x)^3/3+cos(x)^5/5',hints:["The power of sin is an odd number. Take out a sin(x) dx.","Use with sin²(x) = 1 − cos²(x) and then u = cos(x).","du = −sin(x) dx. The integrals become −∫(u² − u⁴) du."],steps:["writes sin³(x) as (1 − cos²(x))sin(x).","orders u = cos x, du = −sin x dx. The remaining factor cos²x(1 − cos²x) becomes u²(1 − u²), so we get −∫(u² − u⁴)du = −u³/3 + u⁵/5 + C.","integrals and return:<m>-cos(x)^3/3+cos(x)^5/5+C</m>."],feedback:"If u = cos(x), du has a negative sign. Check the sign and power after backsubstitution."},
 {id:'t2',topic:'trig',title:"Two even powers",level:"Midterm level",minutes:8,integrand:'sin(x)^2*cos(x)^2',answer:'x/8-sin(4*x)/32',hints:["There are no odd-order factors to retain, so consider the double angle formula.",'sin²(x)cos²(x) = sin²(2x)/4 = (1 − cos(4x))/8。',"When integrating into cos(4x), it also needs to be divided by 4."],steps:["is derived from sin(2x) = 2sin(x)cos(x), and the integrand is equal to sin²(2x)/4.","uses sin²(2x) = (1 − cos(4x))/2, which together with the original 1/4 gives (1 − cos(4x))/8. When integrating cos(4x), it needs to be divided by the inner derivative 4.","integrals:<m>x/8-sin(4*x)/32+C</m>."],feedback:"checks 1/4 before exponentiation and integrates cos(4x) to produce another 1/4."},
 {id:'t3',topic:'trig',title:"Find the derivative of sec(x)",level:"Warm up",minutes:5,integrand:'sec(x)^4*tan(x)',ranges:[[-1.1,-.2],[.15,1.1]],answer:'sec(x)^4/4',hints:["The derivative of sec(x) is sec(x)tan(x).","retains sec(x)tan(x) dx, leaving sec³(x).","becomes u = sec(x), which becomes ∫u³ du."],steps:["is written as sec³(x) · sec(x)tan(x) dx.","orders u = sec x, du = sec x tan x dx. The remaining sec³x becomes u³, and the integrals are u⁴/4 + C.","get <m>sec(x)^4/4+C</m>."]},
 {id:'t4',topic:'trig',title:"Combination of tan and sec",level:"Advanced",minutes:9,integrand:'tan(x)^3*sec(x)^3',ranges:[[-1.1,-.2],[.15,1.1]],answer:'sec(x)^5/5-sec(x)^3/3',hints:["The power of tan is an odd number, so sec(x)tan(x) dx is reserved.","leaves tan²(x)sec²(x), use tan²(x) = sec²(x) − 1.","Let u = sec(x), and the integrals become ∫(u⁴ − u²) du."],steps:["removes sec(x)tan(x), leaving tan²(x)sec²(x).","uses tan²x = sec²x − 1, let u = sec x, du = sec x tan x dx. The remaining factors are (u² − 1)u² = u⁴ − u² and the antiderivative is u⁵/5 − u³/3 + C.","integrals ∫(u⁴ − u²) du and returns:<m>sec(x)^5/5-sec(x)^3/3+C</m>."]},
 {id:'s1',topic:'sub',title:"Turn the radical into a trigonometric function",level:"Midterm level",minutes:9,integrand:'sqrt(16-x^2)',ranges:[[-3.8,-.1],[.1,3.8]],domain:'−4 < x < 4',answer:'x*sqrt(16-x^2)/2+8*asin(x/4)',hints:["The root number is of the form a² − x². Which identity contains 1 − sin²?","Let x = 4sin(θ) and take −π/2 ≤ θ ≤ π/2, then dx = 4cos(θ)dθ, the square root is equal to 4cos(θ).","integrals become 16∫cos²(θ)dθ. Use cos²(θ) = (1 + cos(2θ))/2, and then use θ = arcsin(x/4) to substitute."],steps:["Let x = 4sin θ and take −π/2 ≤ θ ≤ π/2 to ensure that sin θ can be inversely solved. Like this 16 − x² = 16(1 − sin²θ) = 16cos²θ.","is within the selected interval θ and cos(θ) ≥ 0, so the square root is equal to 4cos(θ) and simultaneously dx = 4cos(θ)dθ.","Substitute to get 16∫cos²θ dθ. Use cos²θ = (1 + cos 2θ)/2 to get 8∫(1 + cos 2θ)dθ = 8θ + 4sin 2θ + C.","is replaced by sin(θ) = x/4 and cos(θ) = √(16 − x²)/4.","get <m>x*sqrt(16-x^2)/2+8*asin(x/4)+C</m>."],feedback:"checks dx = 4cos(θ)dθ; the root number and dx each have one 4, and together they are 16."},
 {id:'s2',topic:'sub',title:"An extra x² in the numerator",level:"Midterm level",minutes:9,integrand:'x^2/sqrt(9-x^2)',ranges:[[-2.8,-.1],[.1,2.8]],domain:'−3 < x < 3',answer:'9*asin(x/3)/2-x*sqrt(9-x^2)/2',hints:["is still a² − x², let x = 3sin(θ).","3cos(θ) of dx cancel with the root of the denominator, leaving 9∫sin²(θ)dθ.","sin²(θ) = (1 − cos(2θ))/2. Note the negative sign of the sin(2θ) entry."],steps:["x = 3sin(θ), dx = 3cos(θ)dθ, the root number is 3cos(θ).","in −π/2 < θ < π/2, cos θ > 0. Substituting x² = 9sin²θ in the numerator, 3cos θ in dx cancels out in the denominator. Using sin²θ = (1 − cos 2θ)/2, integrate to get 9θ/2 − 9sin(2θ)/4 + C.","reverts to θ = arcsin(x/3), sin(2θ) = 2x√(9 − x²)/9.","Answer <m>9*asin(x/3)/2-x*sqrt(9-x^2)/2+C</m>."]},
 {id:'s3',topic:'sub',title:"The denominator contains (a² + x²) raised to the power of 3/2",level:"Midterm level",minutes:8,integrand:'1/(x^2+9)^(3/2)',answer:'x/(9*sqrt(x^2+9))',hints:["For , use 1 + tan²(θ) = sec²(θ), let x = 3tan(θ).","dx = 3sec²(θ)dθ, the denominator is 27sec³(θ). The integrals become ∫cos(θ)/9 dθ.","Draw a right triangle: opposite side x, adjacent side 3, hypotenuse √(x² + 9)."],steps:["Let x = 3tan(θ) and take −π/2 < θ < π/2.","dx = 3sec²θ dθ, the denominator is (x² + 9)^(3/2) = (9sec²θ)^(3/2) = 27sec³θ, because sec θ > 0. Divide to get (1/9)∫cos θ dθ = sin θ/9 + C.","The triangle gives sin(θ) = x/√(x² + 9).","Final <m>x/(9*sqrt(x^2+9))+C</m>."],feedback:"The denominator of is (x² + 9)^(3/2), and the constant after substitution is 27; after being reduced by 3 of dx, it is 1/9."},
 {id:'s4',topic:'sub',title:"A different substitution when a² is subtracted",level:"Advanced",minutes:11,integrand:'sqrt(x^2-16)/x',ranges:[[4.05,10]],domain:'x > 4',answer:'sqrt(x^2-16)-4*acos(4/x)',hints:["The root number of is x² − a². Let x = 4sec(θ) be 0 < θ < π/2 when x > 4.","The root number of is 4tan(θ), dx = 4sec(θ)tan(θ)dθ, and after reduction, it is 4∫tan²(θ)dθ.","uses tan²(θ) = sec²(θ) − 1. When returning to generation tan(θ) = √(x² − 16)/4, θ = arccos(4/x)."],steps:["makes x = 4sec(θ), so √(x² − 16) = 4tan(θ).","takes 0 < θ < π/2, then dx = 4sec θ tan θ dθ. Divide 4tan θ by x = 4sec θ and multiply by dx to get 4tan²θ dθ.","uses tan²θ = sec²θ − 1, so the integral is 4tan θ − 4θ + C. From sec θ = x/4, we get θ = arccos(4/x), tan θ = √(x² − 16)/4.","back generation:<m>sqrt(x^2-16)-4*acos(4/x)+C</m>."],feedback:"Check that you replaced tan²(θ) with sec²(θ) − 1; the answer should have an inverse trigonometric term."},
 {id:'f1',topic:'fractions',title:"Two different linear factors",level:"Midterm level",minutes:7,integrand:'(2*x+5)/((x+1)*(x+3))',ranges:[[-5.2,-3.2],[-2.8,-1.2],[-.85,2.5]],domain:"x ≠ −1, −3; Answer on the interval that does not cross the singular point",answer:'3*ln(abs(x+1))/2+ln(abs(x+3))/2',hints:["is written as A/(x + 1) + B/(x + 3).","pass comparison coefficient: A + B = 2, 3A + B = 5.","is solved to A = 3/2, B = 1/2. The integral of the linear factor is the absolute value of ln."],steps:["sets (2x + 5)/((x + 1)(x + 3)) = A/(x + 1) + B/(x + 3).","If is multiplied by (x + 1)(x + 3) on both sides, we get 2x + 5 = A(x + 3) + B(x + 1). Let x = −1 get 3 = 2A, let x = −3 get −1 = −2B.","integrals obtained item by item <m>3*ln(abs(x+1))/2+ln(abs(x+3))/2+C</m>."],feedback:"Re-compare the coefficients after common division: A + B = 2, 3A + B = 5. Please use abs in logarithms."},
 {id:'f2',topic:'fractions',title:"Repeating factors cannot miss items",level:"Midterm level",minutes:9,integrand:'1/(x*(x+1)^2)',ranges:[[.15,3.8]],domain:'x > 0',answer:'ln(x)-ln(x+1)+1/(x+1)',hints:["has a repeating factor (x + 1)² in the denominator, so B/(x + 1) and D/(x + 1)² need to be written simultaneously.","resolves to 1/x − 1/(x + 1) − 1/(x + 1)².","The last term of is integrated according to the power function, not ln."],steps:["sets 1/(x(x + 1)²) = A/x + B/(x + 1) + D/(x + 1)².","is awarded 1 = A(x + 1)² + Bx(x + 1) + Dx. Let x = 0 get A = 1, let x = −1 get D = −1. The coefficient of x² is A + B = 0, so B = −1. The final item −(x + 1)⁻² has a score of +(x + 1)⁻¹.","integrals:<m>ln(x)-ln(x+1)+1/(x+1)+C</m>."],feedback:"Note that the integral of −1/(x + 1)² is +1/(x + 1), not the logarithm."},
 {id:'f3',topic:'fractions',title:"Irreducible quadratic factor",level:"Advanced",minutes:10,integrand:'(x+2)/(x*(x^2+4))',ranges:[[.15,4.2]],domain:'x > 0',answer:'ln(x)/2-ln(x^2+4)/4+atan(x/2)/2',hints:["The numerator corresponding to the quadratic factor must be written Bx + D instead of a constant.","is decomposed into 1/(2x) + (−x/2 + 1)/(x² + 4).","gives x/(x² + 4) with u-substitution; 1/(x² + 4) gives arctan."],steps:["sets A/x + (Bx + D)/(x² + 4).","is divided into x + 2 = A(x² + 4) + x(Bx + D). Compare the constants, x, x² coefficients to get 4A = 2, D = 1, A + B = 0. When integrating −x/[2(x² + 4)], use u = x² + 4 and du = 2x dx. The remaining antiderivative of 1/(x² + 4) is arctan(x/2)/2.","are integrated separately to get <m>ln(x)/2-ln(x^2+4)/4+atan(x/2)/2+C</m>."]},
 {id:'f4',topic:'fractions',title:"Do division before decomposition",level:"Midterm level",minutes:8,integrand:'(x^2+1)/(x^2-1)',ranges:[[-3.6,-1.2],[-.8,.8],[1.2,3.6]],domain:"x ≠ ±1; Answer on the interval that does not cross the singular point",answer:'x+ln(abs(x-1))-ln(abs(x+1))',hints:["If the degree of the numerator is not less than the denominator, long division should be performed first.","is the original = 1 + 2/(x² − 1) and 2/(x² − 1) = 1/(x − 1) − 1/(x + 1).","Integrate item by item, don’t miss the x corresponding to the constant 1."],steps:["is obtained by long division to 1 + 2/(x² − 1).","The remaining numerator is 2 because x² + 1 = (x² − 1) + 2. The numerator of pass score verification 1/(x − 1) − 1/(x + 1) is (x + 1) − (x − 1) = 2. Integrate the constant term and the two linear fractions separately.","Answer <m>x+ln(abs(x-1))-ln(abs(x+1))+C</m>."]},
 {id:'m1',topic:'mixed',title:"Improper integral: write the limit first",level:"Midterm level",minutes:7,type:'value',lower:'0',upper:'infinity',integrand:'x*exp(-2*x)',answer:'1/4',hints:["has an infinite upper limit, first change it to b, and then take b → ∞.","performs integration by parts on ∫x e^(−2x) dx. The antiderivative is <m>-x*exp(-2*x)/2-exp(-2*x)/4</m>.","When b → ∞, both b e^(−2b) and e^(−2b) tend to 0."],steps:["is written as lim(b → ∞) ∫₀ᵇ x e^(−2x) dx.","is divided into u = x, du = dx, dv = e^(−2x)dx and v = −e^(−2x)/2. Obtain −xe^(−2x)/2 + (1/2)∫e^(−2x)dx, and the subsequent term is −e^(−2x)/4.","is at the upper limit of e^(−2b) → 0, and b/e^(2b) → 0 (using L’Hôpital’s rule to get 1/(2e^(2b)) → 0). When the lower limit is x = 0, the first item is 0 and the second item is −1/4.","Integral convergence, the value is <m>1/4</m>."]},
 {id:'m2',topic:'mixed',title:"has the antiderivative, which does not mean convergence",level:"Warm up",minutes:5,type:'diverge',lower:'2',upper:'infinity',integrand:'1/x',answer:'DIVERGES',hints:["replaces infinity with a finite upper limit b.",'∫₂ᵇ 1/x dx = ln(b) − ln(2)。',"When b → ∞, what will ln(b) tend to? If it diverges, enter DIVERGES."],steps:["writes lim(b → ∞) [ln(b) − ln(2)].","This limit goes to positive infinity, so the anomalous integral diverges.","Final verdict: DIVERGES."]},
 {id:'m3',topic:'mixed',title:"The weight of Simpson’s rule",level:"Midterm level",minutes:7,type:'value',lower:'0',upper:'2',integrand:'1/(1+x^2)',instruction:"uses Simpson’s rule, n = 4 to find the approximate value. Enter an exact calculation, or leave it to at least 5 decimal places.",answer:'(1/6)*(1+4*(4/5)+2*(1/2)+4*(4/13)+1/5)',tolerance:1e-5,hints:["Δx = (2 − 0)/4 = 1/2. The sampling points are 0, 1/2, 1, 3/2, and 2.","Simpson The weights are 1, 4, 2, 4, 1, and Δx/3 outside.","The function values ​​are 1, 4/5, 1/2, 4/13, 1/5. Add them up by weight."],steps:["Δx = 1/2, so the external coefficient is Δx/3 = 1/6.","The nodes are 0, 1/2, 1, 3/2, 2. Substitute into 1/(1 + x²) point by point to get 1, 4/5, 1/2, 4/13, 1/5. Multiply the weights 1, 4, 2, 4, 1 in sequence.","get <m>(1/6)*(1+4*(4/5)+2*(1/2)+4*(4/13)+1/5)</m>, approximately 1.10513."],feedback:"Check the coefficients Δx/3 and weights of Simpson 1, 4, 2, 4, 1."},
 {id:'m4',topic:'mixed',title:"Work: How far does each segment move?",level:"Midterm level",minutes:8,type:'value',integrand:'3*(12-x)',lower:'0',upper:'12',application:true,description:"A uniform chain with length 12 ft and weight density 3 lb/ft hangs from the edge of the roof. How much work is required to pull the entire chain to the roof?",instruction:"First write the integral in the draft, and then enter the value of the work (unit ft·lb).",answer:'216',hints:["can use the length of the roof x as a variable. What is the hanging length?","The suspension section of is long 12 − x ft, so the pulling force is F(x) = 3(12 − x) lb.","functions as ∫₀¹² 3(12 − x) dx. It can also be integrated based on the distance traveled by each small segment of the chain."],steps:["When x ft is pulled up, 12 − x ft is also suspended, and the pulling force is 3(12 − x) lb.","The total power of is ∫₀¹² 3(12 − x) dx.","calculates 3[12x − x²/2]₀¹² = 216 ft·lb."],feedback:"The chain gradually becomes shorter and 12 cannot always be multiplied by the weight of the entire chain. The average pulling force is only half of the initial pulling force."}
];
problems.push(...[
 {
  "id": "p5",
  "topic": "parts",
  "title": "Think of ln(x) as multiplying by 1",
  "integrand": "ln(x)",
  "answer": "x*ln(x)-x",
  "hints": [
   "has no obvious product and can also be written as ln(x) · 1.",
   "takes u = ln(x), dv = dx. This way du = dx/x, v = x.",
   "After applying the partial integral formula , the remaining integral is ∫1 dx."
  ],
  "steps": [
   "writes ln(x) as ln(x) · 1. Take u = ln(x), dv = dx.",
   "∫ln(x) dx = x ln(x) − ∫x · (1/x) dx。",
   "Final <m>x*ln(x)-x+C</m>."
  ],
  "level": "Warm up",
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
  "title": "Reduce the degree of the polynomial twice in a row",
  "integrand": "x^2*exp(-x)",
  "answer": "-exp(-x)*(x^2+2*x+2)",
  "hints": [
   "orders u = x², dv = e^(−x) dx. Note the negative sign of v.",
   "The first branch of gets −x²e^(−x) + 2∫x e^(−x) dx.",
   "Divide the remaining integrals again to get −xe^(−x) − e^(−x)."
  ],
  "steps": [
   "u = x²，du = 2x dx，v = −e^(−x)。",
   "The original integrals of are −x²e^(−x) + 2∫x e^(−x) dx.",
   "For J = ∫x e^(−x)dx, take u = x, du = dx, dv = e^(−x)dx, v = −e^(−x). So J = −xe^(−x) + ∫e^(−x)dx = −xe^(−x) − e^(−x). Replace 2J.",
   "merged into <m>-exp(-x)*(x^2+2*x+2)+C</m>."
  ],
  "level": "Midterm level",
  "minutes": 9,
  "new": true,
  "feedback": "checks the negative sign of the integral of e^(−x) and the coefficient before the integral term after the second division of 2."
 },
 {
  "id": "p7",
  "topic": "parts",
  "title": "Inverse trigonometric function can also be used as u",
  "integrand": "x*atan(x)",
  "answer": "(x^2+1)*atan(x)/2-x/2",
  "hints": [
   "takes u = arctan(x), dv = x dx.",
   "needs to be calculated as ∫x²/(1 + x²) dx after division. First write the fraction as 1 − 1/(1 + x²).",
   "∫1/(1 + x²) dx = arctan(x), and finally merge similar items."
  ],
  "steps": [
   "u = arctan(x)，du = dx/(1 + x²)；v = x²/2。",
   "The division gets x²arctan(x)/2 − (1/2)∫x²/(1 + x²) dx.",
   "Write x² as (1 + x²) − 1 to get x²/(1 + x²) = 1 − 1/(1 + x²). Its integrals are x − arctan x. Multiply −1/2 and merge the arctan x item with the first item.",
   "Answer <m>(x^2+1)*atan(x)/2-x/2+C</m>."
  ],
  "level": "Advanced",
  "minutes": 11,
  "new": true
 },
 {
  "id": "t5",
  "topic": "trig",
  "title": "Odd power: split one sin(x)",
  "integrand": "sin(x)^5",
  "answer": "-cos(x)+2*cos(x)^3/3-cos(x)^5/5",
  "hints": [
   "Write sin⁵(x) as sin⁴(x)sin(x).",
   "Use sin⁴(x) = (1 − cos²(x))² for, and then u = cos(x).",
   "integrals become −∫(1 − 2u² + u⁴) du."
  ],
  "steps": [
   "retains sin(x) dx, leaving (1 − cos²(x))².",
   "u = cos(x)，du = −sin(x) dx。",
   "The original form of becomes −∫(1 − 2u² + u⁴)du. Multiply the negative sign and integrate to get −u + 2u³/3 − u⁵/5 + C, and then substitute u = cos x.",
   "results <m>-cos(x)+2*cos(x)^3/3-cos(x)^5/5+C</m>."
  ],
  "level": "Midterm level",
  "minutes": 9,
  "new": true
 },
 {
  "id": "t6",
  "topic": "trig",
  "title": "Definite integrals of even powers",
  "integrand": "sin(x)^2",
  "answer": "pi/4",
  "hints": [
   "Do not directly integrate sin²(x) into sin³(x)/3. Lower the power first.",
   "sin²(x) = (1 − cos(2x))/2。",
   "The antiderivative of is x/2 − sin(2x)/4; the sine terms at the upper and lower limits are 0."
  ],
  "steps": [
   "Use the power-reducing formula to rewrite the integral as ∫(1 − cos(2x))/2 dx.",
   "antiderivative <m>x/2-sin(2*x)/4</m>.",
   "Substitute into 0 and π/2, the result <m>pi/4</m>."
  ],
  "level": "Midterm level",
  "minutes": 6,
  "new": true,
  "type": "value",
  "lower": "0",
  "upper": "pi/2"
 },
 {
  "id": "t7",
  "topic": "trig",
  "title": "Classic challenge: sec³(x)",
  "integrand": "sec(x)^3",
  "answer": "(sec(x)*tan(x)+ln(abs(sec(x)+tan(x))))/2",
  "hints": [
   "is set to I = ∫sec³(x) dx and broken down into sec(x) · sec²(x). Use integration by parts.",
   "takes u = sec(x), dv = sec²(x) dx. Get I = sec(x)tan(x) − ∫sec(x)tan²(x) dx.",
   "Replace tan²(x) with sec²(x) − 1, and −I will appear on the right. Divide by 2 after moving the terms."
  ],
  "steps": [
   "u = sec(x)，du = sec(x)tan(x) dx，v = tan(x)。",
   "I = sec(x)tan(x) − ∫sec(x)(sec²(x) − 1) dx。",
   "therefore 2I = sec(x)tan(x) + ∫sec(x) dx.",
   "leverages ∫sec(x) dx = ln|sec(x) + tan(x)| + C.",
   "Answer <m>(sec(x)*tan(x)+ln(abs(sec(x)+tan(x))))/2+C</m>."
  ],
  "level": "Advanced",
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
  "title": "A plus-sign radical and logarithmic back-substitution",
  "integrand": "sqrt(x^2+9)",
  "answer": "x*sqrt(x^2+9)/2+9*ln(abs(x+sqrt(x^2+9)))/2",
  "hints": [
   "The radical formula of is of the form x² + a², let x = 3tan(θ).",
   "dx = 3sec²(θ)dθ, the root number is 3sec(θ), and we get 9∫sec³(θ)dθ.",
   "uses the integration result of sec³, and then substitutes it back with sec(θ) = √(x² + 9)/3. Constant factors in logarithms can be incorporated into C."
  ],
  "steps": [
   "orders x = 3tan(θ), −π/2 < θ < π/2.",
   "dx = 3sec²θ dθ, and √(9 + x²) = 3sec θ (positive in the given θ interval). Multiply to get 9∫sec³θ dθ.",
   "sets J = ∫sec³θ dθ. Take u = sec θ and dv = sec²θ dθ separately to get J = sec θ tan θ − ∫sec θ tan²θ dθ. Replace tan²θ with sec²θ − 1, move the term to get 2J = sec θ tan θ + ∫sec θ dθ, and the latter term is ln|sec θ + tan θ|.",
   "After the back-substitution, the factor 1/3 in ln only brings a constant.",
   "results <m>x*sqrt(x^2+9)/2+9*ln(abs(x+sqrt(x^2+9)))/2+C</m>."
  ],
  "level": "Advanced",
  "minutes": 12,
  "new": true
 },
 {
  "id": "s6",
  "topic": "sub",
  "title": "x² and a radical in the denominator",
  "integrand": "1/(x^2*sqrt(x^2-9))",
  "answer": "sqrt(x^2-9)/(9*x)",
  "hints": [
   "The radical formula is x² − 3², let x = 3sec(θ), and use the problem interval x > 3.",
   "dx = 3sec(θ)tan(θ)dθ, the denominator is 27sec²(θ)tan(θ).",
   "Simplified to (1/9)∫cos(θ)dθ. sin(θ) = √(x² − 9)/x in triangle."
  ],
  "steps": [
   "Take x = 3sec(θ), 0 < θ < π/2.",
   "dx = 3sec θ tan θ dθ, denominator x²√(x² − 9) = (9sec²θ)(3tan θ) = 27sec²θ tan θ. The division is dθ/(9sec θ), which is cos θ dθ/9.",
   "integrals get sin(θ)/9 + C.",
   "back generation:<m>sqrt(x^2-9)/(9*x)+C</m>."
  ],
  "level": "Midterm level",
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
  "title": "Handle 4x² before trigonometric substitution",
  "integrand": "sqrt(25-4*x^2)",
  "answer": "x*sqrt(25-4*x^2)/2+25*asin(2*x/5)/4",
  "hints": [
   "The square in the root sign is (2x)². You can order 2x = 5sin(θ).",
   "So x = (5/2)sin(θ), dx = (5/2)cos(θ)dθ, the root number is 5cos(θ).",
   "The integrals become (25/2)∫cos²(θ)dθ. First lower the exponentiation and then back it up."
  ],
  "steps": [
   "Let x = (5/2)sin(θ), take −π/2 ≤ θ ≤ π/2.",
   "25 − 4x² = 25(1 − sin²θ) = 25cos²θ. The root sign is 5cos θ because the selected interval is cos θ ≥ 0. After multiplying by dx = (5/2)cos θ dθ, we get (25/2)cos²θ dθ.",
   "Lowering the exponentiation of cos²θ = (1 + cos 2θ)/2 gives (25/4)∫(1 + cos 2θ)dθ. Using ∫cos 2θ dθ = sin 2θ/2, we get 25θ/4 + 25sin(2θ)/8 + C.",
   "θ = arcsin(2x/5)，sin(2θ) = 4x√(25 − 4x²)/25。",
   "results <m>x*sqrt(25-4*x^2)/2+25*asin(2*x/5)/4+C</m>."
  ],
  "level": "Midterm level",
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
  "feedback": "Check 5/2 in dx. You cannot directly specify x = 5sin(θ) because the root number is 4x²."
 },
 {
  "id": "f5",
  "topic": "fractions",
  "title": "You can also add the two logarithms together",
  "integrand": "1/(x^2-4)",
  "answer": "ln(abs((x-2)/(x+2)))/4",
  "hints": [
   "The denominator breaks down to (x − 2)(x + 2).",
   "Assume A/(x − 2) + B/(x + 2), get A = 1/4, B = −1/4.",
   "Integrate to get the difference between two ln, which can also be combined into a logarithm."
  ],
  "steps": [
   "1/(x² − 4) = (1/4)/(x − 2) − (1/4)/(x + 2)。",
   "Integrate item by item to get (1/4)ln|x − 2| − (1/4)ln|x + 2|.",
   "Equivalent answer <m>ln(abs((x-2)/(x+2)))/4+C</m>."
  ],
  "level": "Midterm level",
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
  "domain": "x ≠ ±2; Answer on the interval that does not cross the singular point"
 },
 {
  "id": "f6",
  "topic": "fractions",
  "title": "Repeating factors and definite integrals",
  "integrand": "(x+2)/(x+1)^2",
  "answer": "ln(2)+1/2",
  "hints": [
   "The numerator x + 2 can be written as (x + 1) + 1.",
   "The original formula is equal to 1/(x + 1) + 1/(x + 1)².",
   "The antiderivative is ln(x + 1) − 1/(x + 1). Substitute the upper and lower limits, and be careful to subtract the lower limit value −1."
  ],
  "steps": [
   "Split into ∫[1/(x + 1) + 1/(x + 1)²] dx.",
   "The antiderivative is <m>ln(x+1)-1/(x+1)</m>.",
   "It is ln(2) − 1/2 when it is x = 1, and it is −1 when it is x = 0.",
   "Subtract to get <m>ln(2)+1/2</m>."
  ],
  "level": "Midterm level",
  "minutes": 7,
  "new": true,
  "type": "value",
  "lower": "0",
  "upper": "1"
 },
 {
  "id": "f7",
  "topic": "fractions",
  "title": "First-order factors match irreducible quadratic factors",
  "integrand": "1/((x+1)*(x^2+1))",
  "answer": "ln(abs(x+1))/2-ln(x^2+1)/4+atan(x)/2",
  "hints": [
   "A/(x + 1) + (Bx + D)/(x² + 1) should be set.",
   "The pass comparison coefficients are A = 1/2, B = −1/2, D = 1/2.",
   "Split into logarithmic integral and arctan integral; the integral of x/(x² + 1) needs to be multiplied by 1/2."
  ],
  "steps": [
   "After the pass is divided into 1 = A(x² + 1) + (Bx + D)(x + 1).",
   "Let x = −1, get 1 = 2A, so A = 1/2. Comparing the coefficients of x², we get A + B = 0, and comparing the coefficients of x, we get B + D = 0, so B = −1/2, D = 1/2.",
   "integrals gained for each item <m>ln(abs(x+1))/2-ln(x^2+1)/4+atan(x)/2+C</m>."
  ],
  "level": "Advanced",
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
  "domain": "x ≠ −1; Answer on the interval that does not cross the singular point"
 },
 {
  "id": "m5",
  "topic": "mixed",
  "title": "Work: Only pull up half of the chain",
  "integrand": "2*(20-x)",
  "answer": "300",
  "hints": [
   "uses the length of the stretched roof x as a variable, x only goes from 0 to 10.",
   "also hangs 20 − x ft, so the pulling force is 2(20 − x) lb.",
   "The work required by is ∫₀¹⁰ 2(20 − x) dx. Do not set the upper limit to 20."
  ],
  "steps": [
   "When has been pulled up to x ft, the weight of the suspension part is 2(20 − x) lb.",
   "functions as ∫₀¹⁰ 2(20 − x) dx.",
   "calculates [40x − x²]₀¹⁰ = 300 ft·lb."
  ],
  "level": "Midterm level",
  "minutes": 9,
  "new": true,
  "type": "value",
  "lower": "0",
  "upper": "10",
  "application": true,
  "description": "A uniform chain with length 20 ft and weight density 2 lb/ft hangs from the edge of the roof. How much work does it take to pull only one of them, 10 ft, onto the roof?",
  "instruction": "First write the change of the pulling force with the pulled length, and then enter the value of the work (ft·lb).",
  "feedback": "Only pull 10 ft here. The upper limit of integrals is 10, the pulling force also decreases with the suspension length, and the initial weight cannot always be used."
 },
 {
  "id": "m6",
  "topic": "mixed",
  "title": "Work: Pump water to the top of the water tank",
  "integrand": "9800*pi*4*(4-x)",
  "answer": "294000*pi",
  "hints": [
   "Measure the height x from the bottom of the water tank, and the water level covers 0 ≤ x ≤ 3. Take a horizontal slice of thickness dx.",
   "The volume of sheet is π·2² dx, the weight is 9800·4π dx, and the lifting distance is 4 − x.",
   "The total power of is ∫₀³ 39200π(4 − x) dx. The water outlet is higher than the top of the water tank 1 m."
  ],
  "steps": [
   "The flake is at height x, has an area of ​​4π m², and a thickness of dx.",
   "The weight of water is 9800·4π dx N; the flakes need to rise 4 − x m.",
   "works as ∫₀³ 39200π(4 − x) dx.",
   "expands to 39200π∫₀³(4 − x)dx, and the antiderivative in parentheses is 4x − x²/2. The upper limit is given to 12 − 9/2 = 15/2 and the lower limit is given to 0. Multiply back 39200π to get 294000π J."
  ],
  "level": "Midterm level",
  "minutes": 11,
  "new": true,
  "type": "value",
  "lower": "0",
  "upper": "3",
  "application": true,
  "description": "cylindrical water tank with radius 2 m and height 3 m, filled with water. Pump all the water to the water outlet 4 m from the bottom of the box. The weight density of water is 9800 N/m³. How much work is required?",
  "instruction": "First write the weight and lifting distance of the sheet in the draft, and then enter the total work (J, which can include pi)."
 },
 {
  "id": "m7",
  "topic": "mixed",
  "title": "Work: First use Hooke ’ s law to find k",
  "integrand": "200*x",
  "answer": "8",
  "hints": [
   "The natural length to elongation of is the variable of Hooke ’ s law. First use F = kx to find k.",
   "20 N corresponds to the elongation 0.10 m and therefore k = 200 N/m.",
   "The continued stretching range of is x = 0.10 to 0.30, and the work is ∫₀.₁⁰.³ 200x dx."
  ],
  "steps": [
   "F = kx is obtained from 20 = k·0.10 to k = 200 N/m.",
   "is calculated as the extra work from extending 0.10 m to extending 0.30 m.",
   "W = ∫₀.₁⁰.³ 200x dx = [100x²]₀.₁⁰.³。",
   "results in 100(0.30² − 0.10²) = 8 J."
  ],
  "level": "Midterm level",
  "minutes": 9,
  "new": true,
  "type": "value",
  "lower": "0.1",
  "upper": "0.3",
  "application": true,
  "description": "The natural length of the spring is 0.50 m, and a force of 20 N is required to pull it to 0.60 m. How much additional work is required to continue pulling from length 0.60 m to 0.80 m?",
  "instruction": "Set the integral after converting the length into elongation. Enter the value of the work (J).",
  "feedback": "Hooke ’ s law Use the elongation, not the total spring length. The upper and lower limits of integration should be 0.10 and 0.30."
 }
]);
const api={topics,problems};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LabData=api;
})(typeof window!=='undefined'?window:globalThis);
