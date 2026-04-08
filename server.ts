import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('database.sqlite');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS records (
    id TEXT PRIMARY KEY,
    fullName TEXT,
    phone TEXT,
    wilaya TEXT,
    moughataa TEXT,
    educationLevel TEXT,
    certificate TEXT,
    field TEXT,
    yearsOfService INTEGER,
    location TEXT,
    lat REAL,
    lng REAL,
    files TEXT,
    q1 TEXT,
    q2_1 TEXT, q2_2 TEXT,
    q3_1 TEXT, q3_2 TEXT,
    q4_1 TEXT, q4_2 TEXT, q4_3 TEXT,
    q5_1 TEXT, q5_2 TEXT,
    q6_1 TEXT, q6_2 TEXT, q6_3 TEXT,
    q7_1 TEXT, q7_2 TEXT,
    score INTEGER,
    createdAt TEXT,
    updatedAt TEXT,
    createdBy TEXT,
    grades TEXT
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get('/api/records', (req, res) => {
    const records = db.prepare('SELECT * FROM records ORDER BY createdAt DESC').all() as any[];
    res.json(records.map(r => ({
      ...r,
      files: r.files ? JSON.parse(r.files) : [],
      grades: r.grades ? JSON.parse(r.grades) : null
    })));
  });

  app.post('/api/records', (req, res) => {
    const record = req.body;
    const insert = db.prepare(`
      INSERT OR REPLACE INTO records (
        id, fullName, phone, wilaya, moughataa, educationLevel, 
        certificate, field, yearsOfService, location, lat, lng,
        files, q1, q2_1, q2_2, q3_1, q3_2, q4_1, q4_2, q4_3,
        q5_1, q5_2, q6_1, q6_2, q6_3, q7_1, q7_2,
        score, createdAt, updatedAt, createdBy, grades
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(
      record.id, record.fullName, record.phone, record.wilaya, record.moughataa,
      record.educationLevel, record.certificate, record.field, record.yearsOfService,
      record.location, record.lat || 0, record.lng || 0,
      JSON.stringify(record.files || []),
      record.q1, record.q2_1, record.q2_2, record.q3_1, record.q3_2,
      record.q4_1, record.q4_2, record.q4_3, record.q5_1, record.q5_2,
      record.q6_1, record.q6_2, record.q6_3, record.q7_1, record.q7_2,
      record.score, record.createdAt, record.updatedAt, record.createdBy,
      JSON.stringify(record.grades || null)
    );
    res.json({ success: true });
  });

  app.post('/api/records/bulk', (req, res) => {
    const records = req.body as any[];
    const insert = db.prepare(`
      INSERT OR REPLACE INTO records (
        id, fullName, phone, wilaya, moughataa, educationLevel, 
        certificate, field, yearsOfService, location, lat, lng,
        files, q1, q2_1, q2_2, q3_1, q3_2, q4_1, q4_2, q4_3,
        q5_1, q5_2, q6_1, q6_2, q6_3, q7_1, q7_2,
        score, createdAt, updatedAt, createdBy, grades
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const transaction = db.transaction((recs: any[]) => {
      for (const record of recs) {
        insert.run(
          record.id, record.fullName, record.phone, record.wilaya, record.moughataa,
          record.educationLevel, record.certificate, record.field, record.yearsOfService,
          record.location, record.lat || 0, record.lng || 0,
          JSON.stringify(record.files || []),
          record.q1, record.q2_1, record.q2_2, record.q3_1, record.q3_2,
          record.q4_1, record.q4_2, record.q4_3, record.q5_1, record.q5_2,
          record.q6_1, record.q6_2, record.q6_3, record.q7_1, record.q7_2,
          record.score, record.createdAt, record.updatedAt, record.createdBy,
          JSON.stringify(record.grades || null)
        );
      }
    });

    transaction(records);
    res.json({ success: true });
  });

  app.delete('/api/records/:id', (req, res) => {
    db.prepare('DELETE FROM records WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  app.delete('/api/records', (req, res) => {
    db.prepare('DELETE FROM records').run();
    res.json({ success: true });
  });

  app.get('/api/settings', (req, res) => {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('global') as { value: string } | undefined;
    res.json(row ? JSON.parse(row.value) : { logo: null });
  });

  app.post('/api/settings', (req, res) => {
    const value = JSON.stringify(req.body);
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('global', value);
    res.json({ success: true });
  });

  app.get('/api/config/certificate', (req, res) => {
    const row = db.prepare('SELECT value FROM config WHERE key = ?').get('certificate') as { value: string } | undefined;
    res.json(row ? JSON.parse(row.value) : { signatoryName: 'Dr. Sidi Ould Zahaf', signatoryTitle: 'Directeur' });
  });

  app.post('/api/config/certificate', (req, res) => {
    const value = JSON.stringify(req.body);
    db.prepare('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)').run('certificate', value);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
