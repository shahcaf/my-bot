# 🛡️ Sentry — Discord Moderation & Utility Bot

A production-ready Discord bot built with **Node.js** and **discord.js v14**, featuring full slash command support, environment-based configuration, and a modular architecture designed for large servers.

---

## ✨ Features

| Category       | Commands                                              |
|----------------|-------------------------------------------------------|
| **Utility**    | `/server`, `/user`, `/clear`, `/lock`, `/unlock`, `/slowmode`, `/config` |
| **Moderation** | `/ban`, `/kick`, `/timeout`, `/role add`, `/role remove` |

- ✅ All commands are slash commands — no prefix commands
- ✅ Full permission validation before every action
- ✅ Discord role hierarchy enforcement on all moderation commands
- ✅ Moderation logging to a configurable channel (set via env var)
- ✅ Zero database — fully stateless, configured via `.env`
- ✅ Graceful error handling — the bot never crashes on user errors
- ✅ Optimised for large servers (message sweeping, deferred replies)

---

## 🚀 Quick Start

### 1. Prerequisites

- Node.js **v18+**
- A Discord application with a bot token ([Discord Developer Portal](https://discord.com/developers/applications))

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and fill in:

| Variable         | Required | Description                                                  |
|------------------|----------|--------------------------------------------------------------|
| `BOT_TOKEN`      | ✅ Yes   | Your bot token from the Developer Portal                     |
| `CLIENT_ID`      | ✅ Yes   | Your application's client/application ID                     |
| `GUILD_ID`       | ❌ No    | A guild ID for instant dev command deployment                |
| `LOG_CHANNEL_ID` | ❌ No    | Channel ID where moderation logs are sent (leave blank to disable) |

### 4. Deploy slash commands

```bash
# Deploy to a specific guild instantly (recommended for development)
# Set GUILD_ID in your .env first, then:
npm run deploy

# Deploy globally (takes up to 1 hour to propagate)
# Leave GUILD_ID blank in .env, then:
npm run deploy
```

### 5. Start the bot

```bash
npm start
```

---

## ☁️ Discloud Deployment

Sentry comes pre-configured for deployment on [Discloud](https://discloudbot.com/).

1. Ensure your `.env` variables are set in the Discloud dashboard.
2. Zip the project files (excluding `node_modules`).
3. Upload the `.zip` to Discloud or use the Discloud CLI/VSCode extension.
4. The bot will automatically use the `discloud.config` file provided.

---

## 📁 Project Structure

```
sentry-bot/
├── scripts/
│   └── deploy-commands.js   # Slash command registration script
├── src/
│   ├── index.js             # Entry point
│   ├── commands/
│   │   ├── moderation/
│   │   │   ├── ban.js
│   │   │   ├── kick.js
│   │   │   ├── timeout.js
│   │   │   └── role.js
│   │   └── utility/
│   │       ├── server.js
│   │       ├── user.js
│   │       ├── clear.js
│   │       ├── lock.js
│   │       ├── unlock.js
│   │       ├── slowmode.js
│   │       └── config.js
│   ├── events/
│   │   ├── ready.js
│   │   └── interactionCreate.js
│   ├── handlers/
│   │   ├── commandHandler.js
│   │   └── eventHandler.js
│   └── utils/
│       ├── embeds.js
│       ├── modLog.js
│       ├── helpers.js
│       └── logger.js
├── .env.example
├── .gitignore
└── package.json
```

---

## ⚙️ Configuration

All configuration is done via the `.env` file — no database required.

| Variable         | Description                                                          |
|------------------|----------------------------------------------------------------------|
| `LOG_CHANNEL_ID` | Set this to a text channel ID to enable moderation logging. The bot will post an embed there for every ban, kick, timeout, role change, clear, lock, unlock, and slowmode action. |

Use `/config` (Administrator only) to verify the bot's current runtime state and confirm the log channel is correctly detected.

---

## 🔐 Required Bot Permissions

When inviting Sentry, grant the following permissions:

- `Read Messages / View Channels`
- `Send Messages`
- `Embed Links`
- `Manage Messages` (for `/clear`)
- `Manage Channels` (for `/lock`, `/unlock`, `/slowmode`)
- `Manage Roles` (for `/role`)
- `Kick Members` (for `/kick`)
- `Ban Members` (for `/ban`)
- `Moderate Members` (for `/timeout`)

**Required Privileged Gateway Intents** (enable in Developer Portal):
- `Server Members Intent`
- `Message Content Intent`

---

## 📋 Command Reference

### Utility

| Command | Description | Permission |
|---------|-------------|------------|
| `/server` | Server info embed | Everyone |
| `/user [target]` | User info embed | Everyone |
| `/clear <amount>` | Delete 1–100 messages | Manage Messages |
| `/lock` | Lock current channel | Manage Channels |
| `/unlock` | Unlock current channel | Manage Channels |
| `/slowmode <seconds>` | Set slowmode (0–21600s) | Manage Channels |
| `/config` | Bot runtime info & log channel status | Administrator |

### Moderation

| Command | Description | Permission |
|---------|-------------|------------|
| `/ban <user> [reason] [delete_days]` | Ban a member | Ban Members |
| `/kick <user> [reason]` | Kick a member | Kick Members |
| `/timeout <user> <duration> [reason]` | Timeout a member | Moderate Members |
| `/role add <user> <role>` | Add a role to a member | Manage Roles |
| `/role remove <user> <role>` | Remove a role from a member | Manage Roles |

**Timeout duration format:** `10s`, `5m`, `2h`, `1d`, `7d` (max 28d)

---

## 🛡️ Security & Safety

- All moderation commands enforce **Discord role hierarchy** — you cannot act on users with equal or higher roles
- Bot checks its own role position before attempting any action
- Managed roles (bot/integration roles) cannot be assigned via `/role`
- All commands are guild-only — DM usage is rejected
- Errors are always returned as ephemeral messages to avoid cluttering channels

---

## 📜 License

MIT
