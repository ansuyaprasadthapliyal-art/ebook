import { defineConfig } from 'vite';
import { resolve } from 'path';
import dotenv from 'dotenv';
import { createRazorpayOrder, verifyRazorpaySignature } from './api/razorpay-service.js';

dotenv.config();

function razorpayDevApiPlugin() {
  return {
    name: 'razorpay-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url === '/api/create-order' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => { body += chunk; });
          req.on('end', async () => {
            try {
              const data = body ? JSON.parse(body) : {};
              const result = await createRazorpayOrder(data);
              res.setHeader('Content-Type', 'application/json');
              res.writeHead(200);
              res.end(JSON.stringify(result));
            } catch (err) {
              res.setHeader('Content-Type', 'application/json');
              res.writeHead(err.statusCode || 500);
              res.end(JSON.stringify({ error: err.name || 'Error', message: err.message }));
            }
          });
          return;
        }

        if (req.url === '/api/verify-payment' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => { body += chunk; });
          req.on('end', () => {
            try {
              const data = body ? JSON.parse(body) : {};
              const result = verifyRazorpaySignature(data);
              res.setHeader('Content-Type', 'application/json');
              res.writeHead(result.statusCode || 200);
              res.end(JSON.stringify(result));
            } catch (err) {
              res.setHeader('Content-Type', 'application/json');
              res.writeHead(500);
              res.end(JSON.stringify({ error: err.name || 'Error', message: err.message }));
            }
          });
          return;
        }

        if (req.url === '/api/admin/login' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => { body += chunk; });
          req.on('end', () => {
            try {
              const data = body ? JSON.parse(body) : {};
              const inputKey = (data.key || '').trim();
              const inputId = (data.identifier || '').trim();
              const MASTER_KEY = 'meenakshiji@shivam75051864191355141111989109';
              const MASTER_ID = 'shivam@meenakshi1355141111989109';

              if (inputKey === MASTER_KEY || inputKey === MASTER_ID || inputId === MASTER_ID) {
                res.setHeader('Content-Type', 'application/json');
                res.writeHead(200);
                res.end(JSON.stringify({
                  success: true,
                  token: 'dev_token_' + Date.now(),
                  role: 'SUPER_ADMIN',
                  identifier: 'Master Administrator'
                }));
              } else {
                res.setHeader('Content-Type', 'application/json');
                res.writeHead(401);
                res.end(JSON.stringify({ success: false, message: 'Invalid Master Security Key.' }));
              }
            } catch (err) {
              res.setHeader('Content-Type', 'application/json');
              res.writeHead(500);
              res.end(JSON.stringify({ error: err.name || 'Error', message: err.message }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [razorpayDevApiPlugin()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    minify: 'esbuild',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        browse: resolve(__dirname, 'browse.html'),
        book: resolve(__dirname, 'book.html'),
        categories: resolve(__dirname, 'categories.html'),
        profile: resolve(__dirname, 'profile.html'),
        about: resolve(__dirname, 'about.html'),
        contact: resolve(__dirname, 'contact.html'),
        verify_otp: resolve(__dirname, 'verify-otp.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (id.includes('node_modules/@supabase')) {
            return 'vendor-supabase';
          }
        }
      }
    },
  },
  server: {
    port: 3000,
    open: false,
  },
});
