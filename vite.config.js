import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function homepageRoute() {
  let outDir;

  return {
    name: 'homepage-route',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const homepageDir = resolve(outDir, 'homepage');
      await mkdir(homepageDir, { recursive: true });
      await copyFile(
        resolve(outDir, 'index.html'),
        resolve(homepageDir, 'index.html'),
      );
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), homepageRoute()],
});
