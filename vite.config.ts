import { defineConfig } from 'vite'

export default defineConfig({
  base: '/seiko-srpd55k1/',
  build: {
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
