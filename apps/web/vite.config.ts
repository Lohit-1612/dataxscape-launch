import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { resolveCloudinaryConfig, uploadToCloudinary } from './api/_lib/cloudinary/cloudinary';
import { getSiteDataFromDb, resolveMongoUri, saveSiteDataToDb } from './api/_lib/database/mongodb';

function backendApiPlugin(): Plugin {
  const sseClients = new Set<any>();
  let authoritativeIsRunning = false;
  let authoritativeHasStarted = false;
  let authoritativeRemainingSeconds = 41 * 86400 + 21 * 3600 + 20 * 60 + 47;
  let authoritativeTargetEpoch = 0;
  let authoritativeTargetDate = '';

  function readSiteData(): any {
    try {
      const filePath = path.resolve(__dirname, 'public/site-data.json');
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
      }
    } catch (e) {
      console.warn('Error reading site-data.json:', e);
    }
    return null;
  }

  function writeSiteData(data: any): boolean {
    try {
      const filePath = path.resolve(__dirname, 'public/site-data.json');
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      return true;
    } catch (e) {
      console.error('Error writing site-data.json:', e);
      return false;
    }
  }

  function broadcastCountdown(payload: any) {
    const data = `data: ${JSON.stringify(payload)}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(data);
      } catch {
        sseClients.delete(client);
      }
    }
  }

  function getCurrentRemainingSeconds(): number {
    if (!authoritativeIsRunning) {
      return authoritativeRemainingSeconds;
    }
    const left = Math.max(0, Math.ceil((authoritativeTargetEpoch - Date.now()) / 1000));
    authoritativeRemainingSeconds = left;
    return left;
  }

  try {
    const initData = readSiteData();
    if (initData?.countdown) {
      authoritativeIsRunning = Boolean(initData.countdown.isRunning);
      authoritativeHasStarted = Boolean(initData.countdown.hasStarted);
      if (typeof initData.countdown.targetDate === 'string' && initData.countdown.targetDate) {
        authoritativeTargetDate = initData.countdown.targetDate;
      }
      const parsedDateEpoch = authoritativeTargetDate ? new Date(authoritativeTargetDate).getTime() : NaN;
      if (!isNaN(parsedDateEpoch) && initData.countdown.isLive !== false) {
        authoritativeTargetEpoch = parsedDateEpoch;
        authoritativeRemainingSeconds = Math.max(0, Math.ceil((authoritativeTargetEpoch - Date.now()) / 1000));
      } else if (typeof initData.countdown.targetEpoch === 'number' && initData.countdown.targetEpoch > Date.now()) {
        authoritativeTargetEpoch = initData.countdown.targetEpoch;
        authoritativeRemainingSeconds = Math.max(0, Math.ceil((authoritativeTargetEpoch - Date.now()) / 1000));
      } else if (typeof initData.countdown.remainingSeconds === 'number' && initData.countdown.remainingSeconds > 0) {
        authoritativeRemainingSeconds = initData.countdown.remainingSeconds;
        if (authoritativeIsRunning) {
          authoritativeTargetEpoch = Date.now() + authoritativeRemainingSeconds * 1000;
        }
      } else if (initData.countdown.staticDays !== undefined) {
        authoritativeRemainingSeconds =
          initData.countdown.staticDays * 86400 +
          initData.countdown.staticHours * 3600 +
          initData.countdown.staticMinutes * 60 +
          (initData.countdown.staticSeconds || 0);
        if (authoritativeIsRunning) {
          authoritativeTargetEpoch = Date.now() + authoritativeRemainingSeconds * 1000;
        }
      }
    }
  } catch (e) {
    console.warn('Init read error:', e);
  }

  return {
    name: 'backend-api-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/api/health' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ status: 'ok', service: 'dataxscape-web', timestamp: Date.now() }));
          return;
        }

        if (req.url === '/api/countdown/events' && req.method === 'GET') {
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'Access-Control-Allow-Origin': '*',
          });

          const currentSecs = getCurrentRemainingSeconds();
          res.write(
            `data: ${JSON.stringify({
              type: 'INIT',
              isRunning: authoritativeIsRunning,
              hasStarted: authoritativeHasStarted,
              remainingSeconds: currentSecs,
              targetEpoch: authoritativeTargetEpoch,
              ...(authoritativeTargetDate ? { targetDate: authoritativeTargetDate } : {}),
              serverTime: Date.now(),
            })}\n\n`
          );
          sseClients.add(res);
          req.on('close', () => sseClients.delete(res));
          return;
        }

        if (req.url === '/api/countdown/start' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => (body += chunk));
          req.on('end', () => {
            let parsedBody: any = {};
            try {
              if (body) parsedBody = JSON.parse(body);
            } catch {}

            let startFrom = getCurrentRemainingSeconds();
            let targetEpoch = 0;

            if (typeof parsedBody?.targetDate === 'string' && parsedBody.targetDate) {
              authoritativeTargetDate = parsedBody.targetDate;
              const t = new Date(parsedBody.targetDate).getTime();
              if (!isNaN(t)) {
                targetEpoch = t;
                startFrom = Math.max(0, Math.ceil((t - Date.now()) / 1000));
              }
            }
            if (!targetEpoch && typeof parsedBody?.targetEpoch === 'number' && parsedBody.targetEpoch > 0) {
              targetEpoch = parsedBody.targetEpoch;
              startFrom = Math.max(0, Math.ceil((targetEpoch - Date.now()) / 1000));
            }
            if (!targetEpoch && typeof parsedBody?.remainingSeconds === 'number' && parsedBody.remainingSeconds >= 0) {
              startFrom = Math.round(parsedBody.remainingSeconds);
              targetEpoch = Date.now() + startFrom * 1000;
            }
            if (!targetEpoch) {
              if (startFrom <= 0) {
                startFrom = 41 * 86400 + 21 * 3600 + 20 * 60 + 47;
              }
              targetEpoch = Date.now() + startFrom * 1000;
            }

            authoritativeHasStarted = true;
            authoritativeRemainingSeconds = startFrom;
            authoritativeTargetEpoch = targetEpoch;
            authoritativeIsRunning = true;

            const currentData = readSiteData() || {};
            if (!currentData.countdown) currentData.countdown = {};
            currentData.countdown.isRunning = true;
            currentData.countdown.hasStarted = true;
            currentData.countdown.remainingSeconds = startFrom;
            currentData.countdown.targetEpoch = authoritativeTargetEpoch;
            if (authoritativeTargetDate) {
              currentData.countdown.targetDate = authoritativeTargetDate;
            }
            currentData.countdown.updatedAt = Date.now();
            writeSiteData(currentData);

            const env = loadEnv('development', process.cwd(), '');
            if (resolveMongoUri(env)) {
              saveSiteDataToDb(currentData, env).catch((err) => {
                console.warn('MongoDB startCountdown sync note:', err);
              });
            }

            broadcastCountdown({
              type: 'START',
              isRunning: true,
              hasStarted: true,
              animateBirth: true,
              skipStageIntro: Boolean(parsedBody?.skipStageIntro),
              remainingSeconds: startFrom,
              targetEpoch: authoritativeTargetEpoch,
              ...(authoritativeTargetDate ? { targetDate: authoritativeTargetDate } : {}),
              serverTime: Date.now(),
            });

            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.end(
              JSON.stringify({
                success: true,
                isRunning: true,
                hasStarted: true,
                animateBirth: true,
                remainingSeconds: startFrom,
                targetEpoch: authoritativeTargetEpoch,
                ...(authoritativeTargetDate ? { targetDate: authoritativeTargetDate } : {}),
                serverTime: Date.now(),
              })
            );
          });
          return;
        }

        if (req.url === '/api/countdown/stop' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => (body += chunk));
          req.on('end', () => {
            let clientRemaining: number | null = null;
            try {
              if (body) {
                const parsed = JSON.parse(body);
                if (typeof parsed.remainingSeconds === 'number' && parsed.remainingSeconds >= 0) {
                  clientRemaining = Math.round(parsed.remainingSeconds);
                }
              }
            } catch {}

            const pausedAt = clientRemaining !== null ? clientRemaining : getCurrentRemainingSeconds();
            authoritativeRemainingSeconds = pausedAt;
            authoritativeIsRunning = false;
            authoritativeTargetEpoch = 0;

            const currentData = readSiteData() || {};
            if (!currentData.countdown) currentData.countdown = {};
            currentData.countdown.isRunning = false;
            currentData.countdown.hasStarted = true;
            currentData.countdown.remainingSeconds = pausedAt;
            currentData.countdown.targetEpoch = 0;
            currentData.countdown.staticDays = Math.floor(pausedAt / 86400);
            currentData.countdown.staticHours = Math.floor((pausedAt % 86400) / 3600);
            currentData.countdown.staticMinutes = Math.floor((pausedAt % 3600) / 60);
            currentData.countdown.staticSeconds = pausedAt % 60;
            currentData.countdown.updatedAt = Date.now();
            writeSiteData(currentData);

            const env = loadEnv('development', process.cwd(), '');
            if (resolveMongoUri(env)) {
              saveSiteDataToDb(currentData, env).catch((err) => {
                console.warn('MongoDB stopCountdown sync note:', err);
              });
            }

            broadcastCountdown({
              type: 'STOP',
              isRunning: false,
              hasStarted: true,
              remainingSeconds: pausedAt,
              targetEpoch: 0,
              serverTime: Date.now(),
            });

            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.end(
              JSON.stringify({
                success: true,
                isRunning: false,
                hasStarted: true,
                remainingSeconds: pausedAt,
                targetEpoch: 0,
                serverTime: Date.now(),
              })
            );
          });
          return;
        }

        if (req.url === '/api/countdown/rearm' && req.method === 'POST') {
          authoritativeHasStarted = false;
          authoritativeIsRunning = false;
          authoritativeTargetEpoch = 0;

          const currentData = readSiteData() || {};
          if (!currentData.countdown) currentData.countdown = {};
          currentData.countdown.isRunning = false;
          currentData.countdown.hasStarted = false;
          currentData.countdown.targetEpoch = 0;
          currentData.countdown.updatedAt = Date.now();
          writeSiteData(currentData);

          const env = loadEnv('development', process.cwd(), '');
          if (resolveMongoUri(env)) {
            saveSiteDataToDb(currentData, env).catch((err) => {
              console.warn('MongoDB rearmCountdown sync note:', err);
            });
          }

          broadcastCountdown({
            type: 'REARM',
            isRunning: false,
            hasStarted: false,
            remainingSeconds: authoritativeRemainingSeconds,
            targetEpoch: 0,
            serverTime: Date.now(),
          });

          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.end(JSON.stringify({ success: true, isRunning: false, hasStarted: false }));
          return;
        }

        if (req.url === '/api/countdown/status' && req.method === 'GET') {
          const currentSecs = getCurrentRemainingSeconds();
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.end(
            JSON.stringify({
              isRunning: authoritativeIsRunning,
              hasStarted: authoritativeHasStarted,
              remainingSeconds: currentSecs,
              targetEpoch: authoritativeTargetEpoch,
              ...(authoritativeTargetDate ? { targetDate: authoritativeTargetDate } : {}),
              serverTime: Date.now(),
              countdown: {
                isRunning: authoritativeIsRunning,
                hasStarted: authoritativeHasStarted,
                remainingSeconds: currentSecs,
                targetEpoch: authoritativeTargetEpoch,
                ...(authoritativeTargetDate ? { targetDate: authoritativeTargetDate } : {}),
              },
            })
          );
          return;
        }

        if (req.url?.startsWith('/api/site-data') && !req.url.startsWith('/api/site-data/save') && req.method === 'GET') {
          (async () => {
            try {
              const env = loadEnv('development', process.cwd(), '');
              const localData = readSiteData();
              if (resolveMongoUri(env)) {
                const dbData = await getSiteDataFromDb(env);
                if (dbData) {
                  const dbUpdatedAt = Number(dbData?.countdown?.updatedAt || 0);
                  const localUpdatedAt = Number(localData?.countdown?.updatedAt || 0);
                  const chosen = localUpdatedAt > dbUpdatedAt && localData ? localData : dbData;
                  res.setHeader('Content-Type', 'application/json');
                  res.setHeader('Cache-Control', 'no-store');
                  res.end(JSON.stringify(chosen));
                  return;
                }
              }

              if (localData) {
                if (resolveMongoUri(env)) {
                  saveSiteDataToDb(localData, env).catch((err) => {
                    console.warn('MongoDB initial seed note:', err);
                  });
                }
                res.setHeader('Content-Type', 'application/json');
                res.setHeader('Cache-Control', 'no-store');
                res.end(JSON.stringify(localData));
                return;
              }

              res.statusCode = 404;
              res.end(JSON.stringify({ error: 'Site data not found' }));
            } catch (err) {
              console.error('Error reading site data:', err);
              const fallback = readSiteData();
              if (fallback) {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(fallback));
                return;
              }
              res.statusCode = 500;
              res.end(JSON.stringify({ error: String(err) }));
            }
          })();
          return;
        }

        if ((req.url === '/api/site-data/save' || req.url === '/api/save-site-data') && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => (body += chunk));
          req.on('end', async () => {
            try {
              const filePath = path.resolve(__dirname, 'public/site-data.json');
              const parsed = JSON.parse(body);
              if (parsed && parsed.countdown) {
                if (parsed.countdown.targetDate) {
                  authoritativeTargetDate = parsed.countdown.targetDate;
                  const targetMs = new Date(parsed.countdown.targetDate).getTime();
                  if (!isNaN(targetMs)) {
                    const diffSecs = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
                    authoritativeTargetEpoch = targetMs;
                    authoritativeRemainingSeconds = diffSecs;
                    parsed.countdown.targetEpoch = authoritativeTargetEpoch;
                    parsed.countdown.remainingSeconds = authoritativeRemainingSeconds;
                    parsed.countdown.staticDays = Math.floor(diffSecs / 86400);
                    parsed.countdown.staticHours = Math.floor((diffSecs % 86400) / 3600);
                    parsed.countdown.staticMinutes = Math.floor((diffSecs % 3600) / 60);
                    parsed.countdown.staticSeconds = diffSecs % 60;
                  }
                } else if (typeof parsed.countdown.remainingSeconds === 'number') {
                  authoritativeRemainingSeconds = parsed.countdown.remainingSeconds;
                  if (typeof parsed.countdown.targetEpoch === 'number') {
                    authoritativeTargetEpoch = parsed.countdown.targetEpoch;
                  }
                }
                if (typeof parsed.countdown.isRunning === 'boolean') {
                  authoritativeIsRunning = parsed.countdown.isRunning;
                }
                if (!parsed.countdown.updatedAt) {
                  parsed.countdown.updatedAt = Date.now();
                }
              }
              fs.writeFileSync(filePath, JSON.stringify(parsed, null, 2), 'utf8');

              const env = loadEnv('development', process.cwd(), '');
              let savedToMongo = false;
              if (resolveMongoUri(env)) {
                try {
                  savedToMongo = await saveSiteDataToDb(parsed, env);
                } catch (mongoErr) {
                  console.warn('MongoDB save note:', mongoErr);
                }
              }

              broadcastCountdown({
                type: authoritativeIsRunning ? 'START' : 'STOP',
                isRunning: authoritativeIsRunning,
                hasStarted: authoritativeHasStarted,
                remainingSeconds: authoritativeRemainingSeconds,
                targetEpoch: authoritativeTargetEpoch,
                targetDate: parsed?.countdown?.targetDate,
                serverTime: Date.now(),
              });
              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({
                  success: true,
                  storage: savedToMongo ? 'mongodb+disk' : 'disk',
                  message: savedToMongo
                    ? 'Saved to MongoDB Atlas and disk successfully'
                    : 'Saved to disk successfully',
                })
              );
            } catch (err) {
              console.error('Error saving site data:', err);
              res.statusCode = 500;
              res.end(JSON.stringify({ error: String(err) }));
            }
          });
          return;
        }

        if ((req.url === '/api/uploads/photo' || req.url === '/api/upload-photo') && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => (body += chunk));
          req.on('end', async () => {
            try {
              const { dataUrl, filename, folder } = JSON.parse(body);
              if (!dataUrl) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'No dataUrl provided' }));
                return;
              }

              const matches = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
              if (!matches || matches.length !== 3) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Invalid base64 DataURL' }));
                return;
              }

              const env = loadEnv('development', process.cwd(), '');
              if (resolveCloudinaryConfig(env)) {
                const uploaded = await uploadToCloudinary({ dataUrl, filename, folder, env });
                res.setHeader('Content-Type', 'application/json');
                res.end(
                  JSON.stringify({
                    success: true,
                    url: uploaded.url,
                    publicId: uploaded.publicId,
                    storage: 'cloudinary',
                  })
                );
                return;
              }

              const buffer = Buffer.from(matches[2], 'base64');
              const sanitizedName = (filename || 'photo.jpg').replace(/[^a-zA-Z0-9.-]/g, '_');
              const uniqueFileName = `custom-${Date.now()}-${sanitizedName}`;
              const targetFolder =
                folder === 'about'
                  ? 'about'
                  : folder === 'sponsors'
                  ? 'sponsors'
                  : folder === 'team'
                  ? 'team'
                  : 'gallery';
              const outDir = path.resolve(__dirname, 'public/assets/images', targetFolder);
              if (!fs.existsSync(outDir)) {
                fs.mkdirSync(outDir, { recursive: true });
              }
              const outPath = path.join(outDir, uniqueFileName);
              fs.writeFileSync(outPath, buffer);

              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({
                  success: true,
                  url: `/assets/images/${targetFolder}/${uniqueFileName}`,
                  storage: 'local',
                })
              );
            } catch (err) {
              console.error('Error saving uploaded photo:', err);
              res.statusCode = 500;
              res.end(JSON.stringify({ error: String(err) }));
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
  plugins: [react(), backendApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@dataxscape/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
      '@dataxscape/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
    },
  },
  server: {
    host: true,
    port: 3000,
    open: true,
  },
  build: {
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[hash].js',
        chunkFileNames: 'assets/[hash].js',
        assetFileNames: 'assets/[hash][extname]',
        manualChunks: {
          'v-react': ['react', 'react-dom'],
          'v-motion': ['framer-motion'],
          'v-icons': ['lucide-react'],
          'v-three': ['three'],
          'v-gsap': ['gsap'],
          'v-mqtt': ['mqtt'],
          'v-lottie': ['@lottiefiles/dotlottie-react', '@lottiefiles/dotlottie-web'],
        },
      },
    },
  },
  esbuild: {
    drop: ['console', 'debugger'],
    legalComments: 'none',
  },
});
