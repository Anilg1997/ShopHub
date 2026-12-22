# ShopHub Production Readiness

## Implemented

- Multi-agent intent routing for shopping, order support, inventory, operations,
  analytics, and health
- Centralized `AgentActionPolicy` for autonomous mutation limits
- Authenticated user identity passed from Angular to agent HTTP/WebSocket paths
- Conversation ownership checks in the agent service
- Real order/billing service calls for payment retry
- Docker environment secret placeholders
- Kafka event-driven resolution and notification flow
- pgvector RAG product search and Ollama fallback behavior
- Angular and agent backend build/test validation

## Before Real Production

The repository is suitable for a demo and learning environment, but the following
must be completed before processing real customer payments or production data:

- Validate JWTs and derive user IDs on the agent server; do not trust the body or WebSocket payload
- Replace the demo billing adapter with a PCI-compliant payment-provider integration
- Add idempotency keys and transactional outboxes to all agent mutations
- Add approval records and administrator authorization for high-value actions
- Configure TLS, ingress rate limits, CORS allowlists, and secrets management
- Replace in-memory or demo fallbacks with service-level failure policies
- Add distributed tracing, metrics, alerting, and centralized audit retention
- Add database migrations and backup/restore procedures
- Run load, security, and end-to-end tests against a real Docker/Kubernetes environment
