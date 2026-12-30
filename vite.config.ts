import { packageMap } from './scripts/pack-map'
import { defineConfig } from 'vite'
export default defineConfig({
  plugins: [
    {
      name: 'package-city-data',
      apply: 'build',
      async writeBundle({ dir }) {
        await packageMap(dir!)
      },
    },
    {
      name: 'omit-source-plots',
      enforce: 'pre',
      transform(raw, id) {
        // Survey plots are already compiled into the streamed kilometre files.
        if (!id.includes('/blocks/') || !id.endsWith('.json')) return
        const data = JSON.parse(raw)
        if (!data.homes) return
        // Pure street studies cut the base layer during composition. Their
        // resulting outlines are available to the local street prop index.
        if (!data.places?.length) data.masks = []
        delete data.homes
        return { code: JSON.stringify(data), map: null }
      },
    },
  ],
  build: {
    copyPublicDir: false,
    rollupOptions: {
      input: { index: 'index.html', blocks: 'blocks.html' },
      output: {
        manualChunks(id) {
          if (id.includes('/blocks/') && id.endsWith('.json')) return 'placements'
          if (id.endsWith('/src/art.ts')) return 'illustrations'
          if (id.includes('/three/build/three.core.js')) return 'three-core'
          if (id.includes('/three/')) return 'three-renderer'
        },
      },
    },
  },
})
