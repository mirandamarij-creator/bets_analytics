# Bets Analytics

Web app informativa que muestra resultados deportivos en vivo e históricos con comparación de cuotas de apuestas (odds). Consume la API no oficial de ESPN. **No procesa apuestas reales ni dinero.**

## Stack

| Capa      | Tecnología                          |
| --------- | ----------------------------------- |
| Frontend  | React / Next.js 14 + TypeScript + Tailwind CSS |
| Backend   | Node.js + Express + TypeScript      |
| Caché     | Redis (TTL: 30s live, 300s histórico) |
| Base de datos | PostgreSQL 16                    |

## Deportes soportados

- NFL (fútbol americano)
- NBA (baloncesto)
- MLB (béisbol)

## Arquitectura

```
Usuario → Frontend (Next.js) → Backend (Express) → ESPN API
                                        ↕               ↕
                                    Redis (caché)    PostgreSQL (histórico)
```

El backend nunca expone la API de ESPN directamente al frontend. Ofrece endpoints propios que normalizan, cachean y persisten los datos.

## Endpoints del backend

| Método | Ruta                          | Descripción                         |
| ------ | ----------------------------- | ----------------------------------- |
| GET    | `/api/scoreboard?league=nfl`  | Scoreboard por liga y fecha opcional |
| GET    | `/api/events/:id`             | Detalle de partido + odds históricos |
| GET    | `/api/leagues`                | Lista de ligas disponibles          |
| GET    | `/api/leagues/:slug/teams`    | Equipos de una liga                 |

## Estructura del proyecto

```
bets-analytics/
├── backend/
│   ├── src/
│   │   ├── config/          # Variables de entorno
│   │   ├── controllers/     # Handlers HTTP
│   │   ├── services/        # Lógica (ESPN, caché, DB)
│   │   ├── repositories/    # Acceso a PostgreSQL
│   │   ├── models/          # Interfaces TypeScript
│   │   ├── routes/          # Definición de rutas
│   │   ├── middleware/      # Error handler
│   │   ├── utils/           # Normalizador
│   │   └── app.ts           # Entry point
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router
│   │   ├── components/      # Scoreboard, EventDetail, Filters
│   │   ├── hooks/           # useAutoRefresh, useScoreboard
│   │   ├── services/        # API client
│   │   ├── types/           # Interfaces compartidas
│   │   └── utils/           # Formato, cálculo de inversión
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Levantar con Docker

```bash
# Clonar e iniciar
docker compose up --build

# Servicios:
# - Frontend: http://localhost:3000
# - Backend:  http://localhost:4000
# - Redis:    localhost:6379
# - PostgreSQL: localhost:5432
```

## Levantar sin Docker (desarrollo)

```bash
# Requisitos: Node.js 20+, Redis, PostgreSQL

# 1. Backend
cd backend
cp .env.example .env   # editar según entorno
npm install
npm run dev

# 2. Frontend
cd frontend
npm install
npm run dev
```

## Variables de entorno

| Variable           | Descripción                          | Default                                           |
| ------------------ | ------------------------------------ | ------------------------------------------------- |
| `PORT`             | Puerto del backend                   | `4000`                                            |
| `REDIS_URL`        | Conexión a Redis                     | `redis://redis:6379`                              |
| `DATABASE_URL`     | Conexión a PostgreSQL                | `postgresql://postgres:postgres@db:5432/bets_analytics` |
| `ESPN_BASE_URL`    | Base URL de la API de ESPN           | `https://site.api.espn.com/apis/site/v2/sports`   |
| `CACHE_TTL_LIVE`   | TTL en segundos para partidos en vivo | `30`                                              |
| `CACHE_TTL_HISTORIC` | TTL en segundos para histórico     | `300`                                             |

## Recomendaciones de inversión

Las cantidades sugeridas son **ficticias e informativas** (base \$2-\$10). Se calculan según:

- **Moneyline**: odds favoritos (< -200) → alta confianza, sugerencia \$10
- **Value**: odds positivos (> +200) → confianza media, sugerencia \$5
- **Spread**: diferencial ajustado (< 3) → confianza media/baja, sugerencia \$2-\$5

## Licencia

MIT
