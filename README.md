# Everyday Expense Tracker

A small expense tracker built with React, Node.js, Express, and PostgreSQL. Add expenses by title, amount, and category; see the running total and recent activity; and remove entries you no longer need.

## Run locally

Requirements: Node.js 20+ and Docker Compose.

1. Start PostgreSQL:

   ```sh
   docker compose up -d db
   ```

2. Install dependencies and start the app:

   ```sh
   npm install
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173). The API runs on port 4000.

The server creates the `expenses` table on startup. By default it connects to `postgresql://postgres:postgres@localhost:5432/expense_tracker`. Set `DATABASE_URL` to use another PostgreSQL instance; set `PORT` or `CLIENT_ORIGIN` to override the API port or allowed browser origin.

## Scripts

- `npm run dev` starts the API and Vite development server.
- `npm run build` creates the production frontend bundle.
- `npm test` runs the API input-validation tests.
