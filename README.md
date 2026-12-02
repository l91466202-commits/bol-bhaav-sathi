# Bol Bhaav Sathi

Build a "Smart Shop Price Checker". Include Google Gemini (for smart matching) and ElevenLabs API (for STT and TTS). Keep all API keys secure on the server.

Use Lovable's stack instead of Next.js/Firebase: React + Tailwind, Lovable Cloud for the products table with real-time sync, server functions for the API calls, Gemini via Lovable AI, and ElevenLabs connected securely.

APP STRUCTURE:

1. Route '/' (Worker View):
- Simple UI with a mic button and manual search bar.
- VOICE: Record worker's audio, send to ElevenLabs STT API to get text.
- MATCH: Send text + product list to Gemini. Prompt Gemini to return the exact matching product name, or 'NOT_FOUND'.
- OUTPUT: Fetch price from the database. Use ElevenLabs TTS to speak the result in a natural Hindi/English voice (e.g., "Ladies Suit is 400 rupees"). Display large text on screen.
- Do not use browser Web Speech API.

2. Route '/admin' (Owner View):
- Protected by a simple PIN code (e.g., 1234).
- Form to Add, Edit, and Delete products (Name, Price).
- Save to collection 'products'. Changes must sync in real-time to the Worker view.

Provide the frontend UI and the necessary backend API routes for Gemini and ElevenLabs.

ui professional natural rakho. White and peach green.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a82ed622-c0f8-4fe2-93d8-bc3bd1cc40ce).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
