// Cloudflare Worker behind the grandparents dashboard: checks the PIN, keeps the workouts and works out the leaderboard.
// Secret: DASHBOARD_PIN (six digits). Var: ALLOWED_ORIGIN. D1 database: DB (see schema.sql).
// Names and workout plans are in the database, never in this public repository. plan.example.json shows their shape.
//
// A device sends the PIN once and gets a long random key back, which it uses from then on. Only a keyed hash of that key
// is stored, made with the PIN, so changing the PIN signs every device out.
import {summary, isDate, daysApart, ownExercise, OWN_MOST} from './summary.js';

const HOUR = 3600e3, PER_IP = 5, IN_ALL = 20;   // wrong PINs allowed in an hour: from one address, and from everywhere together
const EASY = /^(\d)\1{5}$|^(\d\d)\2\2$|^(\d{3})\3$|^(012345|123456|234567|345678|456789|567890|987654|876543|765432|654321|543210)$/;

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function keyed(secret, text){
  const te = new TextEncoder(), k = await crypto.subtle.importKey('raw', te.encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, te.encode(text)));
}

export default { async fetch(req, env){
  const cors = {'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type,X-Device', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Vary': 'Origin'};
  const out = (o, s = 200) => new Response(JSON.stringify(o), {status: s, headers: {...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store'}});
  if (req.method === 'OPTIONS') return new Response(null, {headers: {...cors, 'Access-Control-Max-Age': '86400'}});
  const pin = env.DASHBOARD_PIN || '', path = req.method + ' ' + new URL(req.url).pathname, db = env.DB;
  if (!/^\d{6}$/.test(pin) || EASY.test(pin)) return out({error: 'The PIN isn’t set up yet, or it’s too easy to guess.'}, 503);
  const body = async () => { try { const t = await req.text(); const o = t.length < 5000 ? JSON.parse(t) : null; return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };

  if (path === 'POST /unlock') {
    const given = String((await body()).pin ?? ''), now = Date.now(), id = crypto.randomUUID();
    // An IPv6 home gets a whole block of addresses, so count the block.
    const from = req.headers.get('CF-Connecting-IP') || 'unknown', ip = from.includes(':') ? from.split(':').slice(0, 4).join(':') : from;
    // The try is written down before it's checked, so many at once can't slip past the limit. A right PIN takes it off again.
    const [, , got] = await db.batch([
      db.prepare('DELETE FROM tries WHERE at < ?').bind(now - HOUR),
      db.prepare('INSERT INTO tries (id, ip, at) VALUES (?, ?, ?)').bind(id, ip, now),
      db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(ip = ?), 0) AS mine FROM tries').bind(ip)]);
    const {n, mine} = got.results[0], drop = () => db.prepare('DELETE FROM tries WHERE id = ?').bind(id).run();
    if (mine > PER_IP || n > IN_ALL) { await drop(); return out({error: 'Too many wrong tries. Wait an hour, then try again.'}, 429); }
    if (await keyed('pin', given) !== await keyed('pin', pin)) return out({error: 'That PIN isn’t right.', left: Math.max(0, PER_IP - mine)}, 401);
    const key = hex(crypto.getRandomValues(new Uint8Array(32)));
    await db.batch([db.prepare('DELETE FROM tries WHERE id = ?').bind(id), db.prepare('INSERT INTO devices (hash, made) VALUES (?, ?)').bind(await keyed(pin, key), now)]);
    return out({key});
  }

  const key = req.headers.get('X-Device') || '';
  const known = /^[0-9a-f]{64}$/.test(key) && await db.prepare('SELECT 1 FROM devices WHERE hash = ?').bind(await keyed(pin, key)).first();
  if (!known) return out({error: 'locked'}, 401);
  if (path === 'GET /check') return out({ok: true});

  const saved = await db.prepare("SELECT value FROM config WHERE key = 'plan'").first();
  if (!saved) return out({error: 'no plan yet'}, 503);
  const plan = JSON.parse(saved.value), today = new Date().toLocaleDateString('en-CA', {timeZone: 'America/Los_Angeles'});
  const state = async () => {
    const [rows, own] = await db.batch([db.prepare('SELECT * FROM sessions ORDER BY date, rowid'), db.prepare("SELECT key, value FROM config WHERE key LIKE 'own:%'")]);
    return out(summary(plan, rows.results, today, Object.fromEntries(own.results.map(r => [r.key.slice(4), JSON.parse(r.value)]))));
  };

  if (path === 'GET /state') return state();
  if (path === 'POST /log') {
    const s = await body(), ok = /^[\w-]{8,64}$/.test(s.id || '') && plan.people.some(p => p.id === s.person)
      && ['strength', 'walk', 'gentle'].includes(s.kind) && ['easy', 'good', 'hard', 'hurt'].includes(s.feel)
      && ['easy', 'usual', 'strong'].includes(s.effort ?? 'usual') && isDate(s.date) && s.date <= today && daysApart(s.date, today) <= 31
      && Number.isInteger(s.minutes) && s.minutes >= 1 && s.minutes <= 600 && typeof s.title === 'string' && s.title.length <= 80;
    if (!ok) return out({error: 'bad workout'}, 400);
    // The device makes the id, so sending the same workout again after a lost answer doesn't add it twice.
    await db.prepare('INSERT OR IGNORE INTO sessions (id, date, person, kind, title, minutes, feel, vest, effort) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(s.id, s.date, s.person, s.kind, s.title, s.minutes, s.feel, s.vest ? 1 : 0, s.effort ?? 'usual').run();
    return state();
  }
  if (path === 'POST /delete') {
    await db.prepare('DELETE FROM sessions WHERE id = ?').bind(String((await body()).id || '')).run();
    return state();
  }
  // Someone's own exercises: add (or change, if the id is there already) or remove one at a time.
  if (path === 'POST /own') {
    const b = await body(), add = b.add === undefined ? null : ownExercise(b.add), key = 'own:' + b.person;
    if (!plan.people.some(p => p.id === b.person) || !add && typeof b.remove !== 'string') return out({error: 'bad exercise'}, 400);
    const row = await db.prepare('SELECT value FROM config WHERE key = ?').bind(key).first(), list = row ? JSON.parse(row.value) : [];
    const at = list.findIndex(x => x.id === (add ? add.id : b.remove));
    if (add && at < 0 && list.length >= OWN_MOST) return out({error: 'That’s as many as fit. Remove one first.'}, 400);
    if (add) list.splice(at < 0 ? list.length : at, at < 0 ? 0 : 1, add); else if (at >= 0) list.splice(at, 1);
    await db.prepare('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)').bind(key, JSON.stringify(list)).run();
    return state();
  }
  return out({error: 'not found'}, 404);
}};
