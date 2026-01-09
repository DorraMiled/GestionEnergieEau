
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
│       ├── Dockerfile                 # Build Docker du gateway
│       └── Routes configuration (Eau, Énergie)
│
├── FrontendGestionEauEnergie/  # Application Angular
│   ├── src/app/
│   │   ├── components/
│   │   │   ├── dashboard/           # Tableau de bord avec cartes animées
│   │   │   ├── reservoirs/          # Gestion réservoirs + Dialog moderne
│   │   │   ├── pompes/              # Gestion pompes + Dialog électrique
│   │   │   ├── debits/              # Mesures de débit
│   │   │   ├── consommations/       # Consommations électriques
│   │   │   ├── suivi-energetique/   # Suivi énergétique détaillé
│   │   │   ├── alertes/             # Système d'alertes
│   │   │   ├── navbar/              # Navigation principale
│   │   │   └── sidebar/             # Menu latéral
│   │   │
│   │   ├── services/                # Services HTTP
│   │   │   ├── reservoir.service.ts
│   │   │   ├── pompe.service.ts
│   │   │   ├── debit-mesure.service.ts
│   │   │   ├── consommation.service.ts
│   │   │   ├── suivi-energetique.service.ts
│   │   │   └── alerte.service.ts
│   │   │
│   │   ├── models/                  # Interfaces TypeScript
│   │   └── shared/                  # Module Material partagé
│   │
│   ├── Dockerfile                   # Build multi-stage (Node + Nginx)
│   ├── nginx.conf                   # Configuration Nginx avec proxy API
│   ├── proxy.conf.json              # Configuration proxy développement
│   ├── angular.json                 # Configuration Angular
│   └── package.json
│
└── K8S/                             # Configuration Kubernetes
    ├── mysql.yaml                   # Base de données MySQL
    ├── deployment-configserver.yaml # Config Server
    ├── deployment-eureka.yaml       # Eureka Server
    ├── deployment-gateway.yaml      # API Gateway
    ├── deployment-eau.yaml          # Microservice Eau
    ├── deployment-energie.yaml      # Microservice Énergie
    ├── deployment-frontend.yaml     # Frontend Angular (Nginx)
    └── README.md                    # Documentation Kubernetes
```

---

## 🚀 Lancement du projet

### 📦 Option 1 : Déploiement Local (Sans Docker)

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

---

### 🐳 Option 2 : Déploiement avec Docker

#### Étape 1 : Build des fichiers JAR

Builder chaque microservice avec Maven


#### Étape 2 : Créer les images Docker
```powershell
# Build des images Docker depuis la racine du projet
docker build -t mseureka:latest .\Backend\mseureka
docker build -t configserver:latest .\Backend\configserver
docker build -t gateway:latest .\Backend\gateway
docker build -t mseau:latest .\Backend\mseau
docker build -t msenergie:latest .\Backend\msenergie

# Vérifier les images créées
docker images
```

#### Étape 3 : Créer un réseau Docker
```bash
docker network create microservices-network
```

#### Étape 4 : Lancer les containers
```powershell
# 1. MySQL Database
docker run -d --name mysql-db --network microservices-network `
  -e MYSQL_ROOT_PASSWORD=root `
  -e MYSQL_DATABASE=eaudb `
  -p 3306:3306 mysql:8.0

# 2. Eureka Server
docker run -d --name eureka-server --network microservices-network `
  -p 8080:8080 mseureka:latest

# 3. Config Server
docker run -d --name config-server --network microservices-network `
  -p 8099:8099 `
  -e EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://eureka-server:8080/eureka/ `
  configserver:latest

# 4. Microservices
docker run -d --name ms-eau --network microservices-network `
  -p 8026:8026 `
  -e EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://eureka-server:8080/eureka/ `
  mseau:latest

docker run -d --name ms-energie --network microservices-network `
  -p 8025:8025 `
  -e EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://eureka-server:8080/eureka/ `
  msenergie:latest

# 5. API Gateway
docker run -d --name api-gateway --network microservices-network `
  -p 9095:9095 `
  -e EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://eureka-server:8080/eureka/ `
  gateway:latest

# 6. Frontend Angular (avec Nginx)
docker run -d --name frontend-angular --network microservices-network `
  -p 80:80 `
  frontend-eau-energie:latest
```

#### Étape 5 : Vérifier les containers
```bash
docker ps
```

**Accès aux services** :
- Frontend : http://localhost:80
- Gateway : http://localhost:9095
- Eureka : http://localhost:8080

---

### ☸️ Option 3 : Déploiement sur Kubernetes (Production)

#### Étape 1 : Préparer les images pour GitLab Registry

```powershell
# Se connecter au GitLab Container Registry
docker login registry.gitlab.com

# Tagger les images Backend avec le nom du registry GitLab
docker tag mseureka:latest registry.gitlab.com/dorramiled/gestioneauenergiemssb/mseureka:latest
docker tag configserver:latest registry.gitlab.com/dorramiled/gestioneauenergiemssb/configserver:latest
docker tag gateway:latest registry.gitlab.com/dorramiled/gestioneauenergiemssb/gateway:latest
docker tag mseau:latest registry.gitlab.com/dorramiled/gestioneauenergiemssb/mseau:latest
docker tag msenergie:latest registry.gitlab.com/dorramiled/gestioneauenergiemssb/msenergie:latest

