export class Generator {
  public generate(json: any): string {
    if (typeof json === 'object' && json !== null && !Array.isArray(json)) {
      return this.generateObject(json, 'root', null, 0);
    }
    return this.generateValue(json, 0);
  }

  private generateObject(obj: any, type: string, name: string | null, level: number): string {
    const indent = '  '.repeat(level);
    let output = `${indent}${type}`;
    if (name) {
      output += ` "${name}"`;
    }
    output += ' {\n';

    for (const [key, value] of Object.entries(obj)) {
      output += `${indent}  ${key} ${this.generateValue(value, level + 1)}\n`;
    }

    output += `${indent}}`;
    return output;
  }

  private generateValue(value: any, level: number): string {
    if (typeof value === 'string') {
      return `"${value}"`;
    }
    if (typeof value === 'number' || typeof value === 'boolean') {
      return String(value);
    }
    if (Array.isArray(value)) {
      return `[${value.map(v => this.generateValue(v, level)).join(', ')}]`;
    }
    if (typeof value === 'object' && value !== null) {
      return this.generateAnonymousObject(value, level);
    }
    return 'null';
  }

  private generateAnonymousObject(obj: any, level: number): string {
    const indent = '  '.repeat(level);
    let output = '{\n';
    for (const [key, value] of Object.entries(obj)) {
      output += `${indent}  ${key} ${this.generateValue(value, level + 1)}\n`;
    }
    output += `${indent}}`;
    return output;
  }
}
