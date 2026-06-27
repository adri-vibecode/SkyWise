import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      // Force the ESM build of lottie-react in both dev and prod.
      // Without this, esbuild resolves to the UMD bundle (lottie-react has
      // no 'exports' field), which wraps the default export in an interop
      // object — React receives a plain object instead of a function and
      // throws error #130 ("Element type is invalid: got object").
      'lottie-react': resolve(__dirname, 'node_modules/lottie-react/build/index.es.js'),
    },
  },
  optimizeDeps: {
    include: ['lottie-react', 'lottie-web'],
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 2000,
  },
})
