import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

const buildId =
  process.env.GITHUB_SHA?.slice(0, 12) ||
  new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);

function emitVersionJsonPlugin() {
  return {
    name: 'emit-version-json',
    configureServer(server: { middlewares: { use: (path: string, fn: (req: unknown, res: { setHeader: (k: string, v: string) => void; end: (s: string) => void }) => void) => void } }) {
      server.middlewares.use('/version.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify({ buildId }));
      });
    },
    closeBundle() {
      const outDir = path.resolve(__dirname, 'dist');
      if (fs.existsSync(outDir)) {
        fs.writeFileSync(
          path.join(outDir, 'version.json'),
          JSON.stringify({ buildId, builtAt: new Date().toISOString() }, null, 2)
        );
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), emitVersionJsonPlugin()],
  base: './',
  define: {
    __APP_BUILD_ID__: JSON.stringify(buildId),
  },
});
