import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' → a GitHub Pages bármilyen repónév alatt működik
export default defineConfig({ plugins: [react()], base: './' });
