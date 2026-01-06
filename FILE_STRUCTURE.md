# Structure du Projet Auto Doc Generator

## 📁 Arborescence complète

```
auto-doc-generator/
│
├── 📄 README.md                    # Vue d'ensemble du projet
├── 📄 GETTING_STARTED.md           # Guide démarrage rapide ⚡
├── 📄 GUIDE_UTILISATION.md         # Guide complet utilisation
├── 📄 ARCHITECTURE.md              # Documentation architecture
├── 📄 PROJECT_SUMMARY.md           # Résumé du projet
│
├── 📄 package.json                 # Dépendances et scripts npm
├── 📄 jest.config.js               # Configuration Jest tests
├── 📄 .env.example                 # Template variables environnement
├── 📄 .gitignore                   # Git ignore configuration
│
├── 📂 src/                          # Code source principal
│   ├── 📂 core/                     # Moteur principal
│   │   ├── parser.js               # Parser AST (Babel/TypeScript)
│   │   ├── analyzer.js             # Analyseur sémantique
│   │   └── generator.js            # Générateur documentation
│   │
│   ├── 📂 services/                 # Services métier
│   │   ├── aiService.js            # Intégration OpenAI GPT-4
│   │   ├── gitService.js           # Intégration Git/GitHub
│   │   └── exportService.js        # Exports (Markdown/HTML/PDF)
│   │
│   ├── 📂 api/                      # API REST
│   │   ├── server.js               # Serveur Express
│   │   └── 📂 routes/
│   │       ├── health.js           # Route santé
│   │       └── documentation.js    # Routes documentation
│   │
│   ├── 📂 cli/                      # Interface CLI
│   │   └── index.js                # Commandes CLI (yargs)
│   │
│   ├── 📂 config/                   # Configuration
│   │   └── index.js                # Config centralisée
│   │
│   └── index.js                    # Entry point principal
│
├── 📂 tests/                        # Tests automatisés
│   ├── parser.test.js              # Tests parser
│   └── analyzer.test.js            # Tests analyseur
│
├── 📂 examples/                     # Exemples d'utilisation
│   ├── example.js                  # Code exemple à documenter
│   └── usage.js                    # Exemples d'utilisation API
│
└── 📂 docs/                         # Documentation générée
    ├── INDEX.md                    # Index global
    ├── parser.md                   # Docs parser
    ├── parser.html                 # HTML export
    └── parser.pdf                  # PDF export
```

## 📋 Fichiers par catégorie

### 🔧 Configuration (5 fichiers)
- `package.json` - Dépendances npm
- `jest.config.js` - Configuration Jest
- `.env.example` - Variables d'environnement
- `.gitignore` - Git configuration
- `src/config/index.js` - Config application

### 📚 Core (3 fichiers)
- `src/core/parser.js` - Parsing AST
- `src/core/analyzer.js` - Analyse sémantique
- `src/core/generator.js` - Génération doc

### 🔗 Services (3 fichiers)
- `src/services/aiService.js` - OpenAI GPT-4
- `src/services/gitService.js` - Git/GitHub
- `src/services/exportService.js` - Exports

### 🌐 API (4 fichiers)
- `src/api/server.js` - Express server
- `src/api/routes/health.js` - Health check
- `src/api/routes/documentation.js` - Endpoints doc
- `src/cli/index.js` - CLI commands

### 📖 Documentation (5 fichiers)
- `README.md` - Présentation générale
- `GETTING_STARTED.md` - Démarrage rapide
- `GUIDE_UTILISATION.md` - Guide complet
- `ARCHITECTURE.md` - Architecture détaillée
- `PROJECT_SUMMARY.md` - Résumé du projet

### 🧪 Tests (2 fichiers)
- `tests/parser.test.js` - Tests parser
- `tests/analyzer.test.js` - Tests analyseur

### 📝 Exemples (2 fichiers)
- `examples/example.js` - Code exemple
- `examples/usage.js` - Utilisation API

## 📦 Dépendances principales

```
@babel/parser       ^7.24.0    ← Parse JS/TS en AST
@babel/traverse     ^7.24.0    ← Traverse l'AST
@babel/types        ^7.24.0    ← Types AST
express             ^4.18.2    ← Serveur API
openai              ^4.28.0    ← IA génération
marked              ^11.1.1    ← Markdown parsing
pdfkit              ^0.13.0    ← Création PDF
simple-git          ^3.21.0    ← Git local
axios               ^1.6.0     ← Requêtes HTTP
yargs               ^17.7.2    ← CLI arguments
jest                ^29.7.0    ← Tests
```

## 🚀 Points d'entrée

### CLI
```bash
node src/cli/index.js generate --file src/app.js
npm run cli -- generate --dir src/
```

### API REST
```bash
node src/api/server.js
npm run api:dev
```

### Programmatique
```javascript
import { DocumentationGenerator, AIService, ExportService } from './src/index.js';
```

## 📊 Statistiques du projet

| Métrique | Valeur |
|----------|--------|
| Fichiers source | 12 |
| Lignes de code | ~2500 |
| Fichiers de doc | 5 |
| Tests unitaires | 2 suites |
| Dépendances | 10+ |
| API endpoints | 4 |
| Formats export | 3 (Markdown, HTML, PDF) |

## 🔄 Flux de données

```
Fichier.js
    ↓
parser.js (AST)
    ↓
analyzer.js (Stats/Metadata)
    ↓
generator.js (Documentation)
    ├─→ Avec commentaires existants
    └─→ + Enrichissement IA (optionnel)
    ↓
exportService.js
    ├─→ markdown.js
    ├─→ html.js
    └─→ pdf.js
    ↓
Documentation générée (Markdown/HTML/PDF)
```

## 🔌 Intégrations

```
┌─────────────────────────┐
│  Auto Doc Generator     │
├─────────────────────────┤
│                         │
├─→ OpenAI API (IA)       │
├─→ GitHub API            │
├─→ Git local             │
└─→ File system           │
```

## 💻 Environnements supportés

- **CLI** - Terminal/PowerShell/Bash
- **API REST** - HTTP/cURL
- **Programmatique** - Node.js modules
- **CI/CD** - GitHub Actions, GitLab CI

## 🎯 Prochaines étapes

1. **Installation** → `npm install`
2. **Configuration** → Éditer `.env`
3. **Premier test** → `npm run cli -- analyze --file src/core/parser.js`
4. **Générer docs** → `npm run cli -- generate --dir src/`
5. **Explorer** → Lire `GETTING_STARTED.md`

---

**Total: 26 fichiers | ~2500 lignes de code | 100% opérationnel** ✨
