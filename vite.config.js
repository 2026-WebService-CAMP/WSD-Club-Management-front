import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // 백엔드에 CORS 설정이 없으므로 /api 요청을 프록시로 전달한다.
  // Google 로그인(Spring Security OAuth2) 경로도 같은 주소로 보내 세션 쿠키가 프론트 도메인에 저장되게 한다.
  const target = env.BACKEND_URL || 'http://localhost:8080';
  const paths = ['/api', '/oauth2', '/login/oauth2', '/logout'];
  const proxy = Object.fromEntries(paths.map((path) => [path, { target, changeOrigin: false }]));
  return { plugins: [react()], server: { proxy }, preview: { proxy } };
});
