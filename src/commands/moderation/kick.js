'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { replyError, replySuccess } = require('../../utils/embeds');
const { sendModLog } = require('../../utils/modLog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a member from the server.')
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
        .addUserOption((opt) =>
            opt.setName('user').setDescription('The member to kick.').setRequired(true),
        )
        .addStringOption((opt) =>
            opt
                .setName('reason')
                .setDescription('Reason for the kick.')
                .setMaxLength(512)
                .setRequired(false),
        ),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        // ── Permission check ───────────────────────────────────────────────
        if (!interaction.memberPermissions.has(PermissionFlagsBits.KickMembers)) {
            return replyError(interaction, 'You need the **Kick Members** permission to use this command.');
        }

        if (!interaction.appPermissions?.has(PermissionFlagsBits.KickMembers)) {
            return replyError(interaction, 'I need the **Kick Members** permission to kick members.');
        }

        const targetUser = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') ?? 'No reason provided.';

        await interaction.deferReply({ ephemeral: true });

        // ── Self-kick guard ────────────────────────────────────────────────
        if (targetUser.id === interaction.user.id) {
            return replyError(interaction, 'You cannot kick yourself.');
        }

        if (targetUser.id === interaction.client.user.id) {
            return replyError(interaction, 'I cannot kick myself.');
        }

        // ── Fetch member (must be in guild to kick) ────────────────────────
        const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
        if (!targetMember) {
            return replyError(interaction, 'That user is not in this server.');
        }

        // ── Role hierarchy check ───────────────────────────────────────────
        if (targetMember.roles.highest.position >= interaction.member.roles.highest.position) {
            return replyError(interaction, 'You cannot kick someone with an equal or higher role than yours.');
        }

        if (targetMember.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
            return replyError(interaction, 'I cannot kick someone with a role equal to or higher than mine.');
        }

        if (!targetMember.kickable) {
            return replyError(interaction, `I cannot kick **${targetUser.tag}**. They may have a higher role than me.`);
        }

        // ── Execute kick ───────────────────────────────────────────────────
        try {
            await targetMember.kick(`${interaction.user.tag}: ${reason}`);
        } catch (err) {
            return replyError(interaction, `Failed to kick ${targetUser.tag}: ${err.message}`);
        }

        await replySuccess(
            interaction,
            `👢 **${targetUser.tag}** has been kicked.\n> **Reason:** ${reason}`,
            true,
        );

        await sendModLog(interaction.guild, 'KICK', {
            moderator: interaction.user,
            target: targetUser,
            reason,
        });
    },
};
