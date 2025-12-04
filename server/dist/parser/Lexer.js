"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Lexer = void 0;
const types_1 = require("./types");
class Lexer {
    constructor(input) {
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.input = input;
    }
    tokenize() {
        const tokens = [];
        let token = this.nextToken();
        while (token.type !== types_1.TokenType.EOF) {
            tokens.push(token);
            token = this.nextToken();
        }
        return tokens;
    }
    nextToken() {
        this.skipWhitespace();
        if (this.position >= this.input.length) {
            return this.createToken(types_1.TokenType.EOF, '');
        }
        const char = this.input[this.position];
        if (char === '{')
            return this.advanceToken(types_1.TokenType.LBRACE, '{');
        if (char === '}')
            return this.advanceToken(types_1.TokenType.RBRACE, '}');
        if (char === '[')
            return this.advanceToken(types_1.TokenType.LBRACKET, '[');
        if (char === ']')
            return this.advanceToken(types_1.TokenType.RBRACKET, ']');
        if (char === ',')
            return this.advanceToken(types_1.TokenType.COMMA, ',');
        if (char === '"')
            return this.readString();
        if (this.isDigit(char))
            return this.readNumber();
        if (this.isAlpha(char))
            return this.readIdentifier();
        throw new Error(`Unexpected character '${char}' at ${this.line}:${this.column}`);
    }
    advanceToken(type, value) {
        const token = this.createToken(type, value);
        this.position++;
        this.column++;
        return token;
    }
    readString() {
        let value = '';
        this.position++; // Skip opening quote
        this.column++;
        while (this.position < this.input.length && this.input[this.position] !== '"') {
            value += this.input[this.position];
            this.position++;
            this.column++;
        }
        if (this.position >= this.input.length) {
            throw new Error('Unterminated string');
        }
        this.position++; // Skip closing quote
        this.column++;
        return this.createToken(types_1.TokenType.STRING, value);
    }
    readNumber() {
        let value = '';
        while (this.position < this.input.length && (this.isDigit(this.input[this.position]) || this.input[this.position] === '.')) {
            value += this.input[this.position];
            this.position++;
            this.column++;
        }
        return this.createToken(types_1.TokenType.NUMBER, value);
    }
    readIdentifier() {
        let value = '';
        while (this.position < this.input.length && (this.isAlphaNumeric(this.input[this.position]))) {
            value += this.input[this.position];
            this.position++;
            this.column++;
        }
        if (value === 'true' || value === 'false') {
            return this.createToken(types_1.TokenType.BOOLEAN, value);
        }
        return this.createToken(types_1.TokenType.IDENTIFIER, value);
    }
    skipWhitespace() {
        while (this.position < this.input.length) {
            const char = this.input[this.position];
            if (char === ' ' || char === '\t') {
                this.position++;
                this.column++;
            }
            else if (char === '\n') {
                this.position++;
                this.line++;
                this.column = 1;
            }
            else if (char === '\r') {
                this.position++;
            }
            else {
                break;
            }
        }
    }
    isDigit(char) {
        return /[0-9]/.test(char);
    }
    isAlpha(char) {
        return /[a-zA-Z_]/.test(char);
    }
    isAlphaNumeric(char) {
        return /[a-zA-Z0-9_]/.test(char);
    }
    createToken(type, value) {
        return { type, value, line: this.line, column: this.column };
    }
}
exports.Lexer = Lexer;
