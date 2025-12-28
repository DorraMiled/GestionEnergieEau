
# 💧⚡ GestionEauEnergie ⚡💧

## 🚀 Description du projet

GestionEauEnergie est une plateforme innovante de gestion centralisée de la consommation d'eau 💧 et d'énergie ⚡. Elle permet aux utilisateurs (administrateurs, techniciens, gestionnaires) de surveiller, analyser et optimiser l'utilisation des ressources dans des bâtiments, usines ou collectivités. Grâce à une architecture microservices moderne, le projet offre une grande flexibilité, une évolutivité facilitée et une maintenance simplifiée.

L'application se compose de plusieurs modules indépendants, chacun dédié à un aspect spécifique de la gestion : suivi des consommations, gestion des équipements, alertes intelligentes, visualisation des données, etc. Le backend repose sur Spring Boot et Spring Cloud pour la robustesse et la scalabilité, tandis que le frontend Angular garantit une expérience utilisateur fluide et interactive.

---

### 🛠️ Fonctionnalités principales

- 📊 **Suivi en temps réel** de la consommation d'eau et d'énergie
- 📈 **Visualisation avancée** des données via des KPIS
- 🚨 **Gestion intelligente des alertes** : détection automatique
- 🛠️ **Administration des équipements** : gestion des pompes, réservoirs
- 🏗️ **Architecture microservices** : découverte de services (Eureka), passerelle API (Gateway), configuration centralisée (Config Server)

---

## 🧰 Technologies utilisées

### 🖥️ Backend
- ☕ **Java 17+**
- 🌱 **Spring Boot** (microservices)
- ☁️ **Spring Cloud** (Eureka, Config Server, Gateway)
- 🧩 **Maven** (gestion de dépendances)

### 💻 Frontend
- 🅰️ **Angular** (v16+)
- 🟦 **TypeScript**
- 🎨 **SCSS**
- 🔄 **RxJS**



## 🗂️ Structure du projet

```
GestionEauEnergie/
│
├── Backend/
│   ├── mseau/         # Microservice gestion de l'eau 💧
│   ├── msenergie/     # Microservice gestion de l'énergie ⚡
│   ├── mseureka/      # Service de découverte Eureka 🔍
│   ├── configserver/  # Configuration centralisée ⚙️
│   └── gateway/       # Passerelle API 🚪
│
└── FrontendGestionEauEnergie/  # Application Angular (interface utilisateur)
```

---

## 👤 Auteur
- Miled Dorra


>>>>>>> d5fb53d (Initial commit sans gateway)
