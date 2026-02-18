'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { buildEmbed, replyError } = require('../../utils/embeds');
const { discordTimestamp, truncate } = require('../../utils/helpers');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('user')
        .setDescription('Display information about a user.')
        .addUserOption((opt) =>
            opt
                .setName('target')
                .setDescription('The user to inspect (defaults to you).')
                .setRequired(false),
        ),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        await interaction.deferReply();

        const targetUser = interaction.options.getUser('target') ?? interaction.user;
        const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

        // ── Build role list (exclude @everyone, cap at 20 for embed safety) ──
        let rolesText = 'None';
        if (targetMember) {
            const roles = targetMember.roles.cache
                .filter((r) => r.id !== interaction.guild.id)
                .sort((a, b) => b.position - a.position)
                .map((r) => `<@&${r.id}>`);

            if (roles.length > 0) {
                const displayed = roles.slice(0, 20);
                const overflow = roles.length - displayed.length;
                rolesText = displayed.join(' ') + (overflow > 0 ? ` +${overflow} more` : '');
            }
        }

        // ── Acknowledgements / badges ──────────────────────────────────────
        const flags = targetUser.flags?.toArray() ?? [];
        const badgeMap = {
            Staff: '👨‍💼 Discord Staff',
            Partner: '🤝 Partner',
            Hypesquad: '🏠 HypeSquad Events',
            BugHunterLevel1: '🐛 Bug Hunter',
            BugHunterLevel2: '🐛 Bug Hunter (Gold)',
            HypeSquadOnlineHouse1: '🏠 Bravery',
            HypeSquadOnlineHouse2: '🏠 Brilliance',
            HypeSquadOnlineHouse3: '🏠 Balance',
            PremiumEarlySupporter: '💎 Early Supporter',
            VerifiedBotDeveloper: '🤖 Verified Bot Dev',
            ActiveDeveloper: '🛠️ Active Developer',
        };
        const badges = flags.map((f) => badgeMap[f]).filter(Boolean);

        const fields = [
            { name: '🆔 User ID', value: targetUser.id, inline: true },
            { name: '🤖 Bot', value: targetUser.bot ? 'Yes' : 'No', inline: true },
            { name: '📅 Account Created', value: discordTimestamp(targetUser.createdAt, 'D'), inline: true },
        ];

        if (targetMember) {
            fields.push(
                { name: '📥 Joined Server', value: discordTimestamp(targetMember.joinedAt, 'D'), inline: true },
                { name: '🎨 Display Name', value: truncate(targetMember.displayName, 256), inline: true },
                { name: '🎭 Roles', value: truncate(rolesText, 1024), inline: false },
            );
        }

        if (badges.length) {
            fields.push({ name: '🏅 Badges', value: badges.join('\n'), inline: false });
        }

        const embed = buildEmbed({
            type: 'primary',
            title: `👤 ${targetUser.tag}`,
            thumbnail: targetUser.displayAvatarURL({ size: 256 }),
            fields,
            footer: 'Sentry • User Info',
        });

        await interaction.editReply({ embeds: [embed] });
    },
};
