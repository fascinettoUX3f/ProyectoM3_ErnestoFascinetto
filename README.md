# Cyberdyne Interface

A retrofuturistic communication terminal inspired by the T-800 from *Terminator 2*. This is the final project for Module 3 of the Henry Fullstack Master.

[Open the live demo](https://cyberdyne-interface.vercel.app/)

## Screenshots

### Home on desktop

![Home on desktop with character cards for T-800, Bob-1, and HAL 9000](docs/screenshots/home-desktop.jpg)

### Chat on mobile

![Bob-1 avatar and conversation on mobile with character tabs](docs/screenshots/chat-mobile.jpg)

## Features

- Navigate between Home, Chat, and About without reloading the page.
- Send a text message and get an in-character reply in English.
- View the conversation while moving between pages. Reloading starts a new conversation.
- See feedback while the chat is waiting for a reply or when a request fails.

## Run locally

Use Node.js 24.15 or later in the 24.x line and npm. From the repository root, install the locked dependencies:

```bash
npm ci
```

Copy the environment template if you have not created `.env.local` yet:

```bash
cp -n .env.example .env.local
```

Set `GEMINI_API_KEY` in `.env.local` to your key from [Google AI Studio](https://aistudio.google.com/apikey). Keep the key in this ignored local file.

```bash
npm run dev:api
```

Follow the Vercel CLI prompts if it asks you to sign in or link the folder to a project. Open the local URL printed in the terminal and select **Chat**. Use `npm run dev` when you only need the Vite frontend.

## Test and build

```bash
npm test
npm run build
```

The Vitest suite covers sending messages, waiting for a reply, blocking duplicate submissions, and handling errors. It uses simulated responses and runs without a Gemini key. Vite writes the production build to `dist/`.

## How it works

The vanilla JavaScript frontend uses the History API for navigation. The chat sends the current message and completed exchanges to the Vercel Function at `/api/chat`. The function sends Gemini the selected character’s instructions along with the conversation, then returns the reply. The Gemini key stays on the server.

For a production deployment, set `GEMINI_API_KEY` in the Vercel project's **Production** environment. The rewrites in `vercel.json` let visitors open `/home`, `/chat`, and `/about` directly.
