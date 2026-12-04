import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { test } from 'node:test';
import mongoose from 'mongoose';
import { createApp } from '../backend/app.js';
import { Reel } from '../backend/models/reel.js';

test('Reel endorsement contract against MongoDB', async (context) => {
  const { MONGODB_URI } = process.env;
  assert.ok(MONGODB_URI, 'Set MONGODB_URI in .env before running tests.');
  const dbName = 'week5_reels_test_' + randomUUID();
  const connectionOptions = { dbName, serverSelectionTimeoutMS: 3000 };
  await mongoose.connect(MONGODB_URI, connectionOptions);
  context.after(async () => {
    try {
      if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  });

  const fields = { title: 'Test reel', videoUrl: '/clips/spectrum.mp4' };
  const reel = await Reel.create(fields);
  assert.equal(reel.endorsements, 0);
  for (const invalid of [-1, 'abc', 1.5]) {
    await assert.rejects(Reel.create({ ...fields, endorsements: invalid }), { name: 'ValidationError' });
  }

  async function start() {
    const server = createApp().listen(0, '127.0.0.1');
    await once(server, 'listening');
    return server;
  }

  function close(server) {
    return new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }

  let server = await start();
  const url = () => 'http://127.0.0.1:' + server.address().port + '/api/v2/reels';
  const patch = (id) => fetch(url() + '/' + id + '/endorse', { method: 'PATCH' });
  context.after(async () => {
    if (server.listening) await close(server);
  });

  assert.equal((await patch('bad-id')).status, 400);
  assert.equal((await patch(new mongoose.Types.ObjectId())).status, 404);
  const first = await patch(reel.id);
  assert.equal(first.status, 200);
  assert.equal((await first.json()).endorsements, 1);

  const responses = await Promise.all(Array.from({ length: 100 }, () => patch(reel.id)));
  const counts = await Promise.all(responses.map(async (response) => {
    assert.equal(response.status, 200);
    return (await response.json()).endorsements;
  }));
  assert.deepEqual(counts.sort((a, b) => a - b), Array.from({ length: 100 }, (_, index) => index + 2));
  await close(server);
  await mongoose.disconnect();
  await mongoose.connect(MONGODB_URI, connectionOptions);
  server = await start();
  const response = await fetch(url());
  assert.equal(response.status, 200);
  const [saved] = await response.json();
  assert.equal(saved._id, reel.id);
  assert.equal(saved.endorsements, 101);
});