# Tagger l'image Frontend
docker tag frontend-eau-energie:latest registry.gitlab.com/dorramiled/gestioneauenergiemssb/frontend:latest

# Push des images Backend vers GitLab
docker push registry.gitlab.com/dorramiled/gestioneauenergiemssb/mseureka:latest
docker push registry.gitlab.com/dorramiled/gestioneauenergiemssb/configserver:latest
docker push registry.gitlab.com/dorramiled/gestioneauenergiemssb/gateway:latest
docker push registry.gitlab.com/dorramiled/gestioneauenergiemssb/mseau:latest
docker push registry.gitlab.com/dorramiled/gestioneauenergiemssb/msenergie:latest

# Push de l'image Frontend vers GitLab
docker push registry.gitlab.com/dorramiled/gestioneauenergiemssb/frontend:latest
```

#### Étape 2 : Créer le namespace Kubernetes

```bash
kubectl create namespace microservices-sb
```

#### Étape 3 : Déployer sur Kubernetes (ordre recommandé)

```powershell
# 1. Déployer MySQL
kubectl apply -f K8S/mysql.yaml
kubectl wait --for=condition=ready pod -l app=mysql-db -n microservices --timeout=120s

# 2. Déployer Config Server
kubectl apply -f K8S/deployment-configserver.yaml
kubectl wait --for=condition=ready pod -l app=config-server -n microservices --timeout=120s

# 3. Déployer Eureka Server
kubectl apply -f K8S/deployment-eureka.yaml
kubectl wait --for=condition=ready pod -l app=eureka-server -n microservices --timeout=120s

# 4. Déployer les microservices métiers
kubectl apply -f K8S/deployment-eau.yaml
kubectl apply -f K8S/deployment-energie.yaml

# 5. Déployer API Gateway
kubectl apply -f K8S/deployment-gateway.yaml
```

#### Étape 4 : Vérifier le déploiement Kubernetes

```bash
# Voir tous les pods
kubectl get pods -n microservices-sb

# Voir tous les services avec leurs ports
kubectl get svc -n microservices-sb

# Voir les logs d'un service
kubectl logs -f deployment/api-gateway -n microservices-sb
```

#### Étape 4 : Déployer le Frontend Angular sur Kubernetes

```powershell
# 1. Builder l'image Docker du frontend (multi-stage build avec Nginx)
cd FrontendGestionEauEnergie
docker build -t frontend-eau-energie:latest .

# 2. Tagger l'image pour GitLab Registry
docker tag frontend-eau-energie:latest registry.gitlab.com/dorramiled/gestioneauenergiemssb/frontend:latest

# 3. Pousser l'image vers GitLab
docker push registry.gitlab.com/dorramiled/gestioneauenergiemssb/frontend:latest

# 4. Déployer le frontend sur Kubernetes
cd ..
kubectl apply -f K8S/deployment-frontend.yaml

# 5. Vérifier le déploiement
kubectl get pods -n microservices-sb | Select-String frontend
kubectl get svc -n microservices-sb | Select-String frontend
```

**Notes importantes sur le Frontend** :
- Image optimisée : 83MB (Node.js build + Nginx Alpine)
- 2 replicas pour haute disponibilité
- Nginx intègre un proxy inverse qui redirige `/water/*` et `/energy/*` vers `api-gateway.microservices-sb.svc.cluster.local:9095`
- Configuration dans `FrontendGestionEauEnergie/nginx.conf`

#### Étape 5 : Vérifier le déploiement complet

```bash
# Voir tous les pods
kubectl get pods -n microservices-sb

# Voir tous les services avec leurs ports
kubectl get svc -n microservices-sb

# Voir tous les déploiements
kubectl get all -n microservices-sb

# Voir les logs du frontend
kubectl logs -f deployment/frontend-eau-energie -n microservices-sb
```

#### Accès aux services Kubernetes via NodePort

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend Angular** | `http://localhost:30100` | Interface utilisateur principale |
| **Eureka Server** | `http://localhost:30088` | Dashboard de découverte des services |
| **API Gateway** | `http://localhost:30099` | Point d'entrée API unique |
| **MS Eau** | `http://localhost:30066` | API Gestion de l'eau (accès direct) |
| **MS Energie** | `http://localhost:30055` | API Gestion de l'énergie (accès direct) |

**Architecture de communication** :
```
Utilisateur → Frontend (30100) → Nginx Proxy → API Gateway (30099) → Microservices
```

---

### 💻 Frontend (Développement Local)

Pour développer localement sans Kubernetes :

```bash
cd FrontendGestionEauEnergie
npm install
npm start
# Application disponible sur http://localhost:4200
```

**Configuration du proxy local** (`proxy.conf.json`) :
```json
{
  "/water/*": { "target": "http://localhost:30099" },
  "/energy/*": { "target": "http://localhost:30099" }
}
```

**Note** : Adapter le `target` selon votre environnement :
- Développement local : `http://localhost:9095`
- Docker : `http://localhost:9095`
- Kubernetes : `http://localhost:30099`

---


## 👤 Auteur
- **Miled Dorra**

---

