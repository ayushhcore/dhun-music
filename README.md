# Dhun — full-stack music streaming app

Node/Express + MongoDB + ImageKit backend, React + Vite + Tailwind frontend.

## Run locally
1. `cd backend && cp .env.example .env` — fill `MONGO_URI`, `JWT_SECRET`, `ImageKit_PRIVATE_KEY`, then `npm install && npm run dev`
2. `cd frontend && npm install && npm run dev` — open http://localhost:5173

## How frontend and backend connect
- `frontend/src/api.js`: one Axios instance with `withCredentials: true` so the JWT cookie is sent.
- Dev: `vite.config.js` proxies `/api` to Express (port 3000), so there are no CORS issues.
- Production: set `VITE_API_URL` (frontend) and `CLIENT_URL` + `NODE_ENV=production` (backend).
- Uploads use `FormData` (`music`, `cover`, `title`) to `POST /api/music/upload`.

## API
`POST /api/auth/register|login|logout`, `GET /api/auth/me`, `GET /api/music?q=`, `POST /api/music/upload` (artist),
`POST /api/music/album` (artist), `GET /api/music/albums`, `GET /api/music/albums/:id`.
