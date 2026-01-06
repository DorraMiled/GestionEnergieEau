
# 💧⚡ GestionEauEnergie - Système de Gestion Intelligente Eau & Énergie

## 🚀 Description du projet

GestionEauEnergie est une plateforme gestion de la consommation d'eau 💧 et d'énergie ⚡. 

Grâce à une **architecture microservices moderne**, le projet offre une grande flexibilité, une évolutivité facilitée et une maintenance simplifiée. L'application intègre une communication asynchrone via RabbitMQ pour une gestion événementielle en temps réel et une coordination intelligente entre les services.

---

## 🏗️ Architecture du Système

### 📦 Backend - Microservices Spring Boot

Le backend est composé de **5 microservices indépendants** orchestrés par Spring Cloud :

#### 1️⃣ **MS Eau (mseau)** - Port 8026 💧
Microservice dédié à la gestion de l'eau :
- **Gestion des réservoirs** : Capacité, volume actuel, localisation, taux de remplissage
- **Mesures de débit** : Enregistrement et suivi des débits d'eau par pompe
- **Alertes** : Système d'alerte automatique (niveaux critiques, surconsommation)
- **Optimisation** : Recommandations de démarrage de pompes basées sur disponibilité énergétique
- **Communication Feign** : Vérifie la disponibilité électrique via msenergie avant démarrage de pompes
- **Écoute RabbitMQ** : Reçoit les événements de surconsommation énergétique

**Technologies** : Spring Boot, Spring Data JPA, FeignClient, RabbitMQ

