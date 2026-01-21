# Quick Start Guide

Ce guide vous permet de démarrer rapidement la plateforme d'agrégation cyber.

## Prérequis

- Node.js 20+
- Docker & Docker Compose
- pnpm (recommandé) ou npm

## Installation

### 1. Démarrer les services (PostgreSQL, Redis, Typesense)

```bash
docker-compose up -d
```

Vérifier que les services sont démarrés :
```bash
docker-compose ps
```

### 2. Backend

```bash
cd backend

# Installer les dépendances
pnpm install
# ou: npm install

# Copier le fichier .env
cp .env.example .env

# Générer le client Prisma
pnpm prisma generate

# Créer la base de données et appliquer les migrations
pnpm prisma migrate dev --name init

# Seed la base avec des données de test
pnpm prisma:seed

# Démarrer le serveur de développement
pnpm run start:dev
```

Le backend sera accessible sur **http://localhost:3000**
La documentation Swagger sera sur **http://localhost:3000/api/docs**

### 3. Frontend

Ouvrir un nouveau terminal :

```bash
cd frontend

# Installer les dépendances
pnpm install
# ou: npm install

# Copier le fichier .env
cp .env.example .env.local

# Démarrer le serveur de développement
pnpm run dev
```

Le frontend sera accessible sur **http://localhost:3001**

## Accès à l'application

1. Ouvrir votre navigateur sur **http://localhost:3001**
2. Vous serez redirigé vers la page de login
3. Utiliser les credentials de test :
   - **Admin** : `admin` / `admin123`
   - **Analyst** : `analyst` / `analyst123`

## Premiers pas

### 1. Vérifier les sources

Les sources RSS sont pré-configurées lors du seed :
- NVD CVE Feed
- CERT-FR Alertes
- CISA Alerts
- KrebsOnSecurity
- BleepingComputer
- The Hacker News

### 2. Déclencher l'ingestion manuellement

L'ingestion automatique se déclenche toutes les 10 minutes par défaut.

Pour tester immédiatement, utiliser l'API :

```bash
# Depuis le terminal
curl -X POST http://localhost:3000/api/ingestion/trigger
```

Ou utiliser Swagger UI : http://localhost:3000/api/docs

### 3. Explorer les items

1. Aller sur le dashboard : http://localhost:3001/dashboard
2. Vous verrez les items agrégés avec :
   - Score de criticité (0-100)
   - Source d'origine
   - Tags automatiques
   - Filtres (source, score, statut)
   - Recherche full-text

### 4. Utiliser les filtres

- **Search** : Recherche dans titre, description, contenu
- **Source** : Filtrer par source spécifique
- **Min Score** : Afficher uniquement items critiques/high/medium
- **Status** : Filtrer par statut (unread, read, flagged, archived)

## Outils de développement

### Prisma Studio (GUI base de données)

```bash
cd backend
pnpm prisma studio
```

Accessible sur **http://localhost:5555**

### Swagger API Documentation

Accessible sur **http://localhost:3000/api/docs**

Permet de tester tous les endpoints API directement.

### Logs

Les logs du backend s'affichent dans le terminal où vous avez lancé `pnpm run start:dev`.

### Redis Commander (optionnel)

Pour inspecter les queues Redis :

```bash
docker run -d --name redis-commander \
  --link cyb-redis:redis \
  -e REDIS_HOSTS=local:redis:6379 \
  -p 8081:8081 \
  rediscommander/redis-commander
```

Accessible sur **http://localhost:8081**

## Troubleshooting

### Le backend ne démarre pas

1. Vérifier que PostgreSQL et Redis sont bien démarrés :
   ```bash
   docker-compose ps
   ```

2. Vérifier les logs Docker :
   ```bash
   docker-compose logs postgres
   docker-compose logs redis
   ```

3. Recréer la base de données :
   ```bash
   cd backend
   pnpm prisma migrate reset
   pnpm prisma:seed
   ```

### Le frontend ne se connecte pas au backend

1. Vérifier que le backend est bien démarré sur le port 3000
2. Vérifier le fichier `.env.local` du frontend :
   ```
   NEXT_PUBLIC_API_URL=http://localhost:3000/api
   ```

### Aucun item n'apparaît

1. Vérifier que le seed a bien été exécuté :
   ```bash
   cd backend
   pnpm prisma:seed
   ```

2. Déclencher manuellement l'ingestion :
   ```bash
   curl -X POST http://localhost:3000/api/ingestion/trigger
   ```

3. Vérifier les logs du backend pour voir les erreurs d'ingestion

### Erreur de connexion aux flux RSS

Certains flux RSS peuvent être temporairement indisponibles ou bloquer les requêtes automatiques.
Les erreurs sont loggées mais n'empêchent pas les autres sources de fonctionner.

## Prochaines étapes

1. **Ajouter vos propres sources** via l'API ou Prisma Studio
2. **Configurer le scheduling** d'ingestion (fichier `.env`)
3. **Personnaliser le scoring** (fichier `backend/src/scoring/scoring.service.ts`)
4. **Ajouter des tags** aux items
5. **Créer des règles d'automatisation** (V1)

## Arrêter l'application

```bash
# Arrêter le backend et frontend (Ctrl+C dans les terminaux)

# Arrêter les services Docker
docker-compose down

# Arrêter et supprimer les volumes (⚠️ efface les données)
docker-compose down -v
```
