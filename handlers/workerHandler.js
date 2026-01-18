const { Client } = require('discord.js');
const fs = require('fs');

let activeWorkers = [];

async function loadWorkers() {
    activeWorkers = [];
    const tokens = JSON.parse(fs.readFileSync('./tokens.json', 'utf8'));
    
    console.log(`[System] Loading ${tokens.length} workers...`);

    for (const token of tokens) {
        const worker = new Client({ intents: [] });
        try {
            await worker.login(token);
            activeWorkers.push(worker);
            console.log(`[Worker] ${worker.user.tag} is ready.`);
        } catch (e) {
            console.error(`[Worker Error] Invalid token: ${token.substring(0, 10)}...`);
        }
    }
    console.log(`[System] Total active workers: ${activeWorkers.length}`);
}

function getWorkers() {
    return activeWorkers;
}

module.exports = { loadWorkers, getWorkers };