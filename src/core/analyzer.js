import CodeParser from './parser.js';
import fs from 'fs';
import path from 'path';

/**
 * Analyseur sémantique du code
 * Enrichit l'analyse du parser avec des métadonnées supplémentaires
 */
class CodeAnalyzer {
  constructor() {
    this.parser = new CodeParser();
  }

  /**
   * Analyse complète d'un fichier
   * @param {string} filePath - Chemin du fichier
   * @returns {Object} Analyse complète
   */
  analyzeFile(filePath) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Fichier non trouvé: ${filePath}`);
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const ext = path.extname(filePath);
    const isTypeScript = ext === '.ts' || ext === '.tsx';

    try {
      const ast = this.parser.parseContent(content, filePath);

      return {
        filePath,
        fileName: path.basename(filePath),
        directory: path.dirname(filePath),
        language: isTypeScript ? 'typescript' : 'javascript',
        fileType: ext,
        size: content.length,
        lineCount: content.split('\n').length,
        
        // Éléments extraits
        functions: this.parser.extractFunctions(ast, content),
        classes: this.parser.extractClasses(ast, content),
        exports: this.parser.extractExports(ast),
        imports: this.parser.extractImports(ast),
        comments: this.parser.extractComments(content),
        
        // Métadonnées
        stats: this.calculateStats(ast, content),
        undocumented: this.findUndocumentedItems(ast, content),
      };
    } catch (error) {
      throw new Error(`Erreur lors de l'analyse de ${filePath}: ${error.message}`);
    }
  }

  /**
   * Analyse un répertoire entier
   * @param {string} dirPath - Chemin du répertoire
   * @param {Array} extensions - Extensions à chercher
   * @returns {Array} Analyses de tous les fichiers
   */
  analyzeDirectory(dirPath, extensions = ['.js', '.ts', '.jsx', '.tsx']) {
    const results = [];
    this.traverseDirectory(dirPath, (filePath) => {
      const ext = path.extname(filePath);
      if (extensions.includes(ext)) {
        try {
          const analysis = this.analyzeFile(filePath);
          results.push(analysis);
        } catch (error) {
          console.error(`Erreur lors de l'analyse de ${filePath}:`, error.message);
        }
      }
    });

    return results;
  }

  /**
   * Parcourt récursivement un répertoire
   * @param {string} dirPath - Chemin du répertoire
   * @param {Function} callback - Fonction à appeler pour chaque fichier
   */
  traverseDirectory(dirPath, callback) {
    const items = fs.readdirSync(dirPath);

    items.forEach((item) => {
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        // Ignorer les répertoires communs
        if (!['node_modules', '.git', 'dist', 'build', '.next'].includes(item)) {
          this.traverseDirectory(fullPath, callback);
        }
      } else {
        callback(fullPath);
      }
    });
  }

  /**
   * Calcule des statistiques sur le code
   * @param {Object} ast - AST Babel
   * @param {string} content - Contenu du code
   * @returns {Object} Statistiques
   */
  calculateStats(ast, content) {
    const functions = this.parser.extractFunctions(ast, content);
    const classes = this.parser.extractClasses(ast, content);
    const complexity = this.calculateComplexity(content);

    const documented = {
      functions: functions.filter((f) => f.docComment).length,
      classes: classes.filter((c) => c.docComment).length,
    };

    return {
      totalFunctions: functions.length,
      totalClasses: classes.length,
      documentedFunctions: documented.functions,
      documentedClasses: documented.classes,
      documentationRate: (
        ((documented.functions + documented.classes) / 
        (functions.length + classes.length || 1)) * 100
      ).toFixed(2),
      complexity,
      linesOfCode: content.split('\n').length,
      commentLines: content.split('\n').filter((l) => l.trim().startsWith('//')).length,
    };
  }

  /**
   * Calcule la complexité cyclomatique
   * @param {string} content - Contenu du code
   * @returns {number} Complexité
   */
  calculateComplexity(content) {
    let complexity = 1;
    const keywords = [
      { pattern: '\\bif\\b', name: 'if' },
      { pattern: '\\belse\\b', name: 'else' },
      { pattern: '\\bfor\\b', name: 'for' },
      { pattern: '\\bwhile\\b', name: 'while' },
      { pattern: '\\bcatch\\b', name: 'catch' },
      { pattern: '\\bcase\\b', name: 'case' },
      { pattern: '&&', name: '&&' },
      { pattern: '\\|\\|', name: '||' },
      { pattern: '\\?', name: '?' },
    ];
    
    keywords.forEach(({ pattern }) => {
      try {
        const regex = new RegExp(pattern, 'g');
        const matches = content.match(regex);
        if (matches) {
          complexity += matches.length;
        }
      } catch (e) {
        // Ignore regex errors
      }
    });

    return complexity;
  }

  /**
   * Trouve les items non documentés
   * @param {Object} ast - AST Babel
   * @param {string} content - Contenu du code
   * @returns {Array} Items non documentés
   */
  findUndocumentedItems(ast, content) {
    const functions = this.parser.extractFunctions(ast, content);
    const classes = this.parser.extractClasses(ast, content);

    const undocumented = {
      functions: functions.filter((f) => !f.docComment),
      classes: classes.filter((c) => !c.docComment),
    };

    return {
      total: undocumented.functions.length + undocumented.classes.length,
      functions: undocumented.functions,
      classes: undocumented.classes,
    };
  }

  /**
   * Génère un résumé d'analyse
   * @param {Array} analyses - Résultats des analyses
   * @returns {Object} Résumé global
   */
  generateSummary(analyses) {
    let totalStats = {
      files: analyses.length,
      functions: 0,
      classes: 0,
      documentedFunctions: 0,
      documentedClasses: 0,
      totalLines: 0,
      undocumented: 0,
    };

    analyses.forEach((analysis) => {
      totalStats.functions += analysis.stats.totalFunctions;
      totalStats.classes += analysis.stats.totalClasses;
      totalStats.documentedFunctions += analysis.stats.documentedFunctions;
      totalStats.documentedClasses += analysis.stats.documentedClasses;
      totalStats.totalLines += analysis.stats.linesOfCode;
      totalStats.undocumented += analysis.undocumented.total;
    });

    return {
      ...totalStats,
      documentationRate: (
        ((totalStats.documentedFunctions + totalStats.documentedClasses) / 
        (totalStats.functions + totalStats.classes || 1)) * 100
      ).toFixed(2),
      averageLinesPerFile: (totalStats.totalLines / analyses.length).toFixed(0),
    };
  }
}

export default CodeAnalyzer;
