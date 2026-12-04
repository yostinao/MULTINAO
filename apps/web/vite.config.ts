import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  server: { host: '0.0.0.0', proxy: { '/api': { target: 'http://127.0.0.1:8787', ws: true, changeOrigin: true, configure(proxy) { proxy.on('proxyReq', req => req.setHeader('Origin', 'http://localhost:5173')); proxy.on('proxyReqWs', req => req.setHeader('Origin', 'http://localhost:5173')) } } } },
  plugins: [
    react(),
    tailwindcss(),
  ],
})
