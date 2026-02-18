'use strict';

const { SlashCommandBuilder, PermissionFlagsBits, OverwriteType } = require('discord.js');
const { replyError, replySuccess } = require('../../utils/embeds');
const { sendModLog } = require('../../utils/modLog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('lock')
        .setDescription('Prevent @everyone from sending messages in this channel.')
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
            return replyError(interaction, 'I need the **Manage Channels** permission to lock this channel.');
        }

        await interaction.deferReply();

        const { channel, guild } = interaction;
        const everyoneRole = guild.roles.everyone;

        // Check if already locked
        const currentPerms = channel.permissionOverwrites.cache.get(everyoneRole.id);
        if (currentPerms?.deny.has(PermissionFlagsBits.SendMessages)) {
            return replyError(interaction, 'This channel is already locked.');
        }

        try {
            await channel.permissionOverwrites.edit(everyoneRole, {
                SendMessages: false,
            }, { reason: `Locked by ${interaction.user.tag}` });
        } catch (err) {
            return replyError(interaction, `Failed to lock channel: ${err.message}`);
        }

        await replySuccess(interaction, `🔒 <#${channel.id}> has been **locked**. @everyone can no longer send messages.`);

        await sendModLog(guild, 'LOCK', {
            moderator: interaction.user,
            extra: [{ name: 'Channel', value: `<#${channel.id}>`, inline: true }],
        });
    },
};
