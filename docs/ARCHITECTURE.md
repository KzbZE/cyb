# Architecture & Roadmap

## Stack Technique

### Backend
- **Framework** : NestJS 10 (TypeScript)
- **ORM** : Prisma 5
- **Database** : PostgreSQL 16
- **Cache/Queue** : Redis 7 + BullMQ
- **Search** : Typesense 26 (full-text search)
- **Auth** : JWT + Passport
- **Scheduling** : @nestjs/schedule (cron jobs)
- **Documentation** : Swagger/OpenAPI

### Frontend
- **Framework** : Next.js 14 (App Router)
- **Language** : TypeScript
- **Styling** : Tailwind CSS
- **State** : React Query (TanStack Query)
- **HTTP Client** : Axios
- **Forms** : React Hook Form + Zod

### Infrastructure
- **Containers** : Docker + Docker Compose
- **Development** : Hot reload (watch mode)
- **Production** : Node.js standalone

## Architecture Modulaire

### Backend Modules

```
backend/src/
├── auth/              # Authentication (JWT, Passport)
├── users/             # User management
├── items/             # Cyber items CRUD + filters
├── sources/           # RSS/API sources management
├── ingestion/         # Ingestion layer
│   ├── connectors/    # RSS, API, Scraper connectors
│   ├── processor/     # Bull queue processor
│   └── scheduler/     # Cron scheduler
├── scoring/           # Scoring algorithms
└── common/            # Shared services (Prisma, utils)
```

### Data Flow

```
Sources (RSS/API)
    ↓
RssConnectorService → fetch & parse
    ↓
IngestionQueue (BullMQ)
    ↓
IngestionProcessor
    ↓ (deduplicate)
    ↓ (normalize)
    ↓ (store in DB)
    ↓
ScoringService → calculate score
    ↓
Item stored with score
    ↓
Frontend (React Query) → display
```

## Database Schema

### Tables

- **users** : Authentication & RBAC
- **sources** : Data sources (RSS feeds, APIs)
- **items** : Aggregated cyber items (CVEs, news, alerts)
- **tags** : Categorization tags
- **item_tags** : Many-to-many relation
- **user_read_items** : Tracking read status per user

### Indexes

- `items.publishedAt` : Sort by date
- `items.score` : Filter by criticality
- `items.contentHash` : Deduplication
- `items.status` : Filter by status

## Scoring Algorithm (MVP)

**Formula** : Keyword matching + metadata bonus

### Keywords & Weights

```typescript
Critical keywords:
- "actively exploited": 40pts
- "zero-day", "0day": 35pts
- "in the wild": 30pts
- "remote code execution", "rce": 25pts
- "privilege escalation": 20pts
- "ransomware": 20pts
- "critical": 15pts

Vendor bonus:
- "microsoft", "windows", "outlook", etc.: +8-10pts

Metadata bonus:
- CVSS >= 9.0: +25pts
- CVSS >= 7.0: +15pts
- exploited = true: +30pts
```

**Max score** : 100

## API Endpoints

### Authentication
- `POST /api/auth/login` : Login with username/password

### Items
- `GET /api/items` : List items (pagination, filters, search)
- `GET /api/items/stats` : Get statistics
- `GET /api/items/:id` : Get single item
- `PATCH /api/items/:id/status` : Update status
- `PATCH /api/items/:id/read` : Mark as read
- `DELETE /api/items/:id` : Delete item

### Sources
- `GET /api/sources` : List all sources
- `GET /api/sources/:id` : Get single source
- `PATCH /api/sources/:id/toggle` : Enable/disable source

### Users
- `GET /api/users` : List users
- `GET /api/users/:id` : Get user

## Frontend Pages

- `/` : Redirect to dashboard or login
- `/login` : Authentication page
- `/dashboard` : Main dashboard with items list

### Components

```
components/
├── items/
│   ├── item-card.tsx       # Item display card
│   └── items-list.tsx      # List with filters/pagination
└── ui/                     # Reusable UI components (future)
```

## Ingestion Schedule

- **Default** : Every 10 minutes (configurable via `INGESTION_SCHEDULE_CRON`)
- **Manual trigger** : Via API endpoint
- **Error handling** : Failed sources logged, others continue

## Deduplication Strategy

**Method** : SHA256 hash of `title + url`

- If hash exists → skip (duplicate)
- If hash doesn't exist → insert new item

**Future** : Fuzzy matching for similar items (Levenshtein distance, embeddings)

## Security

### MVP
- JWT authentication
- Password hashing (bcrypt)
- CORS enabled
- Input validation (class-validator)

### V1 Planned
- RBAC (role-based access control)
- Multi-tenant support
- Rate limiting
- Audit logging
- Secrets management (Vault)

## Performance

### Optimizations
- Database indexes on frequently queried fields
- Redis caching for sessions
- Async processing with queues (BullMQ)
- Pagination (default 20 items/page)

### Scalability
- Horizontal scaling : Add more workers for ingestion
- Database connection pooling
- Redis as distributed cache

## Monitoring & Observability

### MVP
- Console logs
- NestJS built-in logger

### V1 Planned
- Prometheus metrics
- ELK/Loki for centralized logs
- Jaeger for distributed tracing
- Health check endpoints

---

## Roadmap V1 (2-3 mois)

