#!/usr/bin/env node

import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import DocumentationGenerator from '../core/generator.js';
import AIService from '../services/aiService.js';
import ExportService from '../services/exportService.js';
import GitService from '../services/gitService.js';
import config from '../config/index.js';
import path from 'path';

/**
 * Interface CLI pour Auto Doc Generator
 */
const cli = yargs(hideBin(process.argv))
  .command(
    'generate',
    'Génère la documentation du code',
    (yargs) =>
      yargs
        .option('file', {
          alias: 'f',
          describe: 'Chemin du fichier à documenter',
          type: 'string',
        })
        .option('dir', {
          alias: 'd',
          describe: 'Chemin du répertoire à documenter',
          type: 'string',
        })
        .option('formats', {
          alias: 'fmt',
          describe: 'Formats d\'export (markdown,html,pdf)',
          type: 'string',
          default: 'markdown,html',
        })
        .option('output', {
          alias: 'o',
          describe: 'Répertoire de sortie',
          type: 'string',
          default: config.export.outputDir,
        })
        .option('ai', {
          describe: 'Utiliser l\'IA pour générer la documentation manquante',
          type: 'boolean',
          default: false,
        })
        .option('github', {
          describe: 'Créer une issue GitHub avec la documentation',
          type: 'boolean',
          default: false,
        })
        .check((argv) => {
          if (!argv.file && !argv.dir) {
            throw new Error('Veuillez spécifier --file ou --dir');
          }
          return true;
        }),
    async (argv) => {
      try {
        const generator = new DocumentationGenerator();
        const exportService = new ExportService();
        const formats = argv.formats.split(',').map((f) => f.trim());
        
        let docs = [];

        console.log('\n📚 Auto Doc Generator');
        console.log('═'.repeat(50));

        // Générer la documentation
        if (argv.file) {
          console.log(`\n📄 Analyse du fichier: ${argv.file}`);
          const result = await generator.generateForFile(argv.file);
          docs.push(result);
        } else if (argv.dir) {
          console.log(`\n📁 Analyse du répertoire: ${argv.dir}`);
          docs = await generator.generateForDirectory(argv.dir);
        }

        console.log(`✓ ${docs.length} fichier(s) analysé(s)`);

        // Enrichir avec l'IA si demandé
        if (argv.ai) {
          console.log('\n🤖 Enrichissement IA en cours...');
          try {
            const aiService = new AIService();
            for (let i = 0; i < docs.length; i++) {
              docs[i] = await generator.enrichWithAI(docs[i], aiService);
            }
            console.log('✓ Documentation enrichie par IA');
          } catch (error) {
            console.warn('⚠ Erreur lors de l\'enrichissement IA:', error.message);
          }
        }

        // Exporter
        console.log(`\n💾 Export en formats: ${formats.join(', ')}`);
        const outputDir = path.resolve(argv.output);
        
        for (const doc of docs) {
          if (formats.includes('markdown')) {
            const mdPath = exportService.exportMarkdown(doc, outputDir);
            console.log(`✓ Markdown: ${path.relative(process.cwd(), mdPath)}`);
          }

          if (formats.includes('html')) {
            const htmlPath = exportService.exportHTML(doc, outputDir);
            console.log(`✓ HTML: ${path.relative(process.cwd(), htmlPath)}`);
          }

          if (formats.includes('pdf')) {
            try {
              const pdfPath = await exportService.exportPDF(doc, outputDir);
              console.log(`✓ PDF: ${path.relative(process.cwd(), pdfPath)}`);
            } catch (error) {
              console.warn(`⚠ Erreur PDF: ${error.message}`);
            }
          }
        }

        // Créer l'index
        const index = generator.generateIndex(docs);
        const indexPath = exportService.exportIndex(index, outputDir);
        console.log(`✓ Index: ${path.relative(process.cwd(), indexPath)}`);

        // GitHub
        if (argv.github) {
          console.log('\n🔗 Intégration GitHub...');
          try {
            const gitService = new GitService();
            // Récupérer les informations du repo
            const repos = await gitService.getUserRepositories();
            console.log(`✓ ${repos.length} repository/ies trouvé(s)`);
          } catch (error) {
            console.warn('⚠ Erreur lors de l\'intégration GitHub:', error.message);
          }
        }

        console.log('\n✨ Documentation générée avec succès!');
        console.log(`📂 Fichiers sauvegardés dans: ${outputDir}\n`);

      } catch (error) {
        console.error('\n❌ Erreur:', error.message);
        process.exit(1);
      }
    }
  )
  .command(
    'analyze',
    'Analyse le code sans générer la documentation',
    (yargs) =>
      yargs
        .option('file', {
          alias: 'f',
          describe: 'Chemin du fichier',
          type: 'string',
        })
        .option('dir', {
          alias: 'd',
          describe: 'Chemin du répertoire',
          type: 'string',
        })
        .check((argv) => {
          if (!argv.file && !argv.dir) {
            throw new Error('Veuillez spécifier --file ou --dir');
          }
          return true;
        }),
    async (argv) => {
      try {
        const generator = new DocumentationGenerator();

        console.log('\n📚 Analyse de code');
        console.log('═'.repeat(50));

        let docs = [];

        if (argv.file) {
          console.log(`\n📄 Analyse du fichier: ${argv.file}`);
          const result = await generator.generateForFile(argv.file);
          docs.push(result.analysis);
        } else if (argv.dir) {
          console.log(`\n📁 Analyse du répertoire: ${argv.dir}`);
          const results = await generator.generateForDirectory(argv.dir);
          docs = results.map((r) => r.analysis);
        }

        // Afficher les statistiques
        const summary = generator.analyzer.generateSummary(docs);
        console.log('\n📊 Statistiques:');
        console.log(`  Fichiers: ${summary.files}`);
        console.log(`  Fonctions: ${summary.functions}`);
        console.log(`  Classes: ${summary.classes}`);
        console.log(`  Taux de documentation: ${summary.documentationRate}%`);
        console.log(`  Éléments non documentés: ${summary.undocumented}`);
        console.log(`  Lignes totales: ${summary.totalLines}\n`);

      } catch (error) {
        console.error('\n❌ Erreur:', error.message);
        process.exit(1);
      }
    }
  )
  .command(
    'config',
    'Display current configuration',
    () => {},
    () => {
      console.log('\n[Configuration]');
      console.log('='.repeat(50));
      console.log(JSON.stringify(config, null, 2));
      console.log();
    }
  )
  .help()
  .alias('help', 'h')
  .version()
  .alias('version', 'v')
  .demandCommand()
  .strict()
  .parse();
