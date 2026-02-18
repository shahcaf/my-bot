'use strict';

const { EmbedBuilder } = require('discord.js');

// ─── Brand colours ────────────────────────────────────────────────────────
const COLORS = {
    primary: 0x5865F2,  // Discord blurple
    success: 0x57F287,  // Green
    warning: 0xFEE75C,  // Yellow
    error: 0xED4245,  // Red
    info: 0x5865F2,  // Blurple (same as primary)
    neutral: 0x2B2D31,  // Dark grey
};

/**
 * Build a standardised embed.
 * @param {object} opts
 * @param {'primary'|'success'|'warning'|'error'|'info'|'neutral'} [opts.type='primary']
 * @param {string}  [opts.title]
 * @param {string}  [opts.description]
 * @param {Array}   [opts.fields]
 * @param {string}  [opts.footer]
 * @param {string}  [opts.thumbnail]
 * @param {string}  [opts.image]
 * @param {boolean} [opts.timestamp=true]
 * @returns {EmbedBuilder}
 */
function buildEmbed({
    type = 'primary',
    title,
    description,
    fields = [],
    footer,
    thumbnail,
    image,
    timestamp = true,
} = {}) {
    const embed = new EmbedBuilder().setColor(COLORS[type] ?? COLORS.primary);

    if (title) embed.setTitle(title);
    if (description) embed.setDescription(description);
    if (fields.length) embed.addFields(fields);
    if (footer) embed.setFooter({ text: footer });
    if (thumbnail) embed.setThumbnail(thumbnail);
    if (image) embed.setImage(image);
    if (timestamp) embed.setTimestamp();

    return embed;
}

/**
 * Reply to an interaction with a standardised error embed.
 * Handles both un-replied and already-deferred interactions.
 * @param {import('discord.js').ChatInputCommandInteraction} interaction
 * @param {string} message
 */
async function replyError(interaction, message) {
    const embed = buildEmbed({ type: 'error', title: '❌ Error', description: message });
    const payload = { embeds: [embed], ephemeral: true };

    try {
        if (interaction.deferred || interaction.replied) {
            await interaction.editReply(payload);
        } else {
            await interaction.reply(payload);
        }
    } catch {
        // Interaction may have expired — silently ignore
    }
}

/**
 * Reply to an interaction with a standardised success embed.
 * @param {import('discord.js').ChatInputCommandInteraction} interaction
 * @param {string} message
 * @param {boolean} [ephemeral=false]
 */
async function replySuccess(interaction, message, ephemeral = false) {
    const embed = buildEmbed({ type: 'success', title: '✅ Success', description: message });
    const payload = { embeds: [embed], ephemeral };

    try {
        if (interaction.deferred || interaction.replied) {
            await interaction.editReply(payload);
        } else {
            await interaction.reply(payload);
        }
    } catch {
        // Silently ignore
    }
}

module.exports = { buildEmbed, replyError, replySuccess, COLORS };
