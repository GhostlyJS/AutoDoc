import fs from 'fs';
import path from 'path';
import { createWriteStream } from 'fs';
import PDFDocument from 'pdfkit';
import { marked } from 'marked';
import config from '../config/index.js';

/**
 * Service d'exportation de documentation
 */
class ExportService {
  /**
   * Exporte la documentation en Markdown
   * @param {Object} doc - Documentation générée
   * @param {string} outputPath - Chemin de sortie
   * @returns {string} Chemin du fichier créé
   */
  exportMarkdown(doc, outputPath) {
    const fileName = `${path.basename(doc.analysis.filePath, path.extname(doc.analysis.filePath))}.md`;
    const filePath = path.join(outputPath, fileName);

    // Créer le répertoire s'il n'existe pas
    this.ensureDir(outputPath);

    let content = '';

    // En-tête
    content += `# ${doc.analysis.fileName}\n\n`;
    content += `**Fichier:** \`${doc.analysis.filePath}\`  \n`;
    content += `**Langage:** ${doc.analysis.language}  \n`;
    content += `**Lignes de code:** ${doc.analysis.stats.linesOfCode}  \n`;
    content += `**Taux de documentation:** ${doc.analysis.stats.documentationRate}%  \n\n`;

    // Imports
    if (doc.documentation.imports.length > 0) {
      content += `## Imports\n\n`;
      doc.documentation.imports.forEach((imp) => {
        const specs = imp.specifiers
          .map((s) => `\`${s.name}\``)
          .join(', ');
        content += `- **De:** \`${imp.from}\`\n  - ${specs}\n`;
      });
      content += '\n';
    }

    // Fonctions
    if (doc.documentation.functions.length > 0) {
      content += `## Fonctions\n\n`;
      doc.documentation.functions.forEach((func) => {
        content += this.buildFunctionMarkdown(func);
        content += '\n';
      });
    }

    // Classes
    if (doc.documentation.classes.length > 0) {
      content += `## Classes\n\n`;
      doc.documentation.classes.forEach((cls) => {
        content += this.buildClassMarkdown(cls);
        content += '\n';
      });
    }

    // Exports
    if (doc.documentation.exports.length > 0) {
      content += `## Exports\n\n`;
      doc.documentation.exports.forEach((exp) => {
        content += `- **${exp.name}** (${exp.type})\n`;
      });
    }

    fs.writeFileSync(filePath, content, 'utf-8');
    return filePath;
  }

