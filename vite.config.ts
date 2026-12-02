import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    // Relative URLs allow the built site to work from a GitHub Pages project
    // subpath without knowing the repository name at build time.
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies unbundled story images into dist/ because they are referenced
      // by data strings rather than imported as Vite modules.
      {
        name: 'copy-unbundled-story-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const storyAssets = path.resolve(__dirname, 'stories');
          const distStoryAssets = path.resolve(distDir, 'story-assets');
          if (fs.existsSync(distDir) && fs.existsSync(storyAssets)) {
            fs.cpSync(storyAssets, distStoryAssets, {
              recursive: true,
              force: true,
              filter: (source) => !source.includes(`${path.sep}volumes${path.sep}`),
            });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
