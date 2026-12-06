const assert = require('node:assert/strict');
const math = require('../math-engine.js');
const legacy = require('../problems.js');
const extra = require('../final-data.js');
const exams = require('../exam-data.js');

const topics = [...legacy.topics, ...extra.topics];
const bank = [...legacy.problems, ...extra.problems];
assert.equal(new Set(bank.map(question => question.id)).size, bank.length);
assert.ok(topics.every(topic => bank.some(question => question.topic === topic.id && question.new)));
assert.equal(exams[0].questions.reduce((sum, question) => sum + question.points, 0), 50);
assert.equal(exams[1].questions.reduce((sum, question) => sum + question.points, 0), 100);

for (const question of [...extra.problems, ...exams.flatMap(exam => exam.questions)]) {
  const label = question.id || question.number;
  assert.ok(question.steps.length >= 3, label);
  assert.ok(math.check(question, question.answer).ok, label + ' reference answer');
  assert.ok(!math.check(question, '0').ok, label + ' rejects wrong answer');
  for (const step of question.steps) {
    for (const match of step.matchAll(/<m>(.*?)<\/m>/g)) math.parse(match[1]);
  }
}

const q = (exam, number) => exam.questions.find(question => question.number === number);
const b = id => extra.problems.find(question => question.id === id);

assert.ok(math.check(q(exams[0], '1b'), 'ln(x+sqrt(x^2-4))-sqrt(x^2-4)/x+5').ok);
assert.ok(math.check(q(exams[1], '8'), 'y(x)=4*e^(x^2)-1').ok);
assert.ok(!math.check(q(exams[1], '8'), '4*exp(x^2)').ok);
assert.ok(math.check(q(exams[1], '3a'), '收敛').ok);
assert.ok(!math.check(q(exams[1], '3a'), '不收敛').ok);
assert.ok(!math.check(b('d1'), '-sqrt(x^2+4)').ok);

function integrate(f, a, b, n = 2000) {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
  return sum * h / 3;
}

function checkValue(question, expected) {
  const actual = math.dual(math.parse(question.answer), 0)[0];
  assert.ok(Math.abs(actual - expected) < 1e-7 * Math.max(1, Math.abs(expected)), question.title);
}

const midpointArea = integrate(x => x * (1 - x) + 1, 0, 1);
checkValue(b('c3'), integrate(x => ((x + 2) ** 2 - (x * x + 1) ** 2) / 2, 0, 1) / midpointArea);
checkValue(b('a1'), integrate(x => Math.hypot(1, (x * x - x ** -2) / 2), 1, 2));
checkValue(b('a3'), integrate(x => Math.hypot(1, x), 0, 1));
checkValue(b('b3'), integrate(x => Math.abs(x * x - 2 * x), 0, 3, 6000));
checkValue(q(exams[0], '4a'), 2 * Math.PI * integrate(x => (3 - x) / (1 + x * x), 0, 2));
checkValue(q(exams[0], '4b'), 2 * Math.PI * integrate(x => (3 - x) / (1 + x * x), 0, 2, 4));
checkValue(q(exams[0], '5'), integrate(x => 1.5 * (40 - x) + 6 + 10 - x / 4, 0, 40));
checkValue(q(exams[1], '4b'), integrate(x => Math.abs(x * x - 4), 0, 3, 6000));
checkValue(q(exams[1], '5'), 2 * Math.PI * integrate(x => (5 - x) * Math.min(x, 4 - x), 0, 4));
checkValue(q(exams[1], '6a'), integrate(x => Math.sqrt(1 + x), 0, 4));
checkValue(q(exams[1], '7a'), integrate(y => 50 * Math.PI * (y / 2) ** 2 * (8 - y), 0, 4));
for (const x of [0, .4, 1, 2]) {
  const [y, dydx] = math.dual(math.parse(q(exams[1], '9b').answer), x);
  assert.ok(Math.abs(dydx - .003 * y * (300 - y)) < 1e-9);
}
console.log(`${bank.length} practice questions, ${exams.flatMap(exam => exam.questions).length} exam items, and independent answer checks passed.`);
