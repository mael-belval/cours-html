import { defineConfig } from 'astro/config';

// Les URL existantes (/pages/html.html…) sont conservées : un fichier .html par page.
export default defineConfig({
  output: 'static',
  build: { format: 'file' },
  // Toujours des fichiers séparés (mis en cache par le navigateur) plutôt que du JS inline dans chaque page.
  vite: { build: { assetsInlineLimit: 0 } },
});
