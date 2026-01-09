# ☸️ Déploiement Kubernetes - GestionEauEnergie

Ce dossier contient tous les fichiers de configuration Kubernetes pour déployer l'architecture microservices sur un cluster Kubernetes.

## 📋 Contenu du dossier

- `mysql.yaml` - Base de données MySQL avec PersistentVolumeClaim
- `deployment-configserver.yaml` - Config Server (configuration centralisée)
- `deployment-eureka.yaml` - Eureka Server (service discovery)
- `deployment-gateway.yaml` - API Gateway (point d'entrée unique)
- `deployment-eau.yaml` - Microservice Gestion de l'Eau
- `deployment-energie.yaml` - Microservice Gestion de l'Énergie

## 🏗️ Architecture Kubernetes

```
┌─────────────────────────────────────────────────────────┐
│                  Cluster Kubernetes                     │
│  ┌───────────────────────────────────────────────────┐  │
│  │        Namespace: microservices-sb                │  │
│  │                                                   │  │
│  │  ┌──────────────┐      ┌──────────────┐           │  │
│  │  │ Config Server│      │ Eureka Server│           │  │
│  │  │   ClusterIP  │      │   NodePort   │           │  │
│  │  │   Port 8099  │      │ 30088 (ext)  │           │  │
│  │  └──────────────┘      └──────────────┘           │  │
│  │                                                   │  │
│  │  ┌──────────────┐      ┌──────────────┐           │  │
│  │  │   MS Eau     │      │  MS Energie  │           │  │
│  │  │   NodePort   │      │   NodePort   │           │  │
│  │  │ 30066 (ext)  │      │ 30055 (ext)  │           │  │
│  │  └──────────────┘      └──────────────┘           │  │
│  │                                                   │  │
│  │  ┌──────────────┐      ┌──────────────┐           │  │
│  │  │ API Gateway  │      │   MySQL DB   │           │  │
│  │  │   NodePort   │      │   ClusterIP  │           │  │
│  │  │ 30099 (ext)  │      │   Port 3306  │           │  │
│  │  └──────────────┘      └──────────────┘           │  │
│  │                                                   │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 🚀 Déploiement

### Prérequis

✅ Kubernetes cluster actif (Minikube, Docker Desktop, ou cloud)  
✅ `kubectl` installé et configuré  
✅ Images Docker poussées sur GitLab Container Registry

### Étape 1 : Créer le namespace

```bash
kubectl create namespace microservices-sb
```

### Étape 2 : Déployer dans l'ordre

**Important** : Respecter cet ordre pour éviter les erreurs de dépendances.

```powershell
# 1. Base de données MySQL (doit être prête en premier)
kubectl apply -f mysql.yaml
kubectl wait --for=condition=ready pod -l app=mysql-db -n microservices --timeout=120s

# 2. Config Server (configuration centralisée)
kubectl apply -f deployment-configserver.yaml
kubectl wait --for=condition=ready pod -l app=config-server -n microservices --timeout=120s

# 3. Eureka Server (service discovery)
kubectl apply -f deployment-eureka.yaml
kubectl wait --for=condition=ready pod -l app=eureka-server -n microservices --timeout=120s

# 4. Microservices métiers (peuvent démarrer en parallèle)
kubectl apply -f deployment-eau.yaml
kubectl apply -f deployment-energie.yaml

# 5. API Gateway (dernier, car dépend des autres services)
kubectl apply -f deployment-gateway.yaml
```

### Étape 3 : Vérifier le déploiement

```bash
# Voir l'état de tous les pods
kubectl get pods -n microservices-sb

# Voir tous les services avec leurs ports
kubectl get svc -n microservices-sb

# Voir les détails d'un pod
kubectl describe pod <pod-name> -n microservices-sb

# Voir les logs d'un service
kubectl logs -f deployment/api-gateway -n microservices-sb
```

## 🌐 Accès aux services

### Services exposés via NodePort

| Service | URL | Port Interne | NodePort |
|---------|-----|--------------|----------|
| **Eureka Server** | http://localhost:30088 | 8080 | 30088 |
| **API Gateway** | http://localhost:30099 | 9095 | 30099 |
| **MS Eau** | http://localhost:30066 | 8026 | 30066 |
| **MS Energie** | http://localhost:30055 | 8025 | 30055 |

### Services internes (ClusterIP)

| Service | Port | Type |
|---------|------|------|
| **Config Server** | 8099 | ClusterIP |
| **MySQL DB** | 3306 | ClusterIP |

## 📝 Description des fichiers

### mysql.yaml

```yaml
apiVersion: v1
kind: PersistentVolumeClaim  # Stockage persistant pour MySQL
---
apiVersion: apps/v1
kind: Deployment             # Déploiement MySQL
---
apiVersion: v1
kind: Service                # Service ClusterIP (interne)
```

**Configuration** :
- Image : `mysql:8.0`
- Storage : 2Gi (PersistentVolumeClaim)
- Variables d'environnement : `MYSQL_ROOT_PASSWORD`, `MYSQL_DATABASE`

### deployment-configserver.yaml

```yaml
apiVersion: apps/v1
kind: Deployment             # Déploiement Config Server
---
apiVersion: v1
kind: Service                # Service ClusterIP
```

**Configuration** :
- Image : `registry.gitlab.com/dorramiled/gestioneauenergiemssb/configserver:latest`
- Port : 8099
- Type : ClusterIP (accès interne uniquement)

### deployment-eureka.yaml

```yaml
apiVersion: apps/v1
kind: Deployment             # Déploiement Eureka Server
---
apiVersion: v1
kind: Service                # Service NodePort
```

**Configuration** :
- Image : `registry.gitlab.com/dorramiled/gestioneauenergiemssb/mseureka:latest`
- Port : 8080
- Type : NodePort (port 30088)
- Accessible depuis le navigateur pour voir le dashboard

### deployment-gateway.yaml

```yaml
apiVersion: apps/v1
kind: Deployment             # Déploiement API Gateway
---
apiVersion: v1
kind: Service                # Service NodePort
```

**Configuration** :
- Image : `registry.gitlab.com/dorramiled/gestioneauenergiemssb/gateway:latest`
- Port : 9095
- Type : NodePort (port 30099)
- Point d'entrée unique pour toutes les requêtes

### deployment-eau.yaml

```yaml
apiVersion: apps/v1
kind: Deployment             # Déploiement MS Eau
---
apiVersion: v1
kind: Service                # Service NodePort
```

**Configuration** :
- Image : `registry.gitlab.com/dorramiled/gestioneauenergiemssb/mseau:latest`
- Port : 8026
- Type : NodePort (port 30066)

### deployment-energie.yaml

```yaml
apiVersion: apps/v1
kind: Deployment             # Déploiement MS Energie
---
apiVersion: v1
kind: Service                # Service NodePort
```

**Configuration** :
- Image : `registry.gitlab.com/dorramiled/gestioneauenergiemssb/msenergie:latest`
- Port : 8025
- Type : NodePort (port 30055)

## 🔧 Commandes utiles

#
### Logs et debugging

```bash
# Voir les logs d'un pod
kubectl logs <pod-name> -n microservices-sb

# Suivre les logs en temps réel
kubectl logs -f <pod-name> -n microservices-sb

# Logs des 100 dernières lignes
kubectl logs --tail=100 <pod-name> -n microservices-sb

# Exécuter une commande dans un pod
kubectl exec -it <pod-name> -n microservices-sb -- /bin/bash
```

### Nettoyage

```bash
# Supprimer tous les déploiements
kubectl delete -f deployment-configserver.yaml
kubectl delete -f deployment-eureka.yaml
kubectl delete -f deployment-gateway.yaml
kubectl delete -f deployment-eau.yaml
kubectl delete -f deployment-energie.yaml
kubectl delete -f mysql.yaml

# Ou supprimer tout le namespace (⚠️ supprime tout)
kubectl delete namespace microservices-sb
```

## 🔐 Images privées GitLab

Si vos images GitLab sont **privées**, vous devez créer un secret Docker :

```powershell
kubectl create secret docker-registry gitlab-registry-secret `
  --docker-server=registry.gitlab.com `
  --docker-username=VOTRE_USERNAME `
  --docker-password=VOTRE_TOKEN `
  --docker-email=votre-email@example.com `
  -n microservices
```

Puis décommentez `imagePullSecrets` dans chaque fichier YAML :

```yaml
spec:
  imagePullSecrets:
    - name: gitlab-registry-secret
  containers:
    - name: config-server
      image: registry.gitlab.com/...
```

## 🧪 Tests et vérification

### 1. Vérifier Eureka Dashboard

Accédez à http://localhost:30088 et vérifiez que tous les services sont enregistrés :
- CONFIG-SERVER
- MS-EAU
- MS-ENERGIE  
- API-GATEWAY




### 3. Vérifier la santé des services

```bash
# Tous les pods doivent être en état "Running"
kubectl get pods -n microservices-sb

# Exemple de sortie attendue :
# NAME                              READY   STATUS    RESTARTS   AGE
# api-gateway-xxx                   1/1     Running   0          5m
# config-server-xxx                 1/1     Running   0          10m
# eureka-server-xxx                 1/1     Running   0          8m
# ms-eau-xxx                        1/1     Running   0          3m
# ms-energie-xxx                    1/1     Running   0          3m
# mysql-db-xxx                      1/1     Running   0          15m
```

## ⚠️ Troubleshooting

### Pod en état "ImagePullBackOff"

**Cause** : Impossible de télécharger l'image depuis GitLab.

**Solution** :
1. Vérifier que l'image existe sur GitLab Registry
2. Vérifier que le registry est public ou créer un secret
3. Vérifier le nom de l'image dans le YAML

```bash
# Voir les détails de l'erreur
kubectl describe pod <pod-name> -n microservices-sb
```

### Pod en état "CrashLoopBackOff"

**Cause** : L'application crash au démarrage.

**Solution** :
```bash
# Voir les logs pour identifier l'erreur
kubectl logs <pod-name> -n microservices-sb

# Erreurs communes :
# - Base de données non accessible
# - Eureka server non joignable
# - Config server non disponible
```

### Service non accessible

**Cause** : Port ou service mal configuré.

**Solution** :
```bash
# Vérifier que le service existe
kubectl get svc -n microservices

# Vérifier le port-mapping
kubectl describe svc <service-name> -n microservices

# Tester depuis l'intérieur du cluster
kubectl run test-pod --rm -it --image=busybox -n microservices -- wget -O- http://api-gateway:9095
```


## 👤 Auteur

**Miled Dorra**

---

✅ **Statut** : Configuration Kubernetes prête pour production  
📅 **Dernière mise à jour** : Janvier 2026
