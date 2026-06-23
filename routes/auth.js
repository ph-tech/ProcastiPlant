const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../database');
const router = express.Router();

// Mock Email Service
const sendWelcomeEmail = (email, name) => {
    console.log(`\n[EMAIL SERVICE] --------------------------------------------------`);
    console.log(`[EMAIL SERVICE] Sending Welcome Email to: ${email}`);
    console.log(`[EMAIL SERVICE] Subject: Welcome to ProcrastiPlant, ${name}! 🌱`);
    console.log(`[EMAIL SERVICE] Body: We're so excited to help you grow. Your plant is waiting for you!`);
    console.log(`[EMAIL SERVICE] --------------------------------------------------\n`);
};

// Signup
router.post('/signup', async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password || !name) return res.status(400).json({ error: 'All fields required' });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.run("INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)", [email, hashedPassword, name], function (err) {
            if (err) {
                if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Email already exists' });
                return res.status(500).json({ error: err.message });
            }
            const userId = this.lastID;

            // Initialize Plant for new user
            db.run("INSERT INTO plant_state (user_id, name, health, xp, stage, level) VALUES (?, ?, 100, 0, 'seed', 1)", [userId, `${name}'s Plant`]);

            // Auto-login
            req.session.userId = userId;
            req.session.userName = name;

            sendWelcomeEmail(email, name);
            res.json({ message: 'Signup successful', user: { id: userId, name } });
        });
    } catch (e) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
        if (err || !user) return res.status(401).json({ error: 'Invalid credentials' });

        const match = await bcrypt.compare(password, user.password_hash);
        if (match) {
            req.session.userId = user.id;
            req.session.userName = user.name;
            res.json({ message: 'Login successful', user: { id: user.id, name: user.name } });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    });
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out' });
});

// Check Session
router.get('/check', (req, res) => {
    if (req.session.userId) {
        res.json({ authenticated: true, user: { id: req.session.userId, name: req.session.userName } });
    } else {
        res.json({ authenticated: false });
    }
});

module.exports = router;
