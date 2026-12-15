import { defineConfig } from 'vite'

export default defineConfig({
  root: 'src',
  base: '/seiko-srpd55k1/',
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
