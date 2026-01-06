import simpleGit from 'simple-git';
import axios from 'axios';
import config from '../config/index.js';

/**
 * Service d'intégration Git/GitHub
 */
class GitService {
  constructor(repoPath = '.', githubConfig = config.github) {
    this.git = simpleGit(repoPath);
    this.githubConfig = githubConfig;
    this.axiosInstance = axios.create({
      baseURL: githubConfig.baseUrl,
      headers: {
        Authorization: githubConfig.token ? `token ${githubConfig.token}` : undefined,
        Accept: 'application/vnd.github.v3+json',
      },
    });
  }

  /**
   * Récupère les fichiers modifiés depuis le dernier commit
   * @returns {Promise<Array>} Fichiers modifiés
   */
  async getChangedFiles() {
    try {
      const status = await this.git.status();
      return [
        ...status.created,
        ...status.modified,
        ...status.renamed.map((r) => r.to),
      ];
    } catch (error) {
      console.error('Erreur lors de la récupération des fichiers modifiés:', error);
      return [];
    }
  }

  /**
   * Récupère l'historique des commits
   * @param {string} filePath - Chemin du fichier (optionnel)
   * @param {number} maxCount - Nombre maximum de commits
   * @returns {Promise<Array>} Commits
   */
  async getCommitHistory(filePath = null, maxCount = 10) {
    try {
      const options = { '--max-count': maxCount };
      if (filePath) {
        options['--follow'] = null;
      }

      const log = await this.git.log(
        filePath ? [options, filePath] : [options]
      );

      return log.all.map((commit) => ({
        hash: commit.hash,
        author: commit.author_name,
        date: commit.commit_date,
        message: commit.message,
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'historique:', error);
      return [];
    }
  }

  /**
   * Récupère les informations d'un fichier depuis GitHub
   * @param {string} filePath - Chemin du fichier
   * @returns {Promise<Object>} Informations du fichier
   */
  async getFileInfoFromGitHub(filePath) {
    if (!this.githubConfig.owner || !this.githubConfig.repo) {
      console.warn('Configuration GitHub incomplète');
      return null;
    }

    try {
      const response = await this.axiosInstance.get(
        `/repos/${this.githubConfig.owner}/${this.githubConfig.repo}/contents/${filePath}`
      );

      return {
        name: response.data.name,
        path: response.data.path,
        size: response.data.size,
        url: response.data.html_url,
        lastCommit: await this.getLastCommitForFile(filePath),
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération du fichier ${filePath} depuis GitHub:`, error);
      return null;
    }
  }

  /**
   * Récupère le dernier commit pour un fichier
   * @param {string} filePath - Chemin du fichier
   * @returns {Promise<Object>} Informations du commit
   */
  async getLastCommitForFile(filePath) {
    if (!this.githubConfig.owner || !this.githubConfig.repo) {
      return null;
    }

    try {
      const response = await this.axiosInstance.get(
        `/repos/${this.githubConfig.owner}/${this.githubConfig.repo}/commits?path=${filePath}&per_page=1`
      );

      if (response.data.length === 0) {
        return null;
      }

      const commit = response.data[0];
      return {
        hash: commit.sha,
        author: commit.commit.author.name,
        date: commit.commit.author.date,
        message: commit.commit.message,
        url: commit.html_url,
      };
    } catch (error) {
      console.error('Erreur lors de la récupération du dernier commit:', error);
      return null;
    }
  }

  /**
   * Crée une issue GitHub avec la documentation
   * @param {string} title - Titre de l'issue
   * @param {string} body - Corps de l'issue
   * @param {Array} labels - Labels de l'issue
   * @returns {Promise<Object>} Issue créée
   */
  async createGitHubIssue(title, body, labels = ['documentation']) {
    if (!this.githubConfig.owner || !this.githubConfig.repo || !this.githubConfig.token) {
      console.warn('Configuration GitHub incomplète pour créer une issue');
      return null;
    }

    try {
      const response = await this.axiosInstance.post(
        `/repos/${this.githubConfig.owner}/${this.githubConfig.repo}/issues`,
        {
          title,
          body,
          labels,
        }
      );

      return {
        number: response.data.number,
        title: response.data.title,
        url: response.data.html_url,
      };
    } catch (error) {
      console.error('Erreur lors de la création de l\'issue GitHub:', error);
      return null;
    }
  }

  /**
   * Crée un pull request avec la documentation
   * @param {string} branch - Nom de la branche
   * @param {string} title - Titre du PR
   * @param {string} body - Description du PR
   * @returns {Promise<Object>} PR créé
   */
  async createPullRequest(branch, title, body) {
    if (!this.githubConfig.owner || !this.githubConfig.repo || !this.githubConfig.token) {
      console.warn('Configuration GitHub incomplète pour créer un PR');
      return null;
    }

    try {
      const response = await this.axiosInstance.post(
        `/repos/${this.githubConfig.owner}/${this.githubConfig.repo}/pulls`,
        {
          title,
          body,
          head: branch,
          base: 'main',
        }
      );

      return {
        number: response.data.number,
        title: response.data.title,
        url: response.data.html_url,
      };
    } catch (error) {
      console.error('Erreur lors de la création du PR GitHub:', error);
      return null;
    }
  }

  /**
   * Récupère les repositories de l'utilisateur
   * @param {string} username - Nom d'utilisateur GitHub
   * @returns {Promise<Array>} Repositories
   */
  async getUserRepositories(username = this.githubConfig.owner) {
    if (!username) {
      return [];
    }

    try {
      const response = await this.axiosInstance.get(`/users/${username}/repos`);
      return response.data.map((repo) => ({
        name: repo.name,
        url: repo.html_url,
        description: repo.description,
        language: repo.language,
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des repositories:', error);
      return [];
    }
  }
}

export default GitService;
