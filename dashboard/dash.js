const express = require('express');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { getWorkers, loadWorkers } = require('../handlers/workerHandler');
const config = require('../config.json');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function startDashboard(mainClient) {
    
    const auth = (req, res, next) => {
        const password = req.headers['x-password'] || req.query.password;
        if (password === config.dashboardPassword) {
            next();
        } else {
            res.status(401).json({ error: 'Unauthorized' });
        }
    };

    app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, 'views', 'index.html'));
    });

    app.get('/api/stats', auth, (req, res) => {
        res.json({
            workersCount: getWorkers().length,
            masterTag: mainClient.user.tag
        });
    });

    app.post('/api/update-profile', auth, async (req, res) => {
        const { username, avatar } = req.body;
        const workers = getWorkers();
        let successCount = 0;

        for (const worker of workers) {
            try {
                if (username) await worker.user.setUsername(username);
                if (avatar) await worker.user.setAvatar(avatar);
                successCount++;
            } catch (e) {
                console.error(`[Dashboard Error] Update failed: ${e.message}`);
            }
        }
        res.json({ success: true, count: successCount });
    });

    app.post('/api/add-token', auth, (req, res) => {
        const { token } = req.body;
        if (!token) return res.status(400).json({ error: 'No token' });

        const tokens = JSON.parse(fs.readFileSync('./tokens.json', 'utf8'));
        if (!tokens.includes(token)) {
            tokens.push(token);
            fs.writeFileSync('./tokens.json', JSON.stringify(tokens, null, 2));
            loadWorkers();
            res.json({ success: true });
        } else {
            res.status(400).json({ error: 'Exists' });
        }
    });

// ... (بقية الكود بالأعلى كما هو)

    const PORT = process.env.PORT || config.port || 3000;

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`[Dashboard] Internal server running on port: ${PORT}`);
        
        // التعديل هنا: إضافة shell: true وإصلاح الأمر
        const cf = spawn('npx', ['cloudflared', 'tunnel', '--url', `http://localhost:${PORT}`], { shell: true });

        cf.stderr.on('data', (data) => {
            const output = data.toString();
            // البحث عن الرابط في مخرجات كلاود فلير
            const urlMatch = output.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
            if (urlMatch) {
                console.log('\n' + '='.repeat(50));
                console.log(`[Cloudflare] DASHBOARD READY!`);
                console.log(`[Cloudflare] URL: ${urlMatch[0]}`);
                console.log('='.repeat(50) + '\n');
            }
        });

        cf.on('error', (err) => {
            console.error('[Cloudflare Error] Failed to start tunnel:', err.message);
        });

        cf.on('close', (code) => {
            if (code !== 0) console.log(`[Cloudflare] Tunnel exited with code ${code}`);
        });
    });
}

module.exports = { startDashboard };