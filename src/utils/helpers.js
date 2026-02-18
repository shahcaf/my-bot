'use strict';

/**
 * Parse a human-readable duration string into milliseconds.
 * Supports: s (seconds), m (minutes), h (hours), d (days), w (weeks)
 *
 * @param {string} input  e.g. "30m", "2h", "7d"
 * @returns {number|null}  milliseconds, or null if unparseable
 */
function parseDuration(input) {
    if (!input || typeof input !== 'string') return null;

    const match = input.trim().match(/^(\d+)\s*(s|m|h|d|w)$/i);
    if (!match) return null;

    const value = parseInt(match[1], 10);
    const unit = match[2].toLowerCase();

    const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000, w: 604_800_000 };
    return value * (multipliers[unit] ?? 0);
}

/**
 * Format milliseconds into a human-readable string.
 * @param {number} ms
 * @returns {string}
 */
function formatDuration(ms) {
    if (ms < 1000) return `${ms}ms`;
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ${minutes % 60}m`;
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
}

/**
 * Format a Date or timestamp as a Discord relative timestamp.
 * @param {Date|number} date
 * @returns {string}
 */
function discordTimestamp(date, style = 'R') {
    const unix = Math.floor((date instanceof Date ? date : new Date(date)).getTime() / 1000);
    return `<t:${unix}:${style}>`;
}

/**
 * Truncate a string to a maximum length, appending '…' if cut.
 * @param {string} str
 * @param {number} max
 * @returns {string}
 */
function truncate(str, max = 1024) {
    if (!str) return '';
    return str.length > max ? str.slice(0, max - 1) + '…' : str;
}

module.exports = { parseDuration, formatDuration, discordTimestamp, truncate };
