import { defineConfig } from 'vite';

const repo = 'f1-car-viz';

export default defineConfig({
  base: `/${repo}/`,
  server: { port: 5175, strictPort: true },
  build: { sourcemap: true }
});
