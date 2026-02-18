'use strict';

/**
 * Minimal structured logger that prefixes every line with a timestamp and level.
 * Replace with winston / pino for production-grade log shipping.
 */

const LEVELS = { info: 'INFO', warn: 'WARN', error: 'ERROR', debug: 'DEBUG' };

function log(level, ...args) {
    const ts = new Date().toISOString();
    const prefix = `[${ts}] [${LEVELS[level] ?? level.toUpperCase()}]`;
    if (level === 'error') {
        console.error(prefix, ...args);
    } else {
        console.log(prefix, ...args);
    }
}

module.exports = {
    info: (...a) => log('info', ...a),
    warn: (...a) => log('warn', ...a),
    error: (...a) => log('error', ...a),
    debug: (...a) => log('debug', ...a),
};
