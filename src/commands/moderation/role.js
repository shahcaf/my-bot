'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { replyError, replySuccess } = require('../../utils/embeds');
const { sendModLog } = require('../../utils/modLog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('role')
        .setDescription('Add or remove a role from a member.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        // ── Subcommand: add ──────────────────────────────────────────────
        .addSubcommand((sub) =>
            sub
                .setName('add')
                .setDescription('Add a role to a member.')
                .addUserOption((opt) =>
                    opt.setName('user').setDescription('The member to give the role to.').setRequired(true),
                )
                .addRoleOption((opt) =>
                    opt.setName('role').setDescription('The role to add.').setRequired(true),
                ),
        )
        // ── Subcommand: remove ───────────────────────────────────────────
        .addSubcommand((sub) =>
            sub
                .setName('remove')
                .setDescription('Remove a role from a member.')
                .addUserOption((opt) =>
                    opt.setName('user').setDescription('The member to remove the role from.').setRequired(true),
                )
                .addRoleOption((opt) =>
                    opt.setName('role').setDescription('The role to remove.').setRequired(true),
                ),
        ),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        // ── Permission check ───────────────────────────────────────────────
        if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageRoles)) {
            return replyError(interaction, 'You need the **Manage Roles** permission to use this command.');
        }

        if (!interaction.appPermissions?.has(PermissionFlagsBits.ManageRoles)) {
            return replyError(interaction, 'I need the **Manage Roles** permission to manage roles.');
        }

        const subcommand = interaction.options.getSubcommand();
        const targetUser = interaction.options.getUser('user');
        const role = interaction.options.getRole('role');

        await interaction.deferReply({ ephemeral: true });

        // ── Fetch member ───────────────────────────────────────────────────
        const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
        if (!targetMember) {
            return replyError(interaction, 'That user is not in this server.');
        }

        // ── Role hierarchy: cannot manage roles at or above own highest ────
        if (role.position >= interaction.member.roles.highest.position) {
            return replyError(
                interaction,
                `You cannot manage **@${role.name}** because it is equal to or higher than your highest role.`,
            );
        }

        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return replyError(
                interaction,
                `I cannot manage **@${role.name}** because it is equal to or higher than my highest role.`,
            );
        }

        // ── Managed role guard (bot/integration roles) ─────────────────────
        if (role.managed) {
            return replyError(interaction, `**@${role.name}** is managed by an integration and cannot be assigned manually.`);
        }

        // ── Execute ────────────────────────────────────────────────────────
        if (subcommand === 'add') {
            if (targetMember.roles.cache.has(role.id)) {
                return replyError(interaction, `**${targetUser.tag}** already has the **@${role.name}** role.`);
            }

            try {
                await targetMember.roles.add(role, `Role added by ${interaction.user.tag}`);
            } catch (err) {
                return replyError(interaction, `Failed to add role: ${err.message}`);
            }

            await replySuccess(
                interaction,
                `➕ Added **@${role.name}** to **${targetUser.tag}**.`,
                true,
            );

            await sendModLog(interaction.guild, 'ROLE_ADD', {
                moderator: interaction.user,
                target: targetUser,
                extra: [{ name: 'Role', value: `<@&${role.id}>`, inline: true }],
            });
        } else {
            // remove
            if (!targetMember.roles.cache.has(role.id)) {
                return replyError(interaction, `**${targetUser.tag}** does not have the **@${role.name}** role.`);
            }

            try {
                await targetMember.roles.remove(role, `Role removed by ${interaction.user.tag}`);
            } catch (err) {
                return replyError(interaction, `Failed to remove role: ${err.message}`);
            }

            await replySuccess(
                interaction,
                `➖ Removed **@${role.name}** from **${targetUser.tag}**.`,
                true,
            );

            await sendModLog(interaction.guild, 'ROLE_REMOVE', {
                moderator: interaction.user,
                target: targetUser,
                extra: [{ name: 'Role', value: `<@&${role.id}>`, inline: true }],
            });
        }
    },
};
