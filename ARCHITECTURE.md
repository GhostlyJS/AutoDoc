# Architecture et Design

## Vue d'ensemble

Auto Doc Generator est une application modulaire conçue pour analyser automatiquement le code source et générer de la documentation complète avec support de l'IA.

### Principes architecturaux

1. **Modularité** - Chaque composant a une responsabilité unique
2. **Extensibilité** - Facile d'ajouter de nouveaux exporteurs ou analyseurs
3. **Testabilité** - Code découplé pour faciliter les tests
4. **Performance** - Traitement efficace des gros codebases

## Structure du projet

```
src/
├── core/              # Logique principale
│   ├── parser.js      # Analyse AST (Babel)
│   ├── analyzer.js    # Analyse sémantique
│   └── generator.js   # Génération de documentation
├── services/          # Services métier
│   ├── aiService.js   # Intégration OpenAI
│   ├── gitService.js  # Intégration Git/GitHub
│   └── exportService.js # Exportation multi-formats
├── api/               # API REST
│   ├── server.js      # Serveur Express
│   └── routes/        # Routes API
├── cli/               # Interface CLI
│   └── index.js       # Commandes CLI (yargs)
└── config/            # Configuration
    └── index.js       # Config centralisée
```

## Flux de traitement

```
Code Source
    ↓
CodeParser (AST Analysis)
    ├── Extraction fonctions
    ├── Extraction classes
    ├── Extraction comments
    └── Extraction imports/exports
    ↓
CodeAnalyzer (Semantic Analysis)
    ├── Calcul statistiques
    ├── Détection items non-documentés
    └── Calcul complexité
    ↓
DocumentationGenerator
    ├── Construction documentation
    └── Optionnel: Enrichissement IA
    ↓
ExportService (Multi-formats)
    ├── Markdown
    ├── HTML
    └── PDF
    ↓
Documentation générée
```

## Composants clés

### CodeParser
- Utilise **@babel/parser** pour parser JS/TS
- Traverse l'AST avec **@babel/traverse**
- Extrait les commentaires et métadonnées
- Supporte JSX, TypeScript, et syntaxes modernes

### CodeAnalyzer
- Enrichit l'analyse du parser
- Calcule des métriques (complexité, taux de doc)
- Identifie les éléments non documentés
- Généère des résumés

### DocumentationGenerator
- Combine parser + analyzer
- Construit la documentation structurée
- Interface avec AIService pour enrichissement
- Génère un index de documentation

### AIService
- Utilise OpenAI GPT-4
- Génère documentation pour code non-commenté
- Améliore les commentaires existants
- Support des générateurs, async/await

### ExportService
- **Markdown** - Format lisible et portable
- **HTML** - Avec styles CSS
- **PDF** - Document professionnel formaté

### GitService
- Intégration **simple-git** pour l'analyse locale
- Intégration **GitHub API** pour sync distante
- Récupération historiques et commits
- Création d'issues/PR

## Patterns utilisés

### Singleton
Configuration centralisée via `config/index.js`

### Factory
ExportService crée différents exporteurs

### Strategy
Différentes stratégies d'export (Markdown, HTML, PDF)

### Observer (potentiel)
Webhooks Git pour mises à jour auto

## Dépendances principales

```json
{
  "@babel/parser": "^7.24.0",      // AST parsing
  "@babel/traverse": "^7.24.0",     // AST traversal
  "express": "^4.18.2",             // API REST
  "openai": "^4.28.0",              // IA generation
  "marked": "^11.1.1",              // Markdown parsing
  "pdfkit": "^0.13.0",              // PDF generation
  "simple-git": "^3.21.0"           // Git integration
}
```

## Points d'extension

### Ajouter un exporteur

```javascript
// Dans exportService.js
exportJSON(doc, outputPath) {
  const json = JSON.stringify(doc, null, 2);
  fs.writeFileSync(path, json, 'utf-8');
  return path;
}
```

### Ajouter un analyseur

```javascript
// Dans analyzer.js
findSecurityIssues(content) {
  // Custom analysis
}
```

### Ajouter une commande CLI

```javascript
// Dans cli/index.js
.command('custom', 'Ma commande', ...)
```

## Performance

### Optimisations actuelles
- Parsing incrémental par fichier
- Commentaires extraits par regex (rapide)
- Caching potentiel des AST

### Améliorations futures
- Worker threads pour parallélisation
- Cache AST entre exécutions
- Streaming pour gros fichiers

## Sécurité

### Considérations
- Validation des chemins (LFI)
- Limite de taille fichier
- Sanitization des outputs HTML
- Gestion des tokens API

### Implémentées
- `config.files.maxSize` - Limite 5MB
- Validation chemins dans API
- Variables d'env pour secrets

## Testing

```
tests/
├── parser.test.js         # Tests unitaires parser
├── analyzer.test.js       # Tests unitaires analyzer
└── integration.test.js    # Tests intégration
```

Jest configuration:
- Environnement Node
- Pas de transform (ES modules)
- Coverage sur src/

## Configuration environnement

Voir `.env.example` pour toutes les variables:
- OpenAI API key & model
- GitHub token & config
- Application settings (port, log level)
- Export formats par défaut

## Limitations connues

1. **AST Babel** - Syntax errors arrêtent le parsing
2. **Files volumineux** - Pas de streaming actuellement
3. **AI Rate limits** - OpenAI a des limites
4. **GitHub** - Rate limit API 60 req/h sans auth

## Roadmap

- [ ] Support minified code
- [ ] Cache AST entre exécutions
- [ ] Worker threads
- [ ] Webhooks GitHub
- [ ] DocGen personnalisés
- [ ] Support Python/Java
- [ ] Dashboard web
