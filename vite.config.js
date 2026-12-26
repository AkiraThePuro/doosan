// ============================================================================
// CONFIGURAÇÃO DO VITE + MICRO-PLUGIN DE PRECACHE AUTOMÁTICO DO PWA
// [CUIDADO]: base './' garante funcionamento em GitHub Pages, Cloudflare,
// Vercel ou Netlify (inclusive em subpastas) sem quebrar caminhos.
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { defineConfig } from 'vite';

// [LÓGICA]: Injeta automaticamente todos os arquivos emitidos em dist/ e um hash
// de versão no dist/sw.js para garantir 100% offline desde a 1ª visita (zero libs extras).
function pwaPrecachePlugin() {
  return {
    name: 'doosan-pwa-precache',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const files = [];
      function walk(currentDir, relBase = '') {
        for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
          const fullPath = path.join(currentDir, entry.name);
          const relPath = relBase ? `${relBase}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            walk(fullPath, relPath);
          } else if (relPath !== 'sw.js') {
            files.push(`./${relPath}`);
          }
        }
      }

      walk(distDir);
      files.sort();
      const precacheList = ['./', ...files];

      const hash = crypto.createHash('sha256');
      for (const rel of files) {
        const filePath = path.join(distDir, rel.slice(2));
        hash.update(rel);
        hash.update(fs.readFileSync(filePath));
      }
      const version = hash.digest('hex').slice(0, 10);

      let swSource = fs.readFileSync(swPath, 'utf-8');
      swSource = swSource
        .replaceAll('__BUILD_CACHE_VERSION__', version)
        .replace("['__BUILD_PRECACHE_PLACEHOLDER__']", JSON.stringify(precacheList));
      fs.writeFileSync(swPath, swSource, 'utf-8');
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [pwaPrecachePlugin()],
  server: {
    // [EDITE AQUI]: Porta do servidor local. host '0.0.0.0' libera acesso pelo celular no Wi-Fi.
    host: '0.0.0.0',
    port: 5173,
    strictPort: false
  },
  preview: {
    host: '0.0.0.0',
    port: 4173
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false
  }
});
