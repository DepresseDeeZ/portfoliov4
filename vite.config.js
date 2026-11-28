import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function staticRoutes() {
  let outDir;
  const routes = [
    'homepage',
    'website',
    'website/page',
    'website/page/about',
    'website/page/now',
    'website/page/uses',
    'website/page/links',
  ];

  return {
    name: 'static-routes',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const indexFile = resolve(outDir, 'index.html');
      for (const route of routes) {
        const routeDir = resolve(outDir, route);
        await mkdir(routeDir, { recursive: true });
        await copyFile(indexFile, resolve(routeDir, 'index.html'));
      }
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), staticRoutes()],
});
