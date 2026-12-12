# Content Management System (CMS) — Backend API

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-Backend-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Mongoose-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-Dual--Token%20JWT%20Cookies-blueviolet)

A production-ready RESTful backend for a multi-user Content Management System built with **Node.js**, **Express**, and **MongoDB**. Designed with an MVC layered architecture, stateless dual-token authentication via `httpOnly` cookies, role-based access control (RBAC), and a dynamic query engine supporting offset pagination, keyword search, and category filtering.

---

## Table of Contents
- [Architecture & Key Features](#architecture--key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
  - [Authentication Endpoints](#authentication-endpoints)
  - [Post Endpoints](#post-endpoints)
  - [Query Parameters & Sample Payloads](#query-parameters--sample-payloads)
- [Security & Design Highlights](#security--design-highlights)
- [Deployment](#deployment)

---

## Architecture & Key Features

- **Dual-Token JWT Authentication:** Issues a short-lived `accessToken` (`15m`) and a database-persisted `refreshToken` (`7d`) stored in `httpOnly` cookies with environment-aware `secure` and `sameSite` flags.
- **Role-Based Access Control (RBAC):** Separates public readers, standard `user` accounts, and `admin` editors through composable `check` and `isAdmin` middlewares.
- **Content Lifecycle & Draft Isolation:** Auto-generates URL-safe slugs from post titles and enforces `{ status: "published" }` filters on all public read routes so unpublished drafts remain strictly private.
- **Search, Filtering & Offset Pagination:** Combines case-insensitive `$regex` matching across `title` and `summary`, category filtering, and concurrent `find` + `countDocuments` pagination metadata.
- **Defensive Request Handling:** Validates MongoDB `ObjectId` parameters (`400 Bad Request` on malformed IDs), configures credentialed CORS, and routes unknown endpoints to a JSON `404` handler.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Runtime** | Node.js |
| **Web Framework** | Express.js |
| **Database & ODM** | MongoDB Atlas, Mongoose |
| **Authentication & Security** | `jsonwebtoken`, `bcrypt`, `cookie-parser`, `cors` |
| **Environment & Dev Tools** | `dotenv`, `nodemon`, Postman |

---

## Project Structure

```text
Backend/
├── src/
│   ├── config/          # Environment & configuration helpers
│   ├── controllers/     # Request handlers (auth.controller.js, post.controller.js)
│   ├── db/              # MongoDB Atlas connection logic
│   ├── middlewares/     # JWT verification (check) & RBAC guard (isAdmin)
│   ├── models/          # Mongoose schemas (User, Post)
│   ├── routes/          # Express route definitions (/api/auth, /api/posts)
│   └── app.js           # Express app setup, CORS, cookie-parser, 404 handler
├── server.js            # Server entry point & DB bootstrap
├── .env                 # Local environment variables (git-ignored)
├── .gitignore
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB Atlas** cluster (or local MongoDB instance)

### Installation
1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Shreyansh-12505/CMS.git](https://github.com/Shreyansh-12505/CMS.git)
   cd CMS/Backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables** (see below), then start the development server:
   ```bash
   npm run dev
   ```

### Environment Variables
Create a `.env` file in the `Backend/` root directory and populate the following keys:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Runtime environment (`development` or `production`) | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://<user>:<pass>@cluster.mongodb.net/cms` |
| `ACCESS_TOKEN` | Secret key for signing 15m access JWTs | `your_super_secret_access_key` |
| `REFRESH_TOKEN` | Secret key for signing 7d refresh JWTs | `your_super_secret_refresh_key` |
| `CORS_ORIGIN` | Allowed frontend origin for credentialed requests | `http://localhost:5173` |

---

## API Documentation

### Authentication Endpoints
Base path: `/api/auth`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Public | Create a new account (role defaults to `user`) |
| `POST` | `/login` | Public | Authenticate via `username` or `email`; sets `httpOnly` auth cookies |
| `GET` | `/me` | Authenticated | Return the currently logged-in user's profile |
| `POST` | `/refresh` | Refresh Cookie | Verify `refreshToken` against DB and issue a new `accessToken` cookie |
| `POST` | `/logout` | Authenticated | Revoke `refreshToken` in DB and clear both auth cookies |

### Post Endpoints
Base path: `/api/posts`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/getPublishedPost` | Public | Fetch paginated published posts with optional search/category filters |
| `GET` | `/getPostBySlug/:slug` | Public | Fetch a single published post by its URL slug (`404` if draft or missing) |
| `GET` | `/getAllPost` | Admin | Fetch all posts (published + drafts) with populated author details |
| `POST` | `/createPost` | Admin | Create a new post and auto-generate a unique slug from `title` |
| `PUT` / `PATCH` | `/updatePost/:id` | Admin | Update post content, metadata, or publish status |
| `DELETE` | `/deletePost/:id` | Admin | Permanently delete a post by MongoDB `ObjectId` |

### Query Parameters & Sample Payloads

#### `GET /api/posts/getPublishedPost` Query Options
| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `page` | `number` | `1` | Page number for offset pagination |
| `limit` | `number` | `10` | Number of posts returned per page |
| `category` | `string` | — | Filter posts by exact category (e.g., `backend`, `architecture`) |
| `search` | `string` | — | Case-insensitive keyword search across `title` and `summary` |

**Example Request:**
```http
GET /api/posts/getPublishedPost?page=1&limit=5&category=backend&search=jwt
```

#### `POST /api/posts/createPost` Request Body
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

## Security & Design Highlights

- **Privilege Escalation Prevention:** Public `/register` ignores any `role` field in the request body and enforces `default: "user"` at the schema level. Admin elevation is restricted to direct database management.
- **Schema-Level Field Protection:** Sensitive fields (`password` and `refreshToken`) use `select: false` in Mongoose and are explicitly opted into (`.select("+password")`) only during credential verification.
- **Cross-Origin Cookie Hardening:** Automatically switches cookie attributes between `sameSite: "lax", secure: false` on localhost and `sameSite: "none", secure: true` in production HTTPS environments.

---

## Deployment

This backend is configured for **Render** + **MongoDB Atlas**:
1. Set the **Root Directory** to `Backend` (if deploying from a monorepo).
2. Configure **Build Command** as `npm install` and **Start Command** as `npm start`.
3. Add all [Environment Variables](#environment-variables) in the Render dashboard with `NODE_ENV=production` and `CORS_ORIGIN` set to your deployed frontend domain.
4. Whitelist `0.0.0.0/0` in MongoDB Atlas **Network Access** to allow Render's outbound connections.
