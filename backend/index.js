import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

const app = express();
app.use(cors());
app.use(express.json());

const db = await open({
  filename: "./database.db",
  driver: sqlite3.Database
});

await db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE
  )
`);

// Listar usuários
app.get("/users", async (req, res) => {
  const users = await db.all("SELECT * FROM users");
  res.json(users);
});

// Criar usuário
app.post("/users", async (req, res) => {
  const { name, email } = req.body;

  // Validação básica
  if (!name?.trim() || !email?.trim()) {
    return res.status(400).json({ error: "Nome e email são obrigatórios" });
  }

  // Verifica se o email já existe
  const existing = await db.get("SELECT * FROM users WHERE email = ?", email);
  if (existing) {
    return res.status(400).json({ error: "Email já cadastrado" });
  }

  const result = await db.run(
    "INSERT INTO users (name, email) VALUES (?, ?)",
    [name, email]
  );
  res.json({ id: result.lastID, name, email });
});

// Atualizar usuário
app.put("/users/:id", async (req, res) => {
  const { name, email } = req.body;
  const { id } = req.params;

  // Validação básica
  if (!name?.trim() || !email?.trim()) {
    return res.status(400).json({ error: "Nome e email são obrigatórios" });
  }

  // Verifica se outro usuário já tem esse email
  const existing = await db.get(
    "SELECT * FROM users WHERE email = ? AND id != ?",
    [email, id]
  );
  if (existing) {
    return res.status(400).json({ error: "Email já cadastrado" });
  }

  await db.run("UPDATE users SET name = ?, email = ? WHERE id = ?", [
    name,
    email,
    id
  ]);
  res.json({ id, name, email });
});

// Deletar usuário
app.delete("/users/:id", async (req, res) => {
  const { id } = req.params;
  await db.run("DELETE FROM users WHERE id = ?", id);
  res.sendStatus(204);
});

app.listen(5000, () => console.log("Backend rodando na porta 5000"));
