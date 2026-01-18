const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { startBroadcast } = require('../handlers/broadcaster');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bc')
        .setDescription('Broadcast to ALL members')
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
            console.log('[Command: BC] Fetching members...');
            await guild.members.fetch();
            const allMembers = guild.members.cache.filter(m => !m.user.bot);

            if (allMembers.size === 0) {
                return interaction.editReply("❌ No human members found.");
            }

            startBroadcast(allMembers, message, interaction);

        } catch (error) {
            console.error('[Command: BC] Error fetching members:', error);
            await interaction.editReply("❌ Error fetching members.");
        }
    }
};