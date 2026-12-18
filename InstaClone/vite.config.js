import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  publicDir: 'public',
server: {
  hmr: {
    overlay: true,
  },
  proxy: {
    '/api': {
      target: 'http://localhost:8081',
      changeOrigin: true,
      secure: false,
    },
    '/oauth2': {
      target: 'http://localhost:8081',
      changeOrigin: true,
      secure: false,
    },
    '/login/oauth2': {
      target: 'http://localhost:8081',
      changeOrigin: true,
      secure: false,
    },
  },
},
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]build[\\/]three\.core/,
              priority: 25,
            },
            {
              name: 'three',
              test: /node_modules[\\/]three[\\/]/,
              priority: 20,
            },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              priority: 15,
            },
            {
              name: 'axios',
              test: /node_modules[\\/]axios[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})
