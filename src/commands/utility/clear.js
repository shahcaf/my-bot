'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { replyError, replySuccess } = require('../../utils/embeds');
const { sendModLog } = require('../../utils/modLog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Bulk-delete messages in this channel.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addIntegerOption((opt) =>
            opt
                .setName('amount')
                .setDescription('Number of messages to delete (1–100).')
                .setMinValue(1)
                .setMaxValue(100)
                .setRequired(true),
        ),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        const amount = interaction.options.getInteger('amount');

        // ── Permission check ───────────────────────────────────────────────
        if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) {
            return replyError(interaction, 'You need the **Manage Messages** permission to use this command.');
        }

        if (!interaction.appPermissions?.has(PermissionFlagsBits.ManageMessages)) {
            return replyError(interaction, 'I need the **Manage Messages** permission to delete messages.');
        }

        await interaction.deferReply({ ephemeral: true });

        // ── Bulk delete (Discord only allows messages < 14 days old) ──────
        let deleted;
        try {
            deleted = await interaction.channel.bulkDelete(amount, true);
        } catch (err) {
            return replyError(interaction, `Failed to delete messages: ${err.message}`);
        }

        await replySuccess(
            interaction,
            `Successfully deleted **${deleted.size}** message(s).${deleted.size < amount ? `\n> ⚠️ ${amount - deleted.size} message(s) were older than 14 days and could not be deleted.` : ''
            }`,
            true,
        );

        // ── Mod log ────────────────────────────────────────────────────────
        await sendModLog(interaction.guild, 'CLEAR', {
            moderator: interaction.user,
            extra: [
                { name: 'Channel', value: `<#${interaction.channelId}>`, inline: true },
                { name: 'Deleted', value: `${deleted.size} message(s)`, inline: true },
            ],
        });
    },
};
