# JP Portfolio

A Vite + React project for local development and Vercel deployment.

The original interactive portfolio is preserved as `public/portfolio/index.html` with its runtime assets in `public/portfolio/assets/`. The React app hosts that document in a full-viewport frame so the original HTML, CSS, canvas effects, scroll animations, responsive layouts, and case-study interactions do not need to be rewritten as part of the setup migration.

## Requirements

- Node.js 20 or newer (Node 22 recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. The first `npm install` also creates `package-lock.json` for reproducible installs.

Do not open `public/portfolio/index.html` directly from your file manager. Use the Vite local server so assets and the React entry point are served through HTTP.

## Production build

```bash
npm run build
npm run preview
```

Vite writes the deployable website to `dist/`. The original portfolio document and its runtime assets are copied into `dist/portfolio/` automatically.

## Deploy to Vercel

Import the GitHub repository into Vercel. The project settings should be:

| Setting | Value |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | `./` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

Vercel detects the configuration from `vercel.json` as well.

## Project layout

```text
jp-portfolio/
├── public/
│   └── portfolio/
│       ├── index.html              # Original portfolio page, preserved
│       └── assets/expertise/       # Runtime CSS, JS, and SVG artwork
├── src/
│   ├── assets/
│   │   ├── fonts/                  # Reserved for local font files
│   │   └── images/                 # Original image/source assets
│   ├── components/
│   │   └── PortfolioFrame.jsx
│   ├── hooks/
│   │   └── usePortfolioFrame.js
│   ├── styles/
│   │   └── index.css
│   ├── App.jsx
│   └── main.jsx
├── archive/                        # Older versions and preview references
├── tools/                          # Existing validation/preview scripts
├── index.html                      # Vite entry point
├── package.json
├── vite.config.js
├── eslint.config.js
├── .gitignore
└── vercel.json
```

## Editing the portfolio

The outer Vite/React app is intentionally small. The portfolio's original interactive document lives at `public/portfolio/index.html`. Its existing inline animation and interaction scripts are kept intact. Runtime assets are stored beside it under `public/portfolio/assets/` so the relative asset paths continue to work.

Original project images are retained under `src/assets/images/` for future editing. Older HTML snapshots and supporting preview files are in `archive/`.
