# MangaForge

MangaForge is a React/Vite reader and production workspace for illustrated
graphic novels. It combines a distraction-free vertical comic reader with a
data-driven story library and tools for developing, auditing, and exporting
comic pages.

The default series is **The Seven Blades of Drunken Heaven** (醉天七刃), a
10-volume silkpunk wuxia graphic novel. The project also includes additional
stories such as *The Ashen Throne*, *The Little Menagerie*, *The Brothel at the
End of the World*, *The Library of Borrowed Lives*, and *La mujer que vendía
ayer*.

## What it includes

- A scroll-based reader for volumes, chapters, page art, and scripts.
- Story switching across the included graphic-novel projects.
- A Designer workspace for page prompts, production status, image generation,
  and consistency audits.
- Data-driven character, location, sword, layout, and story definitions.
- Local and optional Gemini/MFLUX/Ollama-backed production endpoints through
  the Express server.
- Static image assets and a GitHub Pages build for the reader experience.

## Run locally

Prerequisite: Node.js.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The reader works without
AI credentials; generation and live vision-audit features require the relevant
local configuration described in [`.env.example`](.env.example).

Useful commands:

```bash
npm run lint       # Type-check the project
npm run build      # Create a production build in dist/
npx vite preview   # Preview the production build locally
```

## Deploy to GitHub Pages

The repository includes an automated workflow at
[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

1. Push the repository to GitHub.
2. In **Settings → Pages**, choose **GitHub Actions** as the source.
3. Push to `main`, or run the workflow manually from the Actions tab.

The Pages build uses relative URLs, copies the data-driven story images into
the deployment artifact, and runs in static-only mode so server-only controls
are not exposed on the public reader page. It works from a GitHub Pages project
subpath without hard-coding the repository name.

## Project layout

```text
src/                 React app, components, story data, and production logic
stories/             Story-specific page scripts and image assets
public/              Shared reference sheets and public assets
server.ts            Express + Vite development/production server
vite.config.ts       Vite configuration and static asset packaging
.github/workflows/   GitHub Pages deployment workflow
```

MangaForge is intended to be both a browsable comic archive and a reusable
workspace for building the next illustrated story.
