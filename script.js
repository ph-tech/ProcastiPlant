// --- GLOBAL HELPERS ---

const playTone = (freq, type = 'sine') => {
    // Sound logic (re-implemented to be safe)
    if (!window.soundEnabled) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!window.audioCtx) window.audioCtx = new AudioContext();
    if (window.audioCtx.state === 'suspended') window.audioCtx.resume();

    const osc = window.audioCtx.createOscillator();
    const gain = window.audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, window.audioCtx.currentTime);

    gain.gain.setValueAtTime(0, window.audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, window.audioCtx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, window.audioCtx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(window.audioCtx.destination);
    osc.start();
    osc.stop(window.audioCtx.currentTime + 0.5);
};

const showNotification = (message) => {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>🌱</span> ${message}`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);

    playTone(400, 'sine');
};

const updatePlantUI = (health) => {
    const demoPlant = document.getElementById('demo-plant');
    const plantHealthText = document.getElementById('plant-health');

    if (!demoPlant || !plantHealthText) return;

    if (health >= 80) {
        demoPlant.src = 'assets/plant_full.png';
        demoPlant.classList.remove('wilted');
        demoPlant.classList.add('grown');
        plantHealthText.textContent = "Thriving! 🌱";
        plantHealthText.style.color = "var(--primary-green)";
    } else if (health <= 30) {
        demoPlant.src = 'assets/wilted.png';
        demoPlant.classList.add('wilted');
        demoPlant.classList.remove('grown');
        plantHealthText.textContent = "Wilting... 🥀";
        plantHealthText.style.color = "#E57373";
    } else {
        demoPlant.src = 'assets/plant_bud.png';
        demoPlant.classList.remove('wilted');
        demoPlant.classList.remove('grown');
        plantHealthText.textContent = "Growing... 🌿";
        plantHealthText.style.color = "var(--text-dark)";
    }
};

const fetchPlantStatus = async () => {
    try {
        const res = await fetch('http://localhost:3000/api/status');
        const data = await res.json();
        if (data.data) {
            updatePlantUI(data.data.health);
        }
    } catch (e) {
        console.error("Backend offline, using mock data", e);
    }
};

// ---DASHBOARD LOGIC---
const initDashboard = async () => {
    const plantName = document.getElementById('plant-name');
    const plantStage = document.getElementById('plant-stage');
    const plantLevel = document.getElementById('plant-level');
    const healthBar = document.getElementById('health-bar');
    const xpBar = document.getElementById('xp-bar');
    const plantImg = document.getElementById('dashboard-plant-img');
    const taskList = document.getElementById('task-list');
    const addTaskBtn = document.getElementById('add-task-btn');
    const newTaskInput = document.getElementById('new-task-input');

    if (!plantName) return;

    const loadPlantData = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/status');

            if (res.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await res.json();
            if (data.data) {
                const { name, health, xp, stage, level } = data.data;
                plantName.textContent = name;
                plantStage.textContent = stage.charAt(0).toUpperCase() + stage.slice(1);
                plantLevel.textContent = level;

                // --- LOGOUT LOGIC ---
                const logoutBtn = document.createElement('button');
                logoutBtn.textContent = 'Logout';
                logoutBtn.className = 'btn-skip'; // Use existing style
                logoutBtn.style.position = 'absolute';
                logoutBtn.style.top = '20px';
                logoutBtn.style.right = '20px';
                logoutBtn.onclick = async () => {
                    await fetch('/api/auth/logout', { method: 'POST' });
                    window.location.href = 'login.html';
                };
                document.body.appendChild(logoutBtn);
                // --------------------

                healthBar.style.width = `${health}%`;
                healthBar.style.backgroundColor = health < 30 ? '#E57373' : '#81C784';

                let xpProgress = (xp % 20) * 5;
                if (stage === 'tree') xpProgress = 100;
                xpBar.style.width = `${xpProgress}%`;

                if (health <= 0) {
                    plantImg.src = 'assets/wilted.png';
                    plantStage.textContent = "Dead 💀";
                    plantHealthText.textContent = "Your plant has died... 🥀";
                    plantHealthText.style.color = "#E57373";
                } else {
                    let imgSrc = 'assets/seed.png';
                    if (stage === 'sapling') imgSrc = 'assets/sprout.png';
                    if (stage === 'bud') imgSrc = 'assets/plant_bud.png';
                    if (stage === 'tree') imgSrc = 'assets/plant_full.png';
                    plantImg.src = imgSrc;
                }
            }
        } catch (e) {
            console.error("Failed to load plant data", e);
        }
    };

    const loadTasks = async () => {
        taskList.innerHTML = '';
        try {
            const res = await fetch('http://localhost:3000/api/tasks');
            const data = await res.json();
            if (data.data) {
                data.data.forEach(task => {
                    if (task.status === 'completed' || task.status === 'skipped') return;

                    const li = document.createElement('li');
                    li.className = 'task-item';
                    li.innerHTML = `
                        <span>${task.description}</span>
                        <div class="task-actions">
                            <button class="btn-done" onclick="completeTask(${task.id})">Done</button>
                            <button class="btn-skip" onclick="skipTask(${task.id})">Skip</button>
                        </div>
                    `;
                    taskList.appendChild(li);
                });
            }
        } catch (e) { console.error(e); }
    };

    // Name Editing
    if (plantName) {
        plantName.addEventListener('blur', async () => {
            const newName = plantName.textContent;
            await fetch('http://localhost:3000/api/plant/name', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName })
            });
            showNotification("Plant renamed to " + newName);
        });
    }

    // Add Task
    if (addTaskBtn && newTaskInput) {
        addTaskBtn.addEventListener('click', async () => {
            const desc = newTaskInput.value;
            if (!desc) return;

            try {
                const res = await fetch('http://localhost:3000/api/tasks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ description: desc })
                });

                if (res.ok) {
                    newTaskInput.value = '';
                    loadTasks();
                    showNotification("Task added.");
                } else {
                    console.error("Failed to add task");
                }
            } catch (e) {
                console.error("Error adding task", e);
            }
        });
    }

    // Expose global functions for button clicks
    window.completeTask = async (id) => {
        const res = await fetch(`http://localhost:3000/api/tasks/${id}/complete`, { method: 'POST' });
        const data = await res.json();
        loadPlantData();
        loadTasks();
        if (data.plantState.notification) showNotification(data.plantState.notification);
        else showNotification("Task finished! Plant is happy. 🌱");
    };

    window.skipTask = async (id) => {
        const res = await fetch(`http://localhost:3000/api/tasks/${id}/skip`, { method: 'POST' });
        const data = await res.json();
        loadPlantData();
        loadTasks();
        showNotification("Task skipped. Plant is sad. 🥀");
    };

    loadPlantData();
    loadTasks();
};

