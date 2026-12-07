# API Documentation

## Endpoints (`apps/web/api/`)
- `GET /api/health` — Service health check.
- `GET /api/site-data` — Reads current site configuration from MongoDB Atlas or `public/site-data.json`.
- `POST /api/site-data/save` — Persists site configuration to MongoDB Atlas (and local JSON in dev).
- `POST /api/uploads/photo` — Uploads base64 image payloads to Cloudinary (or `public/assets/images/` in local dev).
- `GET /api/countdown/status` — Returns countdown state.
- `POST /api/countdown/start` — Starts the countdown.
- `POST /api/countdown/stop` — Pauses the countdown.
- `POST /api/countdown/rearm` — Re-arms the stage countdown.
