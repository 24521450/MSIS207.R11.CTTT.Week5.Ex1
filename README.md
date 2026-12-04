# Lab 5 Exercise 1 · Vertical Reels

Exercise 1.1 uses the Lab 4 SwipeDeck example as a starting point for keyboard navigation and replaces horizontal gestures with native vertical scrolling. Exercise 1.2 follows the Lab 4 Forum API's Express app/bootstrap structure and uses a separate Mongoose Reel model. Three original 60 fps motion clips are bundled with the demo.

## Run locally

Use Node.js 24 and a running MongoDB instance. Copy the example environment file and adjust the local port or database URI if necessary.

```powershell
npm ci
Copy-Item .env.example .env
npm run seed
npm run build
npm run api
```

Open [http://127.0.0.1:3001](http://127.0.0.1:3001). For frontend development, keep the API running and start `npm run dev` in a second terminal. Repeat seeding safely without resetting counters.

## API

| Method | Route | Result |
| --- | --- | --- |
| GET | `/api/v2/reels` | Reels in feed order |
| PATCH | `/api/v2/reels/:id/endorse` | Updated reel with the incremented count |

If your database has older Reel records, run `npm run migrate:likes` before starting the API. The command moves unsigned integer strings of up to 15 digits into numeric `endorsements` where that field is missing. It reports any skipped legacy values for review. Rerunning it preserves counts already migrated.

The feed uses `100dvh` and CSS Scroll Snap. With focus on the feed, use ↑ and ↓ to move between clips. Playback begins when a clip is at least 75% visible and pauses below that threshold. The controls support manual playback, and the CSS ticker respects reduced motion.

## Verification

Run `npm test` with MongoDB running. The integration test creates and removes a dedicated database with a unique name.

| Check | Result |
| --- | --- |
| Clean checkout, Node.js 24, Express 5.3.0, Mongoose 8.24.12 | `npm ci`, `npm test`, and `npm run build` passed |
| Chrome at 390 × 844 and 1440 × 900 | Autoplay, pause below 75%, rapid scrolling, keyboard navigation, reduced motion, manual playback, and endorsement after reload passed |
| Model and API | Counter defaults to 0, rejects negative, fractional, and unparseable values; malformed and missing IDs return 400 and 404 |
| MongoDB 8.0.19 concurrency | 100 parallel PATCH requests increased the count by 100 after a single PATCH |
| API restart | Count remained 101 after restarting the HTTP server and reconnecting to MongoDB |
| Legacy migration | A string count of 12 became a numeric endorsement count of 12 |

The sample files are encoded at 60 fps. UI frame rate was not benchmarked.

[Reels demo screenshot](evidence/reels-demo.png)
