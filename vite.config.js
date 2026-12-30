import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Minden közzétételnek saját verziószáma van: a futó oldal ebből veszi észre, ha új változat jelent meg
const BUILD = String(Date.now());
const versionFile = () => ({
  name: 'korter-version',
  generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ v: BUILD }) }); },
});

// base: './' → a GitHub Pages bármilyen repónév alatt működik
export default defineConfig({ plugins: [react(), versionFile()], base: './', define: { __BUILD__: JSON.stringify(BUILD) } });
