import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import blogPlugin from './tools/blog-plugin.ts'
import githubContributions from './tools/github-plugin.ts'
import certificatesPlugin from './tools/certificates-plugin.ts'

export default defineConfig({
  plugins: [react(), blogPlugin(), certificatesPlugin(), githubContributions('Mario-sh')],
  build: {
    rolldownOptions: {
      // L'optimisation des photos du blog et l'aperçu des certificats (sharp, pdf.js) prennent quelques secondes : c'est attendu.
      checks: { pluginTimings: false },
    },
  },
})
