"use strict";
window.CseData = (() => {
  const topics = [
    ["basics", "表达式与 String", "整数除法、拼接、substring、条件与随机数"],
    ["loops", "循环与累计", "for、嵌套循环、字符串遍历和边界"],
    ["methods", "方法与返回值", "参数、作用域、返回与调试"],
    ["input", "while 与 Scanner", "哨兵、输入消费、计数与平均"],
    ["arrays", "一维数组", "遍历、相邻项、空数组和输出数组"],
    ["refs", "引用语义", "别名、重新赋值、原地修改与副本"],
    ["grids", "二维数组", "行列、锯齿数组和累计模式"],
  ];
  const questions = {};
  const add = (id, topic, title, prompt, snippet, hints, steps, extra) => {
    questions[id] = { id, topic, title, prompt, snippet, hints, steps, ...extra };
  };
  const trace = (id, topic, title, prompt, snippet, answer, hints, steps) =>
    add(id, topic, title, prompt, snippet, hints, steps, { answer });
  const choice = (id, topic, title, prompt, snippet, options, correct, hints, steps) =>
    add(id, topic, title, prompt, snippet, hints, steps, { options, answer: String(correct) });
  const code = (id, topic, title, prompt, signature, body, tests, hints, steps, snippet = "") =>
    add(id, topic, title, prompt, snippet, hints, steps, { signature, body, tests });
  const j = String.raw;

  trace("b1", "basics", "表达式从左往右", "写出两行输出，保留每行的空格。", j`int n = 17;
System.out.println("A" + n / 5 + n % 5);
System.out.println(n / 5 + n % 5 + "A");`, "A32\n5A",
    ["先处理 / 和 %。", "两处的 / 与 % 结果都是 3 和 2。", "从左向右判断每个 + 左边现在是什么类型。"],
    ["17 / 5 是整数除法，得到 3；17 % 5 得到余数 2。", "第一行先算 \"A\" + 3，得到字符串 A3，再拼接 2，得到 A32。", "第二行先算整数 3 + 2，得到 5，再拼接 A，得到 5A。"]);
  trace("b2", "basics", "substring 的右端点", "写出一行输出。", j`String s = "practice";
String a = s.substring(2, 6);
System.out.println(a + ":" + a.indexOf("t") + ":" + s.charAt(6));`, "acti:2:c",
    ["从下标 0 开始列字符。", "substring(2, 6) 取下标 2、3、4、5。", "indexOf 用的是 a，charAt 用的是 s。"],
    ["原串下标 0 到 7 是 p、r、a、c、t、i、c、e。", "截出的 a 是 acti。t 在 a 的下标 2。", "原串下标 6 是 c。冒号分别连接三个结果。"]);
  choice("b3", "basics", "闭区间随机数", "r 是 Random。哪一项在 −3 到 4（含两端）之间均匀抽取整数？", "",
    ["r.nextInt(7) - 3", "r.nextInt(8) - 3", "r.nextInt(8) - 4", "r.nextInt(5) - 3"], 1,
    ["列出区间两端。", "两端都包含，所以数量是上界减下界再加 1。", "先用 nextInt 产生 0 到 7，再把 0 映射到 −3。"],
    ["目标共有 4 − (−3) + 1 = 8 个整数。", "nextInt(8) 的输出从 0 到 7，每个值等概率。", "每个值减 3，两个端点变成 −3 和 4。nextInt(7) 会漏掉 4，减 4 会把整个区间左移。"]);
  trace("l1", "loops", "累计变量放在哪一层", "写出每一行输出。", j`int total = 0;
for (int row = 1; row <= 3; row++) {
    for (int col = 0; col < row; col++) {
        total += row - col;
    }
    System.out.println(total);
}`, "1\n4\n10",
    ["total 声明在两层循环外。", "row = 2 时，内层访问 col = 0 和 1。", "每一行结束时，把这次增量加到上一行保留的 total。"],
    ["初值 total = 0。row = 1 时只有 col = 0，加 1，打印 1。", "row = 2 时先加 2，再加 1，total 依次变成 3 和 4。打印 4。", "row = 3 时依次加 3、2、1，total 变成 7、9、10。打印 10，随后 row = 4 停止。"]);
  trace("l2", "loops", "字符串循环的最后一次", "写出输出。", j`String s = "cocoa";
int matches = 0;
for (int i = 1; i < s.length(); i += 2) {
    if (s.charAt(i) == 'o') {
        matches++;
    }
}
System.out.println(matches);`, "2",
    ["起点是 1，步长是 2。", "先写下 i 依次取哪些值。", "下标 1 和 3 的字符都要检查。"],
    ["字符串长度是 5，有效下标为 0 到 4。", "i = 1 时字符是 o，matches 变成 1。i = 3 时仍是 o，matches 变成 2。", "i 更新到 5，5 < 5 为 false。退出后打印 2。"]);
  code("l3", "loops", "相邻重复字符", "实现 countPairs，返回相邻且相同的字符对数。重叠也算，例如 aaa 有两对。输入可以为空。", "public static int countPairs(String s)", j`int count = 0;
for (int i = 1; i < s.length(); i++) {
    if (s.charAt(i - 1) == s.charAt(i)) {
        count++;
    }
}
return count;`,
    [[j`countPairs("aaa")`, "2"], [j`countPairs("")`, "0"], [j`countPairs("aabbba")`, "3"], [j`countPairs("aba")`, "0"]],
    ["用一对的右边字符作循环下标。", "第一个合法右下标是 1。", "每次只前进一位，比较 i - 1 与 i。"],
    ["一对需要两个下标。让 i 指向右字符，左字符自然是 i − 1，起点 1 保证左下标合法。", "只要 i < s.length() 就能访问右字符。相同就把 count 加一，循环结束再返回。", "对 aaa，i = 1 比较 (0,1)，i = 2 比较 (1,2)，得到 2。空串和单字符连一次循环都进不去，返回 0。"]);
  trace("m1", "methods", "传入 int 后，原变量变了吗", "写出输出。", j`// In main:
int x = 4;
int y = adjust(x);
System.out.println(x + "," + y);

// In the same class:
public static int adjust(int x) {
    x += 3;
    return x * 2;
}`, "4,14",
    ["main 的 x 和参数 x 分属不同方法。", "参数一开始得到值 4 的副本。", "调用结果赋给 y。"],
    ["main 声明 x = 4。调用时把 4 复制给方法自己的参数 x。", "参数 x 加 3 变为 7，再算 7 × 2 得到 14。return 把 14 交给调用者，y 保存它。", "main 的 x 保持 4，所以拼接得到 4,14。"]);
  choice("m2", "methods", "return 放在循环里面", "这个方法本来应返回从 1 到 n 的和。假设 n ≥ 1，应怎样修正？", j`public static int sumTo(int n) {
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
        return total;
    }
}`, ["把 total 改成 double", "把 return total; 移到循环之后", "把 i++ 换成 ++i", "把 return 换成 println"], 1,
    ["return 一执行就结束整个方法。", "编译器还得考虑循环一次也没进的路径。", "保留累计语句的位置，改变返回的位置。"],
    ["假如进入第一次循环，total 变成 1 后立即 return，因此后续值没有累加。", "从语法控制流看，循环也可能不运行，方法末尾缺少返回值。题目对 n 的约束不会让编译器证明循环一定执行。", "把 return 移到循环后。n = 3 时 total 依次为 1、3、6，最后才交回 6。"]);
  code("m3", "methods", "首个可整除的下标", "实现 firstMultiple，返回数组中第一个能被 divisor 整除的元素的下标。若没有，返回 −1。divisor 为正，数组可为空。", "public static int firstMultiple(int[] values, int divisor)", j`for (int i = 0; i < values.length; i++) {
    if (values[i] % divisor == 0) {
        return i;
    }
}
return -1;`,
    [[j`firstMultiple(new int[]{3, 8, 12}, 4)`, "1"], [j`firstMultiple(new int[]{3, 7}, 4)`, "-1"], [j`firstMultiple(new int[]{}, 4)`, "-1"], [j`firstMultiple(new int[]{0}, 4)`, "0"]],
    ["返回的是下标。", "用 % 判断余数。", "找到就提前 return；找遍了再返回 −1。"],
    ["i 从 0 开始，保证先看最靠左的值。", "values[i] % divisor 等于 0 就说明整除。第一次成立时 return i，调用结束。", "对 [3,8,12]，3 余 3，8 余 0，返回 1。对空数组或完全不匹配的数组，循环走完才返回 −1。0 除以正数的余数也是 0。"]);
  trace("i1", "input", "哨兵会不会被加进去", "假设输入 token 是 8 3 0 6。写出输出。", j`int sum = 0;
int x = input.nextInt();
while (x != 0) {
    sum += x;
    x = input.nextInt();
}
System.out.println(sum + ":" + x);`, "11:0",
    ["进入循环之前已经读过一次。", "每轮先处理手里的值，再读下一个值。", "读到 0 后先检查条件，6 还没被读取。"],
    ["先读 8。条件为真，sum 变 8，再读 3。", "3 非零，sum 变 11，再读 0。", "0 使条件变为 false，不执行循环体。6 仍在 Scanner 中，输出是 11:0。"]);
  code("i2", "input", "猜数次数，包含正确的一次", "实现 attempts。input 中有整数且保证最终出现 target。返回读到第一个 target 所消耗的整数数量（包含正确猜测），命中后停止读取。", "public static int attempts(Scanner input, int target)", j`int count = 1;
int guess = input.nextInt();
while (guess != target) {
    guess = input.nextInt();
    count++;
}
return count;`,
    [[j`attempts(new Scanner("2 5 7 9"), 7)`, "3"], [j`attempts(new Scanner("7"), 7)`, "1"], [j`attempts(new Scanner("-1 1 0"), 0)`, "3"], [j`attempts(input, 7) == 2 && input.nextInt() == 9`, "true", j`Scanner input = new Scanner("2 7 9");`]],
    ["每次真正读取一个整数就对应一次猜测。", "循环前读第一次并计作 1。", "条件看最近读到的 guess。每轮都要更新它。"],
    ["input.nextInt() 返回并消费一个整数。先读一次，所以 count = 1。", "如果该值已经命中，条件为假，立即返回 1。否则循环体读下一次并把次数加一。", "输入 2 5 7 9 时，(guess,count) 依次是 (2,1)、(5,2)、(7,3)。到 7 退出，9 留在输入里。"]);
  choice("i3", "input", "hasNextInt 并不会移动 Scanner", "假设输入为 4 stop。以下代码会发生什么？", j`while (input.hasNextInt()) {
    System.out.println("int");
}`, ["输出一次 int 后停下", "持续输出 int", "立即抛出输入异常", "没有输出"], 1,
    ["区分查看和读取。", "想一下下一轮 Scanner 指向哪个 token。", "循环体里没有 nextInt()。"],
    ["第一次 hasNextInt() 看见 4，返回 true。", "println 只打印，不改变 Scanner。", "下一轮仍看见 4，条件保持 true，因此循环持续打印。加入 nextInt() 才能消耗 4。"]);
  code("a1", "arrays", "生成一份相邻差数组", "实现 gaps。返回新数组，元素 i 为 a[i + 1] − a[i]。若 a 长度为 0 或 1，则返回空数组。原数组保持原样。", "public static int[] gaps(int[] a)", j`int[] result = new int[Math.max(0, a.length - 1)];
for (int i = 0; i < result.length; i++) {
    result[i] = a[i + 1] - a[i];
}
return result;`,
    [[j`gaps(new int[]{4, 1, 6, 6})`, "new int[]{-3, 5, 0}"], [j`gaps(new int[]{})`, "new int[]{}"], [j`gaps(new int[]{4})`, "new int[]{}"], [j`gaps(a) != a && Arrays.equals(a, new int[]{5, 3})`, "true", j`int[] a = {5, 3};`]],
    ["四个数只有三组相邻项。", "空数组不能分配长度 −1。", "可以用结果数组的 length 作循环上界。"],
    ["长度 n ≥ 1 时相邻对有 n − 1 组。n = 0 时结果长度也要是 0，用 Math.max 统一处理。", "循环中 i 表示结果下标。最大的 i 是 n − 2，因此最大的 i + 1 是 n − 1，仍合法。", "对 [4,1,6,6] 依次计算 1−4、6−1、6−6，得到 [−3,5,0]。每次只写 result，所以输入不变。"]);
  trace("a2", "arrays", "原地更新会影响下一轮", "写出输出。", j`int[] a = {2, 3, 4, 5};
for (int i = 1; i < a.length; i++) {
    a[i] += a[i - 1];
}
System.out.println(Arrays.toString(a));`, "[2, 5, 9, 14]",
    ["更新后，把旧值划掉。", "i = 2 时会读取刚刚改过的 a[1]。", "每轮实际上计算一个前缀和。"],
    ["下标 0 保持 2。i = 1 时 a[1] = 3 + 2 = 5。", "i = 2 时 a[2] = 4 + 5 = 9，其中 5 来自上一轮。", "i = 3 时 a[3] = 5 + 9 = 14。i = 4 时条件为假，打印 [2, 5, 9, 14]。"]);
  code("a3", "arrays", "找出最长连续正数段", "实现 longestPositiveRun。返回连续大于 0 的最长段长度。0 或负数会打断该段。数组可为空。", "public static int longestPositiveRun(int[] a)", j`int run = 0;
int best = 0;
for (int i = 0; i < a.length; i++) {
    if (a[i] > 0) {
        run++;
        best = Math.max(best, run);
    } else {
        run = 0;
    }
}
return best;`,
    [[j`longestPositiveRun(new int[]{1, 2, 0, 3, 4, 5})`, "3"], [j`longestPositiveRun(new int[]{0, -1})`, "0"], [j`longestPositiveRun(new int[]{})`, "0"], [j`longestPositiveRun(new int[]{4, 5, 0, 1})`, "2"]],
    ["分别保存当前段和历史最长段。", "遇到非正数时只清零当前段。", "在每个正数处更新历史最长，避免漏掉末尾的一段。"],
    ["run 表示以当前位置结尾的正数段长度，best 表示至今见过的最大长度。两者初始均为 0。", "遇到正数就延长 run，并用 Math.max 更新 best；否则这段结束，run 归零，best 保留。", "对 [1,2,0,3,4,5]，run 依次为 1、2、0、1、2、3，best 最终为 3。空数组直接返回 0。"]);
  trace("r1", "refs", "别名与新数组", "依次写出两行输出。", j`int[] a = {4, 8};
int[] b = a;
b[0] = 9;
b = new int[]{1, 2};
b[1] = 7;
System.out.println(Arrays.toString(a));
System.out.println(Arrays.toString(b));`, "[9, 8]\n[1, 7]",
    ["把每个数组画成单独一盒。", "b = a 复制引用。", "b = new int[] 改的是 b 的指向。"],
    ["起初 a 和 b 指向同一个 [4,8]。通过 b 写下标 0，旧数组变成 [9,8]。", "随后创建 [1,2]，只把 b 指向新数组。a 仍指向旧数组。", "b[1] = 7 只改新数组，所以两行分别是 [9, 8] 和 [1, 7]。"]);
  trace("r2", "refs", "方法里修改元素再重绑参数", "写出输出。", j`// In main:
int[] a = {3, 4};
edit(a);
System.out.println(Arrays.toString(a));

// In the same class:
public static void edit(int[] a) {
    a[1] += 5;
    a = new int[]{0, 0};
    a[0] = 6;
}`, "[3, 9]",
    ["画出 main 的变量和 edit 的参数。", "刚进入 edit 时两支箭头指向同一个数组。", "重新赋值以后，只有参数的箭头转向。"],
    ["调用把引用值复制给参数，此时两个变量都指向 [3,4]。", "a[1] += 5 把共享数组改成 [3,9]。", "参数随后改指向 [0,0]，并把新数组改成 [6,0]。main 的引用没有改，打印旧数组 [3,9]。"]);
  choice("r3", "refs", "改一个副本", "需要用 b 修改第一个元素，同时保持非空 int[] a 的所有元素原样。哪段能保证做到？", "",
    ["int[] b = a; b[0]++;", "int[] b = a; a[0]++;", "int[] b = Arrays.copyOf(a, a.length); b[0]++;", "int[] b = a; b = a; b[0]++;"], 2,
    ["区分创建新变量和创建新数组。", "copyOf 为 int 元素分配新存储。", "令 b 引用新数组后再写下标 0。"],
    ["a = 某引用或 b = a 只操作变量里存的引用值。", "Arrays.copyOf 创建长度相同的新 int 数组，并逐个复制数值。", "因此 b[0]++ 只改副本。其他选项里 a 指向的对象都会被写入。"]);
  trace("g1", "grids", "锯齿数组的每行长度", "写出各行输出。", j`int[][] grid = {{1, 2}, {}, {7, 8, 9}};
for (int row = 0; row < grid.length; row++) {
    int total = 0;
    for (int col = 0; col < grid[row].length; col++) {
        total += grid[row][col];
    }
    System.out.println(total);
}`, "3\n0\n24",
    ["外层每轮会重置 total。", "各行长度分别是 2、0、3。", "空行跳过内层，但外层的 println 仍执行。"],
    ["row = 0 时 total 从 0 依次变为 1、3，打印 3。", "row = 1 时长度是 0。col = 0 已不满足条件，打印保留的初值 0。", "row = 2 时加 7、8、9，得到 7、15、24，打印 24。"]);
  code("g2", "grids", "每行命中次数", "实现 rowHits。返回新数组，其第 r 项为 grid 第 r 行中等于 target 的元素个数。grid 可以为空，每行可以为空或长度不同。", "public static int[] rowHits(int[][] grid, int target)", j`int[] hits = new int[grid.length];
for (int r = 0; r < grid.length; r++) {
    for (int c = 0; c < grid[r].length; c++) {
        if (grid[r][c] == target) {
            hits[r]++;
        }
    }
}
return hits;`,
    [[j`rowHits(new int[][]{{2, 1, 2}, {}, {2}}, 2)`, "new int[]{2, 0, 1}"], [j`rowHits(new int[][]{}, 2)`, "new int[]{}"], [j`rowHits(new int[][]{{1, 1}, {1}}, 2)`, "new int[]{0, 0}"]],
    ["结果长度由行数决定。", "同一行的所有命中都写进 hits[r]。", "内层用 grid[r].length。"],
    ["grid.length 是总行数。new int[grid.length] 自动把各项设为 0。", "固定 r 后，c 走该行所有合法列，匹配就给 hits[r] 加 1。", "例如第一行 {2,1,2} 命中 2 次，空行没有循环所以是 0，最后一行 {2} 命中 1 次，得到 [2,0,1]。"]);
  trace("g3", "grids", "二维数组共享一行", "写出两行输出。", j`int[][] g = {{2, 4}, {6, 8}};
g[1] = g[0];
g[1][0] += 3;
g[0] = new int[]{7, 9};
System.out.println(Arrays.toString(g[0]));
System.out.println(Arrays.toString(g[1]));`, "[7, 9]\n[5, 4]",
    ["二维数组存放各行的引用。", "g[1] = g[0] 后，两行引用指向同一个对象。", "最后只替换 g[0] 保存的引用。"],
    ["最初第 0 行是 [2,4]，第 1 行是 [6,8]。赋值后两个行槽都指向原第 0 行。", "经 g[1][0] 加 3，把共享行改为 [5,4]。", "新建 [7,9] 只替换第 0 行的引用。第 1 行仍指向 [5,4]，所以先打印 [7,9] 再打印 [5,4]。"]);

  trace("p11","loops","阶梯输出","写出每行输出。",j`for (int i = 1; i <= 3; i++) {
    for (int k = i; k <= 3; k++) {
        System.out.print(k);
    }
    System.out.println();
}`,"123\n23\n3",
    ["内层从 i 起步。","分别计算 i 等于 1、2、3 时的 k。","print 不换行，外层的 println 才换行。"],
    ["i = 1 时 k 取 1、2、3，各次 print 紧接在同一行，再换行。","i = 2 时 k 重新初始化为 2，打印 23 后换行。","i = 3 时只打印 3 后换行。i 更新到 4 后退出。"]);
  trace("p12","methods","两次调用的局部变量","写出输出。",j`// In main:
int x = 2;
System.out.println(change(x) + ":" + change(x + 1) + ":" + x);

// In the same class:
public static int change(int n) {
    int result = 0;
    for (int i = 1; i <= n; i++) {
        result += i * 2;
    }
    return result;
}`,"6:12:2",
    ["每次调用都会重新声明 result。","第一次循环两轮，第二次三轮。","x + 1 只计算一个传入值。"],
    ["第一次传入 2，result 从 0 变为 2，再变为 6，返回 6。","第二次传入 x + 1 = 3，新的 result 从 0 变为 2、6、12，返回 12。","x 没有赋值语句，仍是 2。把结果按冒号拼接。"]);
  choice("p13","methods","看不见的循环变量","哪一项能修正编译问题，并让方法返回 s 中 'a' 的数量？",j`public static int countA(String s) {
    for (int i = 0; i < s.length(); i++) {
        int count = 0;
        if (s.charAt(i) == 'a') {
            count++;
        }
    }
    return count;
}`,["把 return 放进 if 里面","在 for 之前声明并初始化 count，移除循环体里的声明","把 count++ 换成 ++count","把 s.length() 改成 s.length() - 1"],1,
    ["return 在什么大括号之外？","累计量需要跨迭代保留。","把 count 放在循环和 return 都能访问的范围。"],
    ["循环体里的 count 只在那对大括号内可见，最后的 return 引用不到它。","即使把 return 移进循环，count 仍然每轮从 0 开始，提前返回也会漏掉后续字符。","在 for 之前创建 count，循环体只更新，return 最后读取。s 为空时仍可返回 0。"]);
  trace("p14","basics","数学表达式与字符串遍历","写出输出。",j`String word = "storm";
String out = "";
for (int i = 0; i < word.length() / 2; i++) {
    out += word.charAt(word.length() - 1 - i);
}
System.out.println(out + Math.max(2, word.length() % 3));`,"mr2",
    ["5 / 2 的结果是 int。","右端下标从 4 开始。","最后的 + 左边已经是 String。"],
    ["word.length() 为 5，5 / 2 是 2，所以 i 取 0、1。","i = 0 取下标 4 的 m，i = 1 取下标 3 的 r，out 依次为 m、mr。","5 % 3 为 2，Math.max(2,2) 得到 2，拼接成 mr2。"]);
  trace("p21","input","Scanner 消费了几个 token","输入为 2 4 stop 8。写出输出。",j`int total = 0;
while (input.hasNextInt()) {
    total += input.nextInt();
}
System.out.println(total + ":" + input.next());`,"6:stop",
    ["hasNextInt 只查看下一个 token。","nextInt 消耗 2 和 4。","循环结束后 next 读到的是 stop。"],
    ["第一次 hasNextInt 看见 2，读出 2，total = 2。","第二次读出 4，total = 6。随后下一个 token 是 stop，hasNextInt 为 false。","stop 尚未消耗。input.next() 读取 stop，8 留在 Scanner 里，打印 6:stop。"]);
  trace("p22","arrays","下标和值一起变","写出最终输出。",j`int[] a = {3, 0, 2, 5};
int i = 0;
while (i < a.length && a[i] != 0) {
    a[i]--;
    i++;
}
System.out.println(i + ":" + Arrays.toString(a));`,"1:[2, 0, 2, 5]",
    ["条件按从左往右求值。","每轮先改元素再移动 i。","i = 1 时数组元素为 0。"],
    ["i = 0 时两个条件都为真。a[0] 从 3 变 2，i 变 1。","i = 1 时范围条件为真，但 a[1] != 0 为假。整段循环退出，后面的两个值没有访问。","i 为 1，数组为 [2, 0, 2, 5]，拼接冒号后输出。"]);
  choice("p23","arrays","空数组上的短路条件","哪一个条件可安全检测任意非 null 数组的首元素是否为 0？", "",
    ["a[0] == 0 && a.length > 0","a.length > 0 || a[0] == 0","a.length > 0 && a[0] == 0","a.length >= 0 && a[0] == 0"],2,
    ["先判断下标能否访问。","&& 左侧为假时右侧跳过。","a.length > 0 排除空数组。"],
    ["a.length > 0 先执行。如果数组为空，结果已经是 false，Java 跳过右侧。","非空才访问 a[0] 并返回比较结果。","若先访问 a[0]，空数组会越界。用 || 时，非空会直接变为 true，无法验证元素；>= 0 也排除不了空数组。"]);
  trace("p24","input","while 遇到负数才停止","输入为 0 6 3 -1 9。写出输出。",j`int n = input.nextInt();
int total = 0;
int count = 0;
while (n >= 0) {
    total += n;
    if (n > 0) {
        count++;
    }
    n = input.nextInt();
}
System.out.println(total + "/" + count);`,"9/2",
    ["0 满足 while 条件。","0 不满足 if 条件。","−1 在下一轮条件检查时终止循环。"],
    ["首个 n = 0，total 仍为 0，count 也不变。读取 6。","处理 6 后 (total,count) 是 (6,1)，处理 3 后为 (9,2)。","读取 −1 后条件为假。9 未读取。中间的 \"/\" 是字符串，所以打印 9/2。"]);
  trace("p31","refs","修改共享数组，随后交换局部指向","写出两行输出。",j`// In main:
int[] a = {2, 5};
int[] b = {7, 1};
move(a, b);
System.out.println(Arrays.toString(a));
System.out.println(Arrays.toString(b));

// In the same class:
public static void move(int[] x, int[] y) {
    x[0] = y[0];
    x = y;
    x[1] += 4;
}`,"[7, 5]\n[7, 5]",
    ["x、y 起初分别指向 a、b 对应的对象。","先画第一次写入，再画 x = y。","最后一次写入通过 x 访问的是 b 的对象。"],
    ["x[0] = y[0] 读取 b 的 7，写入 a 的第 0 项，a 的对象变 [7,5]。","x = y 只改变局部 x，现在 x、y、b 都指向 [7,1]。","x[1] += 4 改 b 的对象，变 [7,5]。a、b 指向两个内容相同的数组，打印相同两行。"]);
  trace("p32","grids","按列累计时跳过缺失单元格","写出两行输出。",j`int[][] g = {{2, 4}, {3}, {1, 8}};
for (int c = 0; c < 2; c++) {
    int sum = 0;
    for (int r = 0; r < g.length; r++) {
        if (c < g[r].length) {
            sum += g[r][c];
        }
    }
    System.out.println(sum);
}`,"6\n12",
    ["外层是列。","第 1 行只有第 0 列。","每列开始时 sum 清零。"],
    ["c = 0 时所有行都有这一列，sum 依次为 2、5、6，打印 6。","c = 1 时 sum 重新为 0。第 0 行加 4，第 1 行长度为 1 因此跳过，第 2 行加 8。","打印 12。c 更新为 2，外层条件变为 false。"]);
  choice("p33","refs","外层副本与行副本","执行下面片段后，哪一项正确？",j`int[][] a = {{1, 2}, {3, 4}};
int[][] b = Arrays.copyOf(a, a.length);
b[0][1] = 8;
b[1] = new int[]{9};`,["a 的两行都没变","a[0][1] 变成 8，a[1] 仍是 {3,4}","a[0][1] 仍是 2，a[1] 变成 {9}","a 的两行都和 b 对应行共享"],1,
    ["外层数组的元素是行引用。","copyOf 只复制这一层的元素。","修改共享行和更换行引用是两件事。"],
    ["复制后 a 和 b 有独立的外层槽，但槽中保存的是同一组行引用。","b[0][1] = 8 修改共享的第 0 行，所以 a 能看到 8。","b[1] = new int[]{9} 只改 b 的外层槽，a[1] 仍指向原来 {3,4}。"]);
  choice("p34","grids","为每行写边界条件","需要遍历 g 中所有元素。g 可能没有行，每行长度也可能不同。对已有的外层循环，哪个内层循环正确？",j`for (int r = 0; r < g.length; r++) {
    // Inner loop goes here.
}`,["for (int c = 0; c < g.length; c++)","for (int c = 0; c <= g[r].length; c++)","for (int c = 0; c < g[0].length; c++)","for (int c = 0; c < g[r].length; c++)"],3,
    ["g.length 是行数。","行长度要用当前行 r。","最后的合法列是长度减 1。"],
    ["外层条件保证 r 是合法行下标；若 g 为空，外层根本不进入。","内层从 0 到 g[r].length − 1，当前行为空时自然跳过。","使用 g[0].length 会按第一行长度限制其他行，可能漏掉长行或使短行越界；<= 会多走一格。"]);

  code("c11","loops","投票模拟的总计","实现 turnout，计算 days 天的总人数。第 1 天 first 人，此后每天比前一天多 step 人。days 为非负整数，结果在 int 范围内。用循环完成。","public static int turnout(int days, int first, int step)",j`int daily = first;
int total = 0;
for (int day = 0; day < days; day++) {
    total += daily;
    daily += step;
}
return total;`, [["turnout(3, 7, 2)","27"],["turnout(0, 7, 2)","0"],["turnout(1, 7, 2)","7"],["turnout(3, 7, -2)","15"]],
    ["保存 daily 和 total 两个不同状态。","先累加今天的人数，再更新明天的人数。","day 从 0 开始，循环恰好 days 次。"],
    ["daily 初始 first，total 初始 0。day 表示已处理的天数。","循环每次先给 total 加当前 daily，再给 daily 加 step。days = 3、first = 7、step = 2 时，三轮加 7、9、11，累计 7、16、27。","days 为 0 时循环不执行。days 为 1 时只加 first，因此第一天不会先加 step。"]);
  code("c12","methods","用投票数判断胜者","修复给出的 winner。若 left 多，返回 left；若 right 多，返回 right；平票返回 tie。三个返回值均为小写 String。","public static String winner(int left, int right)",j`if (left > right) {
    return "left";
} else if (right > left) {
    return "right";
}
return "tie";`,[[j`winner(4, 3)`,j`"left"`],[j`winner(1, 7)`,j`"right"`],[j`winner(0, 0)`,j`"tie"`]],
    ["用三个最小案例检查三个分支。","平票与严格获胜的条件不同。","println 和 return 的作用不同。"],
    ["left > right 时立刻返回 left。反之检查 right > left，若成立返回 right。","两次严格比较均为假意味着相等，最后返回 tie。","原代码的 >= 会吃掉平票，且 println 只打印；String 方法每条可达路径都要返回字符串。"], j`public static String winner(int left, int right) {
    if (left >= right) {
        return "left";
    } else if (right > left) {
        System.out.println("right");
    }
}`);
  code("c13","loops","统计选票标记","实现 tally，ballots 中 'Y' 计 +1，'N' 计 −1，其他字符忽略。返回净票数。","public static int tally(String ballots)",j`int net = 0;
for (int i = 0; i < ballots.length(); i++) {
    char ballot = ballots.charAt(i);
    if (ballot == 'Y') {
        net++;
    } else if (ballot == 'N') {
        net--;
    }
}
return net;`,[[j`tally("Y?NY")`,"1"],[j`tally("")`,"0"],[j`tally("NNy")`,"-2"]],
    ["charAt 按下标读字符。","只更新大写 Y 或 N。","循环之后返回净值。"],
    ["net 记录目前处理过的净票数，初始为 0。for 从下标 0 走到 length − 1。","Y 增加 1，N 减少 1；其他字符没有分支执行。","Y?NY 让 net 依次变成 1、1、0、1。空串直接返回 0，小写 y 不匹配大写 Y。"]);
  code("c14","methods","把净胜票换算成百分比","实现 leadPercent，返回 100 × (left − right) ÷ (left + right) 的 double 值。票数非负，合计在 int 范围内。合计为 0 时返回 0.0。","public static double leadPercent(int left, int right)",j`int total = left + right;
if (total == 0) {
    return 0.0;
}
return 100.0 * (left - right) / total;`,[["leadPercent(3, 1)","50.0"],["leadPercent(0, 0)","0.0"],["leadPercent(2, 6)","-50.0"],["leadPercent(5, 1)","66.66666666666667"]],
    ["零票先单独处理。","使用 100.0 让除法在 double 中进行。","净胜票可以为负。"],
    ["计算总票数，若为 0 直接 return 0.0，避免除以零。","先算括号内的票差。乘以 double 100.0 得到 double 分子，随后除法保留小数。","left = 5、right = 1 时，差为 4，总票数 6，得到 400.0 / 6；left = 2、right = 6 得 −400.0 / 8 = −50.0。"]);
  code("c21","input","统计符合优先条件的记录","实现 urgentCount，input 每条记录含整数分数和一个姓名 token。第一个负数是结束标记，没有姓名。返回分数至少为 threshold 的记录数。保证存在结束标记。","public static int urgentCount(Scanner input, int threshold)",j`int count = 0;
int score = input.nextInt();
while (score >= 0) {
    input.next();
    if (score >= threshold) {
        count++;
    }
    score = input.nextInt();
}
return count;`,[[j`urgentCount(new Scanner("8 Ada 3 Bo 5 Cy -1"), 5)`,"2"],[j`urgentCount(new Scanner("-1"), 5)`,"0"],[j`urgentCount(new Scanner("0 Ada 2 Bo -1"), 2)`,"1"]],
    ["每个非负分数后面都要消费姓名。","只有 >= threshold 才计数。","先验证分数是否是结束标记，再读姓名。"],
    ["循环前取第一个分数。只要它非负，就有一个姓名 token，读出它以便 Scanner 指向下一条分数。","8 达标，计数为 1；3 不达标，计数保持；5 等于阈值也计入，变为 2。","读到 −1 后条件为假，没有 next()，因此立即结束。首个 token 就是 −1 时，返回初值 0。"]);
  code("c22","input","算有效分数的平均","实现 averageUntilEnd。读取前缀的连续整数，直到下一个 token 不是整数或输入结束。返回这些整数的平均值；没有读到整数时返回 0.0。求和在 int 范围内。","public static double averageUntilEnd(Scanner input)",j`int sum = 0;
int count = 0;
while (input.hasNextInt()) {
    sum += input.nextInt();
    count++;
}
if (count == 0) {
    return 0.0;
}
return (double) sum / count;`,[[j`averageUntilEnd(new Scanner("3 4 end 9"))`,"3.5"],[j`averageUntilEnd(new Scanner("end"))`,"0.0"],[j`averageUntilEnd(new Scanner("8 0 -2"))`,"2.0"],[j`averageUntilEnd(new Scanner(""))`,"0.0"],[j`averageUntilEnd(input) == 3.5 && input.next().equals("end")`,"true",j`Scanner input = new Scanner("3 4 end");`]],
    ["hasNextInt 同时处理非整数和没有 token 的情形。","每读一次，就更新和与数量。","先判断数量是否为零，再作浮点除法。"],
    ["对 3 4 end 9，前两次 hasNextInt 成立，分别更新到 (sum,count) = (3,1)、(7,2)。","看见 end 后退出。end 和后续 9 都未消耗。","count 为 0 时直接返回 0.0。否则先把 sum 转成 double，再除以 count，所以 7 / 2 的正确结果是 3.5。"]);
  code("c23","input","修复跳过输入的循环","修复 countSmall。读取从当前位置开始的全部连续整数，统计其中严格小于 limit 的值。遇到非整数或输入末尾即停。","public static int countSmall(Scanner input, int limit)",j`int count = 0;
while (input.hasNextInt()) {
    int value = input.nextInt();
    if (value < limit) {
        count++;
    }
}
return count;`,[[j`countSmall(new Scanner("1 8 2 stop 0"), 4)`,"2"],[j`countSmall(new Scanner("3 3"), 3)`,"0"],[j`countSmall(new Scanner("stop 2"), 3)`,"0"],[j`countSmall(new Scanner("-2 -1 0"), 0)`,"2"]],
    ["每次循环只能读一个整数。","循环前不需要读。","严格小于用 <。"],
    ["原代码在条件判断时消耗一次输入，符合条件又读一次，因此会跳过数字，输入只有一个整数时还可能读过头。","每轮用 hasNextInt 保护一个 nextInt，把结果存入 value。用同一个 value 比较。","1 8 2 stop 0 中，依次比较 1、8、2，计数 1、1、2。看到 stop 即停，最后的 0 不参与。"],j`public static int countSmall(Scanner input, int limit) {
    int count = 0;
    while (input.hasNextInt()) {
        if (input.nextInt() < limit) {
            count++;
            input.nextInt();
        }
    }
    return count;
}`);
  code("c24","arrays","找到最早的最高分","实现 topIndex。返回最高分首次出现的下标；空数组返回 −1。分数可以是负数。","public static int topIndex(int[] scores)",j`if (scores.length == 0) {
    return -1;
}
int best = 0;
for (int i = 1; i < scores.length; i++) {
    if (scores[i] > scores[best]) {
        best = i;
    }
}
return best;`,[["topIndex(new int[]{4, 7, 7, 2})","1"],["topIndex(new int[]{})","-1"],["topIndex(new int[]{-5, -2, -3})","1"],["topIndex(new int[]{8})","0"]],
    ["先处理没有合法下标的情况。","best 存下标，初始是 0。","同分时保持旧 best。"],
    ["空数组没有最高分，先返回 −1。非空时把第一个元素当作目前最佳。","从 i = 1 开始，每次比较 scores[i] 与 scores[best]，严格更大才更新 best。","[4,7,7,2] 在 i = 1 时更新。i = 2 与最佳值相等，保持 1；i = 3 更小，也保持。用第一个元素初始化同样能处理全负数。"]);
  code("c31","grids","列总和与缺失单元格","实现 columnSum。对于指定的非负列 c，累加所有具有该列的行。行长度可以不同，grid 可为空。","public static int columnSum(int[][] grid, int c)",j`int sum = 0;
for (int r = 0; r < grid.length; r++) {
    if (c < grid[r].length) {
        sum += grid[r][c];
    }
}
return sum;`,[["columnSum(new int[][]{{4, 2}, {9}, {}, {1, 5}}, 1)","7"],["columnSum(new int[][]{}, 0)","0"],["columnSum(new int[][]{{1}, {2}}, 2)","0"],["columnSum(new int[][]{{-1}, {2, 5}}, 0)","1"]],
    ["每行最多访问一次，因为列固定。","用当前行的长度验证 c。","跳过空行和过短的行。"],
    ["外层从 0 遍历所有行，c 是固定参数。每次都先比较 c 和该行长度。","例子第 0 行有第 1 列，加 2；第 1、2 行长度分别为 1、0，跳过；第 3 行再加 5。","最后得到 7。若没有任何合法单元格，sum 保持 0。"]);
  code("c32","refs","创建真正独立的二维副本","实现 deepCopy。返回有相同值的二维数组，外层及每一行都要新建。行可以为空或长短不同，没有 null 行。","public static int[][] deepCopy(int[][] original)",j`int[][] copy = new int[original.length][];
for (int r = 0; r < original.length; r++) {
    copy[r] = new int[original[r].length];
    for (int c = 0; c < original[r].length; c++) {
        copy[r][c] = original[r][c];
    }
}
return copy;`,[
    ["deepCopy(new int[][]{{2, 5}, {}, {8}})","new int[][]{{2, 5}, {}, {8}}"],
    ["deepCopy(new int[][]{})","new int[][]{}"],
    ["copy != original && copy[0] != original[0] && copy[1] != original[1]","true","int[][] original = {{3}, {}}; int[][] copy = deepCopy(original);"]
  ],["外层创建之后，每个行槽默认是 null。","每行长度用 original[r].length。","分配各行后再逐个复制 int。"],
    ["先建立有相同行数的新外层，此时还没有行数组。","固定 r，分配同样长度的新行，哪怕该行长度是 0。内层逐项复制 int，所以新旧行的数值相同。","例如 {{2,5},{},{8}} 创建长度 2、0、1 的三个新行。之后修改副本的单元格，原数组的对应行仍是独立对象。"]);
  code("c33","grids","矩形网格的行列修复","修复 positives。返回任意矩形或锯齿网格中严格为正的元素个数。网格或单行可以为空。","public static int positives(int[][] grid)",j`int count = 0;
for (int r = 0; r < grid.length; r++) {
    for (int c = 0; c < grid[r].length; c++) {
        if (grid[r][c] > 0) {
            count++;
        }
    }
}
return count;`,[["positives(new int[][]{{-1, 2, 3}, {4}})","3"],["positives(new int[][]{{}, {0, -1}})","0"],["positives(new int[][]{})","0"],["positives(new int[][]{{1}, {2}, {3}})","3"]],
    ["外层 r 是行，内层 c 是列。","grid.length 只能作为行的上界。","读取单元格时用 grid[r][c]。"],
    ["错误代码把行数当作列数，又交换了 r、c。只有某些方形网格才碰巧全部访问且不越界。","外层保证 r 合法，再用 grid[r].length 限制 c。按 grid[r][c] 读取值。","在 {{−1,2,3},{4}} 中，第 0 行计入 2 和 3，第 1 行计入 4，共 3。空行跳过，0 不满足 > 0。"],j`public static int positives(int[][] grid) {
    int count = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid.length; c++) {
            if (grid[c][r] > 0) {
                count++;
            }
        }
    }
    return count;
}`);
  code("c34","grids","找出最长连续命中行段","实现 busiestRow。返回含有最多连续 target 的行下标，平局取最早的行。grid 没有行时返回 −1。有行但没有匹配时返回 0。各行长度可不同。","public static int busiestRow(int[][] grid, int target)",j`if (grid.length == 0) {
    return -1;
}
int bestRow = 0;
int bestRun = 0;
for (int r = 0; r < grid.length; r++) {
    int run = 0;
    for (int c = 0; c < grid[r].length; c++) {
        if (grid[r][c] == target) {
            run++;
            if (run > bestRun) {
                bestRun = run;
                bestRow = r;
            }
        } else {
            run = 0;
        }
    }
}
return bestRow;`,[["busiestRow(new int[][]{{3, 0, 3}, {3, 3}, {3, 3}}, 3)","1"],["busiestRow(new int[][]{}, 3)","-1"],["busiestRow(new int[][]{{}, {1}}, 3)","0"],["busiestRow(new int[][]{{3, 3}, {3, 3, 3}}, 3)","1"]],
    ["当前连续长度在新行和遇到不匹配时重置。","历史最大值跨行保留。","只有严格刷新记录时才替换行号。"],
    ["先处理没有行的情形。若有行，令 bestRow = 0，bestRun = 0，保证完全不匹配时返回首行。","每行从 run = 0 开始，匹配则加一，不匹配清零。任何时刻 run 都只代表当前位置结尾的连续匹配数。","示例首行的 run 为 1、0、1；第 1 行为 1、2，刷新记录为 2；第 2 行也到 2，但没有严格超过，因此返回 1。"]);

  const exams = [
    ["pq1","Paper Quiz 1","追踪 for、Math、String、方法与返回值。",["p11","p12","p13","p14"]],
    ["cq1","Computer Quiz 1","仿 P1 的选举模拟风格，练习累计、方法和调试。",["c11","c12","c13","c14"]],
    ["pq2","Paper Quiz 2","追踪 while、Scanner 与一维数组。",["p21","p22","p23","p24"]],
    ["cq2","Computer Quiz 2","仿 P2 的分诊主题，练习 Scanner、记录和数组。",["c21","c22","c23","c24"]],
    ["pq3","Paper Quiz 3 · 期末","追踪引用语义、行引用与二维数组。",["p31","p32","p33","p34"]],
    ["cq3","Computer Quiz 3 · 期末加练","依据课程后段的引用语义、二维数组和数组模式编排。",["c31","c32","c33","c34"]]
  ];
  const mockIds = new Set(exams.flatMap(exam => exam[3]));
  return { topics, questions, exams, practice: Object.values(questions).filter(q => !mockIds.has(q.id)) };
})();
