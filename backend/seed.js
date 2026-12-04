import mongoose from 'mongoose';
import { Reel } from './models/reel.js';

const demos = [
  { _id: '650000000000000000000001', title: 'Phổ màu', videoUrl: '/clips/spectrum.mp4' },
  { _id: '650000000000000000000002', title: 'Nhịp sáng', videoUrl: '/clips/pulse.mp4' },
  { _id: '650000000000000000000003', title: 'Giao thoa', videoUrl: '/clips/waves.mp4' },
];

try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
  await Reel.bulkWrite(demos.map(({ _id, ...fields }) => ({
    updateOne: {
      filter: { _id },
      update: { $setOnInsert: { ...fields, fps: 60, endorsements: 0, createdAt: new Date(), updatedAt: new Date() } },
      upsert: true,
      timestamps: false,
    },
  })));
  console.log('Loaded three demo reels.');
} finally {
  await mongoose.disconnect();
}
