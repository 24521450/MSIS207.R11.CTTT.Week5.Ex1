import { Router } from 'express';
import mongoose from 'mongoose';
import { Reel } from '../models/reel.js';

export const reels = Router();

reels.get('/', async (_request, response) => {
  const items = await Reel.find().sort({ _id: 1 }).lean();
  response.json(items);
});

reels.patch('/:id/endorse', async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return response.status(400).json({ error: 'ID video không hợp lệ.' });
  }

  const updated = await Reel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true },
  );
  if (!updated) return response.status(404).json({ error: 'Không tìm thấy video.' });
  response.json(updated);
});