document.addEventListener('DOMContentLoaded', () => {

    // Global sound state
    window.soundEnabled = false;

    // Loading Screen
    setTimeout(() => {
        const loader = document.getElementById('loading-screen');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 500);
        }
    }, 2000);

    // Dark Mode Toggle
    const toggleBtn = document.getElementById('dark-mode-toggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            toggleBtn.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        });
    }

    // Intersection Observer
    const observerOptions = { threshold: 0.1 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.scroll-trigger').forEach(el => observer.observe(el));

    // Stats Counter
    const statsSection = document.getElementById('stats');
    if (statsSection) {
        let counted = false;
        const statsObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !counted) {
                document.querySelectorAll('.counter').forEach(counter => {
                    const target = +counter.getAttribute('data-target');
                    const duration = 2000;
                    const step = target / (duration / 16);
                    let current = 0;
                    const updateCounter = () => {
                        current += step;
                        if (current < target) {
                            counter.textContent = Math.ceil(current);
                            requestAnimationFrame(updateCounter);
                        } else {
                            counter.textContent = target;
                        }
                    };
                    updateCounter();
                });
                counted = true;
            }
        }, { threshold: 0.5 });
        statsObserver.observe(statsSection);
    }

    // Live Demo & Sound
    const soundToggle = document.getElementById('sound-icon');
    if (soundToggle) {
        soundToggle.addEventListener('click', () => {
            window.soundEnabled = !window.soundEnabled;
            soundToggle.textContent = window.soundEnabled ? '🔊' : '🔇';
        });
    }

    // Initial Fetch for Home Page
    fetchPlantStatus();

    // Home Page Demo Buttons
    const btnComplete = document.getElementById('btn-complete');
    const btnSkip = document.getElementById('btn-skip');

    if (btnComplete) {
        btnComplete.addEventListener('click', async () => {
            playTone(600, 'sine');
            try {
                const taskRes = await fetch('http://localhost:3000/api/tasks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ description: 'Demo Task' })
                });
                const taskData = await taskRes.json();
                const res = await fetch(`http://localhost:3000/api/tasks/${taskData.data.id}/complete`, { method: 'POST' });
                const data = await res.json();
                if (data.plantState) updatePlantUI(data.plantState.health);
            } catch (e) {
                console.error("Error completing task", e);
                updatePlantUI(100);
            }
        });
    }

    if (btnSkip) {
        btnSkip.addEventListener('click', async () => {
            playTone(150, 'sawtooth');
            try {
                const taskRes = await fetch('http://localhost:3000/api/tasks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ description: 'Demo Task' })
                });
                const taskData = await taskRes.json();
                const res = await fetch(`http://localhost:3000/api/tasks/${taskData.data.id}/skip`, { method: 'POST' });
                const data = await res.json();
                if (data.plantState) updatePlantUI(data.plantState.health);
            } catch (e) {
                updatePlantUI(0);
            }
        });
    }
});

// Expose globally
window.initDashboard = initDashboard;
