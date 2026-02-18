'use strict';

const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { buildEmbed, replyError } = require('../../utils/embeds');
const { discordTimestamp } = require('../../utils/helpers');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('server')
        .setDescription('Display detailed information about this server.'),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        await interaction.deferReply();

        const { guild } = interaction;

        // Fetch full guild data (owner, approximate counts, etc.)
        const fullGuild = await guild.fetch();

        // Channel breakdown
        const textChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).size;
        const voiceChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildVoice).size;
        const categoryChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildCategory).size;
        const totalChannels = guild.channels.cache.size;

        // Boost info
        const boostLevel = guild.premiumTier;
        const boostCount = guild.premiumSubscriptionCount ?? 0;

        const boostLabels = {
            0: 'None (Level 0)',
            1: 'Level 1',
            2: 'Level 2',
            3: 'Level 3',
        };

        const embed = buildEmbed({
            type: 'primary',
            title: `📊 ${guild.name}`,
            thumbnail: guild.iconURL({ size: 256 }) ?? undefined,
            image: guild.bannerURL({ size: 1024 }) ?? undefined,
            fields: [
                { name: '🆔 Server ID', value: guild.id, inline: true },
                { name: '👑 Owner', value: `<@${guild.ownerId}>`, inline: true },
                { name: '📅 Created', value: discordTimestamp(guild.createdAt, 'D'), inline: true },
                { name: '👥 Members', value: `${guild.memberCount.toLocaleString()}`, inline: true },
                { name: '🎭 Roles', value: `${guild.roles.cache.size}`, inline: true },
                { name: '✨ Boost Level', value: `${boostLabels[boostLevel]} (${boostCount} boosts)`, inline: true },
                {
                    name: '📢 Channels',
                    value: [
                        `**Total:** ${totalChannels}`,
                        `💬 Text: ${textChannels}`,
                        `🔊 Voice: ${voiceChannels}`,
                        `📁 Categories: ${categoryChannels}`,
                    ].join('\n'),
                    inline: true,
                },
                { name: '🌍 Verification', value: guild.verificationLevel.toString(), inline: true },
                { name: '🔒 Content Filter', value: guild.explicitContentFilter.toString(), inline: true },
            ],
            footer: `Sentry • Server Info`,
        });

        await interaction.editReply({ embeds: [embed] });
    },
};
