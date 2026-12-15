# SyncSpace

**Frigga Cloud internship assessment · Real-time communication with the MERN stack**

SyncSpace is an enhanced version of my existing **ChatVerse** project. It brings room-based messaging, shared files, voice notes, and browser calls into one web application. For this assessment, I reviewed the architecture, rebranded the application, and unified how the frontend connects to the backend.

## The problem it solves

A project team might discuss a bug in chat, share a screenshot, and switch to a call to reproduce it. SyncSpace lets participants do those things from the same room. Someone who joins later can read the saved messages and open shared files without asking the team to repeat the discussion.

## Existing features

- Register and sign in with a username and password. The server hashes passwords with bcrypt and issues JSON Web Tokens (JWTs).
- Create rooms, mark them public or private, and browse public rooms alongside rooms you belong to. **Private-room access controls are incomplete** (see [Known limitations](#known-limitations)).
- Exchange live messages, load message history, see typing indicators, and delete messages.
- Share files and record voice notes using the browser's MediaRecorder API.
- Join audio or video calls using WebRTC, with Socket.IO coordinating connections.

## Architecture

The MERN stack consists of **MongoDB**, **Express**, **React**, and **Node.js**. React Router handles navigation, Vite builds the frontend, and Tailwind CSS provides styling. Express and Socket.IO share a Node.js HTTP server. Mongoose maps users, rooms, and messages to MongoDB documents.

```mermaid
flowchart LR
    A[React client A] -->|REST and uploads| API
    B[React client B] -->|REST and uploads| API
    A <-->|Chat and signaling| IO
    B <-->|Chat and signaling| IO
    subgraph Server[Node.js backend]
        API[Express] --> ODM[Mongoose]
        IO[Socket.IO] --> ODM
    end
    ODM --> DB[(MongoDB)]
    API --> Files[(Local uploads)]
    A <-->|WebRTC audio and video| B
```

**Message flow.** The client fetches history over HTTP. For a new message, the client emits `chatMessage`, the server saves it in MongoDB, and Socket.IO broadcasts `newMessage` to the room. Attachments are uploaded separately. The message stores the returned file path.

**Call flow.** Socket.IO exchanges call membership and signaling data. WebRTC carries the media between browsers, using a TURN relay when needed and configured.

| Location | Responsibility |
| --- | --- |
| `frontend/chat_app/src/pages/` | Landing page, authentication, room list, chat, and calls |
| `frontend/chat_app/src/config.js` and `src/origins.js` | API and Socket.IO origin selection |
| `backend/server.js` and `backend/socket.js` | HTTP startup, route registration, and real-time event handlers |
| `backend/routes/`, `controllers/`, and `middlewares/` | REST endpoints, request handling, and JWT checks |
| `backend/models/` | User, room, and message schemas |

## Installation

Use Node.js 22.12 or newer, npm, a local MongoDB instance, and a modern browser. Run the following from the repository root. On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`.

> **Use a disposable local database only.** On startup, the current server deletes users with a null or missing username and attempts to drop the `Username_1` index if present. Never point this assessment setup at production or a database containing important data.

```sh
npm ci --prefix backend
npm ci --prefix frontend/chat_app
```

## Environment configuration

Copy `backend/.env.example` to `backend/.env` and `frontend/chat_app/.env.example` to `frontend/chat_app/.env.local` if those local files do not already exist. Keep both local files out of version control.

### Backend

| Variable | Local value or instruction |
| --- | --- |
| `PORT` | `5001`, the Express and Socket.IO default |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/syncspace_assessment` for a fresh local database |
| `JWT_SECRET` | Generate a long random signing secret unique to this environment. Keep it server-side. |

### Frontend

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend origin, e.g. `http://localhost:5001`. Omit the `/api` path. |
| `VITE_SOCKET_URL` | Optional separate Socket.IO origin. Blank uses the API origin. |
| `VITE_STUN_URL` | STUN endpoint for WebRTC connectivity |
| `VITE_TURN_URL_80`, `VITE_TURN_URL_80_TCP` | TURN endpoints on port 80 |
| `VITE_TURN_URL_443`, `VITE_TURN_URL_443_TCP` | TURN endpoints on port 443 |
| `VITE_TURN_USERNAME`, `VITE_TURN_CREDENTIAL` | Credentials for the configured TURN service. Use temporary credentials. |

All `VITE_*` values are visible to browsers. Configure the WebRTC settings before evaluating calls. Restart Vite after changing local settings and rebuild after changing production settings.

Development defaults to `http://localhost:5001`. Production builds and the Vercel API rewrite default to the original Render backend when no API override is set. **Keep the local override in place for assessment builds** to avoid directing browser traffic to the hosted service. For a separate deployment, set the Vercel project root to `frontend/chat_app` and configure `VITE_API_URL` in the project environment.

## Run locally

Start local MongoDB first. Open two terminals at the repository root.

**Terminal 1 — backend**

```sh
cd backend
npm run dev
```

Use `npm start` in the same directory to run without Nodemon. The status endpoint is `http://localhost:5001/`.

**Terminal 2 — frontend**

```sh
cd frontend/chat_app
npm run dev
```

Open the URL printed by Vite. To explore the chat flow, use two separate browser profiles, register different accounts, and join the same public room. Allow microphone and camera access when evaluating calls.

To build and preview the frontend from `frontend/chat_app`, run `npm run build` followed by `npm run preview`. Preview serves the compiled frontend and still requires a running backend.

## REST API

The local base URL is `http://localhost:5001`. Send JSON for registration, login, and room creation. For routes marked **JWT**, include `Authorization: Bearer <token>` using the token returned by registration or login. Replace `:roomId` with the room's MongoDB ID.

| Method | Path | Access | Request and success response |
| --- | --- | --- | --- |
| GET | `/` | Public | Returns a plain-text server status message. |
| POST | `/api/auth/register` | Public | Send `username` and `password`. Returns **201** with `token` and `user`. |
| POST | `/api/auth/login` | Public | Send `username` and `password`. Returns **200** with `token` and `user`. |
| GET | `/api/rooms` | JWT | Returns public rooms and rooms the user belongs to. |
| POST | `/api/rooms` | JWT | Send `name` and optional boolean `isPrivate`. Returns **201** with the room and creator membership. |
| POST | `/api/rooms/join/:roomId` | JWT | No body required. Returns a confirmation and the room. |
| GET | `/api/rooms/:roomId/messages` | JWT | Returns messages in chronological order with sender usernames. |
| POST | `/api/upload` | Public | Send one multipart field named `file`. Returns a JSON object with a `url` path. |
| GET | `/uploads/:filename` | Public | Serves a stored file. |

Duplicate registration returns **400**. Invalid credentials or a missing or invalid bearer token on a protected route return **401**. Joining a nonexistent room with a valid ID returns **404**. Sending and deleting messages use Socket.IO events.

## Screenshots

No screenshots are included in this submission. The main views for a local walkthrough are sign-in (`/auth`), the room list (`/chat`), and a conversation (`/chat/:roomId`).

## Development experience with Code0

I used Code0 for four activities while adapting ChatVerse for this assessment.

| Activity | Work and outcome |
| --- | --- |
| Codebase analysis and architecture review | Traced requests and events from React through Express and Socket.IO to MongoDB. Identified startup database maintenance and gaps in room authorization. |
| Application rebranding | Updated the browser title, landing page, authentication screen, backend status text, and documentation to use SyncSpace. Kept the original hosted backend address for compatibility. |
| Centralized API and Socket.IO configuration | Replaced page-specific URLs with a shared origin resolver. Aligned local authentication, rooms, history, uploads, and sockets on port 5001 and reused the resolver for the Vercel rewrite. |
| Build troubleshooting and configuration verification | Checked local and hosted defaults, trailing-slash handling, and socket overrides. Used `npm.cmd` to avoid a PowerShell script restriction and Vite's native configuration loader to resolve a directory-access error. |

### Verification results

The **frontend production build and backend syntax checks passed independently**. These commands were run from the repository root.

| Command | Observed result |
| --- | --- |
| `npm.cmd --prefix frontend/chat_app run build -- --configLoader native` | Passed. Vite 7.0.3 transformed 470 modules and generated `dist/`. |
| `node --check backend/server.js` | Passed with exit code 0. |
| `node --check backend/socket.js` | Passed with exit code 0. |

The syntax checks parse the files without starting the server or connecting to MongoDB. The build verifies frontend compilation. End-to-end behavior remains unverified.

## Known limitations

- **Database startup** includes destructive maintenance as described in the installation warning.
- **Authorization** is incomplete. A signed-in user can join a private room by ID, retrieve history without a membership check, and request message deletion without an ownership check.
- **Input and uploads** need stronger validation. The upload route accepts unauthenticated requests without explicit file-type or size limits. Files are publicly served from local disk.
- **Dependency vulnerabilities** remain outstanding. Current advisory counts and severity levels were not independently verified for this README.
- **Testing** is incomplete across authentication, room isolation, file sharing, real-time messaging, and calls between browsers. WebRTC connectivity also depends on network conditions and STUN/TURN configuration.

## Future improvements

1. Move database cleanup into an explicit, reviewed maintenance procedure.
2. Enforce room membership and message ownership across HTTP and Socket.IO. Validate message content and attachment references.
3. Authenticate uploads, restrict file types and sizes, and control file access.
4. Review npm advisories for both packages, apply compatible updates, and check for regressions.
5. Add Supertest API coverage with an isolated database, followed by multi-client messaging and browser call tests.
