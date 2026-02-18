'use strict';

const logger = require('../utils/logger');

module.exports = {
    name: 'ready',
    once: true,

    /**
     * Fires once when the bot has logged in and is ready.
     * @param {import('discord.js').Client} client
     */
    async execute(client) {
        logger.info(`✅ Sentry is online as ${client.user.tag}`);
        logger.info(`   Serving ${client.guilds.cache.size} guild(s) | ${client.users.cache.size} cached user(s)`);

        client.user.setPresence({
            activities: [{ name: '/help | Sentry', type: 3 /* Watching */ }],
            status: 'online',
        });
    },
};
