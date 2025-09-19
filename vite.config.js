import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true
  },
  define: {
    global: 'globalThis'
  },
  resolve: {
    alias: {
      crypto: 'crypto-browserify',
      stream: 'stream-browserify'
    }
  },
  optimizeDeps: {
    include: [
      '@aws-sdk/client-transcribe-streaming',
      '@aws-sdk/credential-providers',
      'crypto-browserify',
      'stream-browserify'
    ]
  }
})
