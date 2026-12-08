/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  // Database setup
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbFile = path.join(dataDir, 'database.json');

  function hashPassword(password: string) {
    const salt = 'shiv_salt_secure_2026';
    return crypto.createHash('sha256').update(password + salt).digest('hex');
  }

  // Default initial database
  const defaultDb = {
    settings: {
      siteTitle: "SHIV KUMAR SINGH",
      tagline: "हर सुबह नई सोच, हर रात नई सीख",
      signature: "शिव कुमार सिंह",
      adminUsername: "abhishek",
      adminPasswordHash: hashPassword(process.env.ADMIN_PASSWORD || "ShivAdmin@2026!"),
      primaryColor: "#d4af37", // Royal Gold
      accentColor: "#0f172a",
    },
    photos: [
      {
        id: "p1",
        url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
        name: "Shiv Kumar Singh - Formal Portrait",
        isDefault: true,
        createdAt: new Date().toISOString()
      },
      {
        id: "p2",
        url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
        name: "Shiv Kumar Singh - Inspirational Pose",
        isDefault: false,
        createdAt: new Date().toISOString()
      }
    ],
    thoughts: [
      {
        id: "t1",
        type: "morning",
        category: "Motivation",
        text: "सफलता एक दिन में नहीं मिलती, लेकिन अगर आप ठान लें तो एक दिन जरूर मिलती है। हर सुबह एक नया अवसर है।",
        author: "शिव कुमार सिंह",
        date: new Date().toISOString().split('T')[0],
        isFeatured: true
      },
      {
        id: "t2",
        type: "morning",
        category: "Positive Thinking",
        text: "ज़िंदगी में मुश्किलें हमें तोड़ने नहीं, बल्कि हमारा असली हुनर और ताकत दिखाने आती हैं।",
        author: "शिव कुमार सिंह",
        date: new Date().toISOString().split('T')[0],
        isFeatured: false
      },
      {
        id: "t3",
        type: "night",
        category: "Life Lessons",
        text: "दिनभर की थकान को भूलकर सुकून भरी नींद लें, क्योंकि कल सुबह हमें एक नई शुरुआत करनी है। शुभ रात्रि!",
        author: "शिव कुमार सिंह",
        date: new Date().toISOString().split('T')[0],
        isFeatured: true
      },
      {
        id: "t4",
        type: "morning",
        category: "Success",
        text: "कड़ी मेहनत और पक्का इरादा इंसान को साधारण से असाधारण बना देता है।",
        author: "शिव कुमार सिंह",
        date: new Date().toISOString().split('T')[0],
        isFeatured: false
      },
      {
        id: "t5",
        type: "night",
        category: "Inspirational Thoughts",
        text: "रात का अंधेरा चाहे कितना भी गहरा हो, सुबह का सूरज अपनी रोशनी बिखेर ही देता है। कभी उम्मीद न छोड़ें।",
        author: "शिव कुमार सिंह",
        date: new Date().toISOString().split('T')[0],
        isFeatured: false
      }
    ],
    templates: [
      {
        id: "tpl-gold-sunrise",
        name: "Golden Sunrise Luxury",
        type: "morning",
        bgGradient: "from-amber-900 via-yellow-900 to-black",
        bgImage: "https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=1200&q=80",
        textColor: "#fef08a",
        accentColor: "#d4af37",
        frameStyle: "royal-gold",
        isDefault: true
      },
      {
        id: "tpl-nature-morning",
        name: "Ethereal Nature Morning",
        type: "morning",
        bgGradient: "from-emerald-950 via-teal-900 to-slate-950",
        bgImage: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
        textColor: "#ecfdf5",
        accentColor: "#10b981",
        frameStyle: "nature-glow",
        isDefault: false
      },
      {
        id: "tpl-night-stars",
        name: "Starlit Midnight Luxury",
        type: "night",
        bgGradient: "from-slate-950 via-blue-950 to-indigo-950",
        bgImage: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80",
        textColor: "#e0e7ff",
        accentColor: "#818cf8",
        frameStyle: "midnight-gold",
        isDefault: true
      },
      {
        id: "tpl-peaceful-night",
        name: "Peaceful Moonlit Night",
        type: "night",
        bgGradient: "from-zinc-950 via-slate-900 to-blue-950",
        bgImage: "https://images.unsplash.com/photo-1532693322450-2cb5c51106d6?auto=format&fit=crop&w=1200&q=80",
        textColor: "#f1f5f9",
        accentColor: "#38bdf8",
        frameStyle: "peaceful-blue",
        isDefault: false
      }
    ],
    stats: {
      downloads: 1420,
      shares: 890,
      visitors: 4520
    }
  };

  function readDb() {
    if (!fs.existsSync(dbFile)) {
      fs.writeFileSync(dbFile, JSON.stringify(defaultDb, null, 2));
    }
    try {
      const data = fs.readFileSync(dbFile, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      return defaultDb;
    }
  }

  function writeDb(data: any) {
    fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
  }

  // Active sessions store (in memory with token)
  const sessions = new Map<string, { username: string; expiresAt: number }>();

  // Rate limiter for login
  const loginAttempts = new Map<string, { count: number; lockoutUntil: number }>();

  // Middleware to check admin auth
  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : req.headers['x-admin-token'] as string;
    
    if (!token || !sessions.has(token)) {
      return res.status(401).json({ error: 'Unauthorized: Admin login required' });
    }
    const session = sessions.get(token)!;
    if (Date.now() > session.expiresAt) {
      sessions.delete(token);
      return res.status(401).json({ error: 'Session expired. Please login again.' });
    }
    next();
  };

  // Public API
  app.get('/api/public/content', (req, res) => {
    const db = readDb();
    res.json({
      settings: {
        siteTitle: db.settings.siteTitle,
        tagline: db.settings.tagline,
        signature: db.settings.signature,
        primaryColor: db.settings.primaryColor,
      },
      photos: db.photos,
      thoughts: db.thoughts,
      templates: db.templates,
      stats: db.stats
    });
  });

  // Login
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const ip = req.ip || 'unknown';

    // Rate limiting check
    const now = Date.now();
    const attempt = loginAttempts.get(ip) || { count: 0, lockoutUntil: 0 };
    if (attempt.lockoutUntil > now) {
      const remainingSec = Math.ceil((attempt.lockoutUntil - now) / 1000);
      return res.status(429).json({ error: `Too many failed login attempts. Try again in ${remainingSec} seconds.` });
    }

    const db = readDb();
    const expectedUsername = db.settings.adminUsername || "abhishek";
    const hashedInput = hashPassword(password);
    const expectedHash = db.settings.adminPasswordHash;

    if (username !== expectedUsername || hashedInput !== expectedHash) {
      attempt.count += 1;
      if (attempt.count >= 5) {
        attempt.lockoutUntil = now + 15 * 60 * 1000; // 15 mins lockout
        loginAttempts.set(ip, attempt);
        return res.status(429).json({ error: 'Too many failed attempts. Account locked for 15 minutes.' });
      }
      loginAttempts.set(ip, attempt);
      return res.status(401).json({ error: 'Invalid Admin ID or Password. (Default ID: abhishek, Password: set in ADMIN_PASSWORD env or ShivAdmin@2026!)' });
    }

    // Reset attempts on successful login
    loginAttempts.delete(ip);

    // Generate token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 8 * 60 * 60 * 1000; // 8 hours
    sessions.set(token, { username, expiresAt });

    res.json({
      success: true,
      token,
      admin: { username }
    });
  });

  // Verify session
  app.get('/api/auth/verify', requireAdmin, (req, res) => {
    res.json({ success: true, message: 'Authenticated' });
  });

  // Logout
  app.post('/api/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : req.headers['x-admin-token'] as string;
    if (token) {
      sessions.delete(token);
    }
    res.json({ success: true });
  });

  // Change password
  app.post('/api/auth/password', requireAdmin, (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    const db = readDb();
    if (hashPassword(currentPassword) !== db.settings.adminPasswordHash) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }
    db.settings.adminPasswordHash = hashPassword(newPassword);
    writeDb(db);
    res.json({ success: true, message: 'Password updated successfully.' });
  });

  // Admin Data CRUD
  app.get('/api/admin/data', requireAdmin, (req, res) => {
    const db = readDb();
    res.json(db);
  });

  // Thoughts CRUD
  app.post('/api/admin/thoughts', requireAdmin, (req, res) => {
    const { id, type, category, text, author, date, isFeatured } = req.body;
    const db = readDb();
    if (id) {
      db.thoughts = db.thoughts.map((t: any) => t.id === id ? { ...t, type, category, text, author: author || db.settings.signature, date, isFeatured } : t);
    } else {
      const newThought = {
        id: 't_' + Date.now(),
        type: type || 'morning',
        category: category || 'Motivation',
        text,
        author: author || db.settings.signature,
        date: date || new Date().toISOString().split('T')[0],
        isFeatured: !!isFeatured
      };
      db.thoughts.unshift(newThought);
    }
    writeDb(db);
    res.json({ success: true, thoughts: db.thoughts });
  });

  app.delete('/api/admin/thoughts/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.thoughts = db.thoughts.filter((t: any) => t.id !== id);
    writeDb(db);
    res.json({ success: true, thoughts: db.thoughts });
  });

  // Photos CRUD
  app.post('/api/admin/photos', requireAdmin, (req, res) => {
    const { url, name, isDefault } = req.body;
    if (!url) return res.status(400).json({ error: 'Photo URL or Data is required.' });
    const db = readDb();
    if (isDefault) {
      db.photos = db.photos.map((p: any) => ({ ...p, isDefault: false }));
    }
    const newPhoto = {
      id: 'p_' + Date.now(),
      url,
      name: name || 'Shiv Kumar Singh Photo',
      isDefault: !!isDefault || db.photos.length === 0,
      createdAt: new Date().toISOString()
    };
    db.photos.unshift(newPhoto);
    writeDb(db);
    res.json({ success: true, photos: db.photos });
  });

  app.delete('/api/admin/photos/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.photos = db.photos.filter((p: any) => p.id !== id);
    if (db.photos.length > 0 && !db.photos.some((p: any) => p.isDefault)) {
      db.photos[0].isDefault = true;
    }
    writeDb(db);
    res.json({ success: true, photos: db.photos });
  });

  app.post('/api/admin/photos/default/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.photos = db.photos.map((p: any) => ({ ...p, isDefault: p.id === id }));
    writeDb(db);
    res.json({ success: true, photos: db.photos });
  });

  // Templates CRUD
  app.post('/api/admin/templates', requireAdmin, (req, res) => {
    const { id, name, type, bgGradient, bgImage, textColor, accentColor, frameStyle, isDefault } = req.body;
    const db = readDb();
    if (isDefault) {
      db.templates = db.templates.map((t: any) => t.type === type ? { ...t, isDefault: false } : t);
    }
    if (id) {
      db.templates = db.templates.map((t: any) => t.id === id ? { ...t, name, type, bgGradient, bgImage, textColor, accentColor, frameStyle, isDefault } : t);
    } else {
      const newTpl = {
        id: 'tpl_' + Date.now(),
        name: name || 'Custom Template',
        type: type || 'morning',
        bgGradient: bgGradient || 'from-amber-900 to-black',
        bgImage: bgImage || '',
        textColor: textColor || '#ffffff',
        accentColor: accentColor || '#d4af37',
        frameStyle: frameStyle || 'royal-gold',
        isDefault: !!isDefault
      };
      db.templates.push(newTpl);
    }
    writeDb(db);
    res.json({ success: true, templates: db.templates });
  });

  app.delete('/api/admin/templates/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.templates = db.templates.filter((t: any) => t.id !== id);
    writeDb(db);
    res.json({ success: true, templates: db.templates });
  });

  // Settings Update
  app.post('/api/admin/settings', requireAdmin, (req, res) => {
    const { siteTitle, tagline, signature, primaryColor } = req.body;
    const db = readDb();
    if (siteTitle) db.settings.siteTitle = siteTitle;
    if (tagline) db.settings.tagline = tagline;
    if (signature) db.settings.signature = signature;
    if (primaryColor) db.settings.primaryColor = primaryColor;
    writeDb(db);
    res.json({ success: true, settings: db.settings });
  });

  // Track stats
  app.post('/api/user/track', (req, res) => {
    const { action } = req.body;
    const db = readDb();
    if (action === 'download') db.stats.downloads += 1;
    if (action === 'share') db.stats.shares += 1;
    writeDb(db);
    res.json({ success: true });
  });

  // Vite integration
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);

  const port = 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
