'use strict';

const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

/**
 * Recursively discover and load all command files from src/commands/**\/*.js
 * and register them in client.commands (a discord.js Collection).
 *
 * Each command file must export:
 *   - data  : SlashCommandBuilder (or subclass)
 *   - execute(interaction): Promise<void>
 *
 * @param {import('discord.js').Client} client
 */
async function loadCommands(client) {
    const commandsPath = path.join(__dirname, '../commands');
    const categories = fs.readdirSync(commandsPath);

    let loaded = 0;

    for (const category of categories) {
        const categoryPath = path.join(commandsPath, category);
        if (!fs.statSync(categoryPath).isDirectory()) continue;

        const files = fs.readdirSync(categoryPath).filter((f) => f.endsWith('.js'));

        for (const file of files) {
            const filePath = path.join(categoryPath, file);
            try {
                const command = require(filePath);

                if (!command.data || !command.execute) {
                    logger.warn(`Command at ${filePath} is missing 'data' or 'execute'. Skipping.`);
                    continue;
                }

                client.commands.set(command.data.name, command);
                loaded++;
                logger.debug(`Loaded command: /${command.data.name}`);
            } catch (err) {
                logger.error(`Failed to load command ${filePath}:`, err);
            }
        }
    }

    logger.info(`Loaded ${loaded} slash command(s).`);
}

module.exports = { loadCommands };
