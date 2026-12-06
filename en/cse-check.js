"use strict";
window.CseCheck = (() => {
  function normalize(s) {
    return s.replace(/\r\n?/g, "\n").trim().split("\n").map(line =>
      line.trim().replace(/\s*([,:\[\]])\s*/g, "$1")
    ).join("\n");
  }
  function matches(q, value) {
    return Boolean(value.trim()) && normalize(q.answer) === normalize(value);
  }
  function fingerprint(s) {
    let hash = 2166136261;
    for (let i = 0; i < s.length; i++) {
      hash = Math.imul(hash ^ s.charCodeAt(i), 16777619);
    }
    return (hash >>> 0).toString(16);
  }
  function solution(q) {
    return q.signature + " {\n" + q.body.split("\n").map(s => "    " + s).join("\n") + "\n}";
  }
  function harness(q, draft, full) {
    const tests = full ? q.tests : q.tests.slice(0, 1);
    return `import java.util.*;
class Cse121Check {
${draft}

    public static void main(String[] args) {
        int passed = 0;
${tests.map(([expression, expected, setup = ""], i) =>
  `        try {
            ${setup}
            if (check(${i + 1}, ${expression}, ${expected})) passed++;
        } catch (RuntimeException e) {
            System.out.println("Test ${i + 1}: runtime error: " + e);
        }`).join("\n")}
        System.out.println("CSE121 ${q.id} ${fingerprint(draft)} ${full ? "all" : "sample"} " + passed + "/${tests.length}");
    }
    static boolean check(int index, Object actual, Object expected) {
        boolean ok = Objects.deepEquals(actual, expected);
        if (actual instanceof Double && expected instanceof Double) {
            ok = Math.abs((Double) actual - (Double) expected) < 1e-8;
        }
        String a = Arrays.deepToString(new Object[]{actual});
        String e = Arrays.deepToString(new Object[]{expected});
        System.out.println("Test " + index + (ok ? " PASS" : " FAIL") + " actual=" + a + " expected=" + e);
        return ok;
    }
}
`;
  }
  function report(q, draft, input) {
    const match = /^CSE121 (\w+) ([a-f0-9]+) (all|sample) (\d+)\/(\d+)$/m.exec(input.replace(/\r/g, ""));
    if (!match || match[1] !== q.id || match[2] !== fingerprint(draft) || match[3] !== "all" ||
        Number(match[5]) !== q.tests.length || Number(match[4]) > q.tests.length) return null;
    return Number(match[4]);
  }
  return { matches, solution, harness, report };
})();
