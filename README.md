# MERN Profile App

A full stack account and profile management app built with React and Express. It demonstrates user registration, login, JWT protected routes, profile editing, and profile image uploads with MongoDB.

## Features

- Register with a name, email, and password. Passwords are hashed with bcrypt before being stored.
- Login with email and password to receive a signed JWT.
- Protect profile endpoints with bearer token authentication.
- View and update name, email, date of birth, phone number, address, and profile image.
- Upload JPG, JPEG, PNG, or WEBP profile images (maximum 2 MB).
- Log out by clearing the saved token in the browser.
- Keep frontend and backend in one repository, with separate dependencies and configuration.

## Tech stack

**Frontend:** React 19, Vite, React Router  
**Backend:** Node.js, Express 5, Mongoose, MongoDB, JWT, bcryptjs, Multer

## Repository layout

```text
.
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Authentication and profile logic
│   ├── middleware/     # JWT protection and image upload
│   ├── models/          # Mongoose user model
│   ├── routes/          # REST API routes
│   ├── seeders/         # Optional sample users
│   ├── uploads/          # Locally uploaded profile images (ignored by Git)
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/  # Protected route
    │   ├── pages/       # Register, login, profile dashboard
    │   └── utils/       # API URL and browser token helpers
    └── .env.example
```

## Requirements

- Node.js and npm
- A MongoDB database, local or hosted (for example, MongoDB Atlas)

Install Node.js 20.19+ or 22.12+ to run the Vite 8 frontend.

## Setup

Clone the repository, then create local environment files from the examples:

```bash
git clone https://github.com/arunkumaruthadiyan/mern-auth-profile-app.git
cd mern-auth-profile-app
```

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`. Set `MONGO_URI` and replace `JWT_SECRET` with a long, private random value in `backend/.env`. The sample values are for local development only.

Install backend and frontend dependencies in separate terminals:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Vite prints the frontend URL (usually `http://localhost:5173`). The API defaults to `http://localhost:5000`. `VITE_API_URL` should point to the API base ending in `/api`.

## Environment variables

### `backend/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Express port; defaults to `5000`. |
| `MONGO_URI` | Yes | MongoDB connection string and database name. |
| `JWT_SECRET` | Yes | Private signing key used to issue and verify tokens. |
| `JWT_EXPIRES_IN` | No | Token lifetime accepted by `jsonwebtoken`; defaults to `1d`. |
| `BASE_URL` | Yes for profile image URLs | Public backend origin, without a trailing slash; local value is `http://localhost:5000`. |

### `frontend/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | No | API base URL including `/api`; defaults to `http://localhost:5000/api`. |

Vite exposes `VITE_` variables to browser code. Never put secrets in frontend environment variables.

## User flow

1. Register a new account at `/register`.
2. Log in at `/login`. The API returns a JWT, which this demo stores in browser `localStorage`.
3. The protected `/dashboard` page loads the current profile using the bearer token.
4. Submit profile changes as multipart form data. An optional `profile_image` upload is stored under `backend/uploads/profiles` and served from `/uploads/...`.
5. Logout calls the API and removes the token from `localStorage`.

The logout endpoint is stateless: it does not revoke a copied token. The token remains valid until it expires. Profile images use local disk storage, so production deployments need persistent/shared storage or an object storage service.

## API reference

All API paths are relative to `http://localhost:5000/api` by default. Protected routes require `Authorization: Bearer <token>`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Create account. JSON body: `{ "name", "email", "password" }`. |
| `POST` | `/auth/login` | No | Authenticate. JSON body: `{ "email", "password" }`; returns `token` and user. |
| `POST` | `/auth/logout` | Yes | Acknowledge logout; client must discard its token. |
| `GET` | `/profile` | Yes | Return the authenticated user's profile. |
| `POST` | `/profile/update` | Yes | Update profile using multipart form fields `name`, `email`, `dob`, `phone`, `address`, and optional file field `profile_image`. |

Responses use JSON with a `success` flag and a `message` on errors. Common status codes include `400` for invalid or missing input, `401` for missing/invalid/expired authentication, and `409` for an email already in use.

## Optional sample users

The backend seeder adds two demo users if their email addresses do not already exist. Run it only against a development database:

```bash
cd backend
npm run seed
```

Both seeded accounts currently use the password `password123`. Do not use these accounts or credentials in a public or production database.

## Available scripts

**Backend** (`cd backend`):

- `npm run dev` — start the API with nodemon.
- `npm start` — start the API with Node.js.
- `npm run seed` — insert the optional demo users.

**Frontend** (`cd frontend`):

- `npm run dev` — start the Vite development server.
- `npm run build` — create a production build in `frontend/dist`.
- `npm run preview` — serve the production build locally.
- `npm run lint` — run ESLint.

## Security and deployment notes

- Keep real `.env` files and uploaded user images out of Git. Rotate any credential that has already been exposed.
- Use HTTPS and a strong, unique `JWT_SECRET` outside local development.
- This demo stores the JWT in `localStorage`; review the XSS and session risks before production use.
- Configure CORS for the deployed frontend origin instead of allowing every origin.
- Use persistent storage for profile uploads when deploying to ephemeral hosting.
- There is no automated test suite configured yet.

## Suggested GitHub repository details

**Repository name:** `mern-auth-profile-app`  
**Description:** `Full-stack MERN app with JWT authentication, protected profiles, profile editing, and image uploads.`
