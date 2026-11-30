import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

import fs from 'fs';
import { connectDB, disconnectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import inviteRoutes from './routes/inviteRoutes.js';
import publicRoutes from './routes/publicRoutes.js';

// Resolve directory paths for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const server = http.createServer(app);

// Enable CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  })
);

// Standard Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    service: 'Travel Itinerary Planner API',
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/invites', inviteRoutes);
app.use('/api/public', publicRoutes);

// Serve static frontend assets in production if built
const clientDist = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Centralized Error Handling
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

// Connect to MongoDB and start HTTP Server
export const startServer = async (customPort) => {
  try {
    await connectDB();
    const listenPort = customPort || PORT;

    return new Promise((resolve) => {
      server.listen(listenPort, () => {
        if (process.env.NODE_ENV !== 'test') {
          console.log(`===============================================`);
          console.log(`  Travel Planner API running on port ${listenPort}  `);
          console.log(`  Health: http://localhost:${listenPort}/api/health `);
          console.log(`===============================================`);
        }
        resolve(server);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown handling (demonstrating Node.js Process & Events)
export const gracefulShutdown = async (signal = 'SIGTERM') => {
  console.log(`\n[SHUTDOWN] Received ${signal}. Closing HTTP server and database...`);
  return new Promise((resolve) => {
    server.close(async () => {
      await disconnectDB();
      console.log('[SHUTDOWN] Server closed gracefully.');
      resolve();
    });
  });
};

process.on('SIGINT', () => gracefulShutdown('SIGINT').then(() => process.exit(0)));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM').then(() => process.exit(0)));

// Only auto-start if not running in test mode
if (process.env.NODE_ENV !== 'test' && (!process.argv[1] || !process.argv[1].includes('testApi.js'))) {
  startServer();
}

export { app, server };
