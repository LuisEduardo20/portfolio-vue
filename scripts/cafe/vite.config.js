import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
// só para gravar o vídeo da cena: npx vite --config scripts/cafe/vite.config.js
export default defineConfig({ root: fileURLToPath(new URL('../..', import.meta.url)), publicDir: fileURLToPath(new URL('./public', import.meta.url)), cacheDir: '/tmp/vite-cafe', server: { port: 5190, host: '127.0.0.1', hmr: false, watch: null } })
