/**
 * @jest-environment node
 */

import CodeAnalyzer from '../src/core/analyzer.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('CodeAnalyzer', () => {
  let analyzer;

  beforeEach(() => {
    analyzer = new CodeAnalyzer();
  });

  test('should analyze a file', () => {
    const filePath = '../src/core/parser.js';
    const absolutePath = path.join(__dirname, filePath);

    if (fs.existsSync(absolutePath)) {
      const analysis = analyzer.analyzeFile(absolutePath);

      expect(analysis).toBeDefined();
      expect(analysis.filePath).toBe(absolutePath);
      expect(analysis.fileName).toContain('.js');
      expect(analysis.functions).toBeDefined();
      expect(analysis.classes).toBeDefined();
      expect(analysis.stats).toBeDefined();
    }
  });

  test('should throw error for non-existent file', () => {
    expect(() => {
      analyzer.analyzeFile('/non/existent/file.js');
    }).toThrow();
  });

  test('should calculate stats correctly', () => {
    const content = `
      function foo() {}
      function bar() {}
      class MyClass {
        method1() {}
        method2() {}
      }
    `;

    const ast = analyzer.parser.parseContent(content);
    const stats = analyzer.calculateStats(ast, content);

    expect(stats.totalFunctions).toBe(2);
    expect(stats.totalClasses).toBe(1);
  });

  test('should find undocumented items', () => {
    const content = `
      function documented() {
        /** JSDoc */
      }

      function undocumented() {
        // No JSDoc
      }
    `;

    const ast = analyzer.parser.parseContent(content);
    const undocumented = analyzer.findUndocumentedItems(ast, content);

    expect(undocumented.total).toBeGreaterThan(0);
  });
});
