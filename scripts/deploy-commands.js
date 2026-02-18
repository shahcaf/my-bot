'use strict';

/**
 * deploy-commands.js
 *
 * Registers all slash commands with Discord's API.
 *
 * Usage:
 *   node scripts/deploy-commands.js            # Deploy globally (up to 1 hour propagation)
 *   GUILD_ID=xxx node scripts/deploy-commands.js  # Deploy to a single guild (instant)
 */

require('dotenv').config();

const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const { BOT_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!BOT_TOKEN || !CLIENT_ID) {
    console.error('[deploy] Missing BOT_TOKEN or CLIENT_ID in environment.');
    process.exit(1);
}

// ── Collect all command data objects ──────────────────────────────────────
const commands = [];
const commandsDir = path.join(__dirname, '../src/commands');

for (const category of fs.readdirSync(commandsDir)) {
    const catPath = path.join(commandsDir, category);
    if (!fs.statSync(catPath).isDirectory()) continue;

    for (const file of fs.readdirSync(catPath).filter((f) => f.endsWith('.js'))) {
        const cmd = require(path.join(catPath, file));
        if (cmd.data) {
            commands.push(cmd.data.toJSON());
            console.log(`[deploy] Queued: /${cmd.data.name}`);
        }
    }
}

// ── Register with Discord REST API ────────────────────────────────────────
const rest = new REST({ version: '10' }).setToken(BOT_TOKEN);

(async () => {
    try {
        console.log(`\n[deploy] Registering ${commands.length} slash command(s)…`);

        let data;
        if (GUILD_ID) {
            data = await rest.put(
                Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
                { body: commands },
            );
            console.log(`[deploy] ✅ Registered ${data.length} command(s) to guild ${GUILD_ID} (instant).`);
        } else {
            data = await rest.put(
                Routes.applicationCommands(CLIENT_ID),
                { body: commands },
            );
            console.log(`[deploy] ✅ Registered ${data.length} command(s) globally (may take up to 1 hour).`);
        }
    } catch (err) {
        console.error('[deploy] ❌ Failed to register commands:', err);
        process.exit(1);
    }
})();
