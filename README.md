# Hezz2: real-time multiplayer card game

Online version of **Hezz2**, a Moroccan card game played with the Spanish 48-card deck, built as a server-authoritative multiplayer app (Angular 20 + Colyseus) and packaged with Helm charts for Kubernetes.

> **Context:** team project at ISIMA (team 1). Both services were deployed on the school's Kubernetes cluster behind Traefik with TLS.

## Highlights

- **Real-time multiplayer**: Colyseus rooms with binary state sync (`@colyseus/schema`), up to 4 players per table.
- **Server-authoritative game state**: deck, hands, discard pile, turn order and attack stack live on the server; clients only send intents (`playCard`, `draw`, `changeSuit`).
- **Kubernetes-ready**: one Helm chart per service (`helm-isima/`) with Deployment, ClusterIP Service and Traefik Ingress with TLS and HTTP to HTTPS redirect.
- **Load testing**: `@colyseus/loadtest` harness (`npm run loadtest`) to open many concurrent client connections against a room.
- **Testing**: server-side room tests with `@colyseus/testing` + Mocha.

## Game rules implemented

| Card | Effect (server side) |
| --- | --- |
| 1 | Skip the next player |
| 2 | Adds 2 to the attack stack (stackable) |
| 7 | Player chooses the new suit (`changeSuit`) |
| Others | Current suit follows the played card |

48 cards: 4 suits (`argent`, `baton`, `cup`, `epee`) x 12 ranks, shuffled with Fisher-Yates, 6 cards dealt per player. Players are ranked in the order they empty their hand.

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        A[Angular 20 SPA<br/>Tailwind CSS]
    end
    subgraph K8s["Kubernetes namespace groupe1"]
        IF[Traefik Ingress<br/>TLS] --> SF[frontend Service] --> PF[frontend Pod]
        IB[Traefik Ingress<br/>TLS] --> SB[back Service :80] --> PB[Colyseus Pod :2567]
    end
    A -- HTTPS --> IF
    A -- "WebSocket (colyseus.js)" --> IB
    PB --> R[Hezz2Room<br/>GameState schema]
```

```mermaid
sequenceDiagram
    participant C as Client (Angular)
    participant R as Hezz2Room (server)
    C->>R: joinOrCreate("hezz2", {name})
    R-->>C: full state (players, hands, disk)
    C->>R: start
    R->>R: shuffle, deal 6 cards, flip first card
    C->>R: playCard {cardId}
    R->>R: validate, apply effects, next turn
    R-->>C: state patch (delta)
    R-->>C: error {message} if the move is rejected
```

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Angular 20 (standalone components), RxJS, Tailwind CSS 4, `colyseus.js` |
| Backend | Node.js 20, TypeScript, Colyseus 0.16, Express, `@colyseus/monitor`, `@colyseus/playground` |
| Tests | Mocha + `@colyseus/testing` (server), Karma + Jasmine (client) |
| Load test | `@colyseus/loadtest` |
| Deployment | Helm 3, Kubernetes, Traefik Ingress, GitLab container registry, PM2 config for bare-metal |

## Repository layout

```
hezz-2/                  Angular client
  src/app/services/      ColyseusService (connection, room), GameStateService
  src/app/components/    lobby, game board, player hand, controls, score board
  helm-isima/            Helm chart for the frontend
hezz-2-backend/          Colyseus game server
  src/rooms/Hezz2Room.ts room logic and message handlers
  src/rooms/schema/      synchronized GameState / Player / Card schemas
  src/utils/             Deck (create, shuffle, deal) and Rules (card effects)
  loadtest/example.ts    load test client script
  test/                  room tests
  helm-isima/            Helm chart for the game server
```

## Run locally

Requires Node.js 20+.

```bash
# Game server on ws://localhost:2567
cd hezz-2-backend
npm install
npm start

# Client on http://localhost:4200
cd hezz-2
npm install
npm start
```

Tests and load test:

```bash
cd hezz-2-backend
npm test
npm run loadtest            # 2 clients by default; raise --numClients for more load
```

## Deploy with Helm

Build and push the images to your registry, then set `image.repository`, `image.tag` and `host` in each `values.yaml`:

```bash
helm upgrade --install hezz2-back  hezz-2-backend/helm-isima -n groupe1
helm upgrade --install hezz2-front hezz-2/helm-isima          -n groupe1
```

The backend chart pulls from a private registry through the `gitlab-registry-secret` image pull secret and expects a TLS secret named `certrozvictor` in the namespace.

## Screenshots

| Lobby | Game table |
| --- | --- |
| _screenshot placeholder_ | _screenshot placeholder_ |

## Security notes

- The server owns the game state and the deck, so a client cannot see other hands or forge cards; moves arrive as intents and are validated server side.
- Public traffic goes through Traefik with TLS and an HTTP to HTTPS redirect.
- `@colyseus/playground` is disabled when `NODE_ENV=production`.
- Known gaps, to fix before a public release:
  - `/monitor` is exposed without authentication (add basic auth or restrict it to the cluster).
  - `Rules.validatePlay` accepts every move for now, and turn ownership is not checked for `playCard`, `draw` and `changeSuit`.
  - The client connects to a hard-coded `ws://localhost:2567`; use `wss://` and an environment-based URL in production.
  - Pods run without resource limits, probes or a `securityContext`.

## Roadmap

- Full rule validation (follow suit, gold-first rule) and per-turn checks.
- Point the load test at the `hezz2` room and record latency and room-count results.
- Frontend chart cleanup (duplicated Deployment, ingress host value), plus Dockerfiles and a CI pipeline (lint, test, image scan, Helm lint).
