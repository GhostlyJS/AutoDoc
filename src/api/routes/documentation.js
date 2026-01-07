import express from 'express';
import fs from 'fs';
import path from 'path';
import DocumentationGenerator from '../../core/generator.js';
import AIService from '../../services/aiService.js';
import ExportService from '../../services/exportService.js';

const router = express.Router();

/**
 * Documentation API root endpoint
 * GET /api/documentation
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Auto Doc Generator API',
    version: '1.0.0',
    endpoints: {
      generate: 'POST /api/documentation/generate - Générer la documentation',
      analyze: 'POST /api/documentation/analyze - Analyser le code',
      stats: 'GET /api/documentation/stats - Obtenir les statistiques',
    },
    docs: 'http://localhost:3000/api-docs',
  });
});

/**
 * Generate documentation for a file
 * POST /api/documentation/generate
 */
router.post('/generate', async (req, res, next) => {
  try {
    const { filePath, formats = ['markdown'], useAI = false, outputDir } = req.body;

    if (!filePath) {
      return res.status(400).json({
        error: 'Missing filePath parameter',
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: 'File not found',
        filePath,
      });
    }

    const generator = new DocumentationGenerator();
    const doc = await generator.generateForFile(filePath);

    // Enrich with AI if requested
    if (useAI) {
      try {
        const aiService = new AIService();
        doc = await generator.enrichWithAI(doc, aiService);
      } catch (error) {
        console.warn('AI enrichment failed:', error.message);
      }
    }

    // Export if output directory is specified
    if (outputDir) {
      const exportService = new ExportService();
      const results = {};

      for (const format of formats) {
        try {
          if (format === 'markdown') {
            results.markdown = exportService.exportMarkdown(doc, outputDir);
          } else if (format === 'html') {
            results.html = exportService.exportHTML(doc, outputDir);
          } else if (format === 'pdf') {
            results.pdf = await exportService.exportPDF(doc, outputDir);
          }
        } catch (error) {
          console.error(`Export to ${format} failed:`, error.message);
        }
      }

      return res.json({
        success: true,
        documentation: doc.documentation,
        exports: results,
      });
    }

    res.json({
      success: true,
      documentation: doc.documentation,
    });

  } catch (error) {
    next(error);
  }
});

/**
 * Analyze a file without generating documentation
 * POST /api/documentation/analyze
 */
router.post('/analyze', async (req, res, next) => {
  try {
    const { filePath } = req.body;

    if (!filePath) {
      return res.status(400).json({
        error: 'Missing filePath parameter',
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: 'File not found',
        filePath,
      });
    }

    const generator = new DocumentationGenerator();
    const result = await generator.generateForFile(filePath);

    res.json({
      success: true,
      analysis: result.analysis,
      stats: result.analysis.stats,
    });

  } catch (error) {
    next(error);
  }
});

/**
 * Generate documentation for a directory
 * POST /api/documentation/generate-directory
 */
router.post('/generate-directory', async (req, res, next) => {
  try {
    const { dirPath, formats = ['markdown'], useAI = false, outputDir } = req.body;

    if (!dirPath) {
      return res.status(400).json({
        error: 'Missing dirPath parameter',
      });
    }

    if (!fs.existsSync(dirPath)) {
      return res.status(404).json({
        error: 'Directory not found',
        dirPath,
      });
    }

    const generator = new DocumentationGenerator();
    let docs = await generator.generateForDirectory(dirPath);

    // Enrich with AI if requested
    if (useAI) {
      try {
        const aiService = new AIService();
        for (let i = 0; i < docs.length; i++) {
          docs[i] = await generator.enrichWithAI(docs[i], aiService);
        }
      } catch (error) {
        console.warn('AI enrichment failed:', error.message);
      }
    }

    // Generate summary
    const summary = generator.analyzer.generateSummary(
      docs.map((d) => d.analysis)
    );

    // Export if output directory is specified
    if (outputDir) {
      const exportService = new ExportService();
      const index = generator.generateIndex(docs);
      const indexPath = exportService.exportIndex(index, outputDir);

      return res.json({
        success: true,
        filesProcessed: docs.length,
        summary,
        indexPath,
      });
    }

    res.json({
      success: true,
      filesProcessed: docs.length,
      summary,
      files: docs.map((d) => ({
        file: d.analysis.fileName,
        path: d.analysis.filePath,
        functions: d.documentation.functions.length,
        classes: d.documentation.classes.length,
      })),
    });

  } catch (error) {
    next(error);
  }
});

/**
 * Get documentation statistics
 * GET /api/documentation/stats
 */
router.get('/stats', async (req, res, next) => {
  try {
    const { filePath, dirPath } = req.query;

    if (!filePath && !dirPath) {
      return res.status(400).json({
        error: 'Missing filePath or dirPath parameter',
      });
    }

    const generator = new DocumentationGenerator();
    let analyses = [];

    if (filePath) {
      const result = await generator.generateForFile(filePath);
      analyses.push(result.analysis);
    } else if (dirPath) {
      const results = await generator.generateForDirectory(dirPath);
      analyses = results.map((r) => r.analysis);
    }

    const summary = generator.analyzer.generateSummary(analyses);

    res.json({
      success: true,
      summary,
    });

  } catch (error) {
    next(error);
  }
});

export default router;
