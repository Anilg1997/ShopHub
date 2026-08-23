# ShopHub — Local Development Setup

This guide deploys the full ShopHub stack locally using Docker Compose.

## Prerequisites

- **Docker** & **Docker Compose** v2+
- **8GB Docker memory** (Ollama + Postgres + Kafka need at least 6GB)

## Quick Start

```bash
# Clone the repo
git clone https://github.com/Anilg1997/ShopHub.git
cd ShopHub

# Start all services (recommended)
make setup
```

This will:
1. Start all Docker services
2. Pull Ollama models (first time only, ~2 min)
3. Seed demo data
4. Print access URLs

## Manual Start

```bash
# Start services
make up

# Pull Ollama models (first time only)
make pull-models

# Seed demo data
make seed
```

## Access the Application

| Service | URL | Notes |
|---------|-----|-------|
| **Frontend** | http://localhost:4200 | Angular 17 SPA |
| **AI Agent** | http://localhost:4200/agent | Chat with the agent |
| **API Gateway** | http://localhost:8080 | REST API |
| **n8n Automation** | http://localhost:5678 | admin/admin |
| **Ollama** | http://localhost:11434 | LLM inference |

## Login Credentials

| Role | Username | Password |
|------|----------|----------|
| User | `emilys` | `emilyspass` |

## Try the Agent Auto-Resolution Demo

After seeding, ask the agent about these orders:
- **ORD-20260820-PAYFAIL** — Payment failed (auto-retry demo)
- **ORD-20260819-OUTSTK** — Out of stock (substitution demo)
- **ORD-20260810-DELAYD** — Delivery delayed (compensation demo)
- **ORD-20260822-DUP01** — Duplicate order detection
- **ORD-20260818-PRCERR** — Price mismatch (escalation demo)

## Troubleshooting

### Ollama Model Pull Failing
```bash
docker exec shop-ollama ollama pull llama3.2
docker exec shop-ollama ollama pull nomic-embed-text
```

### Port Conflicts
All ports used by ShopHub:
| Port | Service |
|------|---------|
| 5432 | PostgreSQL |
| 9092 | Kafka |
| 2181 | Zookeeper |
| 11434 | Ollama |
| 8080 | API Gateway |
| 8081 | Auth Service |
| 8082 | Product Service |
| 8083 | Order Service |
| 8084 | Agent Service |
| 8085 | Billing Service |
| 8086 | Notification Service |
| 4200 | Frontend |
| 5678 | n8n |

### Docker Memory
Set Docker memory to **8GB** (Docker Desktop → Settings → Resources → Memory).

### pgvector Extension
```bash
docker exec shop-postgres psql -U shophub -d shophub -c "CREATE EXTENSION IF NOT EXISTS vector;"
```
