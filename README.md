# PairUp

**PairUp** is a full-stack developer matching platform that helps engineers discover collaborators, connect based on shared or complementary tech stacks, and chat in real time.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, React Router, Lucide Icons, Socket.IO Client
- **Backend:** Node.js, Express.js, Socket.IO
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT (HTTP cookies) + bcrypt

---

## Features

- **Authentication & Onboarding:** Sign up with strong-password validation, sign in, cookie-based JWT sessions, and guided profile creation.
- **Smart Matching Feed:** Multi-signal recommendation engine (`Similar Stack` vs. `Complementary Stack` modes), swipe-history learning, skill/age/gender filters, keyboard shortcuts (`←` / `→`), drag-to-swipe, and `Undo` support.
- **Requests Inbox:** View and review incoming requests (`Accept` / `Reject`), plus a `Sent` tab to track or withdraw outgoing requests.
- **Connections & Real-Time Chat:** Searchable, skill-filterable connections directory with profile drawers, live online presence, typing indicators, and persistent 1-on-1 Socket.IO messaging.
- **Profile & Security:** Edit bio, headline, GitHub/Portfolio links, skills tags, instant avatar presets, and update password with a live card preview.

---

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/signup` | Register a new developer account |
| `POST` | `/login` | Sign in and set JWT cookie |
| `POST` | `/logout` | Clear session cookie |
| `GET` | `/profile/view` | Fetch current authenticated user |
| `PATCH` | `/profile/edit` | Update profile fields and links |
| `PATCH` | `/profile/password` | Change account password |
| `GET` | `/feed` | Ranked developer feed (`mode`, `skill`, `gender`, `minAge`, `maxAge`) |
| `POST` | `/request/send/:status/:toUserId` | Send `interested` or `ignored` |
| `POST` | `/request/review/:status/:requestId` | `accepted` or `rejected` incoming request |
| `DELETE` | `/request/undo/:toUserId` | Undo/withdraw pending request |
| `GET` | `/user/requests/received` | List incoming pending requests |
| `GET` | `/user/requests/sent` | List outgoing pending requests |
| `GET` | `/user/connections` | List accepted connections |
| `GET` | `/chat/:targetUserId` | Fetch persistent chat history |

---

## Local Setup

1. **Clone & install backend dependencies:**
   ```bash
   git clone https://github.com/jitu-121/Pairup.git
   cd Pairup
   npm install
   ```

2. **Configure backend environment:**
   Copy `.env.example` to `.env` and set your values:
   ```env
   MONGO_URI=your_mongodb_connection_string
   PORT=7777
   JWT_SECRET=your_secret_key
   CLIENT_URL=http://localhost:5173
   ```

3. **Install & configure frontend:**
   ```bash
   cd client
   npm install
   ```
   Optionally copy `client/.env.example` to `client/.env` (`VITE_API_URL=http://localhost:7777`).

4. **Run both servers:**
   - Backend: `npm run dev` (from root)
   - Frontend: `cd client && npm run dev`

5. *(Optional)* Seed 100 sample developer profiles:
   ```bash
   node src/utils/seedUsers.js
   ```
