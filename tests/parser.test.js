/**
 * @jest-environment node
 */

import CodeParser from '../src/core/parser.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('CodeParser', () => {
  let parser;

  beforeEach(() => {
    parser = new CodeParser();
  });

  test('should parse JavaScript content', () => {
    const content = `
      function hello(name) {
        return 'Hello ' + name;
      }
    `;

    const ast = parser.parseContent(content);
    expect(ast).toBeDefined();
    expect(ast.type).toBe('File');
  });

  test('should extract functions from AST', () => {
    const content = `
      function add(a, b) {
        return a + b;
      }

      const multiply = (x, y) => x * y;
    `;

    const ast = parser.parseContent(content);
    const functions = parser.extractFunctions(ast, content);

    expect(functions).toHaveLength(2);
    expect(functions[0].name).toBe('add');
    expect(functions[1].name).toBe('multiply');
  });

  test('should extract classes from AST', () => {
    const content = `
      class Calculator {
        add(a, b) {
          return a + b;
        }

        subtract(a, b) {
          return a - b;
        }
      }
    `;

    const ast = parser.parseContent(content);
    const classes = parser.extractClasses(ast, content);

    expect(classes).toHaveLength(1);
    expect(classes[0].name).toBe('Calculator');
    expect(classes[0].methods).toHaveLength(2);
  });

  test('should extract comments', () => {
    const content = `
      // This is a comment
      function test() {
        /* Block comment */
      }
    `;

    const comments = parser.extractComments(content);
    expect(comments.length).toBeGreaterThan(0);
  });

  test('should extract imports', () => {
    const content = `
      import { foo } from 'module1';
      import bar from 'module2';
    `;

    const ast = parser.parseContent(content);
    const imports = parser.extractImports(ast);

    expect(imports).toHaveLength(2);
  });

  test('should extract exports', () => {
    const content = `
      export function test() {}
      export default class MyClass {}
    `;

    const ast = parser.parseContent(content);
    const exports = parser.extractExports(ast);

    expect(exports.length).toBeGreaterThan(0);
  });

  test('should handle parsing errors gracefully', () => {
    const content = 'function invalid syntax {';

    expect(() => {
      parser.parseContent(content);
    }).toThrow();
  });
});
