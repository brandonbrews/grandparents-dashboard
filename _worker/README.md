# Dashboard PIN and workouts

`worker.js` (with `summary.js`) is the Cloudflare Worker `grandparents-workouts`. It checks the dashboard's six-digit PIN, stores finished
workouts and works out the leaderboard. Jekyll doesn't publish this folder, but the repository is public, so names,
workout plans and the PIN never go in it.

**First setup**

1. `npx wrangler d1 create grandparents-workouts`, then put the id it prints in `wrangler.toml`.
2. `npx wrangler d1 execute grandparents-workouts --remote --file schema.sql`
3. Save the plan (see `plan.example.json`) in the `config` table under the key `plan`.
4. `npx wrangler deploy`
5. `npx wrangler secret put DASHBOARD_PIN` and type the PIN. Easy ones such as 123456 are refused.

**Plans.** Each move's `reps`, `secs`, `sets` and `note` are lists, one entry per step (1 to 5). The last entry covers
the steps after it. `from` and `to` limit a move to some steps. `easy` turns on sore spots until someone changes them.
Moves are defined in `assets/js/gentle-moves.js`.

**How someone feels.** `"adjust": true` on a person lets them pick an easier or a stronger day, and `"adjust": "easier"` only an easier one. It lasts for that day only.

**Exercises people add.** Each person has a "My exercises" list, saved in `config` under `own:<person>`. Doing them counts for the day but doesn't move their step, and sore spots don't change them.

**After an operation.** Put a short note in a person's `recovery`. Their exercises are then hidden, and they log the therapist's
exercises and walks instead. Take it out to bring the plan back, and lower their goal for those weeks in `goals`.

**Changing the PIN.** Set the secret again. Every device has to unlock again with the new one.

**Tests.** `node --test _worker/summary.test.mjs`
