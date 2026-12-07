# Data Flow

1. On initial load, `SiteDataProvider` hydrates from `localStorage`, polls `/api/countdown/status`, and fetches `/api/site-data` (falling back to `/site-data.json` and IndexedDB).
2. Real-time countdown synchronization uses MQTT over WebSockets (`countdownSync`), `BroadcastChannel`, and local SSE (`/api/countdown/events`).
3. Admin mutations persist to `/api/site-data/save` (MongoDB Atlas in production, `public/site-data.json` in local dev) and upload media via `/api/uploads/photo`.
