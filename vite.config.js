import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * MPA: cada entrada vira um bundle independente.
 *  - site:   CSS público (o PHP injeta inline no <head> => zero requisição bloqueante)
 *  - editor: app React, carregado SOMENTE para o usuário master logado
 * Novas páginas/recursos entram aqui como novas entradas.
 */
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  base: '/build/',
  build: {
    outDir: 'public/build',
    emptyOutDir: true,
    manifest: true,
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        site: 'frontend/site/site.css',
        editor: 'frontend/editor/main.jsx',
        // questionário de briefing (tela própria, só para o master; estilo Caseart Documents)
        briefing: 'frontend/briefing/main.jsx',
      },
    },
  },
});
