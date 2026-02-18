'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { replyError, replySuccess } = require('../../utils/embeds');
const { sendModLog } = require('../../utils/modLog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Restore @everyone\'s ability to send messages in this channel.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        // ── Permission check ───────────────────────────────────────────────
        if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageChannels)) {
            return replyError(interaction, 'You need the **Manage Channels** permission to use this command.');
        }

        if (!interaction.appPermissions?.has(PermissionFlagsBits.ManageChannels)) {
            return replyError(interaction, 'I need the **Manage Channels** permission to unlock this channel.');
        }

        await interaction.deferReply();

        const { channel, guild } = interaction;
        const everyoneRole = guild.roles.everyone;

        // Check if already unlocked
        const currentPerms = channel.permissionOverwrites.cache.get(everyoneRole.id);
        if (!currentPerms?.deny.has(PermissionFlagsBits.SendMessages)) {
            return replyError(interaction, 'This channel is not currently locked.');
        }

        try {
            await channel.permissionOverwrites.edit(everyoneRole, {
                SendMessages: null, // Reset to inherit from category / guild defaults
            }, { reason: `Unlocked by ${interaction.user.tag}` });
        } catch (err) {
            return replyError(interaction, `Failed to unlock channel: ${err.message}`);
        }

        await replySuccess(interaction, `🔓 <#${channel.id}> has been **unlocked**. @everyone can send messages again.`);

        await sendModLog(guild, 'UNLOCK', {
            moderator: interaction.user,
            extra: [{ name: 'Channel', value: `<#${channel.id}>`, inline: true }],
        });
    },
};
