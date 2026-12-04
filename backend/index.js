import mongoose from 'mongoose';
import { createApp } from './app.js';

const { MONGODB_URI, PORT = '3001' } = process.env;

try {
  if (!MONGODB_URI) throw new Error('Set MONGODB_URI in .env.');
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
  const server = createApp().listen(Number(PORT), '127.0.0.1');
  server.on('listening', () => console.log(`Reels app: http://127.0.0.1:${server.address().port}`));
  server.on('error', async (error) => {
    console.error('Unable to listen:', error.code);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
} catch (error) {
  console.error(MONGODB_URI ? `Unable to initialize MongoDB (${error.name}).` : error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
}
