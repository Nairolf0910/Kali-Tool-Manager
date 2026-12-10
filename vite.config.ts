import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  // Ermöglicht React-JSX-Transformation und Hot-Module-Replacement.
  plugins: [react()],
  resolve: {
    // Kürzt Importpfade wie "@/session" auf das src-Verzeichnis.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    // Lucide-Icons werden nicht vorab gebündelt, sondern direkt vom Abhängigkeitspaket geladen.
    exclude: ['lucide-react'],
  },
});
