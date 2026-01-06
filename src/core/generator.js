import CodeAnalyzer from './analyzer.js';
import config from '../config/index.js';

/**
 * Générateur de documentation
 * Combine l'analyse du code avec la génération de documentation
 */
class DocumentationGenerator {
  constructor() {
    this.analyzer = new CodeAnalyzer();
  }

  /**
   * Génère la documentation pour un fichier
   * @param {string} filePath - Chemin du fichier
   * @param {Object} options - Options de génération
   * @returns {Object} Documentation générée
   */
  async generateForFile(filePath, options = {}) {
    const analysis = this.analyzer.analyzeFile(filePath);
    
    return {
      analysis,
      documentation: {
        functions: this.buildFunctionDocs(analysis.functions),
        classes: this.buildClassDocs(analysis.classes),
        imports: analysis.imports,
        exports: analysis.exports,
        metadata: {
          generatedAt: new Date().toISOString(),
          file: analysis.filePath,
          language: analysis.language,
          stats: analysis.stats,
        },
      },
    };
  }

  /**
   * Génère la documentation pour un répertoire
   * @param {string} dirPath - Chemin du répertoire
   * @param {Object} options - Options de génération
   * @returns {Array} Documentations générées
   */
  async generateForDirectory(dirPath, options = {}) {
    const analyses = this.analyzer.analyzeDirectory(dirPath);
    const results = [];

    for (const analysis of analyses) {
      results.push({
        analysis,
        documentation: {
          functions: this.buildFunctionDocs(analysis.functions),
          classes: this.buildClassDocs(analysis.classes),
          imports: analysis.imports,
          exports: analysis.exports,
          metadata: {
            generatedAt: new Date().toISOString(),
            file: analysis.filePath,
            language: analysis.language,
            stats: analysis.stats,
          },
        },
      });
    }

    return results;
  }

  /**
   * Construit la documentation des fonctions
   * @param {Array} functions - Fonctions extraites
   * @returns {Array} Documentation formatée
   */
  buildFunctionDocs(functions) {
    return functions.map((func) => ({
      name: func.name,
      type: func.type,
      params: func.params,
      isAsync: func.isAsync,
      isGenerator: func.isGenerator,
      documented: !!func.docComment,
      docComment: func.docComment,
      line: func.line,
      endLine: func.endLine,
      // Le commentaire sera enrichi par l'IA si non documenté
      enrichedDoc: null,
    }));
  }

  /**
   * Construit la documentation des classes
   * @param {Array} classes - Classes extraites
   * @returns {Array} Documentation formatée
   */
  buildClassDocs(classes) {
    return classes.map((cls) => ({
      name: cls.name,
      superClass: cls.superClass,
      documented: !!cls.docComment,
      docComment: cls.docComment,
      methods: cls.methods.map((method) => ({
        name: method.name,
        kind: method.kind,
        isStatic: method.isStatic,
        params: method.params,
        documented: !!method.docComment,
        docComment: method.docComment,
        line: method.line,
        enrichedDoc: null,
      })),
      line: cls.line,
      endLine: cls.endLine,
      // Le commentaire sera enrichi par l'IA si non documenté
      enrichedDoc: null,
    }));
  }

  /**
   * Enrichit la documentation avec les informations de l'IA
   * @param {Object} doc - Documentation générée
   * @param {Object} aiService - Service d'IA
   * @returns {Object} Documentation enrichie
   */
  async enrichWithAI(doc, aiService) {
    if (!aiService) {
      return doc;
    }

    // Enrichir les fonctions non documentées
    for (const func of doc.documentation.functions) {
      if (!func.documented) {
        func.enrichedDoc = await aiService.generateFunctionDoc(func);
      }
    }

    // Enrichir les classes non documentées
    for (const cls of doc.documentation.classes) {
      if (!cls.documented) {
        cls.enrichedDoc = await aiService.generateClassDoc(cls);
      }
      
      // Enrichir les méthodes de classe non documentées
      for (const method of cls.methods) {
        if (!method.documented) {
          method.enrichedDoc = await aiService.generateMethodDoc(method, cls.name);
        }
      }
    }

    return doc;
  }

  /**
   * Génère un index de documentation
   * @param {Array} docs - Documentations générées
   * @returns {Object} Index
   */
  generateIndex(docs) {
    const index = {
      title: 'Documentation Index',
      generatedAt: new Date().toISOString(),
      totalFiles: docs.length,
      summary: this.analyzer.generateSummary(
        docs.map((d) => d.analysis)
      ),
      files: docs.map((doc) => ({
        file: doc.analysis.fileName,
        path: doc.analysis.filePath,
        language: doc.analysis.language,
        functions: doc.documentation.functions.map((f) => ({ name: f.name, line: f.line })),
        classes: doc.documentation.classes.map((c) => ({ name: c.name, line: c.line })),
        stats: doc.analysis.stats,
      })),
    };

    return index;
  }
}

export default DocumentationGenerator;