  /**
   * Exporte la documentation en HTML
   * @param {Object} doc - Documentation générée
   * @param {string} outputPath - Chemin de sortie
   * @returns {string} Chemin du fichier créé
   */
  exportHTML(doc, outputPath) {
    const fileName = `${path.basename(doc.analysis.filePath, path.extname(doc.analysis.filePath))}.html`;
    const filePath = path.join(outputPath, fileName);

    this.ensureDir(outputPath);

    // Créer le markdown d'abord
    const markdownPath = path.join(outputPath, '.temp.md');
    this.exportMarkdown(doc, outputPath);

    const markdown = fs.readFileSync(
      path.join(outputPath, `${path.basename(doc.analysis.filePath, path.extname(doc.analysis.filePath))}.md`),
      'utf-8'
    );

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${doc.analysis.fileName}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f5f5f5;
            padding: 20px;
        }
        .container { max-width: 900px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #2c3e50; margin: 30px 0 10px 0; border-bottom: 3px solid #3498db; padding-bottom: 10px; }
        h2 { color: #34495e; margin: 25px 0 15px 0; }
        h3 { color: #7f8c8d; margin: 20px 0 10px 0; }
        code { background: #ecf0f1; padding: 2px 6px; border-radius: 3px; font-family: 'Monaco', 'Courier New', monospace; }
        pre { background: #2c3e50; color: #ecf0f1; padding: 15px; border-radius: 5px; overflow-x: auto; margin: 10px 0; }
        pre code { background: none; padding: 0; color: inherit; }
        ul, ol { margin: 10px 0 10px 20px; }
        li { margin: 5px 0; }
        table { border-collapse: collapse; width: 100%; margin: 15px 0; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background: #3498db; color: white; }
        tr:nth-child(even) { background: #f9f9f9; }
        .meta { color: #7f8c8d; font-size: 0.9em; }
        .stats { background: #ecf0f1; padding: 15px; border-radius: 5px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        ${marked(markdown)}
    </div>
</body>
</html>`;

    fs.writeFileSync(filePath, html, 'utf-8');
    return filePath;
  }

  /**
   * Exporte la documentation en PDF
   * @param {Object} doc - Documentation générée
   * @param {string} outputPath - Chemin de sortie
   * @returns {string} Chemin du fichier créé
   */
  exportPDF(doc, outputPath) {
    const fileName = `${path.basename(doc.analysis.filePath, path.extname(doc.analysis.filePath))}.pdf`;
    const filePath = path.join(outputPath, fileName);

    this.ensureDir(outputPath);

    const pdf = new PDFDocument(config.export.pdfOptions);
    const stream = createWriteStream(filePath);

    pdf.pipe(stream);

    // En-tête
    pdf.fontSize(24).text(doc.analysis.fileName, { underline: true });
    pdf.fontSize(10).text(`Fichier: ${doc.analysis.filePath}`, { color: '#666' });
    pdf.text(`Langage: ${doc.analysis.language}`, { color: '#666' });
    pdf.text(`Lignes: ${doc.analysis.stats.linesOfCode}`, { color: '#666' });
    pdf.moveDown();

    // Imports
    if (doc.documentation.imports.length > 0) {
      pdf.fontSize(16).text('Imports');
      doc.documentation.imports.forEach((imp) => {
        const specs = imp.specifiers.map((s) => s.name).join(', ');
        pdf.fontSize(10).text(`De: ${imp.from}`, { indent: 10 });
        pdf.text(`Éléments: ${specs}`, { indent: 20 });
      });
      pdf.moveDown();
    }

    // Fonctions
    if (doc.documentation.functions.length > 0) {
      pdf.fontSize(16).text('Fonctions');
      doc.documentation.functions.forEach((func) => {
        pdf.fontSize(12).text(`${func.name}`, { indent: 10 });
        if (func.docComment) {
          pdf.fontSize(10).text(func.docComment, { indent: 20, width: 400 });
        } else if (func.enrichedDoc) {
          pdf.fontSize(10).text(`(Généré par IA) ${func.enrichedDoc}`, { indent: 20, width: 400 });
        }
        pdf.moveDown();
      });
    }

    // Classes
    if (doc.documentation.classes.length > 0) {
      pdf.fontSize(16).text('Classes');
      doc.documentation.classes.forEach((cls) => {
        pdf.fontSize(12).text(`${cls.name}`, { indent: 10 });
        if (cls.docComment) {
          pdf.fontSize(10).text(cls.docComment, { indent: 20, width: 400 });
        } else if (cls.enrichedDoc) {
          pdf.fontSize(10).text(`(Généré par IA) ${cls.enrichedDoc}`, { indent: 20, width: 400 });
        }
        pdf.moveDown();
      });
    }

    pdf.end();

    return new Promise((resolve, reject) => {
      stream.on('finish', () => resolve(filePath));
      stream.on('error', reject);
    });
  }

  /**
   * Exporte l'index de documentation
   * @param {Object} index - Index généré
   * @param {string} outputPath - Chemin de sortie
   * @returns {string} Chemin du fichier créé
   */
  exportIndex(index, outputPath) {
    const filePath = path.join(outputPath, 'INDEX.md');
    this.ensureDir(outputPath);

    let content = '';

    content += `# ${index.title}\n\n`;
    content += `**Généré le:** ${new Date(index.generatedAt).toLocaleString('fr-FR')}\n\n`;

    // Résumé
    content += '## Résumé\n\n';
    content += `- **Fichiers:** ${index.summary.files}\n`;
    content += `- **Fonctions:** ${index.summary.functions}\n`;
    content += `- **Classes:** ${index.summary.classes}\n`;
    content += `- **Taux de documentation:** ${index.summary.documentationRate}%\n`;
    content += `- **Lignes totales:** ${index.summary.totalLines}\n\n`;

    // Fichiers
    content += '## Fichiers\n\n';
    index.files.forEach((file) => {
      content += `### ${file.file}\n`;
      content += `**Chemin:** \`${file.path}\`  \n`;
      content += `**Langage:** ${file.language}  \n`;
      content += `**Fonctions:** ${file.functions.length}  \n`;
      content += `**Classes:** ${file.classes.length}  \n\n`;

      if (file.functions.length > 0) {
        content += '#### Fonctions\n';
        file.functions.forEach((f) => {
          content += `- ${f.name} (ligne ${f.line})\n`;
        });
        content += '\n';
      }

      if (file.classes.length > 0) {
        content += '#### Classes\n';
        file.classes.forEach((c) => {
          content += `- ${c.name} (ligne ${c.line})\n`;
        });
        content += '\n';
      }
    });

    fs.writeFileSync(filePath, content, 'utf-8');
    return filePath;
  }

  /**
   * Construit le markdown pour une fonction
   * @param {Object} func - Fonction
   * @returns {string} Markdown formaté
   */
  buildFunctionMarkdown(func) {
    let md = `### \`${func.name}()\`\n\n`;

    if (func.docComment) {
      md += `**Documentation existante:**\n\`\`\`\n${func.docComment}\n\`\`\`\n\n`;
    }

    if (func.enrichedDoc) {
      md += `**Documentation (générée par IA):**\n${func.enrichedDoc}\n\n`;
    }

    if (func.params && func.params.length > 0) {
      md += `**Paramètres:**\n`;
      func.params.forEach((param) => {
        md += `- \`${param.name}\``;
        if (param.type) {
          md += ` - ${JSON.stringify(param.type)}`;
        }
        md += '\n';
      });
      md += '\n';
    }

    md += `**Propriétés:**\n`;
    md += `- Type: ${func.type}\n`;
    md += `- Async: ${func.isAsync ? 'Oui' : 'Non'}\n`;
    md += `- Generator: ${func.isGenerator ? 'Oui' : 'Non'}\n`;
    md += `- Lignes: ${func.line}-${func.endLine}\n\n`;

    return md;
  }

  /**
   * Construit le markdown pour une classe
   * @param {Object} cls - Classe
   * @returns {string} Markdown formaté
   */
  buildClassMarkdown(cls) {
    let md = `### \`class ${cls.name}\`\n\n`;

    if (cls.superClass) {
      md += `**Hérite de:** \`${cls.superClass}\`\n\n`;
    }

    if (cls.docComment) {
      md += `**Documentation existante:**\n\`\`\`\n${cls.docComment}\n\`\`\`\n\n`;
    }

    if (cls.enrichedDoc) {
      md += `**Documentation (générée par IA):**\n${cls.enrichedDoc}\n\n`;
    }

    if (cls.methods && cls.methods.length > 0) {
      md += `**Méthodes:**\n\n`;
      cls.methods.forEach((method) => {
        const methodName = method.kind === 'constructor' ? 'constructor' : method.name;
        md += `#### \`${methodName}()\``;
        if (method.isStatic) {
          md += ` [static]`;
        }
        md += `\n\n`;

        if (method.docComment) {
          md += `**Documentation:**\n\`\`\`\n${method.docComment}\n\`\`\`\n\n`;
        }

        if (method.enrichedDoc) {
          md += `**Documentation (générée par IA):**\n${method.enrichedDoc}\n\n`;
        }

        if (method.params && method.params.length > 0) {
          md += `**Paramètres:**\n`;
          method.params.forEach((param) => {
            md += `- \`${param.name}\``;
            if (param.type) {
              md += ` - ${JSON.stringify(param.type)}`;
            }
            md += '\n';
          });
          md += '\n';
        }

        md += `**Status:** ${method.documented ? '✓ Documenté' : '✗ Non documenté'}\n\n`;
      });
      md += '\n';
    }

    md += `**Lignes:** ${cls.line}-${cls.endLine}\n\n`;

    return md;
  }

  /**
   * Crée un répertoire s'il n'existe pas
   * @param {string} dirPath - Chemin du répertoire
   */
  ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }
}

export default ExportService;
