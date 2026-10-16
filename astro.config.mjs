import { defineConfig } from 'astro/config';

// Les URL existantes (/pages/html.html…) sont conservées : un fichier .html par page.
export default defineConfig({
  output: 'static',
  build: { format: 'file' },
});
