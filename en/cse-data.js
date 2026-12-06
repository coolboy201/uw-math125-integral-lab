"use strict";
window.CseData = (() => {
  const topics = [
    ["basics", "Expressions and String", "Integer division, splicing, substring, conditions and random numbers"],
    ["loops", "Loops and Accumulation", "for, nested loops, string traversal and bounds"],
    ["methods", "Methods and Return Values", "Parameters, scope, return and debugging"],
    ["input", "while and Scanner", "Sentinel, input consumption, counting and averaging"],
    ["arrays", "One-Dimensional Arrays", "Traversal, adjacent items, empty arrays and output arrays"],
    ["refs", "Reference Semantics", "Aliases, reassignment, in-place modification and copy"],
    ["grids", "Two-Dimensional Arrays", "Rows, columns, jagged arrays, and accumulation patterns"],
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

  trace("b1", "basics", "expression from left to right", "writes two lines of output, leaving spaces on each line.", j`int n = 17;
System.out.println("A" + n / 5 + n % 5);
System.out.println(n / 5 + n % 5 + "A");`, "A32\n5A",
    ["is processed first / and %.", "The results of / and % are both 3 and 2.", "Determine from left to right what type the left side of each + is now."],
    ["17 / 5 is an integer division, and 3 is obtained; 17 % 5 is the remainder 2.", "The first line calculates \"A\" + 3 first to get the string A3, and then splices 2 to get A32.", "The second line first calculates the integer 3 + 2 to get 5, and then splices A to get 5A."]);
  trace("b2", "basics", "Right endpoint of substring", "writes a line of output.", j`String s = "practice";
String a = s.substring(2, 6);
System.out.println(a + ":" + a.indexOf("t") + ":" + s.charAt(6));`, "acti:2:c",
    ["starts the column of characters from the subscript 0.", "substring(2, 6) Remove the subscripts 2, 3, 4 and 5.", "indexOf uses a, and charAt uses s."],
    ["The original string subscripts 0 to 7 are p, r, a, c, t, i, c, e.", "The intercepted a from is acti. t is the subscript 2 of a.", "The original string subscript 6 is c. Colons connect the three results respectively."]);
  choice("b3", "basics", "closed interval random number", "r is Random. Which term extracts integers uniformly from −3 to 4 (inclusive)?", "",
    ["r.nextInt(7) - 3", "r.nextInt(8) - 3", "r.nextInt(8) - 4", "r.nextInt(5) - 3"], 1,
    ["lists both ends of the interval.", "is included at both ends, so the quantity is the upper bound minus the lower bound plus 1.", "first uses nextInt to generate 0 to 7, and then maps 0 to −3."],
    ["There are 4 − (−3) + 1 = 8 integers in the target.", "The output of nextInt(8) is from 0 to 7, with equal probability for each value.", "Subtract 3 from each value of, and the two endpoints become −3 and 4. nextInt(7) will miss 4, and subtracting 4 will shift the entire interval to the left."]);
  trace("l1", "loops", "Which layer is the accumulated variable placed on?", "writes out each line of output.", j`int total = 0;
for (int row = 1; row <= 3; row++) {
    for (int col = 0; col < row; col++) {
        total += row - col;
    }
    System.out.println(total);
}`, "1\n4\n10",
    ["total is declared outside the two-level loop.", "When row = 2, the inner layer accesses col = 0 and 1.", "At the end of each line, add this increment to the total reserved in the previous line."],
    ["initial value total = 0. When row = 1, there is only col = 0, add 1, and print 1.", "When row = 2, add 2 first, then add 1, and total becomes 3 and 4 in turn. Print 4.", "When row = 3, add 3, 2, 1 in sequence, total becomes 7, 9, 10. Prints 10 followed by row = 4 to stop."]);
  trace("l2", "loops", "The last time of string loop", "writes out the output.", j`String s = "cocoa";
int matches = 0;
for (int i = 1; i < s.length(); i += 2) {
    if (s.charAt(i) == 'o') {
        matches++;
    }
}
System.out.println(matches);`, "2",
    ["The starting point of is 1 and the step size is 2.", "First write down which values ​​i takes in sequence.", "Characters in subscripts, 1 and 3 are checked."],
    ["The string length is 5, and the valid subscripts are 0 to 4.", "i = 1, the character is o, and matches becomes 1. i = 3 is still o, and matches becomes 2.", "i is updated to 5 and 5 < 5 is false. Print 2 after exiting."]);
  code("l3", "loops", "adjacent repeated characters", "implements countPairs, returning adjacent and identical character pairs. Overlaps are also counted, for example aaa has two pairs. Input can be empty.", "public static int countPairs(String s)", j`int count = 0;
for (int i = 1; i < s.length(); i++) {
    if (s.charAt(i - 1) == s.charAt(i)) {
        count++;
    }
}
return count;`,
    [[j`countPairs("aaa")`, "2"], [j`countPairs("")`, "0"], [j`countPairs("aabbba")`, "3"], [j`countPairs("aba")`, "0"]],
    ["uses the right character of a pair as a loop subscript.", "The first legal subscript is 1.", "only advances one bit each time, compare i - 1 with i."],
    ["requires two subscripts for a pair. Let i point to the right character, the left character is naturally i − 1, and the starting point 1 ensures that the left subscript is legal.", "Only i < s.length() can access the right character. If the same, add one to count, and then return after the loop ends.", "compares to aaa, i = 1 compares to (0,1), i = 2 compares to (1,2), and we get 2. Empty strings and single characters cannot enter the loop even once, and 0 is returned."]);
  trace("m1", "methods", "After is passed in int, has the original variable changed?", "writes out the output.", j`// In main:
int x = 4;
int y = adjust(x);
System.out.println(x + "," + y);

// In the same class:
public static int adjust(int x) {
    x += 3;
    return x * 2;
}`, "4,14",
    ["x of main and parameter x belong to different methods.", "The parameter initially gets a copy of the value 4.", "call result is assigned to y."],
    ["main Statement x = 4. When calling, copy 4 to the method's own parameter x.", "parameter x plus 3 becomes 7, then calculate 7 × 2 to get 14. return hands 14 to the caller and y saves it.", "x of main remains 4, so the splicing results in 4,14."]);
  choice("m2", "methods", "return placed in the loop", "This method was supposed to return the sum from 1 to n. Assuming n ≥ 1, how should it be corrected?", j`public static int sumTo(int n) {
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
        return total;
    }
}`, ["Change total to double", "Move return total; after the loop", "replace i++ with ++i", "Replace return with println"], 1,
    ["return ends the entire method as soon as it is executed.", "The compiler also has to consider paths that are not entered even once through the loop.", "retains the position of the cumulative statement and changes the returned position."],
    ["If enters the first cycle, total becomes 1 immediately after return, so subsequent values ​​are not accumulated.", "From the perspective of syntactic control flow, the loop may not run and the return value is missing at the end of the method. The constraint of the question on n will not allow the compiler to prove that the loop will be executed.", "Move return after the loop. When n = 3, total is successively 1, 3, 6, and finally 6 is returned."]);
  code("m3", "methods", "The first divisible subscript", "implements firstMultiple and returns the subscript of the first element in the array that can be evenly divided by divisor. If not, return −1. divisor is positive and the array can be empty.", "public static int firstMultiple(int[] values, int divisor)", j`for (int i = 0; i < values.length; i++) {
    if (values[i] % divisor == 0) {
        return i;
    }
}
return -1;`,
    [[j`firstMultiple(new int[]{3, 8, 12}, 4)`, "1"], [j`firstMultiple(new int[]{3, 7}, 4)`, "-1"], [j`firstMultiple(new int[]{}, 4)`, "-1"], [j`firstMultiple(new int[]{0}, 4)`, "0"]],
    ["returns the subscript.", "Use % to determine the remainder.", "If you find, go ahead to return; after searching all over, go back to −1."],
    ["i Starting from 0, make sure to look at the leftmost value first.", "values[i] % divisor is equal to 0, which means it is divisible. When return i is established for the first time, the call ends.", "for [3,8,12], 3 for 3, 8 for 0, returns 1. For an empty array or a completely unmatched array, −1 will not be returned until the loop is completed. The remainder of 0 divided by a positive number is also 0."]);
  trace("i1", "input", "Will sentries be added?", "Suppose the input token is 8 3 0 6. Write the output.", j`int sum = 0;
int x = input.nextInt();
while (x != 0) {
    sum += x;
    x = input.nextInt();
}
System.out.println(sum + ":" + x);`, "11:0",
    ["has been read once before entering the loop.", "In each round, the value in hand is processed first, and then the next value is read.", "reads 0 and then checks the conditions first. 6 has not been read yet."],
    ["Read 8 first. If the condition is true, sum becomes 8, and then 3 is read.", "3 is non-zero, sum becomes 11, and then read 0.", "0 makes the condition become false and the loop body is not executed. 6 is still in Scanner and the output is 11:0."]);
  code("i2", "input", "Number of guesses, including one correct one", "implements attempts. There are integers in input and target is guaranteed to eventually appear. Returns the number of integers consumed to read the first target (including correct guesses), stopping reading after a hit.", "public static int attempts(Scanner input, int target)", j`int count = 1;
int guess = input.nextInt();
while (guess != target) {
    guess = input.nextInt();
    count++;
}
return count;`,
    [[j`attempts(new Scanner("2 5 7 9"), 7)`, "3"], [j`attempts(new Scanner("7"), 7)`, "1"], [j`attempts(new Scanner("-1 1 0"), 0)`, "3"], [j`attempts(input, 7) == 2 && input.nextInt() == 9`, "true", j`Scanner input = new Scanner("2 7 9");`]],
    ["Each time an integer is actually read corresponds to a guess.", "is read the first time before looping and counted as 1.", "For conditions, see the recently read guess. It needs to be updated every round."],
    ["input.nextInt() returns and consumes an integer. Read it once first, so count = 1.", "If the value has been hit and the condition is false, 1 will be returned immediately. Otherwise, the loop body reads the next time and increments the count by one.", "When inputs 2 5 7 9, (guess,count) is (2,1), (5,2), and (7,3) in sequence. Go to 7 to exit, 9 remains in the input."]);
  choice("i3", "input", "hasNextInt will not move Scanner", "Assume the input is 4 stop. What happens with the following code?", j`while (input.hasNextInt()) {
    System.out.println("int");
}`, ["outputs int once and then stops.", "continuous output int", "throws input exception immediately", "no output"], 1,
    ["differentiates between viewing and reading.", "Think about which token the next round Scanner points to.", "There is no nextInt() in the loop body."],
    ["The first time hasNextInt() sees 4, returns true.", "println only prints, does not change Scanner.", "still sees 4 in the next round, and the condition remains true, so the loop continues to print. Add nextInt() to consume 4."]);
  code("a1", "arrays", "generates an adjacent difference array", "implements gaps. Returns a new array with elements i as a[i + 1] − a[i]. If the length of a is 0 or 1, an empty array is returned. The original array remains intact.", "public static int[] gaps(int[] a)", j`int[] result = new int[Math.max(0, a.length - 1)];
for (int i = 0; i < result.length; i++) {
    result[i] = a[i + 1] - a[i];
}
return result;`,
    [[j`gaps(new int[]{4, 1, 6, 6})`, "new int[]{-3, 5, 0}"], [j`gaps(new int[]{})`, "new int[]{}"], [j`gaps(new int[]{4})`, "new int[]{}"], [j`gaps(a) != a && Arrays.equals(a, new int[]{5, 3})`, "true", j`int[] a = {5, 3};`]],
    ["There are only three groups of adjacent items among the four numbers.", "Empty array cannot be allocated length −1.", "can use length of the result array as the loop upper bound."],
    ["When the length is n ≥ 1, the adjacent pair has the n − 1 group. When n = 0, the result length must also be 0, and Math.max is used for unified processing.", "in the loop i represents the result subscript. The largest i is n − 2, so the largest i + 1 is n − 1, which is still legal.", "Calculate 1−4, 6−1, 6−6 in sequence for [4,1,6,6], and get [−3,5,0]. Only result is written each time, so the input remains unchanged."]);
  trace("a2", "arrays", "In-place update will affect the next round", "writes out the output.", j`int[] a = {2, 3, 4, 5};
for (int i = 1; i < a.length; i++) {
    a[i] += a[i - 1];
}
System.out.println(Arrays.toString(a));`, "[2, 5, 9, 14]",
    ["After updating, cross out the old value.", "When i = 2, the just modified a[1] will be read.", "actually computes a prefix sum per round."],
    ["subscript 0 remains 2. i = 1 when a[1] = 3 + 2 = 5.", "i = 2 when a[2] = 4 + 5 = 9, where 5 is from the previous round.", "i = 3 when a[3] = 5 + 9 = 14. i = 4 When the condition is false, print [2, 5, 9, 14]."]);
  code("a3", "arrays", "Find the longest continuous positive segment", "implements longestPositiveRun. Returns the longest segment length that is continuously greater than 0. 0 or a negative number will interrupt the segment. The array can be empty.", "public static int longestPositiveRun(int[] a)", j`int run = 0;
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
    ["saves the current segment and the longest segment in history respectively.", "Only clears the current segment when encountering a non-positive number.", "has the longest update history at each positive number to avoid missing the last paragraph."],
    ["run represents the length of the positive segment ending at the current position, and best represents the maximum length seen so far. Both are initially 0.", "When encounters a positive number, run is extended, and best is updated with Math.max; otherwise this section ends, run is reset to zero, and best is retained.", "to [1,2,0,3,4,5], run in turn are 1, 2, 0, 1, 2, 3, best eventually becomes 3. An empty array returns 0 directly."]);
  trace("r1", "refs", "alias and new array", "writes two lines of output in sequence.", j`int[] a = {4, 8};
int[] b = a;
b[0] = 9;
b = new int[]{1, 2};
b[1] = 7;
System.out.println(Arrays.toString(a));
System.out.println(Arrays.toString(b));`, "[9, 8]\n[1, 7]",
    ["Draw each array into a separate box.", "b = a Copy citation.", "b = new int[] changes the direction of b."],
    ["Initially a and b point to the same [4,8]. By writing the subscript 0 through b, the old array becomes [9,8].", "then creates [1,2], pointing only b to the new array. a still points to the old array.", "b[1] = 7 only changes the new array, so the two lines are [9, 8] and [1, 7]."]);
  trace("r2", "refs", "Modify the element in the method and rebind the parameters", "writes out the output.", j`// In main:
int[] a = {3, 4};
edit(a);
System.out.println(Arrays.toString(a));

// In the same class:
public static void edit(int[] a) {
    a[1] += 5;
    a = new int[]{0, 0};
    a[0] = 6;
}`, "[3, 9]",
    ["draws the variables of main and the parameters of edit.", "When first enters edit, the two arrows point to the same array.", "After reassignment, only the arrow of the parameter will turn."],
    ["The call copies the reference value to the parameter. At this time, both variables point to [3,4].", "a[1] += 5 Change the shared array to [3,9].", "The parameter is then changed to point to [0,0], and the new array is changed to [6,0]. The reference of main has not changed, and the old array [3,9] is printed."]);
  choice("r3", "refs", "Change a copy", "requires modifying the first element with b while leaving all elements of non-empty int[] a intact. Which paragraph is guaranteed to be done?", "",
    ["int[] b = a; b[0]++;", "int[] b = a; a[0]++;", "int[] b = Arrays.copyOf(a, a.length); b[0]++;", "int[] b = a; b = a; b[0]++;"], 2,
    ["distinguishes between creating a new variable and creating a new array.", "copyOf Allocates new storage for the int element.", "makes b refer to the new array and then writes the subscript 0."],
    ["a = A certain reference or b = a only operates on the reference value stored in the variable.", "Arrays.copyOf Creates a new int array of the same length and copies the values ​​one by one.", "Therefore b[0]++ only changes the copy. The objects pointed to by a in other options will be written."]);
  trace("g1", "grids", "The length of each row of the zigzag array", "writes out each line of output.", j`int[][] grid = {{1, 2}, {}, {7, 8, 9}};
for (int row = 0; row < grid.length; row++) {
    int total = 0;
    for (int col = 0; col < grid[row].length; col++) {
        total += grid[row][col];
    }
    System.out.println(total);
}`, "3\n0\n24",
    ["outer layer will reset total every round.", "The lengths of each row of are 2, 0, and 3.", "The empty line skips the inner layer, but println in the outer layer is still executed."],
    ["When row = 0, total changes from 0 to 1, 3 in sequence, and 3 is printed.", "The length is 0 when is row = 1. col = 0 no longer meets the conditions, and the reserved initial value 0 is printed.", "When adding row = 2 7, 8, 9, get 7, 15, 24, print 24."]);
  code("g2", "grids", "Number of hits per row", "implements rowHits. Returns a new array whose item r is the number of elements in row r of grid equal to target. grid can be empty, and each line can be empty or have different lengths.", "public static int[] rowHits(int[][] grid, int target)", j`int[] hits = new int[grid.length];
for (int r = 0; r < grid.length; r++) {
    for (int c = 0; c < grid[r].length; c++) {
        if (grid[r][c] == target) {
            hits[r]++;
        }
    }
}
return hits;`,
    [[j`rowHits(new int[][]{{2, 1, 2}, {}, {2}}, 2)`, "new int[]{2, 0, 1}"], [j`rowHits(new int[][]{}, 2)`, "new int[]{}"], [j`rowHits(new int[][]{{1, 1}, {1}}, 2)`, "new int[]{0, 0}"]],
    ["The result length is determined by the number of lines.", "All hits on the same row of are written to hits[r].", "inner layer with grid[r].length."],
    ["grid.length is the total number of rows. new int[grid.length] automatically sets all items to 0.", "fixes r, c goes through all the legal columns of the row, and the match is hits[r] plus 1.", "For example, the first row {2,1,2} hits 2 times, the blank row has no loop, so it is 0, and the last row {2} hits 1 times, resulting in [2,0,1]."]);
  trace("g3", "grids", "Two-dimensional array shares one row", "writes two lines of output.", j`int[][] g = {{2, 4}, {6, 8}};
g[1] = g[0];
g[1][0] += 3;
g[0] = new int[]{7, 9};
System.out.println(Arrays.toString(g[0]));
System.out.println(Arrays.toString(g[1]));`, "[7, 9]\n[5, 4]",
    ["The two-dimensional array stores the references of each row.", "After g[1] = g[0], the two lines of reference point to the same object.", "finally replaces only the reference saved by g[0]."],
    ["Originally line 0 was [2,4] and line 1 was [6,8]. After assignment, both row slots point to the original row 0.", "is added to 3 by g[1][0], and the shared line is changed to [5,4].", "New [7,9] Replaces only the reference at line 0. Line 1 still points to [5,4], so [7,9] is printed first and then [5,4]."]);

  trace("p11","loops","ladder output","writes out each line of output.",j`for (int i = 1; i <= 3; i++) {
    for (int k = i; k <= 3; k++) {
        System.out.print(k);
    }
    System.out.println();
}`,"123\n23\n3",
    ["inner layer starts from i.","respectively calculates k when i is equal to 1, 2 and 3.","print does not wrap, only println in the outer layer does."],
    ["When i = 1, k takes 1, 2, 3, each time print is immediately on the same line, and then breaks the line.","i = 2 When k is reinitialized to 2, print 23 and then wrap the line.","When i = 3, only 3 is printed followed by a new line. Exit after updating i to 4."]);
  trace("p12","methods","Local variables called twice","writes out the output.",j`// In main:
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
    ["redeclares result on every call.","cycles through two rounds the first time and three rounds the second time.","x + 1 Only one incoming value is calculated."],
    ["is passed in 2 for the first time, result changes from 0 to 2, then to 6, and returns to 6.","is passed in x + 1 = 3 for the second time, and the new result changes from 0 to 2, 6, 12, and returns to 12.","x has no assignment statement and is still 2. Concatenate the results with colons."]);
  choice("p13","methods","invisible loop variable","Which fixes the compilation problem and causes the method to return the number of 'a' in s?",j`public static int countA(String s) {
    for (int i = 0; i < s.length(); i++) {
        int count = 0;
        if (s.charAt(i) == 'a') {
            count++;
        }
    }
    return count;
}`,["Put return into if","declares and initializes count before for, and removes the declaration in the loop body","Replace count++ with ++count","Change s.length() to s.length() - 1"],1,
    ["return outside of what brace?","The cumulative amount needs to be retained across iterations.","Place count in a range that both the loop and return can access."],
    ["count in the loop body is only visible within the pair of braces, and the final return cannot reference it.","Even if return is moved into the loop, count still starts from 0 each round, and returning early will miss subsequent characters.","is created before for count, the loop body is only updated, and return is read last. 0 can still be returned when s is empty."]);
  trace("p14","basics","Mathematical expressions and string traversal","writes out the output.",j`String word = "storm";
String out = "";
for (int i = 0; i < word.length() / 2; i++) {
    out += word.charAt(word.length() - 1 - i);
}
System.out.println(out + Math.max(2, word.length() % 3));`,"mr2",
    ["The result of 5 / 2 is int.","The right-hand subscript of starts from 4.","The last + is already String on the left."],
    ["word.length() is 5, 5 / 2 is 2, so i takes 0 and 1.","i = 0 Remove the m marked with 4, i = 1 Remove the r marked with 3, out in order m, mr.","5 % 3 is 2, and Math.max(2,2) is 2, which is spliced ​​into mr2."]);
  trace("p21","input","Scanner consumed several token","is entered as 2 4 stop 8. Write the output.",j`int total = 0;
while (input.hasNextInt()) {
    total += input.nextInt();
}
System.out.println(total + ":" + input.next());`,"6:stop",
    ["hasNextInt View only the next token.","nextInt consumes 2 and 4.","After the cycle ends, next is read as stop."],
    ["The first time hasNextInt sees 2, reads 2, total = 2.","reads 4 for the second time, total = 6. Then the next token is stop and hasNextInt is false.","stop has not been consumed yet. input.next() reads stop, 8 stays in Scanner, and prints 6:stop."]);
  trace("p22","arrays","subscript and value change together","writes the final output.",j`int[] a = {3, 0, 2, 5};
int i = 0;
while (i < a.length && a[i] != 0) {
    a[i]--;
    i++;
}
System.out.println(i + ":" + Arrays.toString(a));`,"1:[2, 0, 2, 5]",
    ["conditions are evaluated from left to right.","first changes the element in each round and then moves i.","When i = 1, the array element is 0."],
    ["Both conditions are true when i = 0. a[0] changes from 3 to 2, and i changes to 1.","The range condition is true for i = 1 but false for a[1]!= 0. The entire loop exits, and the next two values ​​are not accessed.","i is 1, the array is [2, 0, 2, 5], and is output after splicing colons."]);
  choice("p23","arrays","Short circuit condition on empty array","Which condition can safely detect whether the first element of any non-null array is 0?", "",
    ["a[0] == 0 && a.length > 0","a.length > 0 || a[0] == 0","a.length > 0 && a[0] == 0","a.length >= 0 && a[0] == 0"],2,
    ["First determine whether the subscript can be accessed.","&& The right side is skipped when the left side is false.","a.length > 0 Exclude empty arrays."],
    ["a.length > 0 is executed first. If the array is empty, the result is already false, Java skips the right side.","Access a[0] only if is not empty and return the comparison result.","If is accessed first a[0], the empty array will be out of bounds. When using ||, non-empty values ​​will directly change to true, and elements cannot be verified; >= 0 cannot exclude empty arrays."]);
  trace("p24","input","while Stop when encountering a negative number","is entered as 0 6 3 -1 9. Write the output.",j`int n = input.nextInt();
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
    ["0 meets the conditions of while.","0 does not meet the conditions of if.","−1 Terminates the loop at the next round of condition checks."],
    ["is the first n = 0, total is still 0, and count is also unchanged. Read 6.","After processing 6, (total,count) is (6,1), and after processing 3, it is (9,2).","The condition is false after reading −1. 9 is not read. The \"/\" in the middle is a string, so 9/2 is printed."]);
  trace("p31","refs","Modifies the shared array and then exchanges local pointers","writes two lines of output.",j`// In main:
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
    ["x and y initially point to the objects corresponding to a and b respectively.","is drawn for the first time and then x = y is drawn.","The last write to the object accessed through x was b."],
    ["x[0] = y[0] reads 7 of b, writes the 0 item of a, and the object of a becomes [7,5].","x = y only changes the local x, now x, y, b all point to [7,1].","x[1] += 4 changes the object of b to [7,5]. a and b point to two arrays with the same content and print the same two lines."]);
  trace("p32","grids","Skip missing cells when accumulating by column","writes two lines of output.",j`int[][] g = {{2, 4}, {3}, {1, 8}};
for (int c = 0; c < 2; c++) {
    int sum = 0;
    for (int r = 0; r < g.length; r++) {
        if (c < g[r].length) {
            sum += g[r][c];
        }
    }
    System.out.println(sum);
}`,"6\n12",
    ["The outer layer is the column.","Row has only row 1 and column 0.","sum is cleared at the beginning of each column."],
    ["When c = 0, all rows have this column, sum is 2, 5, 6 in sequence, and 6 is printed.","becomes c = 1 when sum becomes 0. Add 4 to line 0, add 8 to line 2 because the length of line 1 is 1.","prints 12. c is updated to 2, and the outer condition becomes false."]);
  choice("p33","refs","Outer copy vs. row copy","After executing the following snippet, which one is correct?",j`int[][] a = {{1, 2}, {3, 4}};
int[][] b = Arrays.copyOf(a, a.length);
b[0][1] = 8;
b[1] = new int[]{9};`,["The two lines of a have not changed.","a[0][1] becomes 8, a[1] remains {3,4}","a[0][1] is still 2, a[1] becomes {9}","Both rows of a are shared with the corresponding rows of b"],1,
    ["The elements of the outer array are row references.","copyOf only copies elements of this layer.","Modifying a shared row and replacing a row reference are two different things."],
    ["After copying, a and b have independent outer slots, but the same set of row references are saved in the slots.","b[0][1] = 8 modifies shared line 0 so a can see 8.","b[1] = new int[]{9} only changes the outer slot of b, a[1] still points to the original {3,4}."]);
  choice("p34","grids","Write boundary conditions for each row","It is necessary to traverse all elements in g. g may have no lines, and each line may have a different length. Of the existing outer loops, which inner loop is correct?",j`for (int r = 0; r < g.length; r++) {
    // Inner loop goes here.
}`,["for (int c = 0; c < g.length; c++)","for (int c = 0; c <= g[r].length; c++)","for (int c = 0; c < g[0].length; c++)","for (int c = 0; c < g[r].length; c++)"],3,
    ["g.length is the number of rows.","The line length should use the current line r.","The last legal column is length minus 1."],
    ["The outer condition ensures that r is a legal row subscript; if g is empty, the outer layer will not enter at all.","The inner layer is from 0 to g[r].length − 1, and will be skipped naturally when the current row is empty.","Using g[0].length will limit other lines according to the length of the first line, which may miss long lines or cause short lines to cross the boundary; <= will move one more grid."]);

  code("c11","loops","Total vote simulation","Implement turnout to calculate the total attendance over days days. Attendance on day 1 is first; each subsequent day has step more people than the previous day. days is nonnegative, and the result fits in int. Use a loop.","public static int turnout(int days, int first, int step)",j`int daily = first;
int total = 0;
for (int day = 0; day < days; day++) {
    total += daily;
    daily += step;
}
return total;`, [["turnout(3, 7, 2)","27"],["turnout(0, 7, 2)","0"],["turnout(1, 7, 2)","7"],["turnout(3, 7, -2)","15"]],
    ["Save two different states daily and total.","First add up the number of people today, and then update the number of people tomorrow.","day starts from 0 and loops exactly days times."],
    ["daily is the initial first, total is the initial 0. day indicates the number of days processed.","Each time the loop first adds the current daily to total, and then adds step to daily. When days = 3, first = 7, step = 2, add 7, 9, 11 in three rounds, the total is 7, 16, 27.","The loop is not executed when days is 0. When days is 1, only first will be added, so step will not be added first on the first day."]);
  code("c12","methods","Determine the winner based on votes","fixes the given winner. If there are more left, return left; if there are more right, return right; if there is a tie vote, return tie. The three return values ​​are all lowercase String.","public static String winner(int left, int right)",j`if (left > right) {
    return "left";
} else if (right > left) {
    return "right";
}
return "tie";`,[[j`winner(4, 3)`,j`"left"`],[j`winner(1, 7)`,j`"right"`],[j`winner(0, 0)`,j`"tie"`]],
    ["Check three branches with three minimal cases.","The conditions for a tie vote and a strict win are different.","println and return have different functions."],
    ["Return left immediately when left > right. Otherwise, check right > left and return right if true.","If both strict comparisons are false, it means they are equal, and tie is finally returned.","The original code of >= will get even votes, and println will only print; the String method must return a string for each reachable path."], j`public static String winner(int left, int right) {
    if (left >= right) {
        return "left";
    } else if (right > left) {
        System.out.println("right");
    }
}`);
  code("c13","loops","counting vote mark","implements tally, 'Y' in ballots counts as +1, 'N' counts as −1, and other characters are ignored. Returns the net number of votes.","public static int tally(String ballots)",j`int net = 0;
for (int i = 0; i < ballots.length(); i++) {
    char ballot = ballots.charAt(i);
    if (ballot == 'Y') {
        net++;
    } else if (ballot == 'N') {
        net--;
    }
}
return net;`,[[j`tally("Y?NY")`,"1"],[j`tally("")`,"0"],[j`tally("NNy")`,"-2"]],
    ["charAt Press to read the characters.","only updates uppercase Y or N.","Returns the net value after looping."],
    ["net records the net number of votes processed so far, initially 0. for goes from subscript 0 to length − 1.","Y increases 1, N decreases 1; there is no branch execution for other characters.","Y?NY Let net become 1, 1, 0, 1 in sequence. The empty string directly returns 0, and the lowercase y does not match the uppercase Y."]);
  code("c14","methods","Convert the winning margin into a percentage","implements leadPercent and returns the double value of 100 × (left − right) ÷ (left + right). The number of votes is non-negative and the total is within the range of int. When the total is 0, 0.0 is returned.","public static double leadPercent(int left, int right)",j`int total = left + right;
if (total == 0) {
    return 0.0;
}
return 100.0 * (left - right) / total;`,[["leadPercent(3, 1)","50.0"],["leadPercent(0, 0)","0.0"],["leadPercent(2, 6)","-50.0"],["leadPercent(5, 1)","66.66666666666667"]],
    ["Zero votes will be processed separately first.","uses 100.0 to make division work in double.","The vote margin can be negative."],
    ["calculates the total number of votes. If it is 0, directly return 0.0 to avoid dividing by zero.","Calculate the ticket difference in brackets first. Multiply by double 100.0 to get the numerator double, then divide to the decimal place.","When left = 5 and right = 1, the difference is 4, and the total number of votes is 6, and 400.0 / 6 is obtained; left = 2 and right = 6 are obtained −400.0 / 8 = −50.0."]);
  code("c21","input","counts records that meet priority conditions","implements urgentCount, input. Each record contains an integer fraction and a name token. The first negative number is the closing tag, without a name. Returns the number of records with a score of at least threshold. The closing tag is guaranteed to be present.","public static int urgentCount(Scanner input, int threshold)",j`int count = 0;
int score = input.nextInt();
while (score >= 0) {
    input.next();
    if (score >= threshold) {
        count++;
    }
    score = input.nextInt();
}
return count;`,[[j`urgentCount(new Scanner("8 Ada 3 Bo 5 Cy -1"), 5)`,"2"],[j`urgentCount(new Scanner("-1"), 5)`,"0"],[j`urgentCount(new Scanner("0 Ada 2 Bo -1"), 2)`,"1"]],
    ["Each non-negative fraction must be followed by the consumer's name.","Only >= threshold counts.","First verify whether the score is the end mark, and then read the name."],
    ["Take the first score before looping. As long as it is non-negative, there is a name token, which is read so that Scanner points to the next score.","8 meets the standard, the count will be 1; if 3 does not meet the standard, the count will remain; if 5 is equal to the threshold, it will also be counted and become 2.","After reads −1, the condition is false and there is no next(), so it ends immediately. When the first token is −1, the initial value 0 is returned."]);
  code("c22","input","Calculate the average of effective scores","implements averageUntilEnd. Read the prefixed consecutive integers until the next token is not an integer or the end of input. Returns the average of these integers; returns 0.0 if no integers are read. The sum is within the range int.","public static double averageUntilEnd(Scanner input)",j`int sum = 0;
int count = 0;
while (input.hasNextInt()) {
    sum += input.nextInt();
    count++;
}
if (count == 0) {
    return 0.0;
}
return (double) sum / count;`,[[j`averageUntilEnd(new Scanner("3 4 end 9"))`,"3.5"],[j`averageUntilEnd(new Scanner("end"))`,"0.0"],[j`averageUntilEnd(new Scanner("8 0 -2"))`,"2.0"],[j`averageUntilEnd(new Scanner(""))`,"0.0"],[j`averageUntilEnd(input) == 3.5 && input.next().equals("end")`,"true",j`Scanner input = new Scanner("3 4 end");`]],
    ["hasNextInt handles both the non-integer and the case without token.","Every time it is read, the sum and quantity are updated.","First determine whether the quantity is zero, and then perform floating point division."],
    ["For 3 4 end 9, hasNextInt was established for the first two times, and updated to (sum,count) = (3,1) and (7,2) respectively.","exits after seeing end. end and subsequent 9 are not consumed.","When count is 0, 0.0 is returned directly. Otherwise, convert sum to double first, and then divide by count, so the correct result of 7 / 2 is 3.5."]);
  code("c23","input","Fix skip input loop","fixes countSmall. Read all consecutive integers starting from the current position, and count the values ​​that are strictly less than limit. Stop when encountering non-integer or end of input.","public static int countSmall(Scanner input, int limit)",j`int count = 0;
while (input.hasNextInt()) {
    int value = input.nextInt();
    if (value < limit) {
        count++;
    }
}
return count;`,[[j`countSmall(new Scanner("1 8 2 stop 0"), 4)`,"2"],[j`countSmall(new Scanner("3 3"), 3)`,"0"],[j`countSmall(new Scanner("stop 2"), 3)`,"0"],[j`countSmall(new Scanner("-2 -1 0"), 0)`,"2"]],
    ["Only one integer can be read in each cycle.","No need to read before looping.","is strictly smaller than <."],
    ["The original code consumes one input when judging the condition, and reads it again if the condition is met. Therefore, the number will be skipped, and it may be read too far when the input is only an integer.","uses hasNextInt to protect one nextInt in each round, and stores the result in value. Compare with the same value.","Among and 1 8 2 stop 0, compare 1, 8, and 2 in sequence, and count 1, 1, and 2. Stop when you see stop, and do not participate in the last 0."],j`public static int countSmall(Scanner input, int limit) {
    int count = 0;
    while (input.hasNextInt()) {
        if (input.nextInt() < limit) {
            count++;
            input.nextInt();
        }
    }
    return count;
}`);
  code("c24","arrays","Find the earliest highest score","implements topIndex. Returns the index of the first occurrence of the highest score; an empty array returns −1. Fractions can be negative.","public static int topIndex(int[] scores)",j`if (scores.length == 0) {
    return -1;
}
int best = 0;
for (int i = 1; i < scores.length; i++) {
    if (scores[i] > scores[best]) {
        best = i;
    }
}
return best;`,[["topIndex(new int[]{4, 7, 7, 2})","1"],["topIndex(new int[]{})","-1"],["topIndex(new int[]{-5, -2, -3})","1"],["topIndex(new int[]{8})","0"]],
    ["First handle the situation where there is no legal subscript.","best stores the subscript, which is initially 0.","maintains the old best at the same time sharing."],
    ["The empty array does not have the highest score, so −1 is returned first. If it is not empty, the first element is regarded as the best currently.","Starting from i = 1, compare scores[i] with scores[best] every time, and update best only if the larger value is greater.","[4,7,7,2] updated at i = 1. i = 2 is equal to the optimal value and remains 1; i = 3 is smaller and also remains. Initializing with the first element also handles all negative numbers."]);
  code("c31","grids","Column sum and missing cells","implements columnSum. For the specified non-negative column c, accumulate all rows with that column. Line lengths can vary and grid can be empty.","public static int columnSum(int[][] grid, int c)",j`int sum = 0;
for (int r = 0; r < grid.length; r++) {
    if (c < grid[r].length) {
        sum += grid[r][c];
    }
}
return sum;`,[["columnSum(new int[][]{{4, 2}, {9}, {}, {1, 5}}, 1)","7"],["columnSum(new int[][]{}, 0)","0"],["columnSum(new int[][]{{1}, {2}}, 2)","0"],["columnSum(new int[][]{{-1}, {2, 5}}, 0)","1"]],
    ["is accessed at most once per row because the columns are fixed.","validates c with the length of the current line.","Skip empty lines and lines that are too short."],
    ["outer layer traverses all rows from 0, c is a fixed parameter. Each time c is compared with the length of the line.","In the example, row 0 has column 1, add 2; the lengths of rows 1 and 2 are respectively 1 and 0, skip; Add 5 to the 3 line.","finally gets 7. If there are no legal cells, sum remains 0."]);
  code("c32","refs","Create a truly independent 2D copy","implements deepCopy. Returns a two-dimensional array with the same values, with a new outer layer and each row. Rows can be empty or different lengths, there is no null row.","public static int[][] deepCopy(int[][] original)",j`int[][] copy = new int[original.length][];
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
  ],["After outer layer is created, each row slot defaults to null.","Use original[r].length for each line length.","allocates each row and then copies int one by one."],
    ["First create a new outer layer with the same number of rows. There is no row array at this time.","Fixed r, allocating new lines of the same length, even if the line length is 0. The inner layer copies int item by item, so the values ​​in the old and new rows are the same.","For example, {{2,5},{},{8}} creates three new rows of length 2, 0, and 1. After modifying the copied cells, the corresponding rows of the original array are still independent objects."]);
  code("c33","grids","Repair of rows and columns of rectangular grid","fixes positives. Returns the strictly positive number of elements in any rectangular or zigzag grid. The grid or single row can be empty.","public static int positives(int[][] grid)",j`int count = 0;
for (int r = 0; r < grid.length; r++) {
    for (int c = 0; c < grid[r].length; c++) {
        if (grid[r][c] > 0) {
            count++;
        }
    }
}
return count;`,[["positives(new int[][]{{-1, 2, 3}, {4}})","3"],["positives(new int[][]{{}, {0, -1}})","0"],["positives(new int[][]{})","0"],["positives(new int[][]{{1}, {2}, {3}})","3"]],
    [", the outer r is the row, and the inner c is the column.","grid.length can only be used as the upper bound of the row.","Use grid[r][c] when reading cells."],
    ["The error code treats the row number as the column number, and exchanges r and c. Only certain square grids happen to be accessible in full without going out of bounds.","The outer layer of ensures that r is legal, and then grid[r].length is used to restrict c. Press grid[r][c] to read the value.","In {{−1,2,3},{4}}, row 0 is included in 2 and 3, and row 1 is included in 4, totaling 3. Empty lines are skipped, 0 does not satisfy > 0."],j`public static int positives(int[][] grid) {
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
  code("c34","grids","Find the longest continuous hit line segment","implements busiestRow. Returns the row index containing the most consecutive target, with a tie taking the earliest row. grid returns −1 when there are no rows. Returns 0 when there are rows but no matches. The length of each line can be different.","public static int busiestRow(int[][] grid, int target)",j`if (grid.length == 0) {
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
    ["The current run length is reset on new lines and when a mismatch is encountered.","The historical maximum value is retained across rows.","Replace line numbers only when strictly refreshing records."],
    ["First handle the situation where there is no row. If there are rows, use bestRow = 0 and bestRun = 0 to ensure that the first row is returned if there is no match at all.","Each line starts from run = 0. If it matches, it will be incremented by one. If it does not match, it will be cleared. At any time, run only represents the number of consecutive matches at the end of the current position.","The run in the first row of the example are 1, 0, and 1; the 1 row is 1 and 2, and the refresh record is 2; line 2 also goes to 2, but is not strictly exceeded, so 1 is returned."]);

  const exams = [
    ["pq1","Paper Quiz 1","tracks for, Math, String, methods and return values.",["p11","p12","p13","p14"]],
    ["cq1","Computer Quiz 1","imitates the election simulation style of P1 to practice accumulation, methods and debugging.",["c11","c12","c13","c14"]],
    ["pq2","Paper Quiz 2","traces while, Scanner with one-dimensional arrays.",["p21","p22","p23","p24"]],
    ["cq2","Computer Quiz 2","imitates the triage theme of P2, practicing Scanner, records and arrays.",["c21","c22","c23","c24"]],
    ["pq3","Paper Quiz 3 · End of Period","traces reference semantics, row references, and two-dimensional arrays.",["p31","p32","p33","p34"]],
    ["cq3","Computer Quiz 3 · Final practice","is arranged according to the reference semantics, two-dimensional arrays and array patterns in the later part of the course.",["c31","c32","c33","c34"]]
  ];
  const mockIds = new Set(exams.flatMap(exam => exam[3]));
  return { topics, questions, exams, practice: Object.values(questions).filter(q => !mockIds.has(q.id)) };
})();
