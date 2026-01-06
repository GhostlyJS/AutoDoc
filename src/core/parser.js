import * as parser from '@babel/parser';
import traverse from '@babel/traverse';
import * as t from '@babel/types';
import fs from 'fs';
import path from 'path';
import config from '../config/index.js';

/**
 * Parser AST pour extraire la structure du code JavaScript/TypeScript
 */
class CodeParser {
  /**
   * Parse un fichier JavaScript/TypeScript
   * @param {string} filePath - Chemin du fichier
   * @returns {Object} AST analysé
   */
  parseFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    return this.parseContent(content, filePath);
  }

  /**
   * Parse le contenu d'une chaîne
   * @param {string} content - Contenu du code
   * @param {string} filePath - Chemin du fichier (pour les erreurs)
   * @returns {Object} AST analysé
   */
  parseContent(content, filePath = 'unknown') {
    try {
      const ast = parser.parse(content, {
        ...config.parser.babel,
        filePath,
      });
      return ast;
    } catch (error) {
      console.error(`Erreur lors du parsing de ${filePath}:`, error.message);
      throw new Error(`Impossible de parser ${filePath}: ${error.message}`);
    }
  }

  /**
   * Extrait les commentaires du contenu
   * @param {string} content - Contenu du code
   * @returns {Array} Commentaires extraits
   */
  extractComments(content) {
    const comments = [];
    const lines = content.split('\n');
    
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      
      // Commentaires bloc /* ... */
      if (line.startsWith('/*')) {
        let commentBlock = line;
        let j = i;
        while (j < lines.length && !lines[j].includes('*/')) {
          j++;
          commentBlock += '\n' + lines[j];
        }
        comments.push({
          type: 'block',
          content: commentBlock,
          line: i + 1,
        });
        i = j + 1;
      }
      // Commentaires ligne //
      else if (line.startsWith('//')) {
        comments.push({
          type: 'line',
          content: line,
          line: i + 1,
        });
        i++;
      } else {
        i++;
      }
    }
    
    return comments;
  }

  /**
   * Extrait les fonctions d'un AST
   * @param {Object} ast - AST Babel
   * @param {string} content - Contenu original du code
   * @returns {Array} Liste des fonctions
   */
  extractFunctions(ast, content) {
    const functions = [];
    const lines = content.split('\n');

    traverse.default(ast, {
      FunctionDeclaration: (path) => {
        const node = path.node;
        
        // Ignorer si c'est à l'intérieur d'une classe
        if (path.findParent((p) => p.isClassDeclaration())) {
          return;
        }

        const docComment = this.getDocComment(node, lines);
        
        functions.push({
          type: 'function',
          name: node.id?.name || 'anonymous',
          params: node.params.map((p) => this.extractParamInfo(p)),
          isAsync: node.async,
          isGenerator: node.generator,
          docComment,
          line: node.loc?.start.line || 0,
          endLine: node.loc?.end.line || 0,
        });
      },
      FunctionExpression: (path) => {
        const node = path.node;

        // Ignorer si c'est à l'intérieur d'une classe
        if (path.findParent((p) => p.isClassDeclaration())) {
          return;
        }

        const docComment = this.getDocComment(node, lines);
        
        functions.push({
          type: 'function',
          name: node.id?.name || 'anonymous',
          params: node.params.map((p) => this.extractParamInfo(p)),
          isAsync: node.async,
          isGenerator: node.generator,
          docComment,
          line: node.loc?.start.line || 0,
          endLine: node.loc?.end.line || 0,
        });
      },
      ArrowFunctionExpression: (path) => {
        const node = path.node;

        // Ignorer si c'est à l'intérieur d'une classe (méthodes arrow)
        if (path.findParent((p) => p.isClassDeclaration())) {
          return;
        }

        // Ignorer les arrow functions anonymes (pas de nom)
        if (!path.node.id) {
          // Vérifier si c'est assigné à une variable
          const parent = path.parent;
          if (!t.isVariableDeclarator(parent) || !parent.id?.name) {
            return;
          }
        }

        const docComment = this.getDocComment(node, lines);
        
        functions.push({
          type: 'arrow',
          name: 'arrow function',
          params: node.params.map((p) => this.extractParamInfo(p)),
          isAsync: node.async,
          docComment,
          line: node.loc?.start.line || 0,
          endLine: node.loc?.end.line || 0,
        });
      },
    });

    return functions;
  }

  /**
   * Extrait les classes d'un AST
   * @param {Object} ast - AST Babel
   * @param {string} content - Contenu original du code
   * @returns {Array} Liste des classes
   */
  extractClasses(ast, content) {
    const classes = [];
    const lines = content.split('\n');

    traverse.default(ast, {
      ClassDeclaration: (path) => {
        const node = path.node;
        const docComment = this.getDocComment(node, lines);
        const methods = [];

        // Extraire les méthodes de la classe
        node.body.body.forEach((method) => {
          if (t.isClassMethod(method) || t.isMethodDefinition(method)) {
            // Pour ClassMethod, params est directement sur la méthode
            // Pour MethodDefinition, params peut être sur value ou directement
            const params = method.params || method.value?.params || [];
            
            methods.push({
              name: method.key?.name || 'unknown',
              kind: method.kind, // 'method', 'get', 'set', 'constructor'
              isStatic: method.static,
              params: params.map((p) => this.extractParamInfo(p)),
              docComment: this.getDocComment(method, lines),
              line: method.loc?.start.line || 0,
            });
          }
        });

        classes.push({
          type: 'class',
          name: node.id?.name || 'Anonymous',
          superClass: node.superClass?.name || null,
          methods,
          docComment,
          line: node.loc?.start.line || 0,
          endLine: node.loc?.end.line || 0,
        });
      },
    });

    return classes;
  }

  /**
   * Extrait les exports d'un AST
   * @param {Object} ast - AST Babel
   * @returns {Array} Liste des exports
   */
  extractExports(ast) {
    const exports = [];

    traverse.default(ast, {
      ExportNamedDeclaration: (path) => {
        const node = path.node;
        if (node.declaration) {
          exports.push({
            type: 'named',
            name: node.declaration.id?.name || 'unknown',
            from: node.source?.value || null,
          });
        }
        if (node.specifiers) {
          node.specifiers.forEach((spec) => {
            exports.push({
              type: 'named',
              name: spec.exported?.name || spec.local?.name || 'unknown',
              from: node.source?.value || null,
            });
          });
        }
      },
      ExportDefaultDeclaration: (path) => {
        exports.push({
          type: 'default',
          name: path.node.declaration?.id?.name || 'default',
        });
      },
    });

    return exports;
  }

  /**
   * Extrait les imports d'un AST
   * @param {Object} ast - AST Babel
   * @returns {Array} Liste des imports
   */
  extractImports(ast) {
    const imports = [];

    traverse.default(ast, {
      ImportDeclaration: (path) => {
        const node = path.node;
        imports.push({
          from: node.source.value,
          specifiers: node.specifiers.map((spec) => ({
            name: spec.local?.name,
            type: spec.type,
          })),
        });
      },
    });

    return imports;
  }

  /**
   * Récupère le commentaire de documentation associé à un nœud
   * @param {Object} node - Nœud Babel
   * @param {Array} lines - Lignes du fichier
   * @returns {string|null} Commentaire trouvé
   */
  getDocComment(node, lines) {
    if (!node) return null;

    // Essayer d'abord leadingComments
    if (node.leadingComments && node.leadingComments.length > 0) {
      // Pour les méthodes de classe, on ne veut que le dernier commentaire direct
      // pas celui de la classe parent
      const comment = node.leadingComments[node.leadingComments.length - 1];
      if (comment.type === 'CommentBlock' && comment.value.trim().startsWith('*')) {
        // Vérifier que c'est proche du nœud (même ligne ou ligne précédente)
        const nodeStartLine = node.loc?.start.line || 0;
        const commentEndLine = comment.loc?.end.line || 0;
        
        // Si le commentaire est trop éloigné (> 3 lignes), c'est probablement un commentaire parent
        if (nodeStartLine - commentEndLine <= 3) {
          return '/*' + comment.value + '*/';
        }
      }
    }

    return null;
  }

  /**
   * Extrait les informations d'un paramètre
   * @param {Object} param - Paramètre Babel
   * @returns {Object} Informations du paramètre
   */
  extractParamInfo(param) {
    if (t.isIdentifier(param)) {
      return {
        name: param.name,
        type: param.typeAnnotation?.typeAnnotation || null,
      };
    }

    if (t.isObjectPattern(param)) {
      return {
        name: 'object',
        properties: param.properties.map((prop) => prop.key?.name || 'unknown'),
      };
    }

    if (t.isArrayPattern(param)) {
      return {
        name: 'array',
        elements: param.elements.length,
      };
    }

    if (t.isRestElement(param)) {
      return {
        name: param.argument?.name || 'rest',
        isRest: true,
      };
    }

    return {
      name: 'unknown',
    };
  }
}

export default CodeParser;
