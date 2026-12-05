// @ts-check

import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Solo se compila el estilo: la aplicación no tiene js en el cliente, las páginas las renderiza el motor de plantillas en el servidor.
// El nombre del archivo es fijo porque la plantilla lo llama main.css.
export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: 'assets/css/source.css',
      output: { assetFileNames: 'main.css' },
    },
  },
});
