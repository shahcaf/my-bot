'use strict';

require('dotenv').config();

const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');
const logger = require('./utils/logger');

// ─── Validate required environment variables ───────────────────────────────
const REQUIRED_ENV = ['BOT_TOKEN', 'CLIENT_ID'];
for (const key of REQUIRED_ENV) {
    if (!process.env[key]) {
        logger.error(`Missing required environment variable: ${key}`);
        process.exit(1);
    }
}

// ─── Create Discord client ─────────────────────────────────────────────────
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.GuildMember, Partials.Message, Partials.Channel],
    // Sweep old messages from cache every 5 min to keep memory lean on large servers
    sweepers: {
        messages: {
            interval: 300,
            lifetime: 1800,
        },
    },
});

// Attach a shared commands collection to the client
client.commands = new Collection();

// ─── Bootstrap ────────────────────────────────────────────────────────────
(async () => {
    try {
        // 1. Load all slash commands into client.commands
        await loadCommands(client);
        logger.info('Commands loaded.');

        // 2. Register all event listeners
        await loadEvents(client);
        logger.info('Events registered.');

        // 3. Login to Discord
        await client.login(process.env.BOT_TOKEN);
    } catch (err) {
        logger.error('Fatal error during startup:', err);
        process.exit(1);
    }
})();

// ─── Global unhandled rejection guard ─────────────────────────────────────
process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', err);
    process.exit(1);
});
