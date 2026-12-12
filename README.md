# NexTrade

**A peer-to-peer barter marketplace built with React, TypeScript, FastAPI, SQLAlchemy, and PostgreSQL.**

NexTrade lets users exchange goods directly rather than relying only on cash purchases. Users can publish item listings, discover and bookmark items, propose swaps with an optional cash top-up, discuss offers through trade-specific chat, receive notifications, and review trade partners.

> **Project status:** This README is based on a static codebase audit dated **12 December 2026**. It describes the implementation found in the repository; it is not a claim that every feature has been live-tested. See [Known Limitations](#known-limitations--audit-findings).

## Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Core Workflows](#core-workflows)
- [Database Design](#database-design)
- [API Overview](#api-overview)
- [Project Structure](#project-structure)
- [Run Locally](#run-locally)
- [Environment Configuration](#environment-configuration)
- [Deployment](#deployment)
- [Known Limitations & Audit Findings](#known-limitations--audit-findings)
- [Roadmap](#roadmap)

## Features

### User accounts
- User registration with full name, username, email, phone, and password.
- Password hashing using bcrypt.
- JWT-based authentication.
- Current-user profile endpoint.

### Marketplace
- Create item listings with descriptions, category, condition, location, desired exchange, and images.
- Browse available items.
- Search and filter by category, condition, location, and estimated value.
- Sort listings by estimated value.
- View item details.
- Manage personal listings.

### Barter and trade management
- Propose item-for-item exchanges.
- Include an optional cash top-up in an offer.
- View sent and received offers.
- Accept, reject, or cancel offers.
- On acceptance, mark both traded items as traded.

### Communication and trust
- Trade-specific messaging between offer participants.
- Notifications for offer activity and messages.
- Submit star ratings and optional comments after an accepted trade.
- View user rating summaries and reviews.
- Bookmark items in a favorites/wishlist list.

## Technology Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | React 19, TypeScript | Component-based single-page application |
| Build tooling | Vite | Development server and production build |
| Routing | React Router | Client-side page navigation |
| Styling | Tailwind CSS v4 | Utility-first styling |
| HTTP | Axios | REST API communication and JWT interceptors |
| Backend | Python, FastAPI | REST API and request handling |
| ASGI server | Uvicorn | Runs the FastAPI application |
| ORM | SQLAlchemy 2 | Database models and queries |
| Database | PostgreSQL | Persistent application data |
| Validation | Pydantic | Request and response validation |
| Authentication | bcrypt, python-jose JWT | Password hashing and token handling |
| Uploads | FastAPI/Starlette StaticFiles | Local image upload and serving in the audited implementation |
| Hosting references | Vercel, Render | Frontend and backend hosting URLs referenced in source |

## Architecture

```mermaid
flowchart LR
    U[User Browser] --> FE[React + TypeScript SPA]
    FE -->|HTTPS REST + Bearer JWT| API[FastAPI Backend]
    API --> ORM[SQLAlchemy]
    ORM --> DB[(PostgreSQL)]
    FE -->|Image requests| API
    API --> FS[Local uploads directory]
```

The frontend communicates with the backend through REST endpoints. Axios attaches the JWT from browser `localStorage` to authenticated requests. FastAPI validates tokens, applies business logic, and uses SQLAlchemy repositories/models to read and write PostgreSQL data.

**Observed hosting references**
- Frontend: https://nex-trade-liard.vercel.app
- Backend: https://nextrade-backend-rh3v.onrender.com

These URLs are referenced in the source configuration. Production availability and current deployment health were not tested as part of the static audit.

## Core Workflows

### 1. Registration and login

1. The user submits the registration form.
2. `POST /auth/register` validates the submitted data.
3. The backend checks email and username uniqueness.
4. The password is hashed with bcrypt and the user is saved.
5. On login, `POST /auth/login` checks the email and password.
6. The backend returns a JWT access token.
7. The frontend stores the token and attaches it to later API requests.

### 2. Creating a listing

1. The user enters item details and selects up to five images.
2. The frontend sends images to `POST /upload/images`.
3. The backend writes the files into `backend/uploads/` and returns relative image paths.
4. The frontend sends item data and image paths to `POST /items/`.
5. The authenticated backend creates an item row in PostgreSQL.

### 3. Making and accepting a trade

1. A user selects an item they own and an item they want.
2. The frontend sends the offer to `POST /offers/`.
3. The backend validates ownership and creates a pending trade offer.
4. A notification is created for the receiver.
5. The receiver can accept or reject the offer.
6. On acceptance, the offer becomes accepted and both items are marked as traded.

### 4. Trade chat and notifications

- Messages are stored through `POST /offers/{offer_id}/messages`.
- Only the offer participants are allowed to send or retrieve trade messages.
- The chat UI refreshes messages by polling approximately every three seconds.
- The notification dropdown polls approximately every five seconds.
- Message and offer activity creates notification records.

### 5. Reviews

After an offer is accepted, a participant can submit a 1–5 star rating and optional comment. Reviews are stored in PostgreSQL and used to calculate user rating summaries.

## Database Design

The audited SQLAlchemy models define seven main tables:

| Table | Purpose |
|---|---|
| `users` | Account details and password hash |
| `items` | Marketplace listings and image paths |
| `trade_offers` | Swap proposals, participants, status, and optional cash top-up |
| `messages` | Messages associated with a trade offer |
| `notifications` | User notifications and read status |
| `reviews` | Ratings and comments associated with completed offers |
| `favorites` | User-to-item bookmarks |

### Entity relationships

```mermaid
erDiagram
    USERS ||--o{ ITEMS : owns
    USERS ||--o{ TRADE_OFFERS : sends
    USERS ||--o{ TRADE_OFFERS : receives
    ITEMS ||--o{ TRADE_OFFERS : offered_item
    ITEMS ||--o{ TRADE_OFFERS : requested_item
    TRADE_OFFERS ||--o{ MESSAGES : contains
    USERS ||--o{ MESSAGES : writes
    USERS ||--o{ NOTIFICATIONS : receives
    TRADE_OFFERS ||--o{ REVIEWS : has
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ REVIEWS : receives
    USERS ||--o{ FAVORITES : creates
    ITEMS ||--o{ FAVORITES : bookmarked
```

The model audit found UUID-string primary keys. `reviews` has a unique constraint on `(offer_id, reviewer_id)`, and `favorites` has a unique constraint on `(user_id, item_id)`.

## API Overview

The backend exposes the following route groups. The table is a summary; inspect the FastAPI router files for exact request and response schemas.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend health response |
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate and return JWT |
| GET | `/auth/me` | Get current user |
| POST | `/upload/images` | Upload listing images |
| GET/POST | `/items/` | Browse or create listings |
| GET | `/items/my` | Get current user's listings |
| GET/PUT/DELETE | `/items/{item_id}` | Read, update, or delete a listing |
| GET | `/users/{user_id}/public` | Public user profile (currently broken in audited code) |
| GET | `/users/{user_id}/items` | User's listings |
| GET/POST | `/favorites/`, `/favorites/{item_id}` | List or toggle favorites |
| GET | `/favorites/ids` | Get favorited item IDs |
| POST | `/offers/` | Create trade offer |
| GET | `/offers/sent`, `/offers/received` | View offers |
| GET | `/offers/stats` | Dashboard offer statistics |
| PUT | `/offers/{offer_id}/accept` | Accept offer |
| PUT | `/offers/{offer_id}/reject` | Reject offer |
| DELETE | `/offers/{offer_id}` | Cancel sent offer |
| GET/POST | `/offers/{offer_id}/messages` | Retrieve or send trade messages |
| GET | `/notifications/` | List notifications |
| PUT | `/notifications/{notification_id}/read` | Mark one notification read |
| PUT | `/notifications/read-all` | Mark all notifications read |
| POST | `/offers/{offer_id}/reviews` | Submit a trade review |
| GET | `/users/{user_id}/reviews` | List reviews for a user |
| GET | `/users/{user_id}/rating-summary` | Get average rating and count |
| GET | `/offers/{offer_id}/reviews` | List reviews for an offer |

## Project Structure

```text
NexTrade/
├── backend/
│   ├── requirements.txt
│   └── app/
│       ├── main.py
│       ├── core/          # Configuration, security, auth dependencies
│       ├── database/      # SQLAlchemy engine, base, DB dependency
│       ├── models/        # Seven SQLAlchemy database models
│       ├── schemas/       # Pydantic request/response schemas
│       ├── repositories/  # Database query operations
│       ├── services/      # Business services (e.g. auth)
│       └── api/           # FastAPI route modules
└── frontend/
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── services/      # Axios API client, auth helper, image helper
        ├── pages/         # Route-level screens
        └── components/    # Reusable UI and modals
```

## Run Locally

### Prerequisites

- Git
- Node.js and npm
- Python 3.10+ (the audit environment used Python 3.12)
- A reachable PostgreSQL database
- A configured backend environment file

### 1. Start the backend

From the repository root:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create/configure `backend/.env` with the required values:

```env
DATABASE_URL=postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME
SECRET_KEY=REPLACE_WITH_A_LONG_RANDOM_SECRET
```

Do not commit `.env` or share real credentials. The actual database URL must refer to a PostgreSQL database that exists and is reachable.

Start the API:

```bash
uvicorn app.main:app --reload
```

The expected local API address is `http://127.0.0.1:8000`. The backend's `session.py` currently reads `DATABASE_URL` directly from the environment, so it must be set correctly before startup.

### 2. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (commonly `http://localhost:5173`).

**Local API note:** The audited `frontend/src/services/api.ts` hardcodes the deployed Render backend URL. The image helper reads `VITE_API_URL`, but the Axios API client does not yet use it. For a fully local frontend/backend setup, configure the API client to use the local backend URL before expecting API calls to reach localhost. Do not blindly change production configuration.

## Environment Configuration

| Variable | Used for | Notes |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection | Required by `backend/app/database/session.py` |
| `SECRET_KEY` | Signing JWT tokens | Set a strong random value; audited config has an unsafe fallback |
| `ALGORITHM` | JWT algorithm | Defaults to HS256 in config |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Intended token expiry configuration | Defined in config; audit found token creation currently hardcodes one hour |
| `VITE_API_URL` | Image URL base configuration | Used by image utility; Axios API client still hardcodes Render URL in audited code |

## Deployment

The repository references:
- Vercel for the React frontend.
- Render for the FastAPI backend.
- PostgreSQL for relational data.

Before relying on a production deployment:
1. Set `DATABASE_URL` and a strong `SECRET_KEY` in backend environment settings.
2. Move uploaded images from ephemeral local disk to persistent storage (or a properly configured persistent disk).
3. Configure frontend API base URLs through environment variables.
4. Add and verify SPA fallback routing for direct Vercel page refreshes.
5. Run backend/frontend tests and production smoke tests.

## Known Limitations & Audit Findings

The following issues were found by static code inspection on 12 December 2026. They should be rechecked after any code changes.

### High-priority findings
- `GET /users/{user_id}/public` calls `UserRepository.get_by_id`, which was not present in the audited repository implementation; public profile requests can fail with HTTP 500.
- Uploaded images are written to local `backend/uploads/`. Render's default filesystem is ephemeral, so files may disappear after restart/redeploy unless persistent storage is configured.
- `POST /upload/images` does not require authentication and has no file-size limit in the audited code.
- `backend/app/core/config.py` contains a fallback JWT `SECRET_KEY`; production must use a strong secret from environment configuration.
- `backend/app/database/session.py` calls `create_engine(os.getenv("DATABASE_URL"))` directly; startup fails if the variable is missing.
- No ORM/database delete cascades were found for dependent favorites, offers, messages, and reviews; deleting referenced records can fail due to foreign-key constraints.
- Trade-offer state checks are incomplete: audited code does not consistently prevent operations on already-traded items or invalid offer states.
- The login UI says “Email or Username”, but the backend login lookup uses email.
- Frontend protected-route wrappers were not found in the audited router configuration.
- No automated frontend or backend tests were found.

### Other findings
- `AddItem` does not expose an estimated-value input in the audited UI.
- `EditItem` edits listing metadata but does not provide image/status editing.
- The public item detail view uses a hardcoded seller label instead of the actual owner name.
- Dark mode styling is incomplete across page content.
- Chat and notifications use polling rather than WebSockets.
- No Alembic migration framework was found; schema creation/alterations occur during application startup.
- Frontend build and live production behavior were not verified in the audit environment.

### Audit scope

The audit was a static source-code inspection. It did not inspect the live production PostgreSQL schema or execute a complete end-to-end production test. The frontend build and live deployment were not verified. Treat statuses as code-inspection findings, not production certification.

## Roadmap

1. **Critical fixes:** repair public profile lookup, fix database URL configuration, support the login label's username behavior, and validate trade state transitions.
2. **Complete features:** add listing value input, image editing, profile editing, and persistent review-state handling.
3. **Security and storage:** secure image uploads, enforce file limits/type validation, remove insecure JWT defaults, and use persistent object storage.
4. **Database integrity:** add managed migrations, appropriate foreign-key cascades, indexes, and numeric value storage.
5. **Frontend quality:** add protected routes, consistent dark mode, mobile navigation, better notifications, and environment-based API URLs.
6. **Testing and DevOps:** add pytest API tests, frontend tests, CI, deployment rewrites, and smoke tests.
7. **Advanced features:** consider WebSocket chat/notifications, moderation/reporting, and counter-offer negotiation.

## License

No license was identified in the audited project files. Add a license before presenting the repository as open source.
