import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'PickyPantry', 'data');
const DB_PATH = path.join(DATA_DIR, 'pickypantry.db');
const SEED_PATH = path.join(DATA_DIR, 'recipes.json');
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80';
const SESSION_COOKIE_NAME = 'pickypantry_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

const VALID_CATEGORIES = new Set(['Main Course', 'Healthy', 'Quick & Easy', 'Breakfast', 'Dessert']);
const VALID_DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard']);

let dbInstance = null;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('scrypt$')) {
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

function getDb() {
  if (dbInstance) return dbInstance;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA foreign_keys = ON');

  db.exec(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  db.exec(`CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    prepTime TEXT NOT NULL,
    servings INTEGER NOT NULL,
    rating REAL NOT NULL,
    image TEXT NOT NULL,
    description TEXT NOT NULL,
    ingredients TEXT NOT NULL,
    instructions TEXT NOT NULL,
    isUserAdded INTEGER NOT NULL DEFAULT 0,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
  )`);

  db.exec(`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  db.exec(`CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  // Migrate legacy tables missing recipes.user_id
  const columns = db.prepare('PRAGMA table_info(recipes)').all();
  const hasUserId = columns.some((c) => c.name === 'user_id');
  if (!hasUserId) {
    db.exec('ALTER TABLE recipes ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE SET NULL');
  }

  // Seed default Admin account (supports env var overrides for rotation)
  const DEFAULT_ADMIN_EMAIL = 'alygaber916@gmail.com';
  const DEFAULT_ADMIN_PASSWORD_HASH =
    'scrypt$a402a061ba9f3602beca6dce8bb8dc54$bb4fd6d1cc2fcf00ea394381b1cc4597a081268844ee4c3d77c74d8bac8ccd2aa43f2b6953352a80e9367fa530ede1f1af8c4ecd8802e916be5ec8b47579ebe3';

  const envAdminEmail = (process.env.PICKYPANTRY_ADMIN_EMAIL || '').trim().toLowerCase();
  const envAdminPassword = (process.env.PICKYPANTRY_ADMIN_PASSWORD || '').trim();
  const adminEmail = envAdminEmail || DEFAULT_ADMIN_EMAIL;
  const adminHash = envAdminPassword ? hashPassword(envAdminPassword) : DEFAULT_ADMIN_PASSWORD_HASH;

  let adminRow = db.prepare('SELECT id, email, password_hash FROM users WHERE role = ? ORDER BY id ASC LIMIT 1').get('admin');
  let adminId;
  if (!adminRow) {
    const info = db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run('PickyPantry Admin', adminEmail, adminHash, 'admin');
    adminId = Number(info.lastInsertRowid);
  } else {
    adminId = Number(adminRow.id);
    if (envAdminEmail && String(adminRow.email).toLowerCase() !== envAdminEmail) {
      db.prepare('UPDATE users SET email = ? WHERE id = ?').run(envAdminEmail, adminId);
    }
    if (envAdminPassword) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(adminHash, adminId);
    }
  }

  // Backfill unowned seeded recipes to Admin
  db.prepare('UPDATE recipes SET user_id = ? WHERE user_id IS NULL AND isUserAdded = 0').run(adminId);

  // Idempotently seed missing recipes from PickyPantry/data/recipes.json
  if (fs.existsSync(SEED_PATH)) {
    const seedRecipes = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
    if (Array.isArray(seedRecipes)) {
      const existingRows = db.prepare('SELECT title FROM recipes WHERE isUserAdded = 0').all();
      const existingTitles = new Set(existingRows.map((row) => row.title));
      const insertStmt = db.prepare(
        `INSERT INTO recipes (title, category, difficulty, prepTime, servings, rating, image, description, ingredients, instructions, isUserAdded, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
      );
      for (const r of seedRecipes) {
        if (r && r.title && !existingTitles.has(r.title)) {
          insertStmt.run(
            String(r.title),
            String(r.category),
            String(r.difficulty),
            String(r.prepTime),
            Number(r.servings),
            Number(r.rating),
            String(r.image),
            String(r.description),
            JSON.stringify(Array.isArray(r.ingredients) ? r.ingredients : []),
            JSON.stringify(Array.isArray(r.instructions) ? r.instructions : []),
            adminId
          );
        }
      }
    }
  }

  dbInstance = db;
  return dbInstance;
}

function formatRecipe(row) {
  let ingredients = [];
  let instructions = [];
  try {
    ingredients = JSON.parse(row.ingredients || '[]');
  } catch {
    ingredients = [];
  }
  try {
    instructions = JSON.parse(row.instructions || '[]');
  } catch {
    instructions = [];
  }
  return {
    id: Number(row.id),
    title: String(row.title),
    category: String(row.category),
    difficulty: String(row.difficulty),
    prepTime: String(row.prepTime),
    servings: Number(row.servings),
    rating: Number(row.rating),
    image: String(row.image),
    description: String(row.description),
    ingredients: Array.isArray(ingredients) ? ingredients : [],
    instructions: Array.isArray(instructions) ? instructions : [],
    isUserAdded: Boolean(row.isUserAdded),
    user_id: row.user_id !== null && row.user_id !== undefined ? Number(row.user_id) : null,
    authorName: row.authorName ? String(row.authorName) : 'PickyPantry',
  };
}

function sanitizeUser(row) {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role),
  };
}

function createSession(db, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const expiresAt = Date.now() + SESSION_TTL_MS;
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    tokenHash,
    userId,
    expiresAt
  );
  return token;
}

function setSessionCookie(req, res, token) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req, res) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return { token, fromCookie: false };
  }
  const cookies = parseCookies(req.headers.cookie || '');
  if (cookies[SESSION_COOKIE_NAME]) {
    return { token: cookies[SESSION_COOKIE_NAME], fromCookie: true };
  }
  return { token: null, fromCookie: false };
}

function getAuthenticatedUser(req, db) {
  const { token, fromCookie } = extractToken(req);
  if (!token) return { user: null, token: null, fromCookie: false };

  const tokenHash = hashToken(token);
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?
       LIMIT 1`
    )
    .get(tokenHash);

  if (!row || Number(row.expires_at) < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return { user: null, token: null, fromCookie };
  }

  return { user: sanitizeUser(row), token, fromCookie };
}

function verifyCsrfIfCookie(req, fromCookie) {
  if (!fromCookie) return true;
  if (String(req.headers['x-requested-with'] || '').toLowerCase() === 'xmlhttprequest') {
    return true;
  }
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
    return originHost === requestHost;
  } catch {
    return false;
  }
}

export function createApiRouter() {
  const router = express.Router();
  router.use(express.json({ limit: '1mb' }));
  router.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // Ensure DB is initialized eagerly on first router creation
  const db = getDb();

  // ---- Auth Routes ----
  router.get('/auth/me', (req, res) => {
    const { user } = getAuthenticatedUser(req, db);
    res.status(200).json({ user });
  });

  router.post('/auth/register', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name && !email && !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (!/^[a-zA-Z\s\-']{2,60}$/.test(name)) {
      return res.status(422).json({ error: 'Name must be 2-60 letters and spaces.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(422).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(422).json({ error: 'Password must be at least 6 characters.' });
    }

    const exists = db.prepare('SELECT id FROM users WHERE email = ? LIMIT 1').get(email);
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const info = db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(name, email, hashPassword(password), 'user');
    const userId = Number(info.lastInsertRowid);
    const token = createSession(db, userId);
    setSessionCookie(req, res, token);

    return res.status(201).json({
      user: { id: userId, name, email, role: 'user' },
      token,
    });
  });

  router.post('/auth/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(422).json({ error: 'Please enter a valid email address.' });
    }

    const row = db
      .prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1')
      .get(email);
    if (!row || !verifyPassword(password, String(row.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = sanitizeUser(row);
    const token = createSession(db, user.id);
    setSessionCookie(req, res, token);
    return res.status(200).json({ user, token });
  });

  router.post('/auth/logout', (req, res) => {
    const { token } = extractToken(req);
    if (token) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    }
    clearSessionCookie(req, res);
    return res.status(200).json({ ok: true });
  });

  // ---- Recipe Routes ----
  router.get('/recipes', (_req, res) => {
    const rows = db
      .prepare(
        `SELECT r.*, u.name AS authorName
         FROM recipes r
         LEFT JOIN users u ON u.id = r.user_id
         ORDER BY r.isUserAdded DESC, CASE WHEN r.isUserAdded = 1 THEN -r.id ELSE r.id END`
      )
      .all();
    res.status(200).json(rows.map(formatRecipe));
  });

  router.post('/recipes', (req, res) => {
    const { user, fromCookie } = getAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required. Please sign in first.' });
    }
    if (!verifyCsrfIfCookie(req, fromCookie)) {
      return res.status(403).json({ error: 'Cross-origin request rejected.' });
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const difficulty = typeof req.body?.difficulty === 'string' ? req.body.difficulty.trim() : '';
    const prepTime = typeof req.body?.prepTime === 'string' ? req.body.prepTime.trim() : '';
    const image = typeof req.body?.image === 'string' ? req.body.image.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const servings = Number(req.body?.servings);
    const ingredients = Array.isArray(req.body?.ingredients)
      ? req.body.ingredients.filter((i) => typeof i === 'string').map((i) => i.trim()).filter(Boolean)
      : [];
    const instructions = Array.isArray(req.body?.instructions)
      ? req.body.instructions.filter((s) => typeof s === 'string').map((s) => s.trim()).filter(Boolean)
      : [];

    const errors = [];
    if (!/^[a-zA-Z0-9\s,&'\-]{3,80}$/.test(title)) errors.push('Invalid title');
    if (!VALID_CATEGORIES.has(category)) errors.push('Invalid category');
    if (!VALID_DIFFICULTIES.has(difficulty)) errors.push('Invalid difficulty');
    if (!/^\d+\s*(min|mins|minute|minutes|hr|hrs|hour|hours)$/i.test(prepTime)) errors.push('Invalid prep time');
    if (!Number.isInteger(servings) || servings < 1 || servings > 50) errors.push('Servings must be 1-50');
    if (image !== '' && !/^https?:\/\/[^\s"<>]+$/i.test(image)) errors.push('Invalid image URL');
    if (description.length < 10) errors.push('Description is too short');
    if (ingredients.length < 2) errors.push('At least 2 ingredients required');
    if (instructions.length < 2) errors.push('At least 2 steps required');

    if (errors.length > 0) {
      return res.status(422).json({ error: errors.join(', ') });
    }

    const finalImage = image || DEFAULT_IMAGE;
    const info = db
      .prepare(
        `INSERT INTO recipes (title, category, difficulty, prepTime, servings, rating, image, description, ingredients, instructions, isUserAdded, user_id)
         VALUES (?, ?, ?, ?, ?, 5.0, ?, ?, ?, ?, 1, ?)`
      )
      .run(
        title,
        category,
        difficulty,
        prepTime,
        servings,
        finalImage,
        description,
        JSON.stringify(ingredients),
        JSON.stringify(instructions),
        user.id
      );

    const created = db
      .prepare(
        `SELECT r.*, u.name AS authorName
         FROM recipes r
         LEFT JOIN users u ON u.id = r.user_id
         WHERE r.id = ?
         LIMIT 1`
      )
      .get(Number(info.lastInsertRowid));

    return res.status(201).json({ ok: true, recipe: formatRecipe(created) });
  });

  const handleDeleteRecipe = (req, res, rawId) => {
    const { user, fromCookie } = getAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required. Please sign in first.' });
    }
    if (!verifyCsrfIfCookie(req, fromCookie)) {
      return res.status(403).json({ error: 'Cross-origin request rejected.' });
    }

    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid recipe ID.' });
    }

    const recipe = db.prepare('SELECT id, user_id FROM recipes WHERE id = ? LIMIT 1').get(id);
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }

    const isOwner = recipe.user_id !== null && Number(recipe.user_id) === user.id;
    const isAdmin = user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        error: 'Forbidden: only the recipe owner or an admin can delete this recipe.',
      });
    }

    db.prepare('DELETE FROM recipes WHERE id = ?').run(id);
    return res.status(200).json({ ok: true });
  };

  router.delete('/recipes/:id', (req, res) => handleDeleteRecipe(req, res, req.params.id));
  router.delete('/recipes', (req, res) => handleDeleteRecipe(req, res, req.query.id));

  // ---- Contact Route ----
  router.post('/contact', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (
      !/^[a-zA-Z\s]{2,50}$/.test(name) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      subject.length < 3 ||
      message.length < 10
    ) {
      return res.status(422).json({ error: 'Please check your name, email, subject and message.' });
    }

    db.prepare('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)').run(
      name,
      email,
      subject,
      message
    );
    return res.status(201).json({ ok: true });
  });

  return router;
}

export function mountPickyPantryStatic(app) {
  app.use('/PickyPantry/api', (_req, res) => {
    res.status(404).json({ error: 'Not available' });
  });
  app.use('/PickyPantry', express.static(path.join(ROOT_DIR, 'PickyPantry')));
}
