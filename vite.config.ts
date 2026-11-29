import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { handleCloudinarySignRequest } from './api/_lib/cloudinarySign.ts';

function cloudinarySignDevPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'zifora-cloudinary-sign-api',
    configureServer(server) {
      server.middlewares.use('/api/cloudinary-sign', (req, res) => {
        void handleCloudinarySignRequest(req, res, env);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/cloudinary-sign', (req, res) => {
        void handleCloudinarySignRequest(req, res, env);
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), cloudinarySignDevPlugin(env)],
  };
});
