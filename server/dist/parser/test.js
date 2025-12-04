"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Lexer_1 = require("./Lexer");
const Parser_1 = require("./Parser");
const input = `
user "himanshu" {
  age 23
  active true
  skills ["js", "kotlin", "react"]
  address {
    city "Delhi"
    zip 110001
  }
}
`;
console.log('Input:', input);
try {
    const lexer = new Lexer_1.Lexer(input);
    const tokens = lexer.tokenize();
    console.log('Tokens:', JSON.stringify(tokens, null, 2));
    const parser = new Parser_1.Parser(tokens);
    const ast = parser.parse();
    console.log('AST:', JSON.stringify(ast, null, 2));
    const { Generator } = require('./Generator');
    const generator = new Generator();
    const toon = generator.generate(ast); // Generating from AST might need adjustment if generate expects plain JSON
    // My Generator expects plain JSON object, but AST is also an object.
    // However, AST has `type`, `body` etc.
    // If I want to regenerate the original TOON from AST, I need a specific AST-to-TOON generator or convert AST to plain JSON first.
    // The requirement said: "Convert AST -> standard JavaScript object -> JSON".
    // So let's convert AST to plain object first.
    // Wait, the AST *is* the structure.
    // `user "himanshu" { ... }` -> AST has `className: "user"`, `name: "himanshu"`, `properties: { ... }`.
    // If I pass AST to Generator, it will generate `Program { body [...] }`.
    // That's not the original TOON.
    // Let's test Generator with a plain object to see if it produces TOON-like syntax.
    const plainObj = {
        user: "himanshu",
        age: 23,
        skills: ["js", "react"]
    };
    console.log('Generated TOON from plain object:', generator.generate(plainObj));
}
catch (e) {
    console.error('Error:', e);
}
