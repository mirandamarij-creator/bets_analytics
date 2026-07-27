# Bets Analytics

Web app informativa que muestra resultados deportivos en vivo e históricos con comparación de cuotas de apuestas (odds). Usa ESPN como fuente de resultados y puede enriquecer cada partido con cuotas de múltiples casas mediante The Odds API. **No procesa apuestas reales ni dinero.**

## Stack

| Capa      | Tecnología                          |
| --------- | ----------------------------------- |
| Frontend  | React / Next.js 14 + TypeScript + Tailwind CSS |
| Backend   | Node.js + Express + TypeScript      |
| Caché     | Redis (TTL: 30s live, 300s histórico y odds externas) |
| Base de datos | PostgreSQL 16                    |

## Deportes soportados

- Fútbol
- Premier League
- La Liga
- Serie A
- Bundesliga
- Ligue 1
- UEFA Champions League

## Fuentes de datos

- **ESPN no oficial**: resultados, calendario, equipos y odds embebidas cuando están disponibles.
- **The Odds API**: moneyline/1X2, spreads y totals de varias casas de apuestas.
- **RapidAPI Football**: cliente opcional ya presente en el backend.

## Arquitectura

```
Usuario → Frontend (Next.js) → Backend (Express) → ESPN API
                                        │
                                        ├──────────────→ The Odds API
                                        │
                                        ├──────────────→ Redis (caché)
                                        │
                                        └──────────────→ PostgreSQL (histórico)
```

El frontend nunca consume directamente las APIs externas. El backend normaliza resultados de ESPN, busca el partido equivalente en The Odds API, combina las cuotas por proveedor, cachea la respuesta y persiste las capturas en PostgreSQL.

## Endpoints del backend

| Método | Ruta                          | Descripción                         |
| ------ | ----------------------------- | ----------------------------------- |
| GET    | `/api/scoreboard?league=EPL`  | Scoreboard por liga y fecha opcional |
| GET    | `/api/events/:id`             | Detalle de partido + odds históricos |
| GET    | `/api/leagues`                | Lista de ligas disponibles          |
| GET    | `/api/leagues/:slug/teams`    | Equipos de una liga                 |

## Estructura del proyecto

```
bets-analytics/
├── backend/
│   ├── src/
│   │   ├── clients/
│   │   │   ├── espn-api.client.ts
│   │   │   ├── football-api.client.ts
│   │   │   └── the-odds-api.client.ts
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── utils/
│   │   │   ├── normalizer.ts
│   │   │   └── odds-normalizer.ts
│   │   └── app.ts
│   └── Dockerfile
├── frontend/
├── docker-compose.yml
└── .env.example
```

## Configurar las APIs

Copia el archivo de ejemplo y completa únicamente las claves que vayas a utilizar:

```bash
cp .env.example .env
```

```env
RAPIDAPI_KEY=
THE_ODDS_API_KEY=
```

No incluyas claves reales en `.env.example`, commits, capturas o logs. Si una clave fue publicada anteriormente, revócala y genera una nueva desde el proveedor.

## Levantar con Docker

```bash
docker compose up --build
```

Servicios:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`
- Redis: `localhost:6379`
- PostgreSQL: `localhost:5432`

## Levantar sin Docker

```bash
# Backend
cd backend
cp .env.example .env
npm install
npm run dev

# Frontend, en otra terminal
cd frontend
npm install
npm run dev
```

## Variables de entorno

| Variable | Descripción | Default |
| --- | --- | --- |
| `PORT` | Puerto del backend | `4000` |
| `REDIS_URL` | Conexión a Redis | `redis://redis:6379` |
| `DATABASE_URL` | Conexión a PostgreSQL | `postgresql://postgres:postgres@db:5432/bets_analytics` |
| `ESPN_BASE_URL` | Base URL de ESPN | `https://site.api.espn.com/apis/site/v2/sports` |
| `CACHE_TTL_LIVE` | Caché de partidos activos | `30` |
| `CACHE_TTL_HISTORIC` | Caché de resultados históricos | `300` |
| `RAPIDAPI_KEY` | Clave opcional de RapidAPI | vacía |
| `RAPIDAPI_HOST` | Host del proveedor RapidAPI | `free-football-api-data.p.rapidapi.com` |
| `THE_ODDS_API_KEY` | Clave de The Odds API | vacía |
| `THE_ODDS_API_BASE_URL` | Host de The Odds API | `https://api.the-odds-api.com` |
| `THE_ODDS_API_REGIONS` | Región de bookmakers | `eu` |
| `THE_ODDS_API_MARKETS` | Mercados solicitados | `h2h,spreads,totals` |
| `THE_ODDS_API_CACHE_TTL` | Caché independiente de odds | `300` |

Cuando `THE_ODDS_API_KEY` está vacía, la integración se desactiva automáticamente y el scoreboard continúa funcionando únicamente con ESPN.

## Cómo se combinan los partidos

La respuesta de The Odds API utiliza identificadores diferentes a ESPN. El backend empareja eventos mediante:

1. Liga configurada.
2. Equipos local y visitante normalizados.
3. Alias conocidos para nombres distintos.
4. Hora de inicio con una tolerancia máxima de 18 horas.

Si no hay coincidencia suficientemente confiable o la segunda API falla, se entrega el resultado de ESPN sin interrumpir la aplicación.

## Recomendaciones de inversión

Las cantidades sugeridas son **ficticias e informativas**. No constituyen asesoría financiera ni una invitación a apostar.

## Licencia

MIT
