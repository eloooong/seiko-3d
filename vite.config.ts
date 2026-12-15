import { defineConfig } from 'vite'

export default defineConfig({
  root: 'src',
  // GitHub Pages can serve this build under any repository path.
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsDir: 'release',
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/examples/jsm/controls/')) return 'controls'
          if (id.includes('node_modules/three/')) return 'three'
          if (id.includes('node_modules/gsap/')) return 'animation'
        },
      },
    },
  },
})
