# SyncSpace

## Local setup

1. In `backend`, copy `.env.example` to `.env`. Set `MONGO_URI` and a strong, private `JWT_SECRET`. Run `npm install` and `node server.js`.
2. In `frontend/chat_app`, run `npm install` and `npm run dev`. The development server uses the backend on port 5001. To customize it, copy the frontend example to `.env.local` and set `VITE_API_URL` to the backend origin without an API path. Match the backend's `PORT` and restart Vite.
3. Socket.IO follows the API origin unless you set `VITE_SOCKET_URL`. For calls, configure the listed STUN and TURN settings. All `VITE_*` values are public in the browser. Use temporary TURN credentials and keep database credentials and signing secrets on the backend.

## Deployment

Set the Vercel project root to `frontend/chat_app`. Production builds and the Vercel API rewrite default to the existing Render backend. To switch servers, set `VITE_API_URL` in the Vercel project environment and redeploy. Set backend variables separately on the backend host.

Run `npm run build` from the frontend directory to build locally. A local environment override also applies to production builds, so remove any localhost override before building for deployment.
