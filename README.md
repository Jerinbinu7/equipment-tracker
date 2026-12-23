# EyeROV Equipment Tracker

A centralized, real-time full-stack web application for managing and monitoring underwater robotics equipment using **React + TypeScript + Tailwind CSS**, **Node.js + Express**, **MongoDB (Mongoose)**, and **Socket.IO**.

## Features

- **Full CRUD Management**: Create, view, edit, and delete equipment records.
- **Status Management**: Four operational statuses (`Available`, `In Use`, `Maintenance`, `Inactive`) with inline updates directly in the table or via the edit form.
- **Real-Time Synchronization**: Socket.IO broadcasts committed database changes (`equipment:created`, `equipment:updated`, `equipment:statusChanged`, `equipment:deleted`) across all connected browser tabs instantly.
- **Resilient Connection Handling**: Live indicator (`Connected`, `Reconnecting`, `Disconnected`) with automatic re-fetch on reconnection.
- **Search & Filtering**: Search by equipment name and filter by type or status.
- **Dashboard Statistics**: Live summary cards calculated from actual database records.
- **Optional JWT Authentication**: Ready-to-use `/api/auth` endpoints (`register`, `login`, `me`) using bcrypt + JWT. Set `REQUIRE_AUTH=true` in `server/.env` and `VITE_REQUIRE_AUTH=true` in `client/.env` to enable login gating.
- **Docker Support**: Full `docker-compose.yml` for MongoDB, backend, and frontend.

## Project Structure

```text
eyerov-equipment-tracker/
├── client/          # React + TypeScript + Vite + Tailwind CSS
├── server/          # Node.js + Express + Mongoose + Socket.IO
├── docker-compose.yml
├── .env.example
└── README.md
```

## Local Development Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://localhost:27017` (or a MongoDB Atlas URI)

### 1. Start the Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
The API and Socket.IO server will start on `http://localhost:5000`.

### 2. Start the Frontend
```bash
cd client
npm install
npm run dev
```
The dashboard will open on `http://localhost:5173`.

## Running with Docker Compose

```bash
docker compose up --build
```
- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:5000/api`
- MongoDB: `localhost:27017`

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/equipment` | Retrieve all equipment |
| `GET` | `/api/equipment/:id` | Retrieve single equipment |
| `POST` | `/api/equipment` | Create equipment |
| `PUT` | `/api/equipment/:id` | Update equipment |
| `PATCH` | `/api/equipment/:id/status` | Update equipment status |
| `DELETE` | `/api/equipment/:id` | Delete equipment |
| `POST` | `/api/auth/register` | Register a user (optional auth) |
| `POST` | `/api/auth/login` | Login and receive JWT (optional auth) |
| `GET` | `/api/auth/me` | Get current authenticated user |

## Real-Time Socket.IO Events

| Event | Trigger | Action |
|-------|---------|--------|
| `equipment:created` | New record saved | Adds record to all connected clients |
| `equipment:updated` | Record updated | Updates matching record on all clients |
| `equipment:statusChanged` | Status changed | Updates status immediately on all clients |
| `equipment:deleted` | Record deleted | Removes record from all clients |

## Testing Real-Time Sync

1. Open `http://localhost:5173` in **two separate browser tabs**.
2. Confirm both show the green **Connected** badge.
3. Add, edit, change status, or delete equipment in Tab A.
4. Observe Tab B update instantly without refreshing.
