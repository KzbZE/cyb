# Cyber Aggregation Platform

Plateforme d'agrégation et d'analyse d'informations cyber - Single pane of glass pour SOC/SecOps.

## Vision

Agréger, normaliser, enrichir et prioriser les informations cyber provenant de multiples sources (RSS, APIs, blogs, réseaux sociaux, sources internes SOC) dans une interface unique.

## Architecture

- **Backend**: NestJS + Prisma + PostgreSQL + Redis
- **Frontend**: Next.js 14 + TypeScript + Tailwind
- **Ingestion**: Workers async (Bull queues)
- **Search**: Typesense (full-text)

## Structure du projet

```
cyb/
├── backend/          # API NestJS
├── frontend/         # UI Next.js
├── docker/           # Docker configs
└── docs/             # Documentation
```

## Roadmap MVP (2-4 semaines)

- [x] Structure projet
- [ ] Backend API (items, sources, auth)
- [ ] Ingestion RSS (5 CVE feeds + 2 blogs)
- [ ] Scoring basique
- [ ] Frontend (liste, filtres, recherche)
- [ ] Docker dev environment

## Quick Start

### Prérequis
- Node.js 20+
- Docker & Docker Compose
- pnpm (ou npm/yarn)

### Installation

```bash
# Cloner le repo
git clone <repo-url>
cd cyb

# Démarrer les services (PostgreSQL, Redis)
docker-compose up -d

# Backend
cd backend
pnpm install
pnpm prisma migrate dev
pnpm run start:dev

# Frontend
cd frontend
pnpm install
pnpm run dev
```

## Fonctionnalités MVP

### Ingestion
- 5 flux RSS CVE (NVD, CERT-FR, CISA, etc.)
- 2 blogs sécurité (KrebsOnSecurity, BleepingComputer)
- Détection doublons (hash titre)
- Scheduling toutes les 15 min

### Stockage & API
- Items normalisés (titre, description, date, source, URL)
- CRUD REST API
- Filtres : date, source, score
- Recherche titre/description

### Scoring
- Keywords critiques : "zero-day", "RCE", "actively exploited", "critical"
- Score 0-100

### UI
- Liste items avec pagination
- Filtres (date, source, score min)
- Recherche full-text
- Vue détail item

### Auth
- JWT simple
- Users hardcodés (MVP)

## Configuration

Variables d'environnement à définir :

```bash
# Backend (.env)
DATABASE_URL="postgresql://user:pass@localhost:5432/cyb"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-secret-key"

# Frontend (.env.local)
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
```

## Développement

```bash
# Backend (port 3000)
cd backend && pnpm run start:dev

# Frontend (port 3001)
cd frontend && pnpm run dev

# Prisma Studio (DB GUI)
cd backend && pnpm prisma studio
```

## V1 Features (post-MVP)

- Multi-tenant + RBAC
- Enrichissement CVE/CWE automatique
- Intégrations Slack/Teams
- Rules engine (alertes auto)
- Catalogue outils internes
- Dashboard SOC (triage, KPIs)

## License

Proprietary - Internal use only