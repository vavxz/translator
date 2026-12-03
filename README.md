# Deep Translator

Deep Translator is a full-stack, AI-powered multilingual translation web application built with **React**, **Vite**, **Tailwind CSS**, and **Node.js / Express**.

It features a dark navy and violet glassmorphic interface, searchable language selectors, automatic language detection, language swapping, live character counting, translation history, and a secure backend translation service that keeps all API credentials strictly on the server.

## Supported Languages

- **English** (`en`)
- **Telugu** (`te` — తెలుగు)
- **Hindi** (`hi` — हिन्दी)
- **Tamil** (`ta` — தமிழ்)
- **Kannada** (`kn` — ಕನ್ನಡ)
- **Malayalam** (`ml` — മലയാളം)
- **French** (`fr` — Français)
- **Spanish** (`es` — Español)
- **German** (`de` — Deutsch)
- **Japanese** (`ja` — 日本語)

Plus **Auto Detect** (`auto`) for source language identification.

## Project Structure

```text
translatorproject/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   ├── env.js
│       │   └── languages.js
│       ├── middleware/
│       │   └── errorHandler.js
│       ├── routes/
│       │   └── translationRoutes.js
│       ├── services/
│       │   ├── translationService.js
│       │   └── providers/
│       │       ├── geminiProvider.js
│       │       ├── googleTranslateProvider.js
│       │       ├── httpClient.js
│       │       └── openaiProvider.js
│       └── tests/
│           └── translation.test.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── ConfigBanner.jsx
│       │   ├── Footer.jsx
│       │   ├── HistoryDrawer.jsx
│       │   ├── LanguageSelector.jsx
│       │   ├── Navbar.jsx
│       │   ├── SourcePanel.jsx
│       │   ├── TargetPanel.jsx
│       │   └── TranslatorWorkspace.jsx
│       ├── constants/
│       │   └── languages.js
│       ├── hooks/
│       │   ├── useTranslation.js
│       │   └── useTranslationHistory.js
│       └── services/
│           └── api.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Prerequisites

- **Node.js** v20+ (LTS recommended) and **npm**
- An API key for one of the supported translation providers:
  - **Google Gemini API** (`GEMINI_API_KEY`) — recommended, supports all 10 languages and automatic detection
  - **OpenAI or OpenAI-compatible API** (`OPENAI_API_KEY`)
  - **Google Cloud Translation API v2** (`GOOGLE_TRANSLATE_API_KEY`)

## Installation

Install dependencies for the root workspace, backend, and frontend:

```bash
npm run install:all
```

## API Configuration

1. Copy `backend/.env.example` to `backend/.env`:

   ```bash
   cp backend/.env.example backend/.env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

2. Open `backend/.env` and set your chosen API key (for example, `GEMINI_API_KEY`):

   ```env
   PORT=5000
   FRONTEND_ORIGIN=http://localhost:5173
   TRANSLATION_PROVIDER=auto
   GEMINI_API_KEY=your_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

> **Security Note:** Never put API keys in `frontend/` or commit `.env` files to Git. If API credentials are missing, the backend reports `configured: false` and returns HTTP `503 API_CREDENTIALS_MISSING` without producing fake translations, and the UI displays a configuration prompt.

## Running the Application

Start both the Express backend (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

## Testing & Production Build

Run backend unit & API tests:

```bash
npm test
```

Build the frontend for production:

```bash
npm run build
```

## API Endpoints

- `GET /api/health` — Returns backend health, active provider, and credential configuration status (`configured: true | false`).
- `GET /api/languages` — Returns the 10 supported languages.
- `POST /api/translate` — Translates `text` from `sourceLanguage` (`auto` or language code) to `targetLanguage`.
- `POST /api/detect` — Detects the language of `text`.
