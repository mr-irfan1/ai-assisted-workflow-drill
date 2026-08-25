import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // In test mode, force the automatic JSX runtime so Vitest's transform of
  // .jsx files doesn't require a React import. During `vite build`,
  // @vitejs/plugin-react (Oxc) already handles JSX, so setting it there would
  // just be ignored with a warning.
  ...(mode === 'test' ? { esbuild: { jsx: 'automatic' } } : {}),
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    css: true,
  },
}))
