import mongoose from 'mongoose';
import { Reel } from './models/reel.js';

try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
  const legacy = { likes: { $exists: true }, endorsements: { $exists: false } };
  const valid = {
    ...legacy,
    $expr: {
      $regexMatch: {
        input: { $cond: [{ $eq: [{ $type: '$likes' }, 'string'] }, { $trim: { input: '$likes' } }, ''] },
        regex: '^[0-9]{1,15}$',
      },
    },
  };

  const { modifiedCount } = await Reel.collection.updateMany(valid, [
    { $set: { endorsements: { $toDouble: { $trim: { input: '$likes' } } } } },
    { $unset: 'likes' },
  ]);
  const pending = await Reel.collection.countDocuments(legacy);
  console.log(`Migrated ${modifiedCount} reels. ${pending} legacy values need review.`);
  if (pending) process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
