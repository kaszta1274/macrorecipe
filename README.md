# macrorecipe

REST API for sharing recipes with automatic macronutrient calculations (total and per portion), ingredient filtering, likes, comments, follows, and image uploads.

**Stack:** Go 1.27, Chi v5, PostgreSQL, sqlc, goose, Argon2id, JWT + rotating `HttpOnly` refresh cookies.

## Quick Start

### Prerequisites
- Go 1.27+
- PostgreSQL 16+
- [`goose`](https://github.com/pressly/goose) (migrations) and [`sqlc`](https://sqlc.dev/) (only needed when editing `db/queries/*.sql`)

### Setup
1. Copy the example environment file and fill in your local PostgreSQL credentials:
   ```bash
   cp .env.example .env
   ```
2. Run database migrations (repeat with `$TEST_DB_URL` for your test database):
   ```bash
   source .env
   goose -dir db/migration postgres "$DB_URL" up
   ```
3. Seed starter data (admin + 12 starter ingredients; `-mode=dev` also seeds sample users, recipes, likes, comments, and follows):
   ```bash
   go run ./cmd/seeder -mode=dev
   # Reset and re-seed dev data:
   go run ./cmd/seeder -mode=dev -reset
   ```
4. Start the server:
   ```bash
   go run ./cmd/server
   ```

## Testing & Quality

```bash
# Full unit + PostgreSQL integration suite (requires TEST_DB_URL != DB_URL)
go test -race -count=1 ./...

# Formatting & linter (same checks as GitHub Actions CI)
test -z "$(gofmt -l .)"
golangci-lint run

# Regenerate database code after editing db/queries/*.sql or db/migration/*.sql
sqlc generate
```

## API Conventions

- **Authentication:** All `/api/*` routes (except `/api/auth/*`) require `Authorization: Bearer <access_token>`.
  - `POST /api/auth/login` returns `{ ...user, token }` (15-minute JWT) and sets a 30-day `HttpOnly`, `SameSite=Lax` cookie (`refresh_token`, `Path=/api/auth`).
  - Browser clients must send `credentials: 'include'` on `/api/auth/login`, `/api/auth/refresh`, and `/api/auth/logout`.
  - `POST /api/auth/refresh` rotates the refresh token and returns a fresh `{ ...user, token }`. Replaying an already-rotated token revokes all sessions for that user.
  - Set `COOKIE_SECURE=false` in local HTTP `.env`; in production it defaults to `true`.
- **Pagination:** List endpoints accept `?page=1&limit=10` (`limit` clamped to `1..100`) and return:
  ```json
  { "items": [], "page": 1, "limit": 10, "has_more": false }
  ```
- **Media uploads:** `PUT /api/users/avatar` and `PUT /api/recipes/{id}/image` accept `multipart/form-data` with field `image` (max 5 MB; JPEG, PNG, or WebP). Stored paths are returned relative (e.g. `/uploads/recipes/<uuid>.jpg`) and served from `GET /uploads/*`.
- **Errors:** JSON responses use `{ "error": "<message>" }`.
- **Rate limits:** `/api/auth/*` 10 req/min per IP; password change & account delete 5 req/min per user; image uploads 20 req/min per user; other API routes 100 req/min per user.

## Endpoints

Handler request/response structs in [`internal/api/handler/`](internal/api/handler/) are the source of truth for exact JSON fields.

### Auth & Health
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Health check (`OK`) |
| `GET` | `/uploads/*` | Public | Uploaded avatars and recipe images |
| `POST` | `/api/auth/register` | Public | Register user (`201 User`) |
| `POST` | `/api/auth/login` | Public | Returns `{ ...user, token }` + sets `refresh_token` cookie |
| `POST` | `/api/auth/refresh` | Cookie | Rotates `refresh_token` cookie, returns `{ ...user, token }` |
| `POST` | `/api/auth/logout` | Cookie | Revokes cookie token & clears cookie (`204`, idempotent) |

### Users & Social
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/users/me` | User | Current user profile (includes `email` and `role`) |
| `GET` | `/api/users/{id}` | User | Public profile with recipe/follower/following counts & `followed_by_me` |
| `PATCH` | `/api/users/profile` | User | Update username |
| `PATCH` | `/api/users/password` | User | Update password (revokes all refresh tokens) |
| `DELETE` | `/api/users` | User | Delete account (requires current password) |
| `PUT` / `DELETE` | `/api/users/avatar` | User | Upload or remove avatar |
| `GET` | `/api/users/recipes` | User | Paginated list of own recipes |
| `GET` | `/api/users/{id}/recipes` | User | Paginated list of user's recipes |
| `GET` | `/api/users/{id}/likes` | User | Paginated list of user's liked recipes |
| `POST` / `DELETE` | `/api/users/{id}/follow` | User | Follow or unfollow a user |
| `GET` | `/api/users/{id}/followers` | User | Paginated list of followers |
| `GET` | `/api/users/{id}/following` | User | Paginated list of followed users |

### Recipes, Ingredients, Likes & Comments
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/recipes` | User | Paginated recipe summaries (`?query=`, `?ingredient_ids=id1,id2` AND-filter) |
| `GET` | `/api/recipes/feed` | User | Paginated recipes from followed users (newest first) |
| `GET` | `/api/recipes/{id}` | User | Recipe detail with ingredients, total & per-portion macros, counts |
| `POST` | `/api/recipes` | User | Create recipe |
| `PUT` / `DELETE` | `/api/recipes/{id}` | Owner/Admin | Update or delete recipe |
| `PUT` / `DELETE` | `/api/recipes/{id}/image` | Owner/Admin | Upload or remove recipe image |
| `GET` | `/api/recipes/{recipe_id}/ingredients` | User | Full ingredient list for a recipe (bare array) |
| `POST` | `/api/recipes/{recipe_id}/ingredients` | Owner/Admin | Add ingredient (`amount_grams`) |
| `PUT` / `DELETE` | `/api/recipes/{recipe_id}/ingredients/{ingredient_id}` | Owner/Admin | Update or remove recipe ingredient |
| `POST` / `DELETE` | `/api/recipes/{recipe_id}/likes` | User | Like or unlike recipe |
| `GET` | `/api/recipes/{recipe_id}/comments` | User | Paginated comments |
| `POST` | `/api/recipes/{recipe_id}/comments` | User | Create comment |
| `PUT` | `/api/comments/{comment_id}` | Owner | Edit own comment |
| `DELETE` | `/api/comments/{comment_id}` | Owner/Admin | Delete comment |
| `GET` | `/api/ingredients` | User | Paginated ingredients (`?query=`) |
| `GET` | `/api/ingredients/{id}` | User | Single ingredient (macros per 100g) |
| `POST` / `PUT` / `DELETE` | `/api/admin/ingredients` (`/{id}`) | Admin | Manage ingredients |
