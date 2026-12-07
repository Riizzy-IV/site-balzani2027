import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import cms from './cms/vite-plugin-cms.js'

const page = (p) => fileURLToPath(new URL(p, import.meta.url))

// Site multipágina: cada página tem seu index.html (funciona em qualquer hospedagem estática)
export default defineConfig({
  plugins: [react(), cms()],
  build: {
    rollupOptions: {
      input: {
        main: page('./index.html'),
        sobre: page('./sobre/index.html'),
        servicos: page('./servicos/index.html'),
        'formula-vertice': page('./servicos/formula-vertice/index.html'),
        'formula-vte': page('./servicos/formula-vte/index.html'),
        cases: page('./cases/index.html'),
        clientes: page('./clientes/index.html'),
        'case-helena-bay': page('./cases/helena-bay/index.html'),
        'case-leman-view': page('./cases/leman-view/index.html'),
        'case-madri': page('./cases/madri/index.html'),
        'case-edificio-central': page('./cases/edificio-central/index.html'),
        'case-recanto': page('./cases/recanto-do-tatuamunha/index.html'),
        'case-vale-das-montanhas': page('./cases/vale-das-montanhas/index.html'),
      },
    },
  },
})
