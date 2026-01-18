const { getWorkers } = require('./workerHandler');

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function startBroadcast(members, messageContent, interaction) {
    const workers = getWorkers();
    
    if (workers.length === 0) {
        console.warn('[Broadcaster] No workers available.');
        return interaction.editReply("❌ No workers available for broadcast.");
    }

    let successCount = 0;
    let failCount = 0;
    
    const membersArray = Array.from(members.values());
    console.log(`[Broadcaster] Starting broadcast to ${membersArray.length} members using ${workers.length} bots.`);
    
    await interaction.editReply(`🚀 Broadcasting to ${membersArray.length} members...`);

    for (let i = 0; i < membersArray.length; i++) {
        const member = membersArray[i];
        const worker = workers[i % workers.length]; 
        const finalContent = `${messageContent}\n\n${member.toString()}`;

        try {
            const user = await worker.users.fetch(member.id);
            await user.send(finalContent);
            successCount++;
        } catch (e) {
            failCount++;
        }

        await wait(1500); 
    }

    console.log(`[Broadcaster] Finished. Success: ${successCount}, Failed: ${failCount}`);
    
    const channel = interaction.channel;
    if(channel) channel.send(`✅ **Broadcast Finished!**\nSuccess: ${successCount}\nFailed: ${failCount}`);
}

module.exports = { startBroadcast };