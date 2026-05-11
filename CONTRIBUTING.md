# Contributing to Movie App

Thank you for your interest in contributing! This guide covers the conventions and workflow for this project.

## Getting Started

1. Fork the repository and clone your fork.
2. Follow the setup instructions in [README.md](./README.md).
3. Create a feature branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Branch Naming

| Prefix      | Purpose                          |
|-------------|----------------------------------|
| `feature/`  | New features or enhancements     |
| `fix/`      | Bug fixes                        |
| `refactor/` | Code restructuring (no new behavior) |
| `docs/`     | Documentation-only changes       |
| `test/`     | Adding or updating tests         |

## Commit Messages

Use clear, imperative-mood messages:

```
feat: add watchlist pagination
fix: correct rating calculation on delete
docs: update setup instructions for Docker
test: add auth router integration tests
```

## Pull Request Checklist

Before opening a PR, ensure:

- [ ] Backend lint passes: `cd backend && ruff check .`
- [ ] Backend tests pass: `cd backend && python -m pytest`
- [ ] Frontend lint passes: `cd frontend && npm run lint`
- [ ] Frontend type check passes: `cd frontend && npm run typecheck`
- [ ] Frontend build succeeds: `cd frontend && npm run build`
- [ ] No `.env` files or API keys are committed
- [ ] New features include tests

## Code Style

- **Python**: Follow Ruff defaults (configured in `backend/pyproject.toml`).
- **TypeScript/JavaScript**: Follow ESLint + Prettier (configured in `frontend/`).
- **Line endings**: LF only (enforced by `.editorconfig`).

## Reporting Issues

Open an issue with a clear title, steps to reproduce, expected behavior, and actual behavior.
