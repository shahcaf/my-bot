'use strict';

const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

/**
 * Discover and register all event files from src/events/*.js.
 *
 * Each event file must export:
 *   - name    : string  (Discord.js event name, e.g. 'ready', 'interactionCreate')
 *   - once    : boolean (optional, default false)
 *   - execute(...args): Promise<void>
 *
 * @param {import('discord.js').Client} client
 */
async function loadEvents(client) {
    const eventsPath = path.join(__dirname, '../events');
    const files = fs.readdirSync(eventsPath).filter((f) => f.endsWith('.js'));

    let loaded = 0;

    for (const file of files) {
        const filePath = path.join(eventsPath, file);
        try {
            const event = require(filePath);

            if (!event.name || !event.execute) {
                logger.warn(`Event at ${filePath} is missing 'name' or 'execute'. Skipping.`);
                continue;
            }

            if (event.once) {
                client.once(event.name, (...args) => event.execute(...args, client));
            } else {
                client.on(event.name, (...args) => event.execute(...args, client));
            }

            loaded++;
            logger.debug(`Registered event: ${event.name}`);
        } catch (err) {
            logger.error(`Failed to load event ${filePath}:`, err);
        }
    }

    logger.info(`Registered ${loaded} event(s).`);
}

module.exports = { loadEvents };
