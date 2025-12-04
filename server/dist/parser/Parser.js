"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Parser = void 0;
const types_1 = require("./types");
class Parser {
    constructor(tokens) {
        this.position = 0;
        this.tokens = tokens;
    }
    parse() {
        const program = {
            type: 'Program',
            body: []
        };
        while (this.position < this.tokens.length) {
            if (this.peek().type === types_1.TokenType.EOF)
                break;
            program.body.push(this.parseObject());
        }
        return program;
    }
    parseObject() {
        const typeToken = this.consume(types_1.TokenType.IDENTIFIER);
        let name = null;
        if (this.peek().type === types_1.TokenType.STRING) {
            name = this.consume(types_1.TokenType.STRING).value;
        }
        this.consume(types_1.TokenType.LBRACE);
        const properties = {};
        while (this.peek().type !== types_1.TokenType.RBRACE && this.peek().type !== types_1.TokenType.EOF) {
            const prop = this.parseProperty();
            properties[prop.key] = prop.value;
        }
        this.consume(types_1.TokenType.RBRACE);
        return {
            type: 'Object',
            className: typeToken.value,
            name,
            properties
        };
    }
    parseProperty() {
        const keyToken = this.consume(types_1.TokenType.IDENTIFIER);
        const value = this.parseValue();
        return { key: keyToken.value, value };
    }
    parseValue() {
        const token = this.peek();
        if (token.type === types_1.TokenType.STRING) {
            return this.consume(types_1.TokenType.STRING).value;
        }
        if (token.type === types_1.TokenType.NUMBER) {
            return Number(this.consume(types_1.TokenType.NUMBER).value);
        }
        if (token.type === types_1.TokenType.BOOLEAN) {
            return this.consume(types_1.TokenType.BOOLEAN).value === 'true';
        }
        if (token.type === types_1.TokenType.LBRACKET) {
            return this.parseList();
        }
        if (token.type === types_1.TokenType.LBRACE) {
            return this.parseAnonymousObject();
        }
        if (token.type === types_1.TokenType.IDENTIFIER) {
            // Nested typed object
            return this.parseObject();
        }
        throw new Error(`Unexpected token ${token.type} at ${token.line}:${token.column}`);
    }
    parseList() {
        this.consume(types_1.TokenType.LBRACKET);
        const list = [];
        if (this.peek().type !== types_1.TokenType.RBRACKET) {
            list.push(this.parseValue());
            while (this.peek().type === types_1.TokenType.COMMA) {
                this.consume(types_1.TokenType.COMMA);
                list.push(this.parseValue());
            }
        }
        this.consume(types_1.TokenType.RBRACKET);
        return list;
    }
    parseAnonymousObject() {
        this.consume(types_1.TokenType.LBRACE);
        const properties = {};
        while (this.peek().type !== types_1.TokenType.RBRACE && this.peek().type !== types_1.TokenType.EOF) {
            const prop = this.parseProperty();
            properties[prop.key] = prop.value;
        }
        this.consume(types_1.TokenType.RBRACE);
        return properties;
    }
    consume(type) {
        if (this.peek().type === type) {
            const token = this.tokens[this.position];
            this.position++;
            return token;
        }
        throw new Error(`Expected ${type} but found ${this.peek().type} at ${this.peek().line}:${this.peek().column}`);
    }
    peek() {
        if (this.position >= this.tokens.length) {
            return { type: types_1.TokenType.EOF, value: '', line: 0, column: 0 };
        }
        return this.tokens[this.position];
    }
}
exports.Parser = Parser;
