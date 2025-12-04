import { Token, TokenType, ASTNode } from './types';

export class Parser {
  private tokens: Token[];
  private position: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  public parse(): ASTNode {
    const program: ASTNode = {
      type: 'Program',
      body: []
    };

    while (this.position < this.tokens.length) {
      if (this.peek().type === TokenType.EOF) break;
      program.body.push(this.parseObject());
    }

    return program;
  }

  private parseObject(): ASTNode {
    const typeToken = this.consume(TokenType.IDENTIFIER);
    let name = null;

    if (this.peek().type === TokenType.STRING) {
      name = this.consume(TokenType.STRING).value;
    }

    this.consume(TokenType.LBRACE);

    const properties: any = {};
    while (this.peek().type !== TokenType.RBRACE && this.peek().type !== TokenType.EOF) {
      const prop = this.parseProperty();
      properties[prop.key] = prop.value;
    }

    this.consume(TokenType.RBRACE);

    return {
      type: 'Object',
      className: typeToken.value,
      name,
      properties
    };
  }

  private parseProperty(): { key: string, value: any } {
    const keyToken = this.consume(TokenType.IDENTIFIER);
    const value = this.parseValue();
    return { key: keyToken.value, value };
  }

  private parseValue(): any {
    const token = this.peek();

    if (token.type === TokenType.STRING) {
      return this.consume(TokenType.STRING).value;
    }
    if (token.type === TokenType.NUMBER) {
      return Number(this.consume(TokenType.NUMBER).value);
    }
    if (token.type === TokenType.BOOLEAN) {
      return this.consume(TokenType.BOOLEAN).value === 'true';
    }
    if (token.type === TokenType.LBRACKET) {
      return this.parseList();
    }
    if (token.type === TokenType.LBRACE) {
        return this.parseAnonymousObject();
    }
    if (token.type === TokenType.IDENTIFIER) {
        // Nested typed object
        return this.parseObject();
    }
    
    throw new Error(`Unexpected token ${token.type} at ${token.line}:${token.column}`);
  }

  private parseList(): any[] {
    this.consume(TokenType.LBRACKET);
    const list: any[] = [];

    if (this.peek().type !== TokenType.RBRACKET) {
      list.push(this.parseValue());
      while (this.peek().type === TokenType.COMMA) {
        this.consume(TokenType.COMMA);
        list.push(this.parseValue());
      }
    }

    this.consume(TokenType.RBRACKET);
    return list;
  }

  private parseAnonymousObject(): any {
      this.consume(TokenType.LBRACE);
      const properties: any = {};
      while (this.peek().type !== TokenType.RBRACE && this.peek().type !== TokenType.EOF) {
          const prop = this.parseProperty();
          properties[prop.key] = prop.value;
      }
      this.consume(TokenType.RBRACE);
      return properties;
  }

  private consume(type: TokenType): Token {
    if (this.peek().type === type) {
      const token = this.tokens[this.position];
      this.position++;
      return token;
    }
    throw new Error(`Expected ${type} but found ${this.peek().type} at ${this.peek().line}:${this.peek().column}`);
  }

  private peek(): Token {
    if (this.position >= this.tokens.length) {
      return { type: TokenType.EOF, value: '', line: 0, column: 0 };
    }
    return this.tokens[this.position];
  }
}