### 1. Multi-tenant & RBAC
- [ ] Organizations (tenants)
- [ ] Granular permissions
- [ ] User invitations

### 2. Advanced Enrichment
- [ ] Automatic CVE/CWE extraction
- [ ] IOC extraction (IPs, domains, hashes)
- [ ] MITRE ATT&CK mapping
- [ ] ML-based tagging

### 3. Automation & Rules
- [ ] Rules engine (if/then conditions)
- [ ] Auto-tagging rules
- [ ] Auto-notification rules
- [ ] Escalation workflows

### 4. Integrations
- [ ] Slack notifications
- [ ] Microsoft Teams notifications
- [ ] Email digests (daily/weekly)
- [ ] Webhooks for external systems
- [ ] Jira ticket creation (optional)
- [ ] ServiceNow integration (optional)

### 5. Catalogue Outils
- [ ] CRUD outils internes
- [ ] Versioning
- [ ] Changelogs
- [ ] Tags & categories

### 6. Dashboard SOC
- [ ] Vue "Triage" (inbox)
- [ ] Vue "Action" (assigned items)
- [ ] Vue "KPIs" (metrics, charts)
- [ ] Vue "Post-mortem" (closed incidents)

### 7. Knowledge Base
- [ ] CRUD playbooks
- [ ] CRUD procedures
- [ ] CRUD tutorials
- [ ] Search & categorization

### 8. Advanced Search
- [ ] Elasticsearch/Typesense full integration
- [ ] Faceted search
- [ ] Similarity search
- [ ] Saved searches

### 9. Exports & Reports
- [ ] Export CSV/JSON
- [ ] Export PDF reports
- [ ] Scheduled reports
- [ ] Custom report templates

### 10. UI/UX Improvements
- [ ] Dark mode
- [ ] Customizable dashboard
- [ ] Keyboard shortcuts
- [ ] Bulk actions
- [ ] Item comments

---

## Roadmap V2 (6 mois+)

### 1. Social Media Integration
- [ ] X/Twitter integration (via official API)
- [ ] LinkedIn integration (via official API)
- [ ] Content moderation

### 2. Intelligence Layer
- [ ] Graph database (Neo4j) for relations
- [ ] CVE → Product → Exploit → IOC → Campaign
- [ ] ML clustering for campaign detection
- [ ] Anomaly detection
- [ ] Predictive scoring

### 3. Threat Hunting
- [ ] Custom queries builder
- [ ] Query sharing
- [ ] Query templates
- [ ] YARA rules support

### 4. Collaboration
- [ ] Comments on items
- [ ] @mentions
- [ ] Internal notes
- [ ] Team assignments

### 5. Mobile App
- [ ] iOS app
- [ ] Android app
- [ ] Push notifications
- [ ] On-the-go triage

### 6. Advanced Analytics
- [ ] Trend analysis
- [ ] Threat actor profiling
- [ ] Vulnerability timeline
- [ ] Attack surface monitoring

### 7. API & Integrations
- [ ] Public API for partners
- [ ] Webhooks
- [ ] Custom connectors SDK
- [ ] Zapier integration

### 8. Compliance & Audit
- [ ] GDPR compliance features
- [ ] Audit trail (all actions)
- [ ] Retention policies
- [ ] Data anonymization

---

## Risques & Mitigations

### Techniques

| Risque | Impact | Mitigation |
|--------|--------|------------|
| RSS feeds down | Moyen | Retry logic, skip failed sources |
| Rate limiting (APIs) | Moyen | Respect rate limits, implement backoff |
| Database performance | Élevé | Indexes, query optimization, caching |
| Queue overflow | Moyen | Set max queue size, monitoring |

### Légaux

| Risque | Impact | Mitigation |
|--------|--------|------------|
| Scraping non autorisé | Élevé | Utiliser uniquement APIs officielles ou RSS publics |
| GDPR (données personnelles) | Élevé | Pas de collecte de PII, anonymisation |
| Copyright (contenu) | Moyen | Stocker uniquement titre/description/URL, pas de contenu complet |

### Opérationnels

| Risque | Impact | Mitigation |
|--------|--------|------------|
| Faux positifs scoring | Moyen | Feedback loop, ajustement des poids |
| Surcharge d'alertes | Élevé | Scoring strict, filtres intelligents |
| Maintenance sources | Moyen | Monitoring, alertes sur erreurs d'ingestion |

---

## Coûts Estimés (Production)

### Infrastructure (cloud - AWS/Azure)

- **Compute** : 2x VM (backend + workers) → ~$100-150/mois
- **Database** : PostgreSQL managed → ~$50-100/mois
- **Redis** : Managed cache → ~$30-50/mois
- **Storage** : S3/Blob (~100GB) → ~$10/mois
- **CDN** : Cloudflare/CloudFront → ~$20/mois

**Total** : ~$210-330/mois

### Services externes (optionnel)

- **Typesense Cloud** : ~$30/mois
- **Monitoring** : Datadog/New Relic → ~$50/mois
- **Logs** : ELK Cloud → ~$50/mois

**Total avec services** : ~$340-460/mois

### Self-hosted (on-premise)

- Serveurs existants → $0
- Maintenance interne

---

## Contacts & Support

- **Repo** : [GitHub](https://github.com/your-org/cyb)
- **Issues** : [GitHub Issues](https://github.com/your-org/cyb/issues)
- **Docs** : `/docs` folder
