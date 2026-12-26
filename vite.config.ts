import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Chemins relatifs : le dossier dist/ fonctionne aussi hors de la racine d'un serveur.
  base: './',
  server: { port: 5173 },
  build: {
    target: 'es2022',
    // Phaser pèse environ 1,2 Mo : dans son propre fichier, il reste en cache d'une version du jeu à l'autre.
    chunkSizeWarningLimit: 2000,
    rollupOptions: { output: { manualChunks: { phaser: ['phaser'] } } },
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
