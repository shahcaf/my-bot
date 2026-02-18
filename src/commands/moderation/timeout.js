'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { replyError, replySuccess } = require('../../utils/embeds');
const { sendModLog } = require('../../utils/modLog');
const { parseDuration, formatDuration } = require('../../utils/helpers');

// Discord timeout max: 28 days in ms
const MAX_TIMEOUT_MS = 28 * 24 * 60 * 60 * 1000;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Timeout (mute) a member for a specified duration.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption((opt) =>
            opt.setName('user').setDescription('The member to timeout.').setRequired(true),
        )
        .addStringOption((opt) =>
            opt
                .setName('duration')
                .setDescription('Duration e.g. 10m, 2h, 1d, 7d. Max 28 days.')
                .setRequired(true),
        )
        .addStringOption((opt) =>
            opt
                .setName('reason')
                .setDescription('Reason for the timeout.')
                .setMaxLength(512)
                .setRequired(false),
        ),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        // ── Permission check ───────────────────────────────────────────────
        if (!interaction.memberPermissions.has(PermissionFlagsBits.ModerateMembers)) {
            return replyError(interaction, 'You need the **Moderate Members** permission to use this command.');
        }

        if (!interaction.appPermissions?.has(PermissionFlagsBits.ModerateMembers)) {
            return replyError(interaction, 'I need the **Moderate Members** permission to timeout members.');
        }

        const targetUser = interaction.options.getUser('user');
        const durationInput = interaction.options.getString('duration');
        const reason = interaction.options.getString('reason') ?? 'No reason provided.';

        // ── Parse duration ─────────────────────────────────────────────────
        const durationMs = parseDuration(durationInput);
        if (!durationMs || durationMs <= 0) {
            return replyError(
                interaction,
                'Invalid duration format. Use: `10s`, `5m`, `2h`, `1d`, `1w`.',
            );
        }

        if (durationMs > MAX_TIMEOUT_MS) {
            return replyError(interaction, 'Timeout duration cannot exceed **28 days**.');
        }

        await interaction.deferReply({ ephemeral: true });

        // ── Guards ─────────────────────────────────────────────────────────
        if (targetUser.id === interaction.user.id) {
            return replyError(interaction, 'You cannot timeout yourself.');
        }

        if (targetUser.id === interaction.client.user.id) {
            return replyError(interaction, 'I cannot timeout myself.');
        }

        const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
        if (!targetMember) {
            return replyError(interaction, 'That user is not in this server.');
        }

        // ── Role hierarchy check ───────────────────────────────────────────
        if (targetMember.roles.highest.position >= interaction.member.roles.highest.position) {
            return replyError(interaction, 'You cannot timeout someone with an equal or higher role than yours.');
        }

        if (targetMember.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
            return replyError(interaction, 'I cannot timeout someone with a role equal to or higher than mine.');
        }

        // ── Execute timeout ────────────────────────────────────────────────
        const until = new Date(Date.now() + durationMs);

        try {
            await targetMember.timeout(durationMs, `${interaction.user.tag}: ${reason}`);
        } catch (err) {
            return replyError(interaction, `Failed to timeout ${targetUser.tag}: ${err.message}`);
        }

        const humanDuration = formatDuration(durationMs);

        await replySuccess(
            interaction,
            `⏱️ **${targetUser.tag}** has been timed out for **${humanDuration}**.\n> **Reason:** ${reason}`,
            true,
        );

        await sendModLog(interaction.guild, 'TIMEOUT', {
            moderator: interaction.user,
            target: targetUser,
            reason,
            extra: [
                { name: 'Duration', value: humanDuration, inline: true },
                { name: 'Expires', value: `<t:${Math.floor(until.getTime() / 1000)}:R>`, inline: true },
            ],
        });
    },
};
