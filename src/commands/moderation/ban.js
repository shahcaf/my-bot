'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { replyError, replySuccess } = require('../../utils/embeds');
const { sendModLog } = require('../../utils/modLog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a member from the server.')
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addUserOption((opt) =>
            opt.setName('user').setDescription('The user to ban.').setRequired(true),
        )
        .addStringOption((opt) =>
            opt
                .setName('reason')
                .setDescription('Reason for the ban.')
                .setMaxLength(512)
                .setRequired(false),
        )
        .addIntegerOption((opt) =>
            opt
                .setName('delete_days')
                .setDescription('Number of days of messages to delete (0–7).')
                .setMinValue(0)
                .setMaxValue(7)
                .setRequired(false),
        ),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        // ── Permission check ───────────────────────────────────────────────
        if (!interaction.memberPermissions.has(PermissionFlagsBits.BanMembers)) {
            return replyError(interaction, 'You need the **Ban Members** permission to use this command.');
        }

        if (!interaction.appPermissions?.has(PermissionFlagsBits.BanMembers)) {
            return replyError(interaction, 'I need the **Ban Members** permission to ban users.');
        }

        const targetUser = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') ?? 'No reason provided.';
        const deleteDays = interaction.options.getInteger('delete_days') ?? 0;

        await interaction.deferReply({ ephemeral: true });

        // ── Self-ban guard ─────────────────────────────────────────────────
        if (targetUser.id === interaction.user.id) {
            return replyError(interaction, 'You cannot ban yourself.');
        }

        // ── Bot self-ban guard ─────────────────────────────────────────────
        if (targetUser.id === interaction.client.user.id) {
            return replyError(interaction, 'I cannot ban myself.');
        }

        // ── Role hierarchy check ───────────────────────────────────────────
        const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
        if (targetMember) {
            if (targetMember.roles.highest.position >= interaction.member.roles.highest.position) {
                return replyError(interaction, 'You cannot ban someone with an equal or higher role than yours.');
            }
            if (targetMember.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
                return replyError(interaction, 'I cannot ban someone with a role equal to or higher than mine.');
            }
        }

        // ── Execute ban ────────────────────────────────────────────────────
        try {
            await interaction.guild.members.ban(targetUser, {
                deleteMessageSeconds: deleteDays * 86400,
                reason: `${interaction.user.tag}: ${reason}`,
            });
        } catch (err) {
            return replyError(interaction, `Failed to ban ${targetUser.tag}: ${err.message}`);
        }

        await replySuccess(
            interaction,
            `🔨 **${targetUser.tag}** has been banned.\n> **Reason:** ${reason}`,
            true,
        );

        await sendModLog(interaction.guild, 'BAN', {
            moderator: interaction.user,
            target: targetUser,
            reason,
            extra: [{ name: 'Messages Deleted', value: `${deleteDays} day(s)`, inline: true }],
        });
    },
};
