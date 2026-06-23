const express = require('express');
const db = require('../database');
const requireAuth = require('../middleware/auth');
const router = express.Router();

// Get Plant Status
router.get('/status', requireAuth, (req, res) => {
    db.get("SELECT * FROM plant_state WHERE user_id = ?", [req.session.userId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) {
            // Recovery: Create plant if missing
            db.run("INSERT INTO plant_state (user_id, name, health, xp, stage, level) VALUES (?, ?, 100, 0, 'seed', 1)", [req.session.userId, `${req.session.userName}'s Plant`], function () {
                db.get("SELECT * FROM plant_state WHERE id = ?", [this.lastID], (err, newRow) => res.json({ data: newRow }));
            });
        } else {
            res.json({ data: row });
        }
    });
});

// Rename Plant
router.post('/name', requireAuth, (req, res) => {
    const { name } = req.body;
    db.run("UPDATE plant_state SET name = ? WHERE user_id = ?", [name, req.session.userId], (err) => {
        res.json({ message: 'Plant renamed' });
    });
});

module.exports = router;
