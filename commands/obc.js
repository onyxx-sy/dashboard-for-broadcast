const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { startBroadcast } = require('../handlers/broadcaster');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('obc')
        .setDescription('Broadcast to ONLINE members only')
        .addStringOption(option => 
            option.setName('message')
                .setDescription('Message content')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply();
        const message = interaction.options.getString('message');
        const guild = interaction.guild;

        try {
            console.log('[Command: OBC] Fetching members...');
            await guild.members.fetch();

            const onlineMembers = guild.members.cache.filter(m => 
                !m.user.bot && 
                m.presence && 
                ['online', 'idle', 'dnd'].includes(m.presence.status)
            );

            if (onlineMembers.size === 0) {
                return interaction.editReply("❌ No online members found.");
            }

            startBroadcast(onlineMembers, message, interaction);

        } catch (error) {
            console.error('[Command: OBC] Error fetching members:', error);
            await interaction.editReply("❌ Error fetching members.");
        }
    }
};