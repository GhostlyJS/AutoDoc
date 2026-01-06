/**
 * Example: Using Auto Doc Generator
 * 
 * This file shows different ways to use the documentation generator
 */

import DocumentationGenerator from '../src/core/generator.js';
import AIService from '../src/services/aiService.js';
import ExportService from '../src/services/exportService.js';
import config from '../src/config/index.js';

// Example 1: Generate documentation for a single file
async function example1() {
  console.log('\n=== Example 1: Single File Documentation ===\n');

  const generator = new DocumentationGenerator();
  const exportService = new ExportService();

  // Analyze file
  const doc = await generator.generateForFile('./examples/example.js');

  // Export
  const mdPath = exportService.exportMarkdown(doc, './docs/example1');
  console.log(`Markdown exported to: ${mdPath}`);
}

// Example 2: Generate documentation for entire directory
async function example2() {
  console.log('\n=== Example 2: Directory Documentation ===\n');

  const generator = new DocumentationGenerator();
  const exportService = new ExportService();

  // Analyze directory
  const docs = await generator.generateForDirectory('./src');

  // Generate index
  const index = generator.generateIndex(docs);
  const indexPath = exportService.exportIndex(index, './docs/example2');
  console.log(`Index exported to: ${indexPath}`);

  // Export all files
  for (const doc of docs) {
    const mdPath = exportService.exportMarkdown(doc, './docs/example2');
    console.log(`Exported: ${doc.analysis.fileName}`);
  }
}

// Example 3: Use AI to enrich documentation
async function example3() {
  console.log('\n=== Example 3: AI-Powered Documentation ===\n');

  const generator = new DocumentationGenerator();
  const exportService = new ExportService();

  // Check if API key is configured
  if (!config.openai.apiKey || config.openai.apiKey === 'your_api_key_here') {
    console.log('OpenAI API key not configured. Skipping AI enrichment.');
    return;
  }

  try {
    const aiService = new AIService();

    // Analyze file
    const doc = await generator.generateForFile('./examples/example.js');

    // Enrich with AI
    const enrichedDoc = await generator.enrichWithAI(doc, aiService);

    // Export
    const mdPath = exportService.exportMarkdown(enrichedDoc, './docs/example3');
    console.log(`AI-enriched documentation exported to: ${mdPath}`);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Example 4: Analyze code without exporting
async function example4() {
  console.log('\n=== Example 4: Code Analysis Only ===\n');

  const generator = new DocumentationGenerator();

  // Analyze
  const docs = await generator.generateForDirectory('./src');

  // Get summary
  const summary = generator.analyzer.generateSummary(
    docs.map((d) => d.analysis)
  );

  console.log('Project Statistics:');
  console.log(`  Files: ${summary.files}`);
  console.log(`  Functions: ${summary.functions}`);
  console.log(`  Classes: ${summary.classes}`);
  console.log(`  Documentation Rate: ${summary.documentationRate}%`);
  console.log(`  Undocumented Items: ${summary.undocumented}`);
  console.log(`  Total Lines: ${summary.totalLines}`);
}

// Run examples
async function runExamples() {
  try {
    // Uncomment to run specific examples
    // await example1();
    // await example2();
    // await example3();
    // await example4();

    console.log('\nUncomment examples in this file to run them.');
  } catch (error) {
    console.error('Error running examples:', error);
  }
}

runExamples();
