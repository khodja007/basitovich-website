# Basitovich — Netlify deploy

## 1. Publish on Netlify

This version uses a Netlify Function for Telegram bookings. Do not use Netlify Drop drag-and-drop for the function-enabled deployment.

1. Create a private or public repository on GitHub and upload the contents of this folder (the `index.html`, `styles.css`, `script.js`, `netlify.toml`, and `netlify/` folder must be at the repository root).
2. In Netlify choose **Add new site → Import an existing project**, connect GitHub, and select this repository.
3. Build command: leave empty. Publish directory: `.`. Netlify reads `netlify.toml` and deploys `netlify/functions/bookings.js`.
4. In Netlify open **Site configuration → Environment variables** and add:
   - `TELEGRAM_BOT_TOKEN` = your full BotFather token
   - `TELEGRAM_CHAT_ID` = `-1005847035837`
5. Trigger a new deploy after adding the variables.
6. Open the Netlify site URL and test a booking.

**Never upload `.env` or expose the bot token in `script.js` or HTML.** The `.env` file is only for local development and is ignored by Git.

## 2. Run locally

Install Node.js 18 or newer, create `.env` from `.env.example`, add your token, then run:

```bash
npm start
```

Open http://localhost:3000. The local `server.js` also accepts the same `/.netlify/functions/bookings` URL, so the browser code works locally with `npm start` too.

## Telegram

The bot must be an administrator of the private channel and have permission to post messages.
