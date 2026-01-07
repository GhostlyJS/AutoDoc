/**
 * Configuration Swagger/OpenAPI pour l'API Auto Doc Generator
 */

export const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Auto Doc Generator API',
    version: '1.0.0',
    description: 'API REST pour générer automatiquement la documentation du code avec support IA',
    contact: {
      name: 'Support',
      email: 'support@autodoc.dev',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Serveur de développement',
    },
  ],
  tags: [
    {
      name: 'Documentation',
      description: 'Endpoints pour générer et analyser la documentation',
    },
    {
      name: 'Santé',
      description: 'Endpoints de vérification du serveur',
    },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Santé'],
        summary: 'Vérifier la santé du serveur',
        operationId: 'getHealth',
        responses: {
          '200': {
            description: 'Serveur en bon état',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: {
                      type: 'string',
                      example: 'healthy',
                    },
                    timestamp: {
                      type: 'string',
                      format: 'date-time',
                    },
                    uptime: {
                      type: 'number',
                      description: 'Temps de fonctionnement en secondes',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/documentation/generate': {
      post: {
        tags: ['Documentation'],
        summary: 'Générer la documentation',
        operationId: 'generateDocumentation',
        description: 'Génère la documentation pour un fichier ou un répertoire avec options d\'export et enrichissement IA',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['filePath'],
                properties: {
                  filePath: {
                    type: 'string',
                    description: 'Chemin du fichier à documenter',
                    example: 'src/core/parser.js',
                  },
                  dirPath: {
                    type: 'string',
                    description: 'Chemin du répertoire à documenter (alternative à filePath)',
                    example: 'src/',
                  },
                  formats: {
                    type: 'array',
                    items: {
                      type: 'string',
                      enum: ['markdown', 'html', 'pdf'],
                    },
                    default: ['markdown'],
                    description: 'Formats de sortie souhaités',
                  },
                  useAI: {
                    type: 'boolean',
                    default: false,
                    description: 'Activer l\'enrichissement IA pour les sections non documentées',
                  },
                  outputPath: {
                    type: 'string',
                    description: 'Chemin de sortie personnalisé',
                    example: './docs',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Documentation générée avec succès',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: {
                      type: 'boolean',
                      example: true,
                    },
                    message: {
                      type: 'string',
                      example: 'Documentation générée avec succès',
                    },
                    files: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          path: { type: 'string' },
                          format: { type: 'string' },
                          size: { type: 'number' },
                        },
                      },
                    },
                    stats: {
                      type: 'object',
                      properties: {
                        filesAnalyzed: { type: 'number' },
                        totalFunctions: { type: 'number' },
                        totalClasses: { type: 'number' },
                        documentationRate: { type: 'number' },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Paramètres invalides',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: { type: 'string' },
                    message: { type: 'string' },
                  },
                },
              },
            },
          },
          '500': {
            description: 'Erreur interne du serveur',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: { type: 'string' },
                    message: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/documentation/analyze': {
      post: {
        tags: ['Documentation'],
        summary: 'Analyser le code',
        operationId: 'analyzeCode',
        description: 'Analyse un fichier ou un répertoire et retourne les statistiques sans générer de documentation',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  filePath: {
                    type: 'string',
                    description: 'Chemin du fichier à analyser',
                    example: 'src/core/parser.js',
                  },
                  dirPath: {
                    type: 'string',
                    description: 'Chemin du répertoire à analyser',
                    example: 'src/',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Analyse complétée',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: {
                      type: 'boolean',
                      example: true,
                    },
                    data: {
                      type: 'object',
                      properties: {
                        filePath: { type: 'string' },
                        language: { type: 'string' },
                        stats: {
                          type: 'object',
                          properties: {
                            lines: { type: 'number' },
                            functions: { type: 'number' },
                            classes: { type: 'number' },
                            complexity: { type: 'number' },
                            documentationRate: { type: 'number' },
                          },
                        },
                        structure: {
                          type: 'object',
                          properties: {
                            functions: { type: 'array' },
                            classes: { type: 'array' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/documentation/stats': {
      get: {
        tags: ['Documentation'],
        summary: 'Obtenir les statistiques du projet',
        operationId: 'getStats',
        description: 'Retourne les statistiques globales du projet',
        responses: {
          '200': {
            description: 'Statistiques retournées',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: {
                      type: 'boolean',
                      example: true,
                    },
                    stats: {
                      type: 'object',
                      properties: {
                        totalFiles: { type: 'number' },
                        totalFunctions: { type: 'number' },
                        totalClasses: { type: 'number' },
                        totalLines: { type: 'number' },
                        averageComplexity: { type: 'number' },
                        documentationRate: { type: 'number' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      Error: {
        type: 'object',
        required: ['error', 'message'],
        properties: {
          error: {
            type: 'string',
            description: 'Type d\'erreur',
          },
          message: {
            type: 'string',
            description: 'Message d\'erreur détaillé',
          },
        },
      },
    },
  },
};
