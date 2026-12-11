# JP Portfolio

A static HTML portfolio prepared for deployment on Vercel.

## Project structure

- `index.html`: live homepage. This is the newest supplied portfolio version, originally named `index_orbital_updated.html`.
- `assets/`: runtime assets loaded by the portfolio. Keep these paths and filenames in sync with the HTML.
- `source-media/`: original full-resolution artwork and reference images. These are kept in GitHub but excluded from Vercel deployment because the live page already contains its optimized display imagery.
- `tools/`: development and artwork-generation scripts. These are kept in GitHub but excluded from Vercel deployment.
- `reference/`: previous HTML snapshots and previews, kept for reference and excluded from Vercel deployment.
- `vercel.json`: minimal static-site configuration.

## Deploy to Vercel

1. Push the contents of this folder to the root of your GitHub repository.
2. In Vercel, import that GitHub repository.
3. Set **Framework Preset** to **Other**.
4. Set **Root Directory** to the repository root.
5. Leave **Build Command**, **Output Directory**, and **Install Command** empty. This portfolio is plain HTML, CSS, JavaScript, and static assets. It does not need a build step or `npm install`.
6. Deploy.

The live entry point is `/index.html`, which Vercel also serves at `/`.

## Local preview

From this folder, run a local static server, for example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Important

Do not move or rename the files inside `assets/expertise/` unless you also update their references in `index.html`. The creative-process animation and other interactive behavior are contained in the deployed HTML and its existing supporting assets.
