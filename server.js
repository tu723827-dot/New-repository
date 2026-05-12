const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

const db = new sqlite3.Database('./data.db');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS prices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      item TEXT,
      price INTEGER
    )
  `);

  // 測試資料
  db.run(`
    INSERT INTO prices (date, item, price)
    SELECT '2026-05-01', '珍奶', 65
    WHERE NOT EXISTS (
      SELECT 1 FROM prices
    )
  `);

  db.run(`
    INSERT INTO prices (date, item, price)
    SELECT '2026-05-08', '珍奶', 70
    WHERE (SELECT COUNT(*) FROM prices)=1
  `);

  db.run(`
    INSERT INTO prices (date, item, price)
    SELECT '2026-05-12', '珍奶', 75
    WHERE (SELECT COUNT(*) FROM prices)=2
  `);
});

app.get('/api/prices', (req, res) => {
  db.all(
    'SELECT * FROM prices ORDER BY date DESC',
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.json(rows);
    }
  );
});

app.post('/api/prices', (req, res) => {
  const { date, item, price } = req.body;

  db.run(
    'INSERT INTO prices (date, item, price) VALUES (?, ?, ?)',
    [date, item, price],
    function (err) {
      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.json({
        success: true
      });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});