import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer = null;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (uri) {
    try {
      console.log(`[DB] Attempting connection to MongoDB at: ${uri.replace(/\/\/[^@]*@/, '//***:***@')}`);
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000,
      });
      console.log('[DB] Successfully connected to MongoDB.');
      return;
    } catch (err) {
      console.warn(`[DB] Could not connect to configured MONGODB_URI: ${err.message}`);
      console.log('[DB] Falling back to embedded MongoMemoryServer for a seamless local development experience...');
    }
  }

  // Fallback to in-memory MongoDB
  try {
    mongoMemoryServer = await MongoMemoryServer.create();
    const memoryUri = mongoMemoryServer.getUri();
    await mongoose.connect(memoryUri);
    console.log(`[DB] Connected to embedded in-memory MongoDB at: ${memoryUri}`);
  } catch (error) {
    console.error('[DB] Fatal error connecting to database:', error);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
    console.log('[DB] Disconnected from database.');
  } catch (err) {
    console.error('[DB] Error during disconnection:', err);
  }
};
