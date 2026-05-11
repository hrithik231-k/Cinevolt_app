# Movie App

A full-stack movie discovery and rating app with a Next.js frontend and FastAPI backend.

## Apps

- `frontend/`: Next.js 16, React 19, TypeScript, Tailwind CSS 4.
- `backend/`: FastAPI, SQLAlchemy, Alembic, PostgreSQL (pgvector), Redis.

## First-Time Setup

1. Create backend environment values:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   For global movie search, add one of these optional free-provider keys to `backend\.env`:

   - `TMDB_API_KEY` or `TMDB_ACCESS_TOKEN` for TMDb search and artwork.
   - `OMDB_API_KEY` for OMDb search by movie title.

   Without those keys, development search falls back to a lightweight IMDb suggestion endpoint.

2. Start infrastructure:

   ```powershell
   docker compose up -d
   ```

3. Install backend dependencies:

   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

4. Run database migrations:

   ```powershell
   cd backend
   .\.venv\Scripts\python.exe -m alembic upgrade head
   ```

5. Seed development data:

   ```powershell
   cd backend
   .\.venv\Scripts\python.exe -m app.seed
   ```

6. Start the backend:

   ```powershell
   cd backend
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8080
   ```

7. Create frontend environment values:

   ```powershell
   Copy-Item frontend\.env.example frontend\.env.local
   ```

8. Start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

## Local URLs

| Service       | URL                              |
|---------------|----------------------------------|
| Frontend      | `http://localhost:3000`           |
| Backend API   | `http://127.0.0.1:8080`          |
| API v1 prefix | `http://127.0.0.1:8080/api/v1`   |
| API docs      | `http://127.0.0.1:8080/docs`     |
| Health check  | `http://127.0.0.1:8080/healthz`  |

## Running Tests

### Backend

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest app\tests -v
```

### Frontend (Unit)

```powershell
cd frontend
npm run test:ci
```

### Frontend (E2E with Playwright)

```powershell
cd frontend
npx playwright install --with-deps chromium
npx playwright test
```

## Linting & Formatting

### Backend

```powershell
cd backend
ruff check .           # lint
ruff format --check .  # format check
```

### Frontend

```powershell
cd frontend
npm run lint           # ESLint
npm run typecheck      # TypeScript
npm run format:check   # Prettier
```

## Docker (Full Stack)

Run the entire stack from the project root:

```powershell
docker compose up -d
```

This starts: PostgreSQL, Redis, FastAPI backend, and Next.js frontend.

## Global Movie Search

The search screen queries the backend endpoint `GET /api/v1/external/movies/search?q=...`.

Provider order:

1. TMDb, when `TMDB_API_KEY` or `TMDB_ACCESS_TOKEN` is configured.
2. OMDb, when `OMDB_API_KEY` is configured.
3. IMDb suggestion fallback for local development.

The large IMDb dataset importer is optional only. It is not required for normal search.

## Project Structure

```
movie_app/
├── .editorconfig              # Editor consistency rules
├── .github/workflows/ci.yml   # GitHub Actions CI pipeline
├── CONTRIBUTING.md             # Contribution guide
├── LICENSE                     # MIT License
├── README.md                   # This file
├── docker-compose.yml          # Full-stack Docker orchestration
├── backend/
│   ├── Dockerfile
│   ├── pyproject.toml          # Ruff, mypy, pytest config
│   ├── requirements.txt
│   ├── alembic/                # Database migrations
│   └── app/
│       ├── main.py             # FastAPI entrypoint
│       ├── config.py           # Settings
│       ├── database.py         # SQLAlchemy setup
│       ├── logging_config.py   # Structured JSON logging
│       ├── models/             # Domain models (per-entity files)
│       ├── schemas/            # Pydantic schemas (per-entity files)
│       ├── routers/            # API route handlers
│       ├── services/           # Business logic
│       └── tests/              # Pytest test suite
└── frontend/
    ├── Dockerfile
    ├── playwright.config.ts    # E2E test config
    ├── vitest.config.ts        # Unit test config
    ├── e2e/                    # Playwright E2E tests
    └── src/
        ├── app/                # Next.js App Router pages
        ├── components/         # React components
        └── lib/                # API client, types, utilities
```

## Security Note

Never commit real `.env` files or API keys. If a key was ever pasted into this project, rotate it in the provider dashboard before continuing.
