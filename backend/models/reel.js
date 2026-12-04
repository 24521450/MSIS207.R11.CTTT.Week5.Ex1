import mongoose from 'mongoose';

const reelSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  videoUrl: { type: String, required: true, trim: true },
  fps: { type: Number, required: true, default: 60, min: 1 },
  endorsements: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger },
}, { timestamps: true, versionKey: false, bufferCommands: false });

export const Reel = mongoose.model('Reel', reelSchema);