#### 2️⃣ **MS Énergie (msenergie)** - Port 8025 ⚡
Microservice dédié à la gestion de l'énergie :
- **Gestion des pompes** : Référence, puissance, statut (ACTIF/INACTIF/EN_MAINTENANCE), date de mise en service
- **Consommations électriques** : Énergie utilisée, durée d'utilisation, date de mesure
- **Statistiques avancées** : Analyse par période (jour/semaine/mois), tendances énergétiques
- **Publication RabbitMQ** : Publie des événements de surconsommation (seuil > 100 kWh)
- **Dashboard énergétique** : Métriques en temps réel (aujourd'hui, semaine, mois, total)

**Technologies** : Spring Boot, Spring Data JPA, RabbitMQ, Jackson

#### 3️⃣ **Eureka Server (mseureka)** - Port 8080 🔍
Service de découverte et registre de services :
- **Découverte automatique** : Enregistrement dynamique de tous les microservices
- **Load Balancing** : Distribution intelligente des requêtes
- **Health Check** : Surveillance de l'état de santé des services
- **Haute disponibilité** : Détection et gestion des pannes

**Technologies** : Spring Cloud Netflix Eureka

#### 4️⃣ **Config Server (configserver)** - Port 8099 ⚙️
Serveur de configuration centralisée :
- **Configuration externalisée** : Gestion centralisée des propriétés (application.properties)

**Technologies** : Spring Cloud Config

#### 5️⃣ **API Gateway (gateway)** - Port 9095 🚪
Passerelle unique d'accès aux microservices :
- **Routage intelligent** : Redirection des requêtes vers le bon microservice
  - `/water/*` → MS Eau
  - `/energy/*` → MS Énergie
- **Load Balancing** : Répartition de charge via Eureka
- **CORS** : Configuration des origines autorisées
- **Point d'entrée unique** : Simplifie l'accès client

**Technologies** : Spring Cloud Gateway, Eureka Discovery Client

---

## 🔗 Intégrations Techniques

### 🐰 **RabbitMQ - Message Broker**
**Rôle** : Communication asynchrone événementielle entre microservices

**Configuration** :
- **Exchange** : `exchange.energy` (Topic)
- **Queue** : `queue.energy.overconsumption`
- **Routing Key** : `routing.overconsumption`

**Flux événementiel** :
1. **MS Énergie** détecte une surconsommation (> 100 kWh)
2. Publie un événement `OverConsumptionEvent` sur RabbitMQ
3. **MS Eau** écoute la queue et reçoit l'événement
4. Crée automatiquement une alerte dans le système eau

**Avantages** :
- ✅ Découplage total entre services
- ✅ Communication asynchrone et non-bloquante
- ✅ Résilience (messages persistés)
- ✅ Scalabilité horizontale

### 🔌 **Feign Client - Communication Synchrone**
**Rôle** : Appels HTTP REST inter-microservices de manière déclarative

**Implémentation** :
```java
@FeignClient(name = "energie", url = "http://localhost:8025")
public interface EnergieFeignClient {
    @GetMapping("/pompes/pompe/disponible/{id}")
    Boolean isPompeDisponible(@PathVariable("id") int pompeId);
}
```

**Utilisation dans MS Eau** :
- Avant d'enregistrer une mesure de débit, vérifie la disponibilité électrique de la pompe
- Lors de recommandations d'optimisation, interroge l'état énergétique

**Avantages** :
- ✅ Code simple et lisible (interface déclarative)
- ✅ Intégration Eureka pour découverte dynamique
- ✅ Load balancing automatique
- ✅ Gestion des erreurs et timeouts

### ☁️ **Spring Cloud Eureka - Service Discovery**
**Rôle** : Registre et découverte de services

**Fonctionnement** :
1. Chaque microservice s'enregistre au démarrage
2. Eureka maintient un registre actif des instances
3. Les clients interrogent Eureka pour localiser les services
4. Heartbeat régulier pour détecter les pannes

**Avantages** :
- ✅ Découverte automatique des services
- ✅ Pas de configuration IP en dur
- ✅ Résilience et haute disponibilité
- ✅ Support du scaling horizontal

### ⚙️ **Config Server - Configuration Centralisée**
**Rôle** : Gestion centralisée des configurations

**Fonctionnement** :
- Stockage des fichiers de configuration (Git, système de fichiers)
- Distribution aux microservices au démarrage
- Support des profils (dev, prod, test)
- Rechargement à chaud via `/actuator/refresh`

**Avantages** :
- ✅ Configuration unique pour tous les environnements
- ✅ Pas de rebuild pour changer une config
- ✅ Versioning des configurations
- ✅ Sécurité (chiffrement)

---

## 💻 Frontend - Application Angular

### 🎨 Interface Utilisateur Moderne
Application Angular standalone avec Material Design intégrant des fonctionnalités avancées de visualisation et de gestion.

### 📱 Modules et Composants

#### 1. **Dashboard (Tableau de Bord)** 📊
- **4 cartes statistiques animées**  :
  - Total Réservoirs 
  - Total Pompes
  - Total Débits 
  - Total Consommations 
- **Dashboard rapide** : 4 cartes (Aujourd'hui, Cette semaine, Ce mois, Total)
- **Filtres intelligents** :
  - Période : Jour/Semaine/Mois
  - Pompe : Toutes ou sélection spécifique
- **Statistiques détaillées** : Énergie totale, moyenne, min, max, nombre de mesures, durée totale
- **Historique des consommations** :
  - Table paginée avec 50 dernières entrées
  - Colonnes : Date, Pompe, Énergie (kWh), Durée (minutes entières)


#### 2. **Gestion des Réservoirs** 💧
- **Table interactive** : tri, recherche, pagination
- **CRUD complet** : Créer, Lire, Modifier, Supprimer
- **Barre de progression** : Visualisation du taux de remplissage (couleur dynamique)
- **Dialog de visualisation moderne** :
  - Header avec effet vague et dégradé bleu
  - Gauge circulaire SVG animée pour le taux de remplissage
  - 4 cartes métriques avec dégradés (Capacité, Volume actuel, Disponible, % libre)
  - Badge de statut dynamique (Critique/Bas/Normal/Optimal)
  - Animations : pulse, shimmer, transitions fluides

#### 3. **Gestion des Pompes** ⚡
- **Table Material** : Affichage des pompes avec chips colorés selon statut
- **Gestion des statuts** : ACTIF (vert), INACTIF (rouge), EN_MAINTENANCE (orange)
- **Dialog de détails électrique** :
  - Header dégradé violet/rose avec icône animée (pulse)
  - Cercle de puissance central avec effet lumineux
  - 4 cartes métriques (Référence, Statut, Date mise en service, Durée de service)
  - Barre de puissance animée avec effet shimmer
  - Informations techniques (ID, Type, Efficacité calculée)
  - Animations électriques sur l'icône bolt

#### 4. **Mesures de Débit** 🌊
- **Formulaire de saisie** : Débit, unité (m³/h, L/min, L/s), pompe, date
- **Validation** : Vérification de disponibilité énergétique via Feign
- **Table avec filtres** : Recherche en temps réel
- **Actions** : Modifier, Supprimer
- **Design optimisé** : Bouton "Nouvelle Mesure" aligné à l'extrême droite



#### 6. **Système d'Alertes** 🚨
- **Notifications en temps réel** via RabbitMQ
- **Liste des alertes** : Surconsommation énergétique, niveaux critiques
- **Badges colorés** : Priorité (critique, importante, normale)
- **Historique complet**

### 🎨 Design System



**Composants Material** :
- Cards, Tables, Forms, Dialogs
- Progress bars, Chips, Badges
- Icons (Material Icons)
- Snackbars pour notifications

### 🔌 Services Angular

1. **ReservoirService** : CRUD réservoirs, taux de remplissage
2. **PompeService** : CRUD pompes, vérification disponibilité
3. **DebitMesureService** : CRUD débits avec validation énergétique
4. **ConsommationService** : Consommations électriques
5. **SuiviEnergetiqueService** : Statistiques, tendances, comparaisons, historique
6. **AlerteService** : Gestion des alertes


---

## 🛠️ Technologies utilisées

### 🖥️ Backend
- ☕ **Java 17+**
- 🌱 **Spring Boot 4.x** (Microservices)
- ☁️ **Spring Cloud** (Eureka, Config Server, Gateway, OpenFeign)
- 🗃️ **Spring Data JPA** (Hibernate)
- 🐰 **RabbitMQ** (AMQP)
- 🐘 **PostgreSQL / H2** (Base de données)
- 🔧 **Lombok** (Réduction boilerplate)
- 🧩 **Maven** (Gestion de dépendances)

### 💻 Frontend
- 🅰️ **Angular 18** (Standalone components)
- 🟦 **TypeScript 5+**
- 🎨 **Angular Material** (UI Components)
- 📊 **Material Icons**
- 🎭 **SCSS** (Styles avancés)
- 🔄 **RxJS** (Programmation réactive)
- 📡 **HttpClient** (Appels API)

---

## 🗂️ Structure du projet

```
GestionEauEnergie/
│
├── Backend/
│   ├── mseau/              # Microservice gestion de l'eau 💧
│   │   ├── Controllers/    # REST Controllers (Reservoir, Debit, Alerte, Optimisation)
│   │   ├── Services/       # Logique métier
│   │   ├── Repositories/   # Accès données JPA
│   │   ├── Entities/       # Modèles de données (Reservoir, DebitMesure, Alerte)
│   │   ├── Feign/          # Clients Feign (EnergieFeignClient)
│   │   ├── Listener/       # Listeners RabbitMQ (EnergyEventListener)
│   │   ├── Config/         # Configuration RabbitMQ, CORS
│   │   └── Event/          # Événements (OverConsumptionEvent)
│   │
│   ├── msenergie/          # Microservice gestion de l'énergie ⚡
│   │   ├── Controllers/    # REST Controllers (Pompe, Consommation)
│   │   ├── Services/       # Logique métier (ConsommationService avec stats avancées)
│   │   ├── Repositories/   # Accès données JPA
│   │   ├── Entities/       # Modèles (Pompe, ComsommationElectrique)
│   │   ├── DTO/            # Data Transfer Objects (Statistiques, Tendances, Comparaisons)
│   │   ├── Config/         # Configuration RabbitMQ, CORS
│   │   └── Event/          # Événements (OverConsumptionEvent)
│   │
│   ├── mseureka/           # Service de découverte Eureka 🔍
│   │   └── @EnableEurekaServer
│   │
│   ├── configserver/       # Configuration centralisée ⚙️
│   │   └── @EnableConfigServer
│   │
│   └── gateway/            # Passerelle API 🚪
│       └── Routes configuration (Eau, Énergie)
│
└── FrontendGestionEauEnergie/  # Application Angular
    ├── src/app/
    │   ├── components/
    │   │   ├── dashboard/           # Tableau de bord avec cartes animées
    │   │   ├── reservoirs/          # Gestion réservoirs + Dialog moderne
    │   │   ├── pompes/              # Gestion pompes + Dialog électrique
    │   │   ├── debits/              # Mesures de débit
    │   │   ├── consommations/       # Consommations électriques
    │   │   ├── suivi-energetique/   # Suivi énergétique détaillé
    │   │   ├── alertes/             # Système d'alertes
    │   │   ├── navbar/              # Navigation principale
    │   │   └── sidebar/             # Menu latéral
    │   │
    │   ├── services/                # Services HTTP
    │   │   ├── reservoir.service.ts
    │   │   ├── pompe.service.ts
    │   │   ├── debit-mesure.service.ts
    │   │   ├── consommation.service.ts
    │   │   ├── suivi-energetique.service.ts
    │   │   └── alerte.service.ts
    │   │
    │   ├── models/                  # Interfaces TypeScript
    │   └── shared/                  # Module Material partagé
    │
    ├── proxy.conf.json              # Configuration proxy
    └── angular.json
```

---

## 🚀 Lancement du projet

### Backend

1. **Démarrer les services dans l'ordre** :
```bash
# 1. Eureka Server
cd Backend/mseureka
mvn spring-boot:run

# 2. Config Server
cd Backend/configserver
mvn spring-boot:run

# 3. Microservices
cd Backend/mseau
mvn spring-boot:run

cd Backend/msenergie
mvn spring-boot:run

# 4. Gateway
cd Backend/gateway
mvn spring-boot:run
```


# Accès interface :
```

### Frontend

```bash
cd FrontendGestionEauEnergie
npm install
npm start
# Application disponible sur http://localhost:4200
```

---


## 👤 Auteur
- **Miled Dorra**

---

