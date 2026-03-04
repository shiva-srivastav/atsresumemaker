# ATS Resume Analyzer

An AI-powered ATS resume analyzer built with **React + Vite** and **Google Gemini 2.0 Flash**.

## Features

- 📄 **Upload PDF, DOCX, or TXT** — or paste resume text directly
- 🔍 **Deep ATS Scoring** — 8 sections scored against a 100-point rubric
- 🎯 **JD Keyword Matching** — paste a job description for targeted keyword match %
- 🤖 **ATS Compatibility Check** — tables, columns, special chars, images, fonts
- 🔧 **Prioritized Fixes** — HIGH / MEDIUM / LOW actionable recommendations
- ✨ **AI Resume Generator** — generates a fully ATS-optimized resume with all missing keywords integrated
- ⬇️ **Download / Copy** — export your optimized resume instantly

## Tech Stack

- React 18 + Vite
- Google Gemini 2.0 Flash (`@google/generative-ai`)
- pdfjs-dist (PDF parsing)
- mammoth (DOCX parsing)
- Framer Motion (animations)
- Lucide React (icons)

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd ats-resume-analyzer
npm install
```

### 2. Get Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key (free tier available)

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── App.jsx                  # Root app with tab navigation
├── main.jsx                 # Entry point
├── index.css                # Global styles + CSS variables
├── hooks/
│   └── useATS.js            # Core state management + API orchestration
├── utils/
│   ├── gemini.js            # Gemini API calls + prompts
│   └── fileParser.js        # PDF / DOCX / TXT extraction
└── components/
    ├── ui.jsx               # Reusable UI primitives
    ├── AnalyzePage.jsx      # Upload + paste + analyze
    ├── ResultsPage.jsx      # Score breakdown + fixes + editor
    └── GeneratePage.jsx     # Side-by-side original vs optimized
```

## Accuracy Notes

- Gemini 2.0 Flash is prompted with the exact scoring rubric used by Workday, Greenhouse, Lever, and Taleo
- JSON output is strictly validated and re-parsed if malformed
- PDF text extraction preserves line order using Y-coordinate grouping
- DOCX extraction uses mammoth for clean raw text without formatting artifacts
