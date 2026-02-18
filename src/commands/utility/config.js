'use strict';

const { SlashCommandBuilder, PermissionFlagsBits, version: djsVersion } = require('discord.js');
const { buildEmbed, replyError } = require('../../utils/embeds');
const { discordTimestamp } = require('../../utils/helpers');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('config')
        .setDescription('Display Sentry\'s current configuration and runtime info.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
            return replyError(interaction, 'You need the **Administrator** permission to view Sentry\'s configuration.');
        }

        await interaction.deferReply({ ephemeral: true });

        const { client, guild } = interaction;
        const logChannelId = process.env.LOG_CHANNEL_ID;
        const logChannel = logChannelId ? guild.channels.cache.get(logChannelId) : null;

        const uptimeMs = client.uptime ?? 0;
        const uptimeSec = Math.floor(uptimeMs / 1000);
        const uptimeMin = Math.floor(uptimeSec / 60);
        const uptimeHr = Math.floor(uptimeMin / 60);
        const uptimeStr = `${uptimeHr}h ${uptimeMin % 60}m ${uptimeSec % 60}s`;

        const memMB = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1);

        const embed = buildEmbed({
            type: 'primary',
            title: '⚙️ Sentry Configuration',
            thumbnail: client.user.displayAvatarURL({ size: 128 }),
            fields: [
                {
                    name: '📋 Mod Log Channel',
                    value: logChannel ? `<#${logChannel.id}>` : logChannelId ? `⚠️ Channel \`${logChannelId}\` not found in this server` : '`LOG_CHANNEL_ID` not set — logging disabled',
                    inline: false,
                },
                {
                    name: '🤖 Bot Tag',
                    value: client.user.tag,
                    inline: true,
                },
                {
                    name: '🆔 Client ID',
                    value: client.user.id,
                    inline: true,
                },
                {
                    name: '⏱️ Uptime',
                    value: uptimeStr,
                    inline: true,
                },
                {
                    name: '🏓 Latency',
                    value: `${client.ws.ping}ms`,
                    inline: true,
                },
                {
                    name: '💾 Memory',
                    value: `${memMB} MB`,
                    inline: true,
                },
                {
                    name: '📦 discord.js',
                    value: `v${djsVersion}`,
                    inline: true,
                },
                {
                    name: '🌐 Guilds',
                    value: `${client.guilds.cache.size}`,
                    inline: true,
                },
                {
                    name: '📅 Bot Created',
                    value: discordTimestamp(client.user.createdAt, 'D'),
                    inline: true,
                },
            ],
            footer: 'Sentry • Admin Info',
        });

        await interaction.editReply({ embeds: [embed] });
    },
};
