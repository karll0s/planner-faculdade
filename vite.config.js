import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// O build de produção é publicado no GitHub Pages em
// https://karll0s.github.io/planner-faculdade/, por isso os assets
// precisam do prefixo do repositório. Em desenvolvimento (npm run dev)
// a base continua sendo a raiz.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/planner-faculdade/' : '/',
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
