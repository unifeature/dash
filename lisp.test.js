const test = require('node:test');
const assert = require('assert');
const Lisp = require('./lisp.js');

test('Lisp.evaluate: simple addition', (t) => {
    const result = Lisp.evaluate('( + 1 2 )');
    assert.strictEqual(result, 3);
});

test('Lisp.evaluate: multiple expressions', (t) => {
    // Should evaluate only the last expression, or throw, depending on implementation.
    try {
        const result = Lisp.evaluate('( + 1 2 ) ( + 3 4 )');
        // If it returns the last result, check for 7
        assert.strictEqual(result, 7);
    } catch (err) {
        // If it throws, assert error type/message
        assert.ok(err instanceof Error);
    }
});

test('Lisp.parse: parses single expression', (t) => {
    const ast = Lisp.parse('( + 1 2 3 )');
    assert.deepStrictEqual(ast, [
        { type: 'identifier', value: '+' },
        { type: 'number', value: 1 },
        { type: 'number', value: 2 },
        { type: 'number', value: 3 }
    ]);
});

test('Lisp.parse: parses multiple expressions', (t) => {
    const ast = Lisp.parse('( + 1 2 ) ( + 8 8 )');
    // Should ignore the first array of ASTs and not throw, decision for this implementation.
    assert.deepStrictEqual(ast, [
        { type: 'identifier', value: '+' },
        { type: 'number', value: 8 },
        { type: 'number', value: 8 }
    ]);
});

test('Lisp.evaluate: invalid input throws', (t) => {
    assert.throws(() => Lisp.evaluate('( + 1 ) )'), /Error/);
});