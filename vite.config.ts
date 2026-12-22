import { defineConfig, loadEnv, type Connect } from 'vite';
import react from '@vitejs/plugin-react';

const health: Connect.NextHandleFunction = (_request, response) => {
  response.setHeader('Content-Type', 'text/plain');
  response.end('ok');
};

export default defineConfig(({ mode }) => {
  const { API_GATEWAY } = loadEnv(mode, process.cwd(), 'API_');
  return {
    plugins: [
      react(),
      {
        name: 'metaquery-health',
        configureServer(server) {
          server.middlewares.use('/health', health);
        },
        configurePreviewServer(server) {
          server.middlewares.use('/health', health);
        },
      },
    ],
    server: {
      proxy: API_GATEWAY
        ? { '/api/query/': { target: API_GATEWAY, changeOrigin: true } }
        : undefined,
    },
  };
});
