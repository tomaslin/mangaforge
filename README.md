<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# MangaForge

MangaForge is a Vite/React graphic-novel reader and production workspace.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The optional Express server enables image
generation and audit endpoints; the reader itself also works as a static build.

## Publish on GitHub Pages

The repository includes [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).
Push the repository to GitHub, then select **Settings → Pages → GitHub Actions**
as the source. Every push to `main` will type-check, build, and deploy `dist`.

The build uses relative URLs and copies the data-driven story images into the
static artifact, so it works at a GitHub Pages project URL without changing the
repository name in configuration.

For a local production check:

```bash
npm run lint
npm run build
npx vite preview
```
