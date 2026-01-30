/**
 * Returns the nth Fibonacci number (0-indexed).
 * fib(0) = 0, fib(1) = 1, fib(n) = fib(n-1) + fib(n-2)
 */
function fib(n) {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  let a = 0,
    b = 1;
  for (let i = 2; i <= n; i++) {
    const next = a + b;
    a = b;
    b = next;
  }
  return b;
}

/**
 * Yields the first N Fibonacci numbers.
 */
function* fibSequence(count) {
  let a = 0,
    b = 1;
  for (let i = 0; i < count; i++) {
    yield a;
    [a, b] = [b, a + b];
  }
}

// Run with: node code/fib.js [n]
const n = parseInt(process.argv[2] ?? "10", 10) || 10;
console.log(`First ${n} Fibonacci numbers:`);
console.log([...fibSequence(n)].join(", "));
console.log(`fib(${n}) = ${fib(n)}`);
