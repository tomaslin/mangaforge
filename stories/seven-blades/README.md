# stories/seven-blades/ — migration target (do not move files yet)

The Seven Blades of Drunken Heaven (醉天七刃) is the project's first
story. Its live data still sits in the legacy location:

- `src/data/bible.ts`
- `src/data/volumes/vol01.ts` … `vol10.ts`
- `src/assets/images/`

It stays there while the Vols III–VI generation run (104 pages) finishes.
Moving it mid-run would break the app's imports and the in-flight volume
edits.

**Migration (after the current run completes):** move the bible, the ten
volume files, and the images into this directory (`stories/seven-blades/`
with `BIBLE.md`, `volumes/`, `assets/images/`), and add a story switcher
to the app (`src/data/stories.ts` registry + import updates). See
`stories/REGISTRY.md`.
