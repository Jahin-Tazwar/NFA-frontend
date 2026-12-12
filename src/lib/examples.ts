export type Example = { id: string; name: string; blurb: string; code: string };

export const EXAMPLES: Example[] = [
  {
    id: 'hello',
    name: 'Hello',
    blurb: 'Variables, strings and print',
    code: `// Strings join with +, and len() counts characters
let name = "NFA"
let greeting = "Hello from " + name
print(greeting)
print(len(greeting))`,
  },
  {
    id: 'fizzbuzz',
    name: 'FizzBuzz',
    blurb: 'Loops, modulo and nested if',
    code: `let i = 1
while (i <= 15) {
  if (i % 15 == 0) {
    print("FizzBuzz")
  } else {
    if (i % 3 == 0) {
      print("Fizz")
    } else {
      if (i % 5 == 0) { print("Buzz") } else { print(i) }
    }
  }
  i = i + 1
}`,
  },
  {
    id: 'fib',
    name: 'Fibonacci',
    blurb: 'Recursion with if as an expression',
    code: `// The last expression in a function is its return value
fn fib(n) {
  if (n < 2) n else fib(n - 1) + fib(n - 2)
}

let i = 0
while (i <= 15) {
  print(fib(i))
  i = i + 1
}`,
  },
  {
    id: 'sort',
    name: 'Bubble sort',
    blurb: 'Arrays, indexing and in-place updates',
    code: `let xs = [42, 7, 19, 3, 88, 1, 56]
let n = len(xs)
let i = 0

while (i < n) {
  let j = 0
  while (j < n - i - 1) {
    if (xs[j] > xs[j + 1]) {
      let tmp = xs[j]
      xs[j] = xs[j + 1]
      xs[j + 1] = tmp
    } else { 0 }
    j = j + 1
  }
  i = i + 1
}

print(xs)`,
  },
  {
    id: 'hof',
    name: 'Functions as values',
    blurb: 'Pass a function into another function',
    code: `fn twice(f, x) {
  f(f(x))
}

fn inc(n) { n + 1 }
fn square(n) { n * n }

print(twice(inc, 5))
print(twice(square, 3))`,
  },
  {
    id: 'triangle',
    name: 'Triangle',
    blurb: 'Nested loops building strings',
    code: `let row = 1
while (row <= 6) {
  let line = ""
  let k = 0
  while (k < row) {
    line = line + "* "
    k = k + 1
  }
  print(line)
  row = row + 1
}`,
  },
  {
    id: 'gcd',
    name: 'Euclid',
    blurb: 'Greatest common divisor, 300 BC',
    code: `fn gcd(a, b) {
  if (b == 0) a else gcd(b, a % b)
}

print(gcd(1071, 462))
print(gcd(270, 192))`,
  },
  {
    id: 'error',
    name: 'An error',
    blurb: 'What a runtime error looks like',
    code: `let ready = 1
print(ready)

// This variable was never declared with let
print(missing)`,
  },
];

/** Short snippets for the language tour. Each one runs on the real interpreter. */
export type TourItem = { id: string; title: string; text: string; code: string };

export const TOUR: TourItem[] = [
  {
    id: 'let',
    title: 'Variables need let',
    text: 'You declare a name once with let, then update it with plain assignment. Using a name that was never declared stops the program with an error, so typos fail loudly.',
    code: `let count = 10
count = count * 5
print(count)
print((5 + 5) * (20 / 2))`,
  },
  {
    id: 'if',
    title: 'if returns a value',
    text: 'Like Rust, if is an expression. It produces a value, so you can assign it straight to a variable instead of writing a branch that sets one.',
    code: `let score = 72
let grade = if (score >= 50) "pass" else "fail"
print(grade)`,
  },
  {
    id: 'fn',
    title: 'No return keyword',
    text: 'A function hands back whatever its last expression evaluates to. Each call gets its own scope, which is what makes recursion work.',
    code: `fn factorial(n) {
  if (n == 0) 1 else n * factorial(n - 1)
}
print(factorial(10))`,
  },
  {
    id: 'hof',
    title: 'Functions are values',
    text: 'A function name is just a value in the symbol table, so you can pass it to another function and call it there.',
    code: `fn apply(f, x) { f(x) }
fn double(n) { n * 2 }
print(apply(double, 21))`,
  },
  {
    id: 'arrays',
    title: 'Arrays hold anything',
    text: 'Arrays mix numbers, strings and other arrays. You can read and write by index, and len() works on both arrays and strings.',
    code: `let bag = [10, "gold", [1, 2]]
bag[0] = 50
print(bag)
print(len(bag))`,
  },
  {
    id: 'while',
    title: 'while, with real scopes',
    text: 'Variables declared inside a loop body stay inside it. Variables from outside can still be updated from within.',
    code: `let x = 5
while (x > 0) {
  let next = x - 1
  print(x)
  x = next
}
print("liftoff")`,
  },
];
