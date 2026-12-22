# ShopHub Deployment and Operations

## Primitives

ShopHub uses Docker Compose for local/demo deployment and the AWS architecture
document for cloud deployment planning.

Required:
- Docker Desktop or Docker Engine with Compose v2
- 8 GB memory for Ollama, Kafka, PostgreSQL, and Spring services
- Java 17 for local Maven builds
- Node.js 18+ for Angular builds

## Local Deployment

```bash
git clone https://github.com/Anilg1997/ShopHub.git
cd ShopHub
cp .env.example .env
# Replace every placeholder in .env
make setup
```

`make setup` starts containers, pulls Ollama models, and seeds demo order issues.
Use `make logs-agent`, `make logs`, `make health`, and `make down` for operations.

## Production Configuration

Before Internet exposure:

1. Replace every `.env.example` placeholder with a unique secret.
2. Put PostgreSQL, Kafka, n8n, Ollama, and Spring services behind private networks.
3. Terminate TLS in a load balancer/reverse proxy.
4. Replace demo n8n credentials and payment/billing adapters.
5. Configure centralized logging, metrics, backups, and secret rotation.
6. Enforce resource limits and health checks on every container.
7. Use managed or highly available PostgreSQL and Kafka for production.
8. Verify authorization on every agent mutation; never trust client-supplied user IDs.

## Validation

```bash
./mvnw test -pl backend/agent-service
cd frontend/intellops-ui
npm ci
npm run build
docker compose config
docker compose up -d
docker compose ps
make health
```

Docker Compose will reject startup if required `.env` secrets are missing.
