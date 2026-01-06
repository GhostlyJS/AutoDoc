import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '../../..');

/**
 * Configuration centralisée de l'application
 */
const config = {
  // Application
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  logLevel: process.env.LOG_LEVEL || 'info',
  
  // OpenAI
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
    maxTokens: 2000,
    temperature: 0.7,
  },
  
  // GitHub
  github: {
    token: process.env.GITHUB_TOKEN,
    owner: process.env.GITHUB_OWNER,
    repo: process.env.GITHUB_REPO,
    baseUrl: 'https://api.github.com',
  },
  
  // Fichiers
  files: {
    maxSize: parseInt(process.env.MAX_FILE_SIZE || '5000000', 10),
    supportedLanguages: ['javascript', 'typescript', 'jsx', 'tsx'],
    extensions: ['.js', '.ts', '.jsx', '.tsx'],
  },
  
  // Export
  export: {
    formats: (process.env.OUTPUT_FORMATS || 'markdown,html,pdf').split(','),
    outputDir: path.join(rootDir, 'docs'),
    markdownOptions: {
      headingLevel: 2,
      includeExamples: true,
    },
    pdfOptions: {
      fontSize: 11,
      margin: 50,
      lineGap: 3,
    },
  },
  
  // Parser
  parser: {
    babel: {
      sourceType: 'module',
      allowImportExportEverywhere: true,
      allowReturnOutsideFunction: true,
      plugins: [
        'jsx',
        'typescript',
        ['decorators', { decoratorsBeforeExport: false }],
      ],
    },
  },
  
  // Chemins
  paths: {
    root: rootDir,
    src: path.join(rootDir, 'src'),
    docs: path.join(rootDir, 'docs'),
    tests: path.join(rootDir, 'tests'),
  },
};

export default config;
