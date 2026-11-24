const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const Database = require('better-sqlite3');

const DB_FILE = path.join(__dirname, 'data.sqlite');
const AVATAR_DIR = path.join(__dirname, 'public', 'avatars');

const db = new Database(DB_FILE);

function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT UNIQUE,
      password_hash TEXT,
      created_at TEXT,
      last_login TEXT
    );
    CREATE TABLE IF NOT EXISTS logins (
      id INTEGER PRIMARY KEY,
      user_id INTEGER,
      ts TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
  `);
}

migrate();

const app = express();
app.use(cors());
app.use(express.json());

// Serve avatars and other static assets
app.use('/public', express.static(path.join(__dirname, 'public')));

// Helpers
function findUserByUsername(username) {
  const stmt = db.prepare('SELECT id, username, password_hash, created_at, last_login FROM users WHERE username = ?');
  return stmt.get(username);
}

function insertUser(username, passwordHash) {
  const stmt = db.prepare('INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)');
  const info = stmt.run(username, passwordHash, new Date().toISOString());
  return { id: info.lastInsertRowid, username };
}

function recordLogin(userId) {
  const ts = new Date().toISOString();
  const stmt = db.prepare('INSERT INTO logins (user_id, ts) VALUES (?, ?)');
  stmt.run(userId, ts);
  const upd = db.prepare('UPDATE users SET last_login = ? WHERE id = ?');
  upd.run(ts, userId);
  return ts;
}

app.post('/api/signup', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  try {
    const existing = findUserByUsername(username);
    if (existing) return res.status(409).json({ error: 'user exists' });
    const hash = await bcrypt.hash(password, 10);
    const user = insertUser(username, hash);
    // record first login
    recordLogin(user.id);
    res.json({ id: user.id, username: user.username });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  try {
    const user = findUserByUsername(username);
    if (!user) return res.status(404).json({ error: 'user not found' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });
    const ts = recordLogin(user.id);
    res.json({ id: user.id, username: user.username, last_login: ts });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server error' });
  }
});

// Record an explicit login event (optional)
app.post('/api/login/record', (req, res) => {
  const { userId } = req.body || {};
  if (!userId) return res.status(400).json({ error: 'userId required' });
  try {
    const ts = recordLogin(userId);
    res.json({ ok: true, ts });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server error' });
  }
});

app.get('/api/profile/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'invalid id' });
  try {
    const stmt = db.prepare('SELECT id, username, created_at, last_login FROM users WHERE id = ?');
    const user = stmt.get(id);
    if (!user) return res.status(404).json({ error: 'not found' });
    // total logins
    const count = db.prepare('SELECT COUNT(*) as c FROM logins WHERE user_id = ?').get(id).c;
    res.json({ ...user, total_logins: count });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server error' });
  }
});

// Get login events for a given month: ?month=YYYY-MM
app.get('/api/profile/:id/logins', (req, res) => {
  const id = Number(req.params.id);
  const month = req.query.month; // e.g. 2025-08
  if (!id) return res.status(400).json({ error: 'invalid id' });
  try {
    let rows;
    if (month) {
      const stmt = db.prepare("SELECT id, ts FROM logins WHERE user_id = ? AND strftime('%Y-%m', ts) = ? ORDER BY ts ASC");
      rows = stmt.all(id, month);
    } else {
      const stmt = db.prepare('SELECT id, ts FROM logins WHERE user_id = ? ORDER BY ts ASC');
      rows = stmt.all(id);
    }
    res.json({ events: rows, count: rows.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server error' });
  }
});

// Avatars listing
app.get('/api/avatars', (req, res) => {
  try {
    if (!fs.existsSync(AVATAR_DIR)) return res.json({ avatars: [] });
    const files = fs.readdirSync(AVATAR_DIR).filter(f => /\.svg$|\.png$|\.jpg$|\.jpeg$/i.test(f));
    const urls = files.map(f => `/public/avatars/${f}`);
    res.json({ avatars: urls });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server error' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Yoga-assist backend listening on port ${PORT}`));
