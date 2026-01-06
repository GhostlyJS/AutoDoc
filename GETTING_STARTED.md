# Démarrage Rapide ⚡

## Installation (5 minutes)

```bash
# 1. Clone ou entre dans le répertoire
cd auto-doc-generator

# 2. Installe les dépendances
npm install

# 3. Configure l'API OpenAI (optionnel mais recommandé)
cp .env.example .env
# Édite .env et ajoute ta clé OpenAI
```

## Premier test (2 minutes)

### Option 1: CLI
```bash
npm run cli -- analyze --file src/core/parser.js
```

Résultat: Statistiques du fichier analysé

### Option 2: Générer la documentation
```bash
npm run cli -- generate --file src/core/parser.js --formats markdown,html
```

Les fichiers seront dans le dossier `docs/`

### Option 3: API REST
```bash
# Terminal 1: Démarrer l'API
npm run api:dev

# Terminal 2: Faire une requête
curl -X POST http://localhost:3000/api/documentation/analyze \
  -H "Content-Type: application/json" \
  -d '{"filePath": "src/core/parser.js"}'
```

## Cas d'usage courants

### 📄 Documenter un seul fichier
```bash
npm run cli -- generate --file src/app.js
```

### 📁 Documenter tout un projet
```bash
npm run cli -- generate --dir src/ --ai
```

### 🤖 Avec enrichissement IA
```bash
npm run cli -- generate --file src/app.js --ai
```

Génère automatiquement la documentation pour les fonctions non documentées!

### 📊 Voir les statistiques
```bash
npm run cli -- analyze --dir src/
```

Affiche:
- Nombre de fonctions/classes
- Taux de documentation
- Éléments non documentés
- Complexité du code

## Configuration

Édite `.env`:

```bash
# Clé OpenAI (pour l'IA)
OPENAI_API_KEY=sk-...

# GitHub (optionnel)
GITHUB_TOKEN=ghp_...
GITHUB_OWNER=tonusername
GITHUB_REPO=tonrepo

# Application
PORT=3000
LOG_LEVEL=info
OUTPUT_FORMATS=markdown,html,pdf
```

## Structure des fichiers générés

```
docs/
├── INDEX.md                    # Index global
├── parser.md                   # Documentation Markdown
├── parser.html                 # Documentation HTML
└── parser.pdf                  # Documentation PDF
```

## Commandes disponibles

```bash
# CLI
npm run cli -- generate --help    # Aide
npm run cli -- analyze --help
npm run cli -- config             # Voir configuration

# API
npm run api:dev                   # Démarrer API
npm run api                       # Production

# Tests
npm run test                      # Exécuter tests
npm run test:watch               # Watch mode

# Dev
npm run dev                       # Mode dev avec watch
```

## Exemples

Voir le dossier `examples/`:
- `example.js` - Exemple de code
- `usage.js` - Comment utiliser l'API

```bash
node examples/usage.js
```

## Endpoints API

Quand le serveur est démarré (`npm run api:dev`):

### Analyser un fichier
```bash
POST /api/documentation/analyze
{
  "filePath": "src/app.js"
}
```

### Générer la documentation
```bash
POST /api/documentation/generate
{
  "filePath": "src/app.js",
  "formats": ["markdown", "html"],
  "useAI": true,
  "outputDir": "./docs"
}
```

### Analyser un répertoire
```bash
POST /api/documentation/generate-directory
{
  "dirPath": "src/",
  "formats": ["markdown"],
  "useAI": false,
  "outputDir": "./docs"
}
```

### Voir les statistiques
```bash
POST /api/documentation/stats
{
  "dirPath": "src/"
}
```

## Fonctionnalités principales ✨

- ✅ **Analyse AST** - Parse JS/TypeScript
- ✅ **Extraction** - Fonctions, classes, méthodes
- ✅ **Commentaires existants** - Extraction et utilisation
- ✅ **Génération IA** - Pour code non documenté
- ✅ **Exports multi-formats** - Markdown, HTML, PDF
- ✅ **Intégration Git** - Historiques et commits
- ✅ **API REST** - Intégration facile
- ✅ **CLI** - Utilisation ligne de commande

## Dépannage

### Erreur: OpenAI API not found
→ Configure `OPENAI_API_KEY` dans `.env`

### Erreur: Port déjà utilisé
→ Change le port: `PORT=3001 npm run api:dev`

### Erreur: Permission denied
→ `chmod +x src/cli/index.js`

### Erreur parsing
→ Vérifie que c'est du JS/TS valide. Syntaxes exotiques peuvent causer des erreurs.

## Prochaines étapes

1. **Documente ton code** - Lance le CLI sur ton projet
2. **Customise l'export** - Édite les exporteurs si besoin
3. **Intègre l'IA** - Active l'option `--ai` pour enrichissement
4. **Automatise** - Utilise l'API pour CI/CD

## Besoin d'aide?

1. Lis `ARCHITECTURE.md` pour la structure
2. Lis `GUIDE_UTILISATION.md` pour les détails
3. Vérifie les `examples/`
4. Lance `npm run cli -- config` pour voir la configuration

## Licence

MIT

---

🚀 **Prêt à documenter ton code?**

```bash
npm run cli -- generate --dir ./ --ai
```

Bon courage! 📚
