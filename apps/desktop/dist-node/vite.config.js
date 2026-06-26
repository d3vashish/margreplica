import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    server: {
        port: 1421,
        strictPort: false,
    },
    build: {
        target: 'esnext',
        outDir: 'dist',
    },
});
