import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // 백엔드에 CORS 설정이 없으므로 /api 요청을 프록시로 전달한다.
  const proxy = { '/api': { target: env.BACKEND_URL || 'http://localhost:8080', changeOrigin: false } };
  return { plugins: [react()], server: { proxy }, preview: { proxy } };
});
