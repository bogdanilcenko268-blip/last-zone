const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('./lastzone.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        telegram_id TEXT UNIQUE NOT NULL,
        username TEXT,
        first_name TEXT,
        scrap INTEGER DEFAULT 2500,
        crystals INTEGER DEFAULT 25,
        charge INTEGER DEFAULT 20,
        tokens INTEGER DEFAULT 3,
        staples INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

console.log('База данных LAST ZONE готова!');

module.exports = db;