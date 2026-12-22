# ShopHub Angular UI

Angular 17 standalone-component frontend for the ShopHub microservices platform.

## Run Locally

```bash
cd frontend/intellops-ui
npm ci
npm start
```

The development server runs at `http://localhost:4200` and uses `proxy.conf.json`
to route API and WebSocket traffic through the backend gateway.

## Main Routes

| Route | Purpose |
|-------|---------|
| `/login`, `/signup` | Authentication |
| `/home`, `/products`, `/categories` | Shopping |
| `/cart`, `/wishlist`, `/checkout` | Purchase flow |
| `/orders`, `/orders/:orderNumber` | Order tracking |
| `/inventory`, `/dashboard`, `/feed`, `/health` | Operations |
| `/agent` | Multi-agent chat |
| `/admin/users`, `/admin/settings` | Administration |

## Agent UI

The agent page supports shopping, order support, inventory, operations,
analytics, and health prompts. It uses WebSocket streaming when the agent
service is available and a local fallback for browsing when the backend is
temporarily unreachable.

## Commands

```bash
npm run build
npm run build:prod
npm test -- --watch=false
npm run test:coverage
```

Production artifacts are written to `dist/intellops-ui`.
