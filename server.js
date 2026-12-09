require('dotenv').config();

const express = require('express');
const crypto = require('crypto');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

function verifyTelegram(initData) {
    if (!process.env.BOT_TOKEN || !initData) {
        return null;
    }

    const params = new URLSearchParams(initData);
    const hash = params.get('hash');

    if (!hash) return null;

    params.delete('hash');

    const dataCheckString = [...params.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => `${key}=${value}`)
        .join('\n');

    const secretKey = crypto
        .createHmac('sha256', 'WebAppData')
        .update(process.env.BOT_TOKEN)
        .digest();

    const calculatedHash = crypto
        .createHmac('sha256', secretKey)
        .update(dataCheckString)
        .digest();

    const receivedHash = Buffer.from(hash, 'hex');

    if (
        receivedHash.length !== calculatedHash.length ||
        !crypto.timingSafeEqual(receivedHash, calculatedHash)
    ) {
        return null;
    }

    const authDate = Number(params.get('auth_date'));

    if (
        !Number.isFinite(authDate) ||
        Math.abs(Date.now() / 1000 - authDate) > 86400
    ) {
        return null;
    }

    try {
        return JSON.parse(params.get('user'));
    } catch {
        return null;
    }
}

app.get('/', (req, res) => {
    res.send('LAST ZONE SERVER ONLINE!');
});

app.get('/api/status', (req, res) => {
    res.json({
        online: true,
        game: 'LAST ZONE',
        database: 'connected'
    });
});

app.post('/api/auth', (req, res) => {
    const user = verifyTelegram(req.body.initData);

    if (!user || !user.id) {
        return res.status(401).json({
            error: 'Telegram authentication failed'
        });
    }

    db.prepare(`
        INSERT OR IGNORE INTO players
        (telegram_id, username, first_name)
        VALUES (?, ?, ?)
    `).run(
        String(user.id),
        user.username || null,
        user.first_name || null
    );

    const player = db.prepare(`
        SELECT * FROM players WHERE telegram_id = ?
    `).get(String(user.id));

    res.json({
        success: true,
        player
    });
});

app.listen(PORT, () => {
    console.log(`LAST ZONE SERVER запущен на порту ${PORT}`);
});