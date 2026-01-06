#!/usr/bin/env node

import DocumentationGenerator from './core/generator.js';
import AIService from './services/aiService.js';
import ExportService from './services/exportService.js';
import config from './config/index.js';

/**
 * Main entry point for Auto Doc Generator
 */
async function main() {
  try {
    console.log('\n[Auto Doc Generator - Main]');
    console.log('='.repeat(50));

    // Example: Generate documentation for a sample file
    const generator = new DocumentationGenerator();
    const exportService = new ExportService();

    // Analyze a file
    const filePath = './src/core/parser.js';
    console.log(`\nAnalyzing: ${filePath}`);

    const doc = await generator.generateForFile(filePath);
    
    console.log('\n[Analysis Results]');
    console.log(`  Functions: ${doc.documentation.functions.length}`);
    console.log(`  Classes: ${doc.documentation.classes.length}`);
    console.log(`  Documentation rate: ${doc.analysis.stats.documentationRate}%`);
    console.log(`  Undocumented items: ${doc.analysis.undocumented.total}`);

    // Try to enrich with AI if API key is available
    if (config.openai.apiKey && config.openai.apiKey !== 'your_api_key_here') {
      console.log('\n[AI Enrichment]');
      try {
        const aiService = new AIService();
        const enrichedDoc = await generator.enrichWithAI(doc, aiService);
        console.log('Documentation enriched with AI');
      } catch (error) {
        console.warn(`AI enrichment skipped: ${error.message}`);
      }
    }

    // Export
    console.log('\n[Export]');
    const outputDir = config.export.outputDir;
    
    const mdPath = exportService.exportMarkdown(doc, outputDir);
    console.log(`  Markdown: ${mdPath}`);

    const htmlPath = exportService.exportHTML(doc, outputDir);
    console.log(`  HTML: ${htmlPath}`);

    try {
      const pdfPath = await exportService.exportPDF(doc, outputDir);
      console.log(`  PDF: ${pdfPath}`);
    } catch (error) {
      console.warn(`  PDF export failed: ${error.message}`);
    }

    console.log('\n[Success] Documentation generated!');
    console.log(`Output directory: ${outputDir}\n`);

  } catch (error) {
    console.error('\n[Error]', error.message);
    process.exit(1);
  }
}

// Run main if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { DocumentationGenerator, AIService, ExportService };
