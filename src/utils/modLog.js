'use strict';

const { EmbedBuilder } = require('discord.js');
const logger = require('./logger');

/**
 * Action types for the moderation log.
 */
const LOG_ACTIONS = {
    BAN: { label: 'Member Banned', emoji: '🔨', color: 0xED4245 },
    KICK: { label: 'Member Kicked', emoji: '👢', color: 0xFEE75C },
    TIMEOUT: { label: 'Member Timed Out', emoji: '⏱️', color: 0xFEE75C },
    ROLE_ADD: { label: 'Role Added', emoji: '➕', color: 0x57F287 },
    ROLE_REMOVE: { label: 'Role Removed', emoji: '➖', color: 0xED4245 },
    CLEAR: { label: 'Messages Cleared', emoji: '🗑️', color: 0x5865F2 },
    LOCK: { label: 'Channel Locked', emoji: '🔒', color: 0xED4245 },
    UNLOCK: { label: 'Channel Unlocked', emoji: '🔓', color: 0x57F287 },
    SLOWMODE: { label: 'Slowmode Updated', emoji: '🐢', color: 0x5865F2 },
};

/**
 * Send a moderation log embed to the channel configured via LOG_CHANNEL_ID env var.
 *
 * @param {import('discord.js').Guild} guild
 * @param {keyof LOG_ACTIONS} action
 * @param {object} opts
 * @param {import('discord.js').User}  opts.moderator  – who performed the action
 * @param {import('discord.js').User}  [opts.target]   – who was acted upon
 * @param {string}                     [opts.reason]
 * @param {Array<{name,value,inline}>} [opts.extra]    – additional embed fields
 */
async function sendModLog(guild, action, { moderator, target, reason, extra = [] } = {}) {
    try {
        const channelId = process.env.LOG_CHANNEL_ID;
        if (!channelId) return; // Logging not configured

        const logChannel = guild.channels.cache.get(channelId);
        if (!logChannel?.isTextBased()) return;

        const meta = LOG_ACTIONS[action];
        if (!meta) return;

        const embed = new EmbedBuilder()
            .setColor(meta.color)
            .setTitle(`${meta.emoji} ${meta.label}`)
            .setTimestamp();

        if (moderator) {
            embed.addFields({ name: 'Moderator', value: `${moderator.tag} (${moderator.id})`, inline: true });
        }
        if (target) {
            embed.addFields({ name: 'Target', value: `${target.tag} (${target.id})`, inline: true });
        }
        if (reason) {
            embed.addFields({ name: 'Reason', value: reason, inline: false });
        }
        if (extra.length) {
            embed.addFields(extra);
        }

        await logChannel.send({ embeds: [embed] });
    } catch (err) {
        logger.warn(`Failed to send mod log for guild ${guild.id}:`, err.message);
    }
}

module.exports = { sendModLog, LOG_ACTIONS };
