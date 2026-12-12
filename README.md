# Content Management System (CMS) Backend API

A production-ready RESTful CMS backend built with **Node.js**, **Express**, and **MongoDB (Mongoose)** featuring dual-token JWT authentication in `httpOnly` cookies, role-based access control (RBAC), offset pagination, and dynamic search/category filtering.

## Key Features
- **Stateless Dual-Token Auth:** Short-lived `accessToken` (15m) paired with a database-backed `refreshToken` (7d) stored in environment-aware `httpOnly` cookies (`secure` + `sameSite` toggle for production cross-origin deployments).
- **Role-Based Access Control (RBAC):** Separates public readers, standard `user` accounts, and `admin` privileges via composable `check` and `isAdmin` middlewares.
- **Content & Draft Isolation:** Automatic URL-safe slug generation, draft/published lifecycle management, and strict query filtering so drafts never leak to public endpoints.
- **Query & Pagination Engine:** Supports keyword search (`$regex` across `title` and `summary`), category filtering, and offset pagination (`page`, `limit`, `totalPosts`, `totalPages`).
- **Defensive Validation:** Validates MongoDB `ObjectId` parameters (`400 Bad Request` on malformed IDs), configures credentialed CORS, and handles unknown routes via a global JSON `404` catch-all.

## Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ODM:** MongoDB Atlas, Mongoose
- **Security & Auth:** JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cookie-parser`, `cors`

## Environment Variables
Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_connection_string
ACCESS_TOKEN=your_access_token_secret
REFRESH_TOKEN=your_refresh_token_secret
CORS_ORIGIN=http://localhost:5173
```

## Local Setup
```bash
git clone <your-repo-url>
cd Backend
npm install
npm run dev
```

## API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (defaults to `user` role) |
| `POST` | `/api/auth/login` | Public | Authenticate via `username` or `email` and set `httpOnly` cookies |
| `GET` | `/api/auth/me` | Authenticated | Get currently logged-in user profile |
| `POST` | `/api/auth/refresh` | Refresh Cookie | Rotate/issue a fresh `accessToken` cookie |
| `POST` | `/api/auth/logout` | Authenticated | Revoke `refreshToken` in DB and clear auth cookies |

### Posts (`/api/posts`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/posts/getPublishedPost` | Public | Fetch paginated published posts (`?page`, `?limit`, `?category`, `?search`) |
| `GET` | `/api/posts/getPostBySlug/:slug` | Public | Fetch a single published post by its URL slug |
| `GET` | `/api/posts/getAllPost` | Admin | Fetch all posts including drafts with populated author info |
| `POST` | `/api/posts/createPost` | Admin | Create a new post with auto-generated slug |
| `PUT` / `PATCH` | `/api/posts/updatePost/:id` | Admin | Update post fields or publish a draft |
| `DELETE` | `/api/posts/deletePost/:id` | Admin | Delete a post by `ObjectId` |
