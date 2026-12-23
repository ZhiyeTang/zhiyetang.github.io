import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'github-pages-routes',
      enforce: 'post',
      generateBundle(_, bundle) {
        // GitHub Pages needs a physical index for each direct visit or refresh.
        const home = bundle['index.html']
        if (home?.type !== 'asset') this.error('Missing homepage HTML')
        for (const route of ['about', 'experience', 'research', 'research/archive', 'life', 'essay', 'contact']) {
          this.emitFile({ type: 'asset', fileName: `${route}/index.html`, source: home.source })
        }
      },
    },
  ],
  base: '/',
  server: {
    host: '0.0.0.0',
    allowedHosts: ['terminal.local'],
  },
})
