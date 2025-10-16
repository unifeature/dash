#!/usr/bin/env node
const Lisp = require("./lisp.js");
const { parseArgs } = require('node:util');
const { readFileSync, writeFileSync } = require('fs');

const options = {
    "debug": {
        type: "boolean",
        short: "d",
    },
    "output": {
        type: "string",
        short: "o"
    },
};

function main(args) {
    let result;

    try {
        const {
            values,
            positionals,
        } = parseArgs({
            args,
            options,
            allowPositionals: true
        });

        result = {
            options: values,
            positionals: positionals
        };

    } catch (err) {
        console.error("ERROR:", err.message);
        console.log("USAGE: dash [options] <file>");
        console.log("");
        console.log("Options:");
        console.log("  -d, --debug       Enable debug mode");
        console.log("  -o, --output      Specify output file");
        console.log("");
        process.exit(1);
    }

    if (result.positionals.length === 0) {
        console.error("ERROR: No input file specified.");
        process.exit(1);
    }

    let input;
    try {
        input = readFileSync(result.positionals[0], "utf-8");
    } catch (err) {
        console.error("ERROR: Unable to read file:", err.message);
        process.exit(1);
    }

    try {
        const output = Lisp.evaluate(input);
        if (result.options.output) {
            writeFileSync(result.options.output, output.toString(), "utf-8");
        } else {
            console.log(output);
        }
        process.exit(0);
    } catch (err) {
        console.error("ERROR: Evaluation failed:", err.message);
        if (result.options.debug) {
            console.error(err.stack);
        }
        process.exit(1);
    }
}

main(Array.from(process.argv).slice(2));