export type Milestone = {
  date: string;
  day: string;
  title: string;
  text: string;
  code: string;
  color: 'kw' | 'id' | 'num' | 'str' | 'op';
};

/** Dates and events come from the project's git history. */
export const MILESTONES: Milestone[] = [
  {
    date: 'May 10',
    day: 'Day 1',
    title: 'The first token',
    text: 'A token.h header and a lexer that could recognise numbers, identifiers and the word let. By the evening there was a parser to feed them into.',
    code: `let x = 5
→ TOKEN_LET  TOKEN_IDENTIFIER
  TOKEN_EQUAL  TOKEN_NUMBER`,
    color: 'kw',
  },
  {
    date: 'May 11',
    day: 'Day 2',
    title: 'Arithmetic that knows PEMDAS',
    text: 'A recursive descent parser, one function per precedence level. Multiplication binds tighter than addition because term() sits below expression().',
    code: `expression → term (('+' | '-') term)*
term       → factor (('*' | '/') factor)*
factor     → NUMBER | IDENT | '(' expression ')'`,
    color: 'op',
  },
  {
    date: 'May 12 to 13',
    day: 'Days 3 to 4',
    title: 'Decisions, then functions',
    text: 'Comparisons and logic operators, then if/else as an expression. Supporting functions forced a real Value type, because a variable could now hold something other than an int.',
    code: `let status = if (score > 50) 1 else 0

fn multiply(a, b) { a * b }`,
    color: 'num',
  },
  {
    date: 'May 14',
    day: 'Day 5',
    title: 'Turing complete, and in the browser',
    text: 'Function calls with lexical scope, while loops, print and comments all landed on the same day. Then Emscripten compiled the C to WebAssembly and the first playground went up. Local scopes moved to the heap after recursion overflowed the stack.',
    code: `let x = 3
while (x > 0) {
  print(x)
  x = x - 1
}`,
    color: 'str',
  },
  {
    date: 'May 16 to 17',
    day: 'Days 7 to 8',
    title: 'Strings and arrays',
    text: 'String literals, nested arrays, indexing, in-place assignment, len(), modulo and string concatenation. Deep recursion in WASM blew the stack again, so argument arrays went to the heap and the stack grew to 512 KB.',
    code: `let bag = [10, "gold", [1, 2]]
bag[0] = 50
print(len(bag))  // 3`,
    color: 'id',
  },
  {
    date: 'May 20',
    day: 'Day 11',
    title: 'Toward a virtual machine',
    text: 'Walking the tree works, but it is slow and hides how real runtimes behave. A tagged-union Value and a Chunk of bytecode with a constant pool were the first pieces of a stack-based VM.',
    code: `typedef enum {
  OP_CONSTANT, OP_ADD, OP_MULTIPLY,
  OP_JUMP_IF_FALSE, OP_RETURN, ...
} OpCode;`,
    color: 'op',
  },
  {
    date: 'Jul 11',
    day: 'Day 63',
    title: 'Starting over, in C++',
    text: 'A design spec and a fifteen-step plan to rebuild the whole interpreter in C++, written from memory. If I can rebuild it without looking, I understood it.',
    code: `scaffold → errors → Value → Lexer
→ AST → Environment → Parser
→ Evaluator → builtins → CLI`,
    color: 'kw',
  },
];

export const COMMITS = [
  'Made lexer, token headers and number, let, identifier Token',
  'Added parser',
  'Built basic arithmetic parser',
  'Variable statement support added',
  'Added logical and comparison operators support',
  'Added if else support',
  'implement function definition support by introducing Value type',
  'implement function call AST nodes and lexical scoping',
  'implement web assembly bridge for NFA execution',
  'move local scope to heap to prevent stack overflow',
  'add support for single-line comments in lexer',
  'add while loop support, variable updates, and print built-in function',
  'implement string literal support across the AST, lexer, parser, and runtime',
  'implement support for array data structures',
  'implement recursive value printing to support nested arrays',
  'implement array indexing assignment and add builtin len function',
  'add modulo operator support and string concatenation',
  'move argument array to heap to prevent WASM stack overflow',
  'implement tagged union Value system and foundational Chunk infrastructure for VM',
  'add design spec for C++ interpreter rebuild',
];
