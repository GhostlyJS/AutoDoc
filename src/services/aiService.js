import { OpenAI } from 'openai';
import config from '../config/index.js';

/**
 * Service d'intégration OpenAI
 * Génère la documentation manquante using l'IA
 */
class AIService {
  constructor(apiKey = config.openai.apiKey) {
    if (!apiKey) {
      throw new Error(
        'OPENAI_API_KEY n\'est pas configurée. Veuillez vérifier le fichier .env'
      );
    }

    this.client = new OpenAI({ apiKey });
    this.model = config.openai.model;
    this.maxTokens = config.openai.maxTokens;
  }

  /**
   * Génère la documentation d'une fonction
   * @param {Object} func - Fonction à documenter
   * @returns {Promise<string>} Documentation générée
   */
  async generateFunctionDoc(func) {
    const prompt = `
Génère une documentation JSDoc concise pour cette fonction JavaScript:

Nom: ${func.name}
Type: ${func.type}
Paramètres: ${JSON.stringify(func.params)}
Est async: ${func.isAsync}
Est generator: ${func.isGenerator}

La documentation doit inclure:
- Une brève description (1-2 lignes)
- Les paramètres avec types et descriptions
- Le type de retour
- Un exemple d'utilisation si applicable

Format: JSDoc standard (/** ... */)
    `.trim();

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.maxTokens,
        temperature: config.openai.temperature,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error(`Erreur lors de la génération de documentation pour ${func.name}:`, error);
      return '';
    }
  }

  /**
   * Génère la documentation d'une classe
   * @param {Object} cls - Classe à documenter
   * @returns {Promise<string>} Documentation générée
   */
  async generateClassDoc(cls) {
    const prompt = `
Génère une documentation JSDoc concise pour cette classe JavaScript:

Nom: ${cls.name}
Classe parent: ${cls.superClass || 'Aucune'}
Méthodes: ${cls.methods.map((m) => m.name).join(', ')}

La documentation doit inclure:
- Une brève description de la classe (1-2 lignes)
- Son objectif principal
- Un exemple d'utilisation simple

Format: JSDoc standard (/** ... */)
    `.trim();

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.maxTokens,
        temperature: config.openai.temperature,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error(`Erreur lors de la génération de documentation pour ${cls.name}:`, error);
      return '';
    }
  }

  /**
   * Génère la documentation d'une méthode
   * @param {Object} method - Méthode à documenter
   * @param {string} className - Nom de la classe parent
   * @returns {Promise<string>} Documentation générée
   */
  async generateMethodDoc(method, className) {
    const prompt = `
Génère une documentation JSDoc concise pour cette méthode de classe:

Classe: ${className}
Méthode: ${method.name}
Type: ${method.kind}
Statique: ${method.isStatic}
Paramètres: ${JSON.stringify(method.params)}

La documentation doit inclure:
- Une brève description (1-2 lignes)
- Les paramètres avec types
- Le type de retour

Format: JSDoc standard (/** ... */)
    `.trim();

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.maxTokens,
        temperature: config.openai.temperature,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error(
        `Erreur lors de la génération de documentation pour ${className}.${method.name}:`,
        error
      );
      return '';
    }
  }

  /**
   * Génère un résumé du projet
   * @param {Array} docs - Documentations générées
   * @returns {Promise<string>} Résumé du projet
   */
  async generateProjectSummary(docs) {
    const fileNames = docs.map((d) => d.analysis.fileName).join(', ');
    const totalFunctions = docs.reduce((sum, d) => sum + d.analysis.stats.totalFunctions, 0);
    const totalClasses = docs.reduce((sum, d) => sum + d.analysis.stats.totalClasses, 0);

    const prompt = `
Génère un résumé concis (3-4 paragraphes) d'un projet avec:
- ${docs.length} fichiers
- ${totalFunctions} fonctions
- ${totalClasses} classes
- Fichiers: ${fileNames}

Le résumé doit décrire le projet de manière globale sans entrer dans les détails techniques spécifiques.
    `.trim();

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.maxTokens * 2,
        temperature: config.openai.temperature,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('Erreur lors de la génération du résumé du projet:', error);
      return '';
    }
  }

  /**
   * Améliore un commentaire existant
   * @param {string} comment - Commentaire existant
   * @param {string} code - Code associé
   * @returns {Promise<string>} Commentaire amélioré
   */
  async improveComment(comment, code) {
    const prompt = `
Améliore ce commentaire JSDoc pour qu'il soit plus clair et complet:

Commentaire actuel:
${comment}

Code:
${code}

Renvois seulement le commentaire amélioré sans explications supplémentaires.
    `.trim();

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.maxTokens,
        temperature: config.openai.temperature,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('Erreur lors de l\'amélioration du commentaire:', error);
      return comment;
    }
  }
}

export default AIService;
