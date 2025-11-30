// server.js
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// ---------- DATABASE SETUP ----------
const dbPath = path.join(__dirname, "constitution.db");
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Feedback table
  db.run(`
    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT,
      message TEXT,
      rating INTEGER,
      created_at TEXT
    )
  `);

  // Quiz results table
  db.run(`
    CREATE TABLE IF NOT EXISTS quiz_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT,
      score INTEGER,
      total INTEGER,
      created_at TEXT
    )
  `);
});

// Simple test route
app.get("/", (req, res) => {
  res.send("✅ Indian Constitution API is running");
});

// ---------- ROUTES ----------

// Save feedback  (used by Feedback page)
app.post("/api/feedback", (req, res) => {
  const { name, email, message, rating } = req.body;
  const created_at = new Date().toISOString();

  if (!name || !email || !message) {
    return res.status(400).json({ error: "name, email, message required" });
  }

  const sql = `
    INSERT INTO feedback (name, email, message, rating, created_at)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(sql, [name, email, message, rating || 5, created_at], function (err) {
    if (err) {
      console.error("Error inserting feedback:", err);
      return res.status(500).json({ error: "database error" });
    }

    res.json({
      success: true,
      id: this.lastID,
    });
  });
});

// Save quiz result (used by Quiz page)
app.post("/api/quiz-result", (req, res) => {
  const { name, email, score, total } = req.body;
  const created_at = new Date().toISOString();

  if (typeof score !== "number" || typeof total !== "number") {
    return res.status(400).json({ error: "score and total must be numbers" });
  }

  const sql = `
    INSERT INTO quiz_results (name, email, score, total, created_at)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(sql, [name || "Guest", email || "guest@example.com", score, total, created_at], function (err) {
    if (err) {
      console.error("Error inserting quiz result:", err);
      return res.status(500).json({ error: "database error" });
    }

    res.json({
      success: true,
      id: this.lastID,
    });
  });
});

// ---------- START SERVER ----------
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend server running at http://localhost:${PORT}`);
  console.log(`📁 Using SQLite DB at: ${dbPath}`);
});
