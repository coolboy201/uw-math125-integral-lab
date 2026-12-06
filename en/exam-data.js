(function (root) {
  'use strict';

  function item(number, points, title, description, answer, steps, options = {}) {
    return {number, points, title, description, answer, steps, type:'value', ...options};
  }

  const midterm = {
    id:'midterm2', title:"Midterm 2 Practice Exam", minutes:80,
    reference:"The format, point values, and suggested timing follow UW Winter 2025 Midterm 2. These original problems also reflect common Autumn 2024 integration topics.",
    questions:[
      item('1a',6,"integrals calculation","calculates ∫₁² 2x ln(x) dx.",'4*ln(2)-3/2',[
        "uses integration by parts. Take u = ln x, du = dx/x, dv = 2x dx, v = x².",
        "presses ∫u dv = [uv] − ∫v du, the original integrals are = [x² ln x]₁² − ∫₁² x²/x dx.",
        "The boundary term of is 4ln 2 − ln 1 = 4ln 2 and the remaining integral is ∫₁² x dx = [x²/2]₁² = 2 − 1/2.",
        "Subtract the two items to get <m>4*ln(2)-3/2</m>."]),
      item('1b',6,"integrals calculation","computes ∫ √(x² − 4)/x² dx, where x > 2.",'ln((x+sqrt(x^2-4))/2)-sqrt(x^2-4)/x',[
        "Let x = 2sec θ and take 0 < θ < π/2. dx = 2sec θ tan θ dθ, root number √(x² − 4) = 2tan θ.",
        "The denominator of is x² = 4sec²θ. After substitution, the coefficient 4 is offset to obtain ∫tan²θ/sec θ dθ.",
        "tan²θ = sec²θ − 1, so the integrand becomes sec θ − cos θ.",
        "integrals get ln|sec θ + tan θ| − sin θ + C. The derivative of the logarithmic term is sec θ because the numerator is exactly sec θ(sec θ + tan θ).",
        "is replaced by sec θ = x/2, tan θ = √(x² − 4)/2 and sin θ = √(x² − 4)/x.",
        "is positive within the logarithm, and we get <m>ln((x+sqrt(x^2-4))/2)-sqrt(x^2-4)/x+C</m>. The factor 1/2 can be absorbed into the constant."],{type:'antiderivative',integrand:'sqrt(x^2-4)/x^2',ranges:[[2.05,9]]}),
      item('2',8,"integrals calculation","computes ∫ (3x + 1)/[x(x + 1)²] dx, where x > 0.",'ln(x)-ln(x+1)-2/(x+1)',[
        "The denominator of contains x and the repetition factor (x + 1)². Written as A/x + B/(x + 1) + D/(x + 1)².",
        "is divided into 3x + 1 = A(x + 1)² + Bx(x + 1) + Dx.",
        "makes x = 0 to get A = 1. Let x = −1 get −2 = −D, so D = 2.",
        "compares the coefficients of x² to 0 = A + B to get B = −1. Check that the coefficient of x is 2A + B + D = 3.",
        "gives the first two integrals to ln x − ln(x + 1). The last term is 2(x + 1)⁻², and the integrals are given to −2/(x + 1).",
        "Therefore <m>ln(x)-ln(x+1)-2/(x+1)+C</m>."],{type:'antiderivative',integrand:'(3*x+1)/(x*(x+1)^2)',ranges:[[.1,5]]}),
      item('3',8,"Improper integrals","determines whether ∫₂^∞ 1/[x(ln x)²] dx converges and evaluates it. Divergence can be entered as DIVERGES.",'1/ln(2)',[
        "has an unlimited upper limit, so first write it as lim(b → ∞) ∫₂ᵇ 1/[x(ln x)²] dx.",
        "orders u = ln x, du = dx/x. The upper and lower limits become ln 2 and ln b.",
        "integrates ∫ u⁻² du = −1/u, so the finite integral is −1/ln b + 1/ln 2.",
        "When b → ∞ is ln b → ∞, the first term tends to 0 and the finite limit is obtained <m>1/ln(2)</m>, so convergence."]),
      item('4a',5,"rotating body","The region is under y = 1/(1 + x²), on the x axis, 0 ≤ x ≤ 2. Rotate around x = 3. Write the integral using the cylindrical shell and enter the exact volume.",'2*pi*(3*atan(2)-ln(5)/2)',[
        "vertical bar parallel to the rotation axis, thickness dx. The shell radius is 3 − x and the shell height is 1/(1 + x²).",
        "V = 2π∫₀² (3 − x)/(1 + x²) dx. Split the numerator into 3 and −x.",
        "The first antiderivative is 3arctan x. For the second item, use u = 1 + x² and du = 2x dx to get −(1/2)ln(1 + x²).",
        "When is x = 0, both items are 0, and when x = 2 is 3arctan 2 − (1/2)ln 5.",
        "Multiply by 2π to get <m>2*pi*(3*atan(2)-ln(5)/2)</m>."]),
      item('4b',5,"numerical approximation","still uses the shell method integration in question 4a to approximate the volume with Simpson’s rule and n = 4. Enter the weighting formula exactly, or to at least five decimal places.",'pi/3*(3+8+2+24/13+1/5)',[
        "is recorded as f(x) = (3 − x)/(1 + x²), V = 2π∫₀² f(x)dx. Δx = 2/4 = 1/2.",
        "The nodes are 0, 1/2, 1, 3/2, and 2. The function values ​​are 3, (5/2)/(5/4) = 2, 2/2 = 1, (3/2)/(13/4) = 6/13, 1/5.",
        "Simpson The weights are 1, 4, 2, 4, 1. External coefficient 2π·(Δx/3) = π/3.",
        "Substitute to get <m>pi/3*(3+8+2+24/13+1/5)</m>."],{tolerance:1e-6}),
      item('5',12,"Pull rope, bucket and leak","40 ft In a deep well, the entire rope is initially suspended with a weight density of 1.5 lb/ft. The barrel weighs 6 lb and contains 10 lb water. The barrel rises at 2 ft/s and the water leaks out at 0.5 lb/s. Find the work required to pull the bucket to the wellhead (ft·lb).",'1640',[
        "Let x be the distance the barrel rises. 0 ≤ x ≤ 40, rising time t = x/2 seconds.",
        "The remaining hanging length of the rope is 40 − x, and the weight is 1.5(40 − x).",
        "has leaked water 0.5·(x/2) = x/4 lb, and the remaining water weighs 10 − x/4. To x = 40 is exactly 0, so the whole process only requires one point.",
        "plus barrel weight 6, pulling force F(x) = 1.5(40 − x) + 6 + 10 − x/4 = 76 − 7x/4 lb.",
        "function W = ∫₀⁴⁰ (76 − 7x/4)dx = [76x − 7x²/8]₀⁴⁰.",
        "Substitute into 40 to get 3040 − 7(1600)/8 = 3040 − 1400 = 1640 ft·lb, and the lower limit is 0."])
    ]
  };

  const final = {
    id:'final', title:"Cumulative Final Practice Exam", minutes:110,
    reference:"The nine sets of questions in refer to the final question types of UW Autumn 2025 and Winter 2026. 110 minutes is the recommended self-test time.",
    questions:[
      item('1a',6,"integrals calculation","computes ∫ 3x² ln(1 + x³) dx, where x > −1.",'(1+x^3)*ln(1+x^3)-(1+x^3)',[
        "The derivative of inner layer 1 + x³ is 3x², let u = 1 + x³, du = 3x² dx.",
        "The original integrals of become ∫ln u du. u > 0, so the logarithm is defined.",
        "For the ∫ln u·1 du division, let the first factor be ln u and the antiderivative factor be u.",
        '∫ln u du = u ln u − ∫u(1/u)du = u ln u − u + C。',
        "back generation <m>(1+x^3)*ln(1+x^3)-(1+x^3)+C</m>."],{type:'antiderivative',integrand:'3*x^2*ln(1+x^3)',ranges:[[-.95,-.1],[.1,3]]}),
      item('1b',6,"integrals calculation","computes ∫ tan²(2x) sec⁴(2x) dx, where −π/4 < x < π/4.",'tan(2*x)^3/6+tan(2*x)^5/10',[
        "sets aside sec²(2x) dx for dollar exchange. Another group sec²(2x) is rewritten as 1 + tan²(2x).",
        "orders u = tan(2x), du = 2sec²(2x)dx. The original integrals become (1/2)∫u²(1 + u²)du.",
        "Expand and integrate it item by item to get (1/2)(u³/3 + u⁵/5) + C.",
        "back to get <m>tan(2*x)^3/6+tan(2*x)^5/10+C</m>."],{type:'antiderivative',integrand:'tan(2*x)^2*sec(2*x)^4',ranges:[[-.72,-.1],[.1,.72]]}),
      item('2a',7,"integrals calculation","calculates ∫ (x² + 2x + 5)/[(x + 1)(x² + 1)] dx, x ≠ −1.",'2*ln(abs(x+1))-ln(x^2+1)/2+3*atan(x)',[
        "fraction is already a proper fraction. Set to A/(x + 1) + (Bx + D)/(x² + 1).",
        "The numerator after splitting is A(x² + 1) + (Bx + D)(x + 1) = (A + B)x² + (B + D)x + (A + D).",
        "represents x = −1, the original numerator is 4, and the right side is 2A, so A = 2. B = −1 is obtained from the x² coefficient, and D = 3 is obtained from the x coefficient.",
        "is integrated item by item, the first item is 2ln|x + 1|. Use u = x² + 1 for the second item −x/(x² + 1) to get −(1/2)ln(x² + 1).",
        "and the remaining 3/(x² + 1) integrals are 3arctan x. Merge to get <m>2*ln(abs(x+1))-ln(x^2+1)/2+3*atan(x)+C</m>."],{type:'antiderivative',integrand:'(x^2+2*x+5)/((x+1)*(x^2+1))',ranges:[[-4,-1.1],[-.9,4]]}),
      item('2b',7,"integrals calculation","calculates ∫₀^√3 1/(1 + x²)^(3/2) dx.",'sqrt(3)/2',[
        "orders x = tan θ, dx = sec²θ dθ. The endpoints x = 0 and √3 correspond to θ = 0 and π/3 respectively.",
        "is in the interval sec θ > 0, so (1 + tan²θ)^(3/2) = (sec²θ)^(3/2) = sec³θ.",
        "got ∫₀^(π/3) cos θ dθ after making an appointment with sec²θ.",
        "The antiderivative sin θ is √3/2 in the upper limit and 0 in the lower limit, so the result is <m>sqrt(3)/2</m>."]),
      item('3a',5,"comparison and judgment","uses Comparison Test to determine ∫₁^∞ 1/√(x³ + 2) dx. Enter CONVERGES or DIVERGES.",'CONVERGES',[
        "when x ≥ 1, x³ + 2 ≥ x³ > 0. Open the root number to preserve the order, take the reciprocal number and reverse the order.",
        "then 0 < 1/√(x³ + 2) ≤ 1/x^(3/2).",
        "Compare the integral with ∫₁ᵇ x^(−3/2) dx = [−2/√x]₁ᵇ = 2 − 2/√b so that b → ∞ is 2.",
        "The non-negative integrand is controlled by a convergent integral, and the original integral is converged by the comparison and test method."],{type:'convergence'}),
      item('3b',5,"endpoint singularity","seeks ∫₀⁴ x^(−3/4) dx, or the judgment is divergent.",'4*sqrt(2)',[
        "The integrand is not defined in 0. Let a > 0, first calculate ∫ₐ⁴ x^(−3/4) dx, and then take a → 0⁺.",
        "Adding to the power 1 gives 1/4, so the antiderivative is x^(1/4)/(1/4) = 4x^(1/4).",
        "The finite integral of is 4·4^(1/4) − 4a^(1/4). The second term tends to 0 and the first term is 4√2.",
        "The limit is limited, the Improper integral converges, and the value is <m>4*sqrt(2)</m>."]),
      item('4a',5,"Net change","The speed of particles at 0 ≤ t ≤ 3 v(t) = t² − 4 (m/s). Find the displacement (m).",'-3',[
        "The displacement is the signed integral of the velocity ∫₀³ (t² − 4)dt.",
        "The antiderivative of is t³/3 − 4t. The upper limit is given to 27/3 − 12 = −3 and the lower limit is given to 0.",
        "The displacement is −3 m. The negative sign indicates that the final position is in the negative direction of the initial position."]),
      item('4b',5,"total distance","Still using v(t) = t² − 4, find the total distance traveled from 0 to 3 in seconds (m).",'23/3',[
        "Mileage point usage rate |v(t)|. Solution t² − 4 = 0, there is only t = 2 in the time interval.",
        "When 0 ≤ t < 2 the speed is negative, the rate is 4 − t². The speed is positive when 2 < t ≤ 3, and the rate is t² − 4.",
        "The first segment is [4t − t³/3]₀² = 8 − 8/3 = 16/3.",
        "The second segment of is [t³/3 − 4t]₂³ = −3 − (8/3 − 8) = 7/3.",
        "is added to get 23/3 m."]),
      item('5',12,"Rotary body of segmented area","The triangle area is surrounded by y = x, y = 4 − x and y = 0. Rotating around x = 5, use the cylindrical shell to formulate an equation and find the volume.",'24*pi',[
        "The two oblique lines of intersect at x = 2 and y = 2, and the x axis intersects at x = 0 and x = 4. The horizontal range is [0,4].",
        "vertical bar around x = 5, radius r = 5 − x. The shell height of [0,2] is x, and the shell height of [2,4] is 4 − x.",
        'V = 2π(∫₀²(5 − x)x dx + ∫₂⁴(5 − x)(4 − x)dx)。',
        "The first segment is [5x²/2 − x³/3]₀² = 10 − 8/3 = 22/3.",
        "The second section of is expanded to 20 − 9x + x², and the antiderivative is 20x − 9x²/2 + x³/3.",
        "The upper limit of the second section of is 88/3, and the lower limit is 74/3. Subtract them to get 14/3.",
        'V = 2π(22/3 + 14/3) = 24π。']),
      item('6a',6,"Arc Length","Find the exact arc length of y = (2/3)x^(3/2) at [0,4].",'2*(5*sqrt(5)-1)/3',[
        "y′ = (2/3)(3/2)√x = √x, so the arc length integrand is √(1 + (y′)²) = √(1 + x).",
        "L = ∫₀⁴ √(1 + x)dx. Let u = 1 + x, du = dx, and the upper and lower limits be changed to 1 and 5.",
        "integrals get (2/3)[u^(3/2)]₁⁵ = <m>2*(5*sqrt(5)-1)/3</m>."]),
      item('6b',4,"trapezoidal method","For the arc length integral of question 6a, take n = 4 and use trapezoidal rule. Enter the weighting formula exactly, or to at least five decimal places.",'(5+2*sqrt(2)+2*sqrt(3)+sqrt(5))/2',[
        "Δx = (4 − 0)/4 = 1, the arc length integrand values of nodes 0, 1, 2, 3, 4 are 1, √2, √3, 2, √5.",
        "The area of ​​each small trapezoid is Δx·(, the left height is +, and the right height is )/2. Adjacent trapezoids share the middle node, so the internal node weight is 2.",
        'T₄ = (1/2)(1 + 2√2 + 2√3 + 2·2 + √5) = <m>(5+2*sqrt(2)+2*sqrt(3)+sqrt(5))/2</m>。'],{tolerance:1e-6}),
      item('7a',4,"Oil pulling power","The tip of the inverted conical fuel tank is at the bottom, the height is 6 ft, the top radius is 3 ft, and the oil depth is 4 ft. Oil weight 50 lb/ft³. How much work is required to pump the oil outlet 8 ft from the bottom (ft·lb)?",'4000*pi/3',[
        "Measure from the bottom up to y. Oil Covered 0 ≤ y ≤ 4. The radius varies linearly with height and similar triangles are given to r/y = 3/6.",
        "radius r = y/2, horizontal slice area πy²/4, volume (πy²/4)dy, weight 50(πy²/4)dy.",
        "The lifting distance of sheet is 8 − y. W = (25π/2)∫₀⁴ y²(8 − y)dy.",
        "integrals are [8y³/3 − y⁴/4]₀⁴ = 512/3 − 64 = 320/3.",
        "Multiply back to 25π/2 to get 4000π/3 ft·lb."]),
      item('7b',4,"slice centroid","uniform flakes are surrounded by y = 2x and y = x². Find the ordinate of the center of mass ȳ.",'8/5',[
        "The intersection point satisfies x² = 2x, and we get x = 0 and 2. Inside the interval 2x > x².",
        "area A = ∫₀²(2x − x²)dx = [x² − x³/3]₀² = 4/3.",
        "The height of the vertical bar of is 2x − x², and the height of the center of mass of the bar is (2x + x²)/2. Multiply to get dMₓ = ((2x)² − (x²)²)dx/2.",
        'Mₓ = (1/2)[4x³/3 − x⁵/5]₀² = (1/2)(32/3 − 32/5) = 32/15。',
        'ȳ = Mₓ/A = (32/15)/(4/3) = 8/5。']),
      item('8',10,"initial value problem","solution y′ = 2x(1 + y), y(0) = 3. Enter the explicit function y(x).",'4*exp(x^2)-1',[
        "constant y = −1 is the equilibrium solution. The initial value y = 3 is above it, and the solution is first solved in the interval of y > −1.",
        "was separated into dy/(1 + y) = 2x dx. integrals are awarded ln(1 + y) = x² + C.",
        "is indexed on both sides to get 1 + y = Ae^(x²), among which A = e^C > 0.",
        "Substitute into x = 0 to get 4 = A. transfer item <m>4*exp(x^2)-1</m>.",
        "is derived as 8x e^(x²), which is equal to 2x(1 + y). Substitute x = 0 to get 3, which satisfies the initial value."],{type:'function'}),
      item('9a',4,"Logistic Balance value","P′ = 0.003P(300 − P). Find the equilibrium population size greater than zero.",'300',[
        "The equilibrium solution of means that P is a constant and P′ = 0.",
        "Let the right end be 0.003P(300 − P) = 0 and set the two factors to zero respectively to get P = 0 or P = 300.",
        "The question requires a positive balance value, so enter 300."]),
      item('9b',6,"Logistic Initial value solution","follows P′ = 0.003P(300 − P) and P(0) = 60. Enter P(x), where x is the number of hours that have elapsed.",'300/(1+4*exp(-0.9*x))',[
        "The initial value of is between 0 and 300. Separate as dP/[P(300 − P)] = 0.003 dx.",
        "pass verification 1/[P(300 − P)] = (1/300)(1/P + 1/(300 − P)).",
        "Integrate and multiply 300 to get ln P − ln(300 − P) = 0.9x + C. There is a negative sign before the second logarithm because d(300 − P)/dP = −1.",
        "is indexed to get P/(300 − P) = Ae^(0.9x). The initial value is A = 60/240 = 1/4.",
        "Taking the reciprocal of gives 300/P − 1 = 4e^(−0.9x), so <m>300/(1+4*exp(-0.9*x))</m>."],{type:'function'}),
      item('9c',4,"Logistic model substitution","follows question 9b. To find the model value of the population after two hours, enter the exact formula or enter at least five decimal places.",'300/(1+4*exp(-1.8))',[
        "The model is solved as P(x) = 300/(1 + 4e^(−0.9x)).",
        "generation x = 2, index −0.9·2 = −1.8.",
        "results <m>300/(1+4*exp(-1.8))</m>. This value is between 60 and 300, consistent with positive growth and capacity."],{tolerance:1e-7})
    ]
  };

  const api = [midterm, final];
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ExamData = api;
})(typeof window !== 'undefined' ? window : globalThis);
