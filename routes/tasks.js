const express = require('express');
const db = require('../database');
const requireAuth = require('../middleware/auth');
const router = express.Router();

const updatePlantHealth = (userId, healthChange, xpGain, cb) => {
    db.get("SELECT * FROM plant_state WHERE user_id = ?", [userId], (err, plant) => {
        if (!plant) return cb(null);

        let newHealth = Math.max(0, Math.min(100, plant.health + healthChange));
        let newXp = plant.xp + xpGain;
        let newStage = plant.stage;
        let notification = null;

        // Level Up Logic
        if (newXp >= 20 && plant.stage === 'seed') {
            newStage = 'sapling';
            notification = "Your seed has sprouted! 🌱";
        } else if (newXp >= 50 && plant.stage === 'sapling') {
            newStage = 'bud';
            notification = "A bud has appeared! 🌷";
        } else if (newXp >= 80 && plant.stage === 'bud') {
            newStage = 'tree';
            notification = "It's a full grown tree! 🌳";
        }

        db.run(
            "UPDATE plant_state SET health = ?, xp = ?, stage = ? WHERE id = ?",
            [newHealth, newXp, newStage, plant.id],
            (err) => {
                cb({ health: newHealth, xp: newXp, stage: newStage, notification });
            }
        );
    });
};

// Get Tasks
router.get('/', requireAuth, (req, res) => {
    db.all("SELECT * FROM tasks WHERE user_id = ?", [req.session.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Add Task
router.post('/', requireAuth, (req, res) => {
    const { description } = req.body;
    db.run("INSERT INTO tasks (user_id, description) VALUES (?, ?)", [req.session.userId, description], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: { id: this.lastID, description, status: 'pending' } });
    });
});

// Complete Task
router.post('/:id/complete', requireAuth, (req, res) => {
    const taskId = req.params.id;
    // Ensure task belongs to user
    db.get("SELECT * FROM tasks WHERE id = ? AND user_id = ?", [taskId, req.session.userId], (err, task) => {
        if (!task) return res.status(404).json({ error: 'Task not found' });

        db.run("UPDATE tasks SET status = 'completed' WHERE id = ?", [taskId], function (err) {
            updatePlantHealth(req.session.userId, 10, 10, (plantState) => {
                res.json({ message: 'Task completed', plantState });
            });
        });
    });
});

// Skip Task
router.post('/:id/skip', requireAuth, (req, res) => {
    const taskId = req.params.id;
    // Ensure task belongs to user
    db.get("SELECT * FROM tasks WHERE id = ? AND user_id = ?", [taskId, req.session.userId], (err, task) => {
        if (!task) return res.status(404).json({ error: 'Task not found' });

        db.run("UPDATE tasks SET status = 'skipped' WHERE id = ?", [taskId], function (err) {
            updatePlantHealth(req.session.userId, -15, 0, (plantState) => {
                res.json({ message: 'Task skipped', plantState });
            });
        });
    });
});

module.exports = router;
