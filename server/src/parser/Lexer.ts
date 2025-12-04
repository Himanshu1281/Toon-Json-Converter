import { Token, TokenType } from './types';

export class Lexer {
  private input: string;
  private position: number = 0;
  private line: number = 1;
  private column: number = 1;

  constructor(input: string) {
    this.input = input;
  }

  public tokenize(): Token[] {
    const tokens: Token[] = [];
    let token = this.nextToken();
    while (token.type !== TokenType.EOF) {
      tokens.push(token);
      token = this.nextToken();
    }
    return tokens;
  }

  private nextToken(): Token {
    this.skipWhitespace();

    if (this.position >= this.input.length) {
      return this.createToken(TokenType.EOF, '');
    }

    const char = this.input[this.position];

    if (char === '{') return this.advanceToken(TokenType.LBRACE, '{');
    if (char === '}') return this.advanceToken(TokenType.RBRACE, '}');
    if (char === '[') return this.advanceToken(TokenType.LBRACKET, '[');
    if (char === ']') return this.advanceToken(TokenType.RBRACKET, ']');
    if (char === ',') return this.advanceToken(TokenType.COMMA, ',');

    if (char === '"') return this.readString();
    if (this.isDigit(char)) return this.readNumber();
    if (this.isAlpha(char)) return this.readIdentifier();

    throw new Error(`Unexpected character '${char}' at ${this.line}:${this.column}`);
  }

  private advanceToken(type: TokenType, value: string): Token {
    const token = this.createToken(type, value);
    this.position++;
    this.column++;
    return token;
  }

  private readString(): Token {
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
    return this.createToken(TokenType.STRING, value);
  }

  private readNumber(): Token {
    let value = '';
    while (this.position < this.input.length && (this.isDigit(this.input[this.position]) || this.input[this.position] === '.')) {
      value += this.input[this.position];
      this.position++;
      this.column++;
    }
    return this.createToken(TokenType.NUMBER, value);
  }

  private readIdentifier(): Token {
    let value = '';
    while (this.position < this.input.length && (this.isAlphaNumeric(this.input[this.position]))) {
      value += this.input[this.position];
      this.position++;
      this.column++;
    }

    if (value === 'true' || value === 'false') {
      return this.createToken(TokenType.BOOLEAN, value);
    }

    return this.createToken(TokenType.IDENTIFIER, value);
  }

  private skipWhitespace() {
    while (this.position < this.input.length) {
      const char = this.input[this.position];
      if (char === ' ' || char === '\t') {
        this.position++;
        this.column++;
      } else if (char === '\n') {
        this.position++;
        this.line++;
        this.column = 1;
      } else if (char === '\r') {
        this.position++;
      } else {
        break;
      }
    }
  }

  private isDigit(char: string): boolean {
    return /[0-9]/.test(char);
  }

  private isAlpha(char: string): boolean {
    return /[a-zA-Z_]/.test(char);
  }

  private isAlphaNumeric(char: string): boolean {
    return /[a-zA-Z0-9_]/.test(char);
  }

  private createToken(type: TokenType, value: string): Token {
    return { type, value, line: this.line, column: this.column };
  }
}
