# Content Management System (CMS)

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=000000)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![SCSS](https://img.shields.io/badge/SCSS-BEM-CC6699?logo=sass&logoColor=white)

A full-stack Content Management System featuring an **Express 5 / MongoDB** REST API and a dark-first **React 18 / Vite / SCSS** editorial frontend. Built around `httpOnly` dual-token JWT authentication, role-based access control (RBAC), draft/publish content lifecycles, and offset pagination with debounced search and category filtering.

---

## Table of Contents

- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Local Development](#local-development)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
  - [Auth Routes (`/api/auth`)](#auth-routes-apiauth)
  - [Post Routes (`/api/posts`)](#post-routes-apiposts)
  - [Query Parameters & Example Payloads](#query-parameters--example-payloads)
- [Frontend Routes](#frontend-routes)
- [Security & Engineering Decisions](#security--engineering-decisions)
- [Known Limitations & Production Notes](#known-limitations--production-notes)
- [Deployment](#deployment)

---

## System Architecture

```mermaid
flowchart LR
    Client["React 18 + Vite SPA<br/>(Axios withCredentials)"] -->|HTTPS + httpOnly Cookies| CORS["CORS & Cookie Parser"]
    CORS --> AuthMW["Auth Middleware<br/>(JWT verify: check)"]
    AuthMW --> AdminMW["RBAC Guard<br/>(role === 'admin': isAdmin)"]
    AuthMW --> AuthCtrl["Auth Controller<br/>(/api/auth)"]
    AdminMW --> PostCtrl["Post Controller<br/>(/api/posts)"]
    AuthCtrl --> DB[("MongoDB Atlas<br/>users / posts")]
    PostCtrl --> DB
```

### Dual-Token Refresh Flow

1. `POST /api/auth/login` verifies credentials with `bcrypt`, persists a `refreshToken` (`7d`) on the user document, and sets both `accessToken` (`15m`) and `refreshToken` (`7d`) as `httpOnly` cookies.
2. Every frontend request is sent via Axios with `withCredentials: true`.
3. On a `401` response, [`axios.js`](Frontend/src/api/axios.js) deduplicates concurrent failures behind a single in-flight `refreshPromise` calling `POST /api/auth/refresh`, then replays the original request once.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Node.js (ESM), Express 5, Mongoose 9, MongoDB Atlas |
| **Auth & Security** | `jsonwebtoken`, `bcrypt`, `cookie-parser`, `cors`, `dotenv` |
| **Frontend** | React 18, Vite 6, React Router v6, Axios |
| **Styling** | SCSS (BEM methodology + CSS custom properties, dark default + light theme override) |
| **Hosting** | Render (API), Vercel (SPA with rewrite fallback), MongoDB Atlas (Database) |

---

## Repository Structure

```text
CMS/
├── Backend/
│   ├── src/
│   │   ├── controller/
│   │   │   ├── auth.controller.js   # register, login, getMe, refresh, logout
│   │   │   └── post.controller.js   # CRUD, slug generation, search & pagination
│   │   ├── db/
│   │   │   └── db.js                # Mongoose connection bootstrap
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js   # JWT cookie verification (`check`)
│   │   │   └── admin.middleware.js  # Role guard (`isAdmin`)
│   │   ├── routes/
│   │   │   ├── auth.routes.js       # /api/auth routes
│   │   │   └── post.routes.js       # /api/posts routes
│   │   ├── schemas/
│   │   │   ├── user.schema.js       # User model (`password` & `refreshToken` select: false)
│   │   │   └── post.schema.js       # Post model (unique lowercase slug, indexed category)
│   │   └── app.js                   # Express app, credentialed CORS, 404 fallback
│   ├── server.js                    # Entry point (loads dotenv, connects DB, listens)
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── api/                     # Axios client + refresh interceptor, auth/post wrappers
│   │   ├── components/
│   │   │   ├── layout/              # Navbar, PageContainer
│   │   │   ├── posts/               # PostRow, FilterBar, Pagination
│   │   │   └── ui/                  # StatusBadge, ConfirmModal, ProtectedRoute
│   │   ├── context/                 # AuthContext, ThemeContext
│   │   ├── pages/
│   │   │   ├── public/              # HomePage, PostDetailPage, NotFoundPage
│   │   │   ├── auth/                # LoginPage, RegisterPage
│   │   │   └── admin/               # AdminDashboard, PostEditorPage
│   │   ├── styles/                  # _tokens.scss, _reset.scss, main.scss
│   │   ├── utils/                   # Date formatting, slug preview, read-time estimator
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vercel.json                  # SPA client-side routing fallback
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## Local Development

### Prerequisites

- **Node.js** v18+ (tested on v22)
- **npm** v9+
- **MongoDB Atlas** cluster or local MongoDB instance

### Backend Setup

```bash
git clone https://github.com/Shreyansh-12505/CMS.git
cd CMS/Backend
npm install
npm run dev
```

Create `Backend/.env` before starting (see [Environment Variables](#environment-variables)).

### Frontend Setup

```bash
cd CMS/Frontend
npm install
npm run dev
```

For a production build check:

```bash
npm run build
npm run preview
```

### Environment Variables

#### `Backend/.env`

| Variable | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `PORT` | Optional | Server port (defaults to `3000` in code) | `3000` |
| `NODE_ENV` | Yes | Controls cookie `secure` and `sameSite` flags | `development` |
| `MONGO_URI` | Yes | MongoDB connection URI | `mongodb+srv://<user>:<pass>@<cluster>/<db>` |
| `ACCESS_TOKEN` | Yes | HMAC secret for signing `15m` access JWTs | `<random-secret>` |
| `REFRESH_TOKEN` | Yes | HMAC secret for signing `7d` refresh JWTs | `<random-secret>` |
| `CORS_ORIGIN` | Yes | Exact allowed frontend origin (`credentials: true`) | `http://localhost:5173` |

#### `Frontend/.env`

| Variable | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `VITE_API_URL` | Yes | Backend API base URL | `http://localhost:3000/api` |

> In production, `Frontend/.env` points to `https://cms-ohf0.onrender.com/api`.

---

## API Reference

All endpoints accept and return JSON. Authenticated routes read `accessToken` (and `refreshToken` for `/auth/refresh`) from `httpOnly` cookies.

### Auth Routes (`/api/auth`)

| Method | Endpoint | Middleware | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | None | Creates a new user (`role` always defaults to `"user"`). Returns `201`. |
| `POST` | `/login` | None | Matches `username` or `email`, verifies password, sets auth cookies, returns `{ message, user }`. |
| `GET` | `/me` | `check` | Returns the authenticated user document under `res.data.show`. |
| `POST` | `/refresh` | `check` | Validates `refreshToken` cookie against DB and issues a new `accessToken` cookie. |
| `POST` | `/logout` | `check` | Clears persisted `refreshToken` in DB and expires both cookies. Returns `201`. |

### Post Routes (`/api/posts`)

| Method | Endpoint | Middleware | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/getPublishedPost` | `check` | Paginated list of `status: "published"` posts with optional `category` and `search`. |
| `GET` | `/getPostBySlug/:slug` | `check` | Single published post (`404` if missing or draft), populated with `author`. |
| `GET` | `/getAllPost` | `check`, `isAdmin` | All posts (published and drafts), sorted newest first. |
| `POST` | `/createPost` | `check`, `isAdmin` | Creates a post with a unique slug derived from `title`. Requires `title`, `summary`, `body`, `tags`. |
| `PUT` | `/updatePost/:id` | `check`, `isAdmin` | Updates post fields and runs schema validators after validating `ObjectId`. |
| `DELETE` | `/deletePost/:id` | `check`, `isAdmin` | Deletes a post by `ObjectId`. |

### Query Parameters & Example Payloads

#### `GET /api/posts/getPublishedPost`

| Param | Type | Default | Behavior |
| :--- | :--- | :---: | :--- |
| `page` | `number` | `1` | 1-indexed page number |
| `limit` | `number` | `10` | Items per page |
| `category` | `string` | — | Exact match on `category` |
| `search` | `string` | — | Case-insensitive regex across `title` and `summary` |

Response shape:

```json
{
  "message": "Post fetched successfully",
  "getPost": [],
  "totalPosts": 0,
  "currentPage": 1,
  "totalPages": 0
}
```

#### `POST /api/posts/createPost`

```json
{
  "title": "Mastering Dual-Token JWT Authentication",
  "summary": "How access and refresh tokens work together in httpOnly cookies.",
  "body": "Stateless authentication scales cleanly when paired with short-lived access tokens and database-backed refresh tokens.",
  "category": "backend",
  "tags": ["nodejs", "security", "jwt"],
  "status": "published"
}
```

---

## Frontend Routes

| Path | Component | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` | Public | Published feed with 350ms debounced search, category tabs, and pagination |
| `/post/:slug` | `PostDetailPage` | Public | Single-column (`68ch`) article reader with read-time estimate and tag footer |
| `/login` | `LoginPage` | Guest only | Sign in via username or email; redirects admins to `/admin` |
| `/register` | `RegisterPage` | Guest only | Account creation with client-side password length check |
| `/admin` | `AdminDashboard` | Admin | Post metrics, status filters, optimistic publish/draft toggle, delete modal |
| `/admin/new` | `PostEditorPage` | Admin | Article composer with live slug preview, tag chips, and status control |
| `/admin/edit/:id` | `PostEditorPage` | Admin | Edit existing article loaded from `GET /posts/getAllPost` |
| `*` | `NotFoundPage` | Public | Client-side 404 fallback |

---

## Security & Engineering Decisions

- **Token Storage:** Tokens are never exposed to `localStorage` or `sessionStorage`; both live in `httpOnly` cookies.
- **Environment-Aware Cookies:** `sameSite: "lax", secure: false` in development; `sameSite: "none", secure: true` when `NODE_ENV === "production"` for cross-origin Vercel → Render requests.
- **Field-Level Projection:** `password` and `refreshToken` are declared with `select: false` in [`user.schema.js`](Backend/src/schemas/user.schema.js) and explicitly selected only during login/refresh verification.
- **No Mass-Assignment Role Escalation:** `/register` ignores any client-supplied `role`; new accounts default to `"user"` at the schema layer.
- **Draft Isolation:** Public read queries always scope to `{ status: "published" }` so unpublished drafts cannot be enumerated via slug guessing.
- **Single-Flight Refresh Interceptor:** Prevents thundering-herd `/auth/refresh` calls when multiple requests return `401` simultaneously.
- **Optimistic Admin Updates:** Status badge toggles update the UI immediately and roll back on API failure. Full post payloads are sent on `PUT /updatePost/:id` to preserve existing fields.

---

## Known Limitations & Production Notes

Documented directly from the current codebase state:

1. **Auth Middleware on Public & Refresh Routes:**
   - [`post.routes.js`](Backend/src/routes/post.routes.js) currently attaches `check` to `GET /getPublishedPost` and `GET /getPostBySlug/:slug`. Unauthenticated visitors will receive `401` unless `check` is removed from those read routes. The frontend handles `401` gracefully with a `Sign in` prompt.
   - [`auth.routes.js`](Backend/src/routes/auth.routes.js) currently attaches `check` to `POST /refresh`. If the `accessToken` cookie has already expired or been cleared, `check` rejects with `401` before the refresh controller runs. Removing `check` from `/refresh` allows true silent renewal using only `refreshToken`.
2. **Backend `start` Script:** [`Backend/package.json`](Backend/package.json) defines `dev` (`npx nodemon server.js`) but no `start` script (`node server.js`). Add one or configure Render's Start Command to `node server.js`.
3. **CORS Origin Matching:** `CORS_ORIGIN` on Render must match the exact deployed Vercel URL (no trailing slash) or browsers will drop `httpOnly` cookies.
4. **Automated Tests:** No unit/integration test suite is currently configured (`npm test` is a placeholder).

---

## Deployment

### Backend (Render + MongoDB Atlas)
1. Create a Web Service with Root Directory set to `Backend`.
2. Build command: `npm install`. Start command: `node server.js`.
3. Set all variables from [`Backend/.env`](#backendenv) with `NODE_ENV=production` and `CORS_ORIGIN=https://<your-app>.vercel.app`.
4. Ensure MongoDB Atlas Network Access allows Render outbound IPs.

### Frontend (Vercel)
1. Import the repository with Root Directory set to `Frontend`.
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. Set `VITE_API_URL=https://cms-ohf0.onrender.com/api`.
4. [`Frontend/vercel.json`](Frontend/vercel.json) handles client-side route rewrites to `/index.html`.
