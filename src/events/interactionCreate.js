'use strict';

const { InteractionType } = require('discord.js');
const { replyError } = require('../utils/embeds');
const logger = require('../utils/logger');

module.exports = {
    name: 'interactionCreate',

    /**
     * Central interaction router — dispatches slash commands to their handlers.
     * @param {import('discord.js').Interaction} interaction
     * @param {import('discord.js').Client}      client
     */
    async execute(interaction, client) {
        // Only handle chat-input (slash) commands
        if (!interaction.isChatInputCommand()) return;

        const command = client.commands.get(interaction.commandName);

        if (!command) {
            logger.warn(`Unknown command received: /${interaction.commandName}`);
            await replyError(interaction, 'This command is not recognised. It may have been removed.');
            return;
        }

        // Reject DM usage — all commands require a guild context
        if (!interaction.inGuild()) {
            await replyError(interaction, 'Sentry commands can only be used inside a server.');
            return;
        }

        try {
            await command.execute(interaction);
        } catch (err) {
            logger.error(`Error executing /${interaction.commandName}:`, err);
            await replyError(
                interaction,
                'An unexpected error occurred while running this command. Please try again later.',
            );
        }
    },
};
