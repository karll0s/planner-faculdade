import process from 'node:process'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// O build de produção é publicado no GitHub Pages em
// https://karll0s.github.io/planner-universitario/, por isso os assets
// precisam do prefixo do repositório. Em desenvolvimento (npm run dev)
// a base continua sendo a raiz. No app Android (Capacitor, origem
// https://localhost) os assets também ficam na raiz: é o build com
// CAPACITOR=1 (npm run build:android). O BrowserRouter usa
// import.meta.env.BASE_URL como basename, então acompanha os dois casos.
const isCapacitorBuild = process.env.CAPACITOR === '1'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' && !isCapacitorBuild ? '/planner-universitario/' : '/',
  build: {
    rolldownOptions: {
      output: {
        // Separa as bibliotecas grandes do código do app:
        // o navegador reaproveita o cache delas entre deploys.
        codeSplitting: {
          groups: [
            {
              name: 'firebase',
              test: /node_modules[\\/](@firebase|firebase)[\\/]/,
            },
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
            },
          ],
        },
      },
    },
  },
}))
