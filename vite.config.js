import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS === 'true' && process.env.VERCEL !== '1' && process.env.UNANA_PAGES === '1' ? '/BeautyShopWeb/' : '/',
});
