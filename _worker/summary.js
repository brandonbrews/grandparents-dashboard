// Works out goals, scores, streaks and steps from the logged workouts. Kept apart from worker.js so it can be tested on its own.
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
export const monday = d => addDays(d, -((new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7));
export const daysApart = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !isNaN(Date.parse(d)) && addDays(d, 0) === d;

// The step someone is on (0 = first). It goes up one after 6 sessions that went fine, but never sooner than two weeks
// after the last change. A session that was too hard or hurt takes it down one straight away. Days someone chose to do
// less don't move it up, and finding a day hard after choosing to do more doesn't move it down.
export const STEP_SESSIONS = 6, STEP_DAYS = 14;
export function stepOf(rows, most){
  let step = 0, good = 0, since = rows.length ? rows[0].date : '';
  for (const r of rows) {
    const fine = r.feel === 'easy' || r.feel === 'good';
    if (r.effort === 'easy' && fine || r.effort === 'strong' && r.feel === 'hard') continue;
    if (r.feel === 'hard' || r.feel === 'hurt') { step = Math.max(0, step - 1); good = 0; since = r.date; continue; }
    good++;
    if (step < most && good >= STEP_SESSIONS && daysApart(since, r.date) >= STEP_DAYS) { step++; good = 0; since = r.date; }
  }
  return step;
}
// How many days a week was the goal in the week starting on this Monday.
const goalIn = (p, week) => p.goals.reduce((g, x) => monday(x.from) <= week ? x.days : g, p.goals[0].days);

// Everything the dashboard shows. Scores are a share of each person's own goal, and a day counts once however much
// is done in it, so nobody gets ahead by overdoing it.
export function summary(plan, rows, today, own = {}){
  const thisWeek = monday(today);
  const people = plan.people.map(p => {
    const mine = rows.filter(r => r.person === p.id), days = [...new Set(mine.map(r => r.date))].sort();
    const weeks = {}, months = {};
    for (const d of days) { weeks[monday(d)] = (weeks[monday(d)] || 0) + 1; months[d.slice(0, 7)] = (months[d.slice(0, 7)] || 0) + 1; }
    const met = w => (weeks[w] || 0) >= goalIn(p, w);
    let streak = met(thisWeek) ? 1 : 0; for (let w = addDays(thisWeek, -7); met(w); w = addDays(w, -7)) streak++;
    const goal = goalIn(p, thisWeek), week = weeks[thisWeek] || 0;
    const most = kind => kind === 'walk' ? p.walk.minutes.length - 1 : 4;
    const step = kind => stepOf(mine.filter(r => r.kind === kind), most(kind));
    return {...p, own: own[p.id] || [], goals: undefined, goal, week, score: Math.min(100, Math.round(100 * week / goal)),
      months, weeksMet: Object.keys(weeks).filter(met).length, streak,
      step: {strength: step('strength'), walk: step('walk')},
      recent: mine.slice(-20).reverse().map(({id, date, kind, title, minutes, feel, vest}) => ({id, date, kind, title, minutes, feel, vest}))};
  });
  return {today, weekOf: thisWeek, people};
}

// Exercises someone added themselves: one of the dashboard's own (move) or one they typed in (name). Returns a clean copy, or null.
const whole = (n, most) => Number.isInteger(n) && n >= 1 && n <= most;
export const OWN_MOST = 20;
export function ownExercise(x){
  if (!x || !/^[\w-]{8,64}$/.test(x.id || '') || !['reps', 'secs'].includes(x.unit) || !whole(x.n, 600) || !whole(x.sets, 5)) return null;
  const base = {id: x.id, unit: x.unit, n: x.n, sets: x.sets};
  if (x.move !== undefined) return /^[a-z_]{1,30}$/.test(x.move) ? {...base, move: x.move} : null;
  const name = typeof x.name === 'string' ? x.name.trim() : '', note = typeof x.note === 'string' ? x.note.trim() : '';
  return name && name.length <= 60 && note.length <= 300 ? {...base, name, note, each: !!x.each} : null;
}
