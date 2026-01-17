# Writing code

When writing code, please follow these guidelines:

- Get rid of unused methods
- Get rid of unused parameters
- DON'T define named functions inside other functions to be used as utility functions; instead, define them outside the
  function scope. If working within a class, define them as private methods.
- Prefer `const` over `let` and `let` over `var`
- Prefer arrow functions over named functions
- Use early returns to avoid deep nesting
- Use `Array.prototype.map`, `Array.prototype.filter`, and `Array.prototype.reduce` instead of loops where possible
- Use template literals instead of string concatenation
- Use object destructuring where possible
- Use default parameters instead of checking for `undefined` values
- Use `async/await` instead of `.then()` and `.catch()`
- Use `try/catch` blocks for error handling in async functions
- Use `===` and `!==` instead of `==` and `!=`
- Use `for...of` loops instead of traditional `for` loops when iterating over

# Testing

- You can run all tests using the `bun test` command.
- A test will be picked up if it is called `*.test.*`
- You can run a single test file using `bun test path/to/file.test.*`, e.g. `bun test src/utils/math.test.ts`

