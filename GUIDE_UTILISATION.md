# Guide d'utilisation - Auto Doc Generator

## Installation rapide

```bash
cd auto-doc-generator
npm install
cp .env.example .env
# Éditer .env avec votre OPENAI_API_KEY
```

## Utilisation en CLI

### Générer la documentation d'un fichier

```bash
npm run cli -- generate --file src/app.js
```

### Générer pour tout un répertoire

```bash
npm run cli -- generate --dir src/
```

### Exporter en formats spécifiques

```bash
npm run cli -- generate --file src/app.js --formats markdown,html,pdf
```

### Avec enrichissement IA

```bash
npm run cli -- generate --file src/app.js --ai
```

### Analyser sans exporter

```bash
npm run cli -- analyze --dir src/
```

## Utilisation de l'API REST

### Démarrer le serveur

```bash
npm run api:dev
```

### Générer la documentation (cURL)

```bash
curl -X POST http://localhost:3000/api/documentation/generate \
  -H "Content-Type: application/json" \
  -d '{
    "filePath": "src/app.js",
    "formats": ["markdown", "html"],
    "useAI": true,
    "outputDir": "./docs"
  }'
```

### Analyser un fichier

```bash
curl -X POST http://localhost:3000/api/documentation/analyze \
  -H "Content-Type: application/json" \
  -d '{"filePath": "src/app.js"}'
```

### Générer pour un répertoire

```bash
curl -X POST http://localhost:3000/api/documentation/generate-directory \
  -H "Content-Type: application/json" \
  -d '{
    "dirPath": "src/",
    "formats": ["markdown"],
    "useAI": true,
    "outputDir": "./docs"
  }'
```

### Statistiques

```bash
curl -X POST http://localhost:3000/api/documentation/stats \
  -H "Content-Type: application/json" \
  -d '{"dirPath": "src/"}'
```

## Utilisation programmatique

```javascript
import DocumentationGenerator from './src/core/generator.js';
import AIService from './src/services/aiService.js';
import ExportService from './src/services/exportService.js';

const generator = new DocumentationGenerator();
const doc = await generator.generateForFile('src/app.js');

// Enrichir avec IA
const aiService = new AIService();
const enriched = await generator.enrichWithAI(doc, aiService);

// Exporter
const exportService = new ExportService();
exportService.exportMarkdown(enriched, './docs');
exportService.exportHTML(enriched, './docs');
```

## Configuration

Éditez `.env` pour configurer:

- **OPENAI_API_KEY** - Clé API OpenAI
- **GITHUB_TOKEN** - Token GitHub pour l'intégration
- **GITHUB_OWNER** - Propriétaire du repository
- **GITHUB_REPO** - Nom du repository
- **PORT** - Port API (défaut: 3000)
- **OUTPUT_FORMATS** - Formats d'export par défaut

## Formats d'export supportés

- **Markdown** - Format texte standard
- **HTML** - Avec styles CSS intégrés
- **PDF** - Document professionnel

## Fonctionnalités avancées

### Génération IA

Auto Doc Generator utilise OpenAI GPT-4 pour:
- Générer la documentation du code non commenté
- Améliorer les commentaires existants
- Générer des exemples d'utilisation

### Intégration GitHub

Connectez-vous à GitHub pour:
- Récupérer les historiques de commits
- Créer des issues avec la documentation
- Analyser les changements

### Analyse de complexité

Le générateur calcule:
- Complexité cyclomatique
- Taux de documentation
- Statistiques de code

## Exemples

Voir le dossier `examples/` pour des exemples d'utilisation:
- `example.js` - Exemple de code à documenter
- `usage.js` - Différents cas d'usage

## Tests

```bash
npm run test
npm run test:watch
```

## Dépannage

### Erreur API OpenAI

Assurez-vous que:
- La clé API est valide
- Votre compte OpenAI a des crédits disponibles
- Le modèle `gpt-4-turbo-preview` est accessible

### Erreur lors du parsing

Le générateur supporte:
- JavaScript (ES6+)
- TypeScript
- JSX/TSX

Les syntaxes exotiques ou non standard peuvent causer des erreurs.

### Erreur PDF

Si l'export PDF échoue:
- Vérifiez que le répertoire de sortie existe
- Assurez-vous d'avoir les permissions d'écriture

## Performance

Pour les gros projets:
- Augmentez le `MAX_FILE_SIZE` si nécessaire
- L'analyse est parallélisable
- L'IA enrichit les fichiers séquentiellement

## Support

Pour plus d'aide:
1. Consultez les exemples dans `examples/`
2. Vérifiez la configuration dans `src/config/index.js`
3. Activez le logging avec `LOG_LEVEL=debug`
