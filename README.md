# Pritesh Kumar — portfolio

Personal site built with React and Vite.

## Run it

```bash
npm install
npm run dev      # local preview at http://localhost:5173
npm run build    # production build in dist/
```

## Edit content

All text, links, projects, experience and skills live in `src/data.js`.
Photos are in `public/images/`.

The hero figure is `public/images/avatar-cutout.webp` (3D avatar with the background removed).
The RAG section's animations live in `src/lib/ragScenes.js`, one scene per pipeline step.

## Deploy to Vercel

Import the folder as a new project (or point your existing pritesh-kumar project at it).
Vercel detects Vite automatically: build command `npm run build`, output directory `dist`.
