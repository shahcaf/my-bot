'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { replyError, replySuccess } = require('../../utils/embeds');
const { sendModLog, formatDuration } = require('../../utils/modLog');
const { formatDuration: fmt } = require('../../utils/helpers');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('slowmode')
        .setDescription('Set the slowmode delay for this channel.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .addIntegerOption((opt) =>
            opt
                .setName('seconds')
                .setDescription('Slowmode delay in seconds (0 = disabled, max 21600 = 6 hours).')
                .setMinValue(0)
                .setMaxValue(21600)
                .setRequired(true),
        ),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        // ── Permission check ───────────────────────────────────────────────
        if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageChannels)) {
            return replyError(interaction, 'You need the **Manage Channels** permission to use this command.');
        }

        if (!interaction.appPermissions?.has(PermissionFlagsBits.ManageChannels)) {
            return replyError(interaction, 'I need the **Manage Channels** permission to change slowmode.');
        }

        const seconds = interaction.options.getInteger('seconds');
        await interaction.deferReply();

        try {
            await interaction.channel.setRateLimitPerUser(
                seconds,
                `Slowmode set by ${interaction.user.tag}`,
            );
        } catch (err) {
            return replyError(interaction, `Failed to set slowmode: ${err.message}`);
        }

        const label = seconds === 0 ? '**disabled**' : `**${fmt(seconds * 1000)}**`;
        await replySuccess(interaction, `🐢 Slowmode for <#${interaction.channelId}> set to ${label}.`);

        await sendModLog(interaction.guild, 'SLOWMODE', {
            moderator: interaction.user,
            extra: [
                { name: 'Channel', value: `<#${interaction.channelId}>`, inline: true },
                { name: 'Delay', value: seconds === 0 ? 'Disabled' : `${seconds}s`, inline: true },
            ],
        });
    },
};
