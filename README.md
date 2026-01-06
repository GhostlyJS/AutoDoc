# Auto Doc Generator 📚

Une application intelligente qui génère automatiquement la documentation de votre code source en utilisant l'analyse AST et l'IA.

## ✨ Fonctionnalités

- ✅ **Analyse automatique du code** - Parse JS/TS avec Babel
- ✅ **Génération à partir des commentaires** - Extrait et formate les commentaires existants
- ✅ **Génération IA** - Utilise OpenAI pour documenter le code non commenté
- ✅ **Exports multiples** - Markdown, HTML, PDF
- ✅ **Intégration Git/GitHub** - Suivi des changements et synchronisation
- ✅ **API REST** - Intégration facile
- ✅ **CLI** - Utilisation en ligne de commande

## 🚀 Installation

```bash
# Cloner le projet
cd auto-doc-generator

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos clés API
```

## 📖 Utilisation

### Via CLI

```bash
# Générer la documentation d'un fichier
npm run cli -- generate --file src/app.js

# Générer pour tout un dossier
npm run cli -- generate --dir src/

# Exporter en formats spécifiques
npm run cli -- generate --file src/app.js --formats markdown,html,pdf

# Avec intégration GitHub
npm run cli -- generate --file src/app.js --github
```

### Via API REST

```bash
# Démarrer le serveur
npm run api:dev

# Générer la documentation
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "filePath": "src/app.js",
    "formats": ["markdown", "html", "pdf"],
    "useAI": true
  }'
```

## 🏗️ Architecture

```
src/
├── core/                 # Logique principale
│   ├── parser.js        # Analyse AST
│   ├── analyzer.js      # Analyse sémantique
│   └── generator.js     # Génération documentation
├── services/            # Services métier
│   ├── aiService.js     # Intégration OpenAI
│   ├── gitService.js    # Intégration Git/GitHub
│   └── exportService.js # Exports multiples
├── exporters/           # Exporteurs spécialisés
│   ├── markdown.js      # Export Markdown
│   ├── html.js          # Export HTML
│   └── pdf.js           # Export PDF
├── api/                 # API REST
│   ├── server.js        # Serveur Express
│   └── routes/          # Routes API
├── cli/                 # Interface CLI
│   └── index.js         # Commandes CLI
└── config/              # Configuration
    └── index.js         # Config centralisée
```

## 📝 Exemples

### Entrée : Fonction non documentée
```javascript
function calculateTotal(items, taxRate) {
  return items.reduce((sum, item) => sum + (item.price * item.quantity), 0) * (1 + taxRate);
}
```

### Sortie : Documentation générée par IA
```markdown
## calculateTotal(items, taxRate)

Calcule le total d'une commande incluant la TVA.

**Paramètres:**
- `items` (Array) - Tableau des articles avec prix et quantité
- `taxRate` (Number) - Taux de TVA à appliquer (ex: 0.20 pour 20%)

**Retourne:** 
- `Number` - Le total final avec TVA

**Exemple:**
```javascript
const items = [
  { price: 100, quantity: 2 },
  { price: 50, quantity: 1 }
];
calculateTotal(items, 0.20); // 330
```
```

## 🔧 Configuration avancée

Voir `src/config/index.js` pour toutes les options de configuration.

## 🤝 Contribution

Les contributions sont bienvenues ! Consultez notre guide de contribution.

## 📄 License

MIT
