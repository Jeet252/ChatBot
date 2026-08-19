# AI MCP ChatBot

A full‑stack chatbot project powered by **MCP (Multi‑Component Protocol)**. It demonstrates a simple front‑end UI and a TypeScript backend running with **tsx**.

---

## Table of Contents
- [Prerequisites](#prerequisites)
- [Frontend Setup](#frontend-setup)
- [Backend Setup](#backend-setup)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [License](#license)

---

## Prerequisites
- **Node.js** (v18 or later) and **npm**
- **Git** (optional, for cloning the repo)
- **ts-node** / **tsx** (installed automatically via `npm i` in the backend)

---

## Frontend Setup
```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm i

# Start the development server (default at http://localhost:3000)
npm run dev
```

---

## Backend Setup
```bash
# Navigate to the backend directory
cd backend

# Install dependencies
npm i

# Run the TypeScript server using tsx
npx tsx server.ts
```

---

## Running the Application
1. Open two terminal windows (or use a multiplexer like `tmux`).
2. In the first terminal, start the frontend as described above.
3. In the second terminal, start the backend.
4. Visit the frontend URL (usually `http://localhost:3000`) to interact with the chatbot.

---

## Project Structure
```
aiMCPchatBot/
├── frontend/          # React/Vite front‑end (or any JS framework you prefer)
├── backend/           # TypeScript backend with MCP tools
│   ├── server.ts      # Entry point for the backend server
│   └── mcp-tools.ts   # Helper utilities for MCP communication
└── ReadMe.md          # This documentation file
```

---

