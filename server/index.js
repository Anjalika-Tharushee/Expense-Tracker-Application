import "dotenv/config";
import cors from "cors";
import express from "express";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { CATEGORIES, validateExpense } from "./validation.js";

const { Pool } = pg;
const app = express();
const port = Number(process.env.PORT) || 4000;
const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/expense_tracker"
});

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", async (_request, response, next) => {
  try {
    await pool.query("SELECT 1");
    response.json({ status: "ok" });
  } catch (error) {
    next(error);
  }
});

app.get("/api/categories", (_request, response) => {
  response.json(CATEGORIES);
});

app.get("/api/expenses", async (_request, response, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, title, amount, category, created_at FROM expenses ORDER BY created_at DESC, id DESC"
    );
    response.json(rows);
  } catch (error) {
    next(error);
  }
});

app.post("/api/expenses", async (request, response, next) => {
  const result = validateExpense(request.body);
  if (result.errors) {
    response.status(400).json({ errors: result.errors });
    return;
  }

  try {
    const { title, amount, category } = result.value;
    const { rows } = await pool.query(
      "INSERT INTO expenses (title, amount, category) VALUES ($1, $2, $3) RETURNING id, title, amount, category, created_at",
      [title, amount, category]
    );
    response.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/expenses/:id", async (request, response, next) => {
  if (!/^\d+$/.test(request.params.id)) {
    response.status(400).json({ error: "Invalid expense ID." });
    return;
  }

  try {
    const { rowCount } = await pool.query(
      "DELETE FROM expenses WHERE id = $1",
      [request.params.id]
    );
    if (rowCount === 0) {
      response.status(404).json({ error: "Expense not found." });
      return;
    }
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: "Something went wrong. Please try again." });
});

async function start() {
  const schemaPath = new URL("./db/schema.sql", import.meta.url);
  const schema = await readFile(fileURLToPath(schemaPath), "utf8");
  await pool.query(schema);
  app.listen(port, () => {
    console.log(`Expense Tracker API listening on http://localhost:${port}`);
  });
}

start().catch(async (error) => {
  console.error("Could not start the API. Check that PostgreSQL is running and DATABASE_URL is correct.", error);
  await pool.end();
  process.exitCode = 1;
});
