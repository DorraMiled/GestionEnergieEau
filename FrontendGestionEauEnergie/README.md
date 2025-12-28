# Frontend Gestion Eau & Énergie

Application Angular moderne pour la gestion de l'eau et de l'énergie avec Angular Material UI.

## 🚀 Fonctionnalités

- **Dashboard interactif** : Vue d'ensemble des statistiques
- **Gestion des Réservoirs** : CRUD complet avec visualisation du taux de remplissage
- **Gestion des Débits** : Suivi des mesures de débit par pompe
- **Gestion des Pompes** : Administration complète des pompes
- **Gestion des Consommations** : Suivi des consommations électriques

## 🎨 Technologies Utilisées

- **Angular 18** : Framework principal
- **Angular Material** : Composants UI modernes
- **TypeScript** : Langage de programmation
- **SCSS** : Styles personnalisés
- **RxJS** : Gestion réactive des données

## 📦 Installation

### Prérequis
- Node.js (v18 ou supérieur)
- npm ou yarn

### Étapes d'installation

1. Installer les dépendances :
```bash
cd FrontendGestionEauEnergie
npm install
```

2. Lancer le serveur de développement :
```bash
npm start
```

3. Ouvrir le navigateur à l'adresse : `http://localhost:4200`

## 🏗️ Architecture du Projet

```
src/
├── app/
│   ├── components/          # Composants de l'application
│   │   ├── dashboard/       # Tableau de bord
│   │   ├── navbar/          # Barre de navigation
│   │   ├── sidebar/         # Menu latéral
│   │   ├── reservoirs/      # Gestion des réservoirs
│   │   ├── debits/          # Gestion des débits
│   │   ├── pompes/          # Gestion des pompes
│   │   └── consommations/   # Gestion des consommations
│   ├── models/              # Interfaces TypeScript
│   │   ├── reservoir.model.ts
│   │   ├── pompe.model.ts
│   │   ├── debit-mesure.model.ts
│   │   └── consommation-electrique.model.ts
│   ├── services/            # Services HTTP
│   │   ├── reservoir.service.ts
│   │   ├── pompe.service.ts
│   │   ├── debit-mesure.service.ts
│   │   └── consommation.service.ts
│   └── shared/              # Modules partagés
│       └── material.module.ts
├── assets/                  # Ressources statiques
└── styles.scss             # Styles globaux et thème
```

## 🔌 Configuration Backend

L'application se connecte au backend via la Gateway sur `http://localhost:8028`

### Endpoints utilisés :
- **Réservoirs** : `/water/reservoirs/reservoir`
- **Débits** : `/water/debits/debit`
- **Pompes** : `/energy/pompes/pompe`
- **Consommations** : `/energy/consommations/consommation`

## 🎨 Thème et Design

Le design utilise une palette de couleurs inspirée de l'eau et de l'énergie :
- **Bleu/Cyan** : Représente l'eau
- **Orange** : Représente l'énergie
- **Vert** : Représente les pompes et l'efficacité

## 📱 Fonctionnalités par Module

### Dashboard
- Statistiques en temps réel
- Cartes animées pour chaque catégorie
- Navigation rapide

### Réservoirs
- Liste avec pagination et tri
- Ajout de nouveaux réservoirs
- Visualisation du taux de remplissage avec barres de progression
- Recherche et filtrage

### Débits
- Enregistrement des mesures de débit
- Association aux pompes
- Visualisation par date
- Unités configurables (m³/h, L/min, L/s)

### Pompes
- CRUD complet (Create, Read, Update, Delete)
- Gestion des statuts (Actif, Inactif, En maintenance)
- Suivi de la puissance et des dates de mise en service

### Consommations
- Enregistrement des consommations électriques
- Calcul de l'énergie totale
- Association aux pompes
- Visualisation par durée

## 🛠️ Commandes Disponibles

```bash
# Démarrer en mode développement
npm start

# Builder pour la production
npm run build

# Lancer les tests
npm test

# Builder avec surveillance des changements
npm run watch
```

## 📝 Notes Importantes

1. **CORS** : Assurez-vous que le backend autorise les requêtes depuis `http://localhost:4200`
2. **Gateway** : Le backend doit être démarré sur le port 8028
3. **Services** : MSEau (port 8026) et MSEnergie (port 8025) doivent être opérationnels

## 🎯 Améliorations Futures

- Ajout de graphiques avec Chart.js
- Export des données en Excel/PDF
- Notifications en temps réel
- Mode sombre
- Authentification et autorisation
- Tests unitaires et e2e
- PWA (Progressive Web App)

## 👨‍💻 Développement

Pour contribuer au projet :
1. Créer une branche pour votre fonctionnalité
2. Faire vos modifications
3. Tester localement
4. Créer une pull request

## 📄 Licence

Ce projet est développé pour le système de gestion d'eau et d'énergie.
