const _ = require("lodash");

/**
 * Fundamental building blocks.
 */
const StandardLibrary = {
	"=": function (a, b) {
		return _.isEqual(a, b);
	},
	"+": function (...args) {
		if (args.length < 2) throw new Error("Addition requires at least two arguments");
		return _.sum(args);
	},
	"-": function (...args) {
		if (args.length < 2) return -1 * args[0];
		else return _.subtract(args[0], args[1]);
	},
	"*": function (...args) {
		return args.reduce((acc, curr) => acc * curr, 1);
	},
	"/": function (...args) {
		if (args.length < 2) throw new Error("Division requires at least two arguments");
		else return _.divide(args[0], args[1]);
	},
	str: function (...args) {
		return args.map(x => x.toString()).join(" ");
	},
	assert: function (condition, message = "Assertion failed") {
		if (!condition) throw new Error(message);
		return true;
	},
	print: function (...args) {
		console.log(...args);
		return null;
	},
	list: function (...args) {
		return args;
	},
	"Boolean": function (...args) {
		return Boolean;
	},
	"Number": function (...args) {
		return Number;
	},
	"String": function (...args) {
		return String;
	},
};

/**
 * Extends StandardLibrary using lodash functions, mapping 
 * Lodash naming (camelCase) to kebab-case.
 */
Object.keys(_).forEach(name => {
	StandardLibrary[_.kebabCase(name)] = _[name];
});

/**
 * Context class defines a scope for variables and maintains a
 * reference to a parent scope for nested evaluations.
 */
class Context {
	constructor(scope, parent = undefined) {
		this.scope = scope;
		this.parent = parent;
	}

	get(identifier) {
		if (identifier in this.scope) {
			return this.scope[identifier];
		} else if (this.parent !== undefined) {
			return this.parent.get(identifier);
		} else {
			throw new Error(`Identifier "${identifier}" not found in scope.`);
		}
	}
}

/**
 * Special forms in Lisp, like control structures or defining
 * functions.
 */
const special = {
	let: function (input, context) {
		const letContext = input[1].reduce((acc, x) => {
			acc.scope[x[0].value] = interpret(x[1], context);
			return acc;
		}, new Context({}, context));

		return interpret(input[2], letContext);
	},

	lambda: function (input, context) {
		return function (...args) {
			const lambdaScope = input[1].reduce((acc, x, i) => {
				acc[x.value] = args[i];
				return acc;
			}, {});

			return interpret(input[2], new Context(lambdaScope, context));
		}
	},

	if: function (input, context) {
		return interpret(input[1], context)
			? interpret(input[2], context)
			: interpret(input[3], context);
	}
}

/**
 * Processes a list of expressions, handling special forms
 * and function application.
 */
function interpretList(input, context) {
	if (input.length > 0 && input[0].value in special) {
		return special[input[0].value](input, context);
	} else {
		const list = input.map(x => interpret(x, context))
		if (list[0] instanceof Function) {
			return list[0](...list.slice(1));
		} else {
			return list;
		}
	}
}

/**
 * Main interpret function that parses and evaluates expressions.
 */
function interpret(input, context = undefined) {
	if (context === undefined) {
		return interpret(input, new Context(StandardLibrary));
	} else if (input instanceof Array) {
		return interpretList(input, context);
	} else if (input.type === "identifier") {
		return context.get(input.value);
	} else if (input.type === "number" || input.type === "string") {
		return input.value;
	}
}

/**
 * Categorizes a string input into a Token.
 */
function categorize(input) {
	if (!isNaN(parseFloat(input))) {
		return { type: "number", value: parseFloat(input) };
	} else if (input[0] === '"' && input.slice(-1) === '"') {
		return { type: "string", value: input.slice(1, -1) };
	} else {
		return { type: "identifier", value: input };
	}
}

/**
 * Converts a flat array of strings into a nested structure 
 * based on parentheses.
 *
 * @example
 * parenthesize([
		'(', '+',
		'1', '"foo"',
		'(', 'bar',
		'2', '3',
		')', ')'
	]) === [
		{ type: 'identifier', value: '+' },
		{ type: 'number', value: 1 },
		{ type: 'string', value: 'foo' },
		[
			{ type: 'identifier', value: 'bar' },
			{ type: 'number', value: 2 },
			{ type: 'number', value: 3 }
		]
	]
 */
function parenthesize(input, list = undefined) {
	if (list === undefined) {
		return parenthesize(input, []);
	} else {
		const token = input.shift();
		if (token === undefined) {
			return list.pop();
		} else if (token === "(") {
			list.push(parenthesize(input, []));
			return parenthesize(input, list);
		} else if (token === ")") {
			return list;
		} else {
			return parenthesize(input, list.concat(categorize(token)));
		}
	}
}

/**
 * Tokenizes a string input into an array of strings divided 
 * by logical Lisp components.
 *
 * @example
 * tokenize('(+ 1 2 3)') === [ '(', '+', '1', '2', '3', ')' ]
 * tokenize('(+ "foo" 2 3)') === [ '(', '+', '"foo"', '2', '3', ')' ]
 * tokenize('(+ 1 "foo" (bar 2 3))') === [
		'(', '+',
		'1', '"foo"',
		'(', 'bar',
		'2', '3',
		')', ')'
	]
 */
function tokenize(input) {
	return input
		.split('"')
		.map((x, i) => {
			if (i % 2 === 0) {
				// not in string
				return x.replace(/\(/g, " ( ").replace(/\)/g, " ) ")
			} else {
				// in string
				return x.replace(/ /g, "!whitespace!")
			}
		})
		.join('"')
		.trim()
		.split(/\s+/)
		.map(x => x.replace(/!whitespace!/g, " "));
}

/**
 * Converts a string into a structured Lisp expression by tokenizing and then parenthesizing it.
 * @example
 * parse('(+ 1 2 3)') === parenthesize(tokenize(input))
 */
function parse(input) {
	try {
		return parenthesize(tokenize(input));
	} catch (err) {
		throw new Error("Parsing error: " + err.message);
	}
}

/**  
 Responsible for evaluation using a library and a scope.
 */
function evaluate(input, library = StandardLibrary) {
	const tokens = parse(input);
	return interpret(tokens, new Context(library));
}

module.exports = {
	tokenize,
	parenthesize,
	parse,
	interpret,
	evaluate
};

// const input = `
// (+ 2) (+ 8 8)
// `.trim();
// console.log(tokenize(input));
// console.log(parse(input));
// console.log(evaluate(input));