---
layout: default
title: Workouts
mobile: true
---

<style>
  /* Sizes are in em, so everything grows with the screen: 18px on a phone, about 27px on a 1080p screen. */
  #gw { position: fixed; top: 0; left: 0; right: 0; bottom: 96px; overflow-y: auto; background: #0d1117; color: #e6edf3;
    font: clamp(18px, calc(.5vw + 1.6vh), 38px)/1.4 'Segoe UI', system-ui, sans-serif; padding: 1em; }
  #gw > div { max-width: 62em; margin: 0 auto; }
  #gw h1 { font-size: 1.5em; line-height: 1.2; } #gw h2 { font-size: 1.15em; margin: .2em 0 .4em; }
  #gw p { margin: .35em 0; } .gw-dim { color: #a9b4c2; }
  #gw button { font: inherit; font-weight: 700; color: #fff; background: #21262d; border: 1px solid #3d4653; border-radius: .7em; padding: .6em .9em; min-height: 2.9em; cursor: pointer; touch-action: manipulation; }
  #gw button:focus-visible, #gw input:focus-visible, #gw textarea:focus-visible { outline: 3px solid #ffd166; outline-offset: 2px; }
  #gw button.go { background: #ffd166; border-color: #ffd166; color: #16120a; font-size: 1.15em; width: 100%; margin-top: .6em; }
  #gw button.on { background: #1f6feb; border-color: #58a6ff; } #gw button.plain { background: none; border-color: transparent; color: #9ecbff; padding-left: .3em; }
  #gw input, #gw textarea { font: inherit; font-weight: 700; color: #fff; background: #161b22; border: 1px solid #3d4653; border-radius: .6em; padding: .5em; width: 100%; min-height: 2.8em; color-scheme: dark; }
  .gw-top { display: flex; justify-content: space-between; align-items: center; gap: .6em; flex-wrap: wrap; }
  .gw-two { display: grid; grid-template-columns: 1fr 1fr; gap: 1em; margin-top: .8em; align-items: start; }
  .gw-card { background: #161b22; border: 1px solid #30363d; border-radius: 1em; padding: 1em; }
  .gw-name { display: flex; align-items: center; gap: .5em; font-size: 1.35em; font-weight: 800; } .gw-name span:last-child { margin-left: auto; color: #ffd166; white-space: nowrap; }
  .gw-bar { display: flex; gap: .3em; margin: .6em 0 .4em; } .gw-bar i { flex: 1; height: .9em; border-radius: .3em; background: #30363d; } .gw-bar i.on { background: #ffd166; }
  .gw-facts { display: flex; gap: 1.2em; flex-wrap: wrap; margin-top: .5em; } .gw-facts b { font-size: 1.2em; }
  .gw-pick { display: grid; gap: .5em; margin-top: .6em; } #gw .gw-pick button { text-align: left; width: 100%; } #gw .gw-pick button.next { border: 2px solid #ffd166; }
  .gw-pick small, .gw-list small { display: block; font-weight: 400; color: #a9b4c2; }
  .gw-list { list-style: none; padding: 0; margin: .5em 0; } .gw-list li { display: flex; gap: .7em; align-items: center; padding: .5em 0; border-top: 1px solid #30363d; } .gw-list li > div { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .gw-note { background: #2b2412; border-left: .3em solid #ffd166; border-radius: .4em; padding: .55em .8em; margin: .6em 0; }
  .gw-stop { background: #351a1a; border-left: .3em solid #ff8d83; border-radius: .4em; padding: .55em .8em; margin: .6em 0; }
  .gw-fig { background: #10182a; border: 1px solid #30363d; border-radius: 1em; overflow: hidden; } .gw-fig canvas { display: block; width: 100%; height: min(48vh, 20em); }
  #figsay { text-align: center; font-weight: 700; color: #ffd166; min-height: 1.9em; padding: .2em; }
  .gw-how { padding-left: 1.3em; margin: .4em 0; } .gw-how li { margin: .25em 0; }
  .gw-do { font-size: 1.6em; font-weight: 900; color: #ffd166; line-height: 1.2; } .gw-clock { font-size: 4em; font-weight: 900; text-align: center; font-variant-numeric: tabular-nums; line-height: 1.2; }
  .gw-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(8.5em, 1fr)); gap: .5em; margin: .6em 0; }
  .gw-table { width: 100%; border-collapse: collapse; margin-top: .3em; } .gw-table th { font-weight: 600; color: #a9b4c2; font-size: .8em; } .gw-table td { text-align: center; padding: .25em 0; font-weight: 700; } .gw-table th:first-child, .gw-table td:first-child { text-align: left; white-space: nowrap; }
  .gw-narrow { max-width: 36em; margin: 0 auto; }
  @media (max-width: 760px) {
    #gw { bottom: 76px; } .gw-two { grid-template-columns: 1fr; } .gw-fig canvas { height: 32vh; }
    .gw-far { display: none; } .gw-own li { flex-wrap: wrap; } .gw-own li > div { flex: 1 1 80%; } .gw-own button { flex: 1; }
    .nav-container { padding: 10px 18px !important; gap: 0 !important; bottom: 14px !important; } .nav-logo, .nav-divider { display: none; }
    .nav-links { gap: 18px !important; } .nav-links a { font-size: .85rem !important; letter-spacing: .5px !important; }
  }
</style>

<div id="gw"><div id="gw-in" aria-live="polite">Loading…</div></div>

<script src="{{ site.baseurl }}/assets/js/gentle-moves.js"></script>
<script>
(function () {
  var API = '{{ site.workouts_api }}', G = window.Gentle, box = document.getElementById('gw-in'), S = null, W = null, timer = null, view = '';
  if (!window.deviceKey) return;   /* on its way to the PIN page */
  var FEEL = { easy: '😀 Easy', good: '🙂 About right', hard: '😮‍💨 Too much', hurt: '🤕 Something hurt' };
  var WARN = '<div class="gw-stop"><b>Stop right away</b> if you feel chest pain or pressure, dizzy, or very short of breath. <b>Call 911</b> if it’s severe or resting doesn’t ease it within a few minutes, or at once for fainting, sudden weakness or numbness, or trouble speaking.</div>';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function person(id) { return S.people.filter(function (p) { return p.id === id; })[0]; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function clock(n) { return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); }
  function daysAgo(d) { return Math.round((Date.parse(S.today) - Date.parse(d)) / 864e5); }
  function nice(d) { var n = daysAgo(d); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  /* Draw a screen and hook up its buttons: data-go names a function in `on`, data-v is what to give it. */
  function screen(name, html, on) {
    clearInterval(timer); view = name; box.innerHTML = html; document.getElementById('gw').scrollTop = 0;
    box.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { on[b.dataset.go](b.dataset.v, b); }; });
    /* A workout can go a while without a touch, so hold off the trip back to the photos. */
    window.busyUntil = W || name === 'walk' || name === 'form' ? Date.now() + 30 * 60e3 : 0;
    if (box.querySelector('canvas')) G.animate();
  }

  /* ── Sounds and keeping the screen on ── */
  var AC = null, awake = null;
  function unlockSound() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) {} }
  function chime() {
    try { [[660, 0], [880, .18]].forEach(function (x) { var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + x[1]; o.frequency.value = x[0]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 1); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + 1.1); }); } catch (e) {}
  }
  async function keepOn(yes) { try { if (awake) { awake.release(); awake = null; } if (yes) awake = await navigator.wakeLock.request('screen'); } catch (e) {} }

  /* ── Talking to the worker ── finished workouts wait on this device until they're safely sent. */
  async function call(path, body) {
    var r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'X-Device': window.deviceKey }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401) { window.relock(); throw new Error('locked'); }
    if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }
  var sending = null;
  function sync() { return sending || (sending = send().finally(function () { sending = null; })); }
  async function send() {
    var q;
    while ((q = read('gpOutbox', [])).length) {
      try { S = await call('/log', q[0]); } catch (e) { if (e.status !== 400) throw e; console.warn('refused', q[0]); }
      save('gpOutbox', read('gpOutbox', []).filter(function (x) { return x.id !== q[0].id; }));
    }
    S = await call('/state'); save('gpState', S);
  }
  async function refresh() {
    try { await sync(); } catch (e) {
      if (e.message === 'locked') return;
      S = S || read('gpState', null);
      if (!S) { box.innerHTML = '<p>' + (e.status === 503 ? 'The workouts aren’t set up yet.' : 'Couldn’t load the workouts. This will try again in a minute.') + '</p>'; return; }
    }
    if (!view || view === 'board') board();
  }

  /* ── Leaderboard ── */
  function board() {
    W = null; keepOn(false);
    var ps = S.people.slice().sort(function (a, b) { return b.score - a.score; }), top = ps[0].score, all = ps.every(function (p) { return p.score >= 100; });
    var tie = ps.length > 1 && ps[1].score === top, waiting = read('gpOutbox', []).length, now = new Date(S.today + 'T12:00:00'), months = [];
    for (var k = 5; k >= 0; k--) months.push(new Date(now.getFullYear(), now.getMonth() - k, 1, 12));
    screen('board', '<div class="gw-top"><h1>' + (all ? '🎉 Everyone reached their goal!' : 'Workouts this week') + '</h1><span class="gw-dim">Week of ' + new Date(S.weekOf + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) + '</span></div>' +
      '<div class="gw-two">' + ps.map(function (p) {
        var bar = ''; for (var k = 0; k < p.goal; k++) bar += '<i class="' + (k < p.week ? 'on' : '') + '"></i>';
        return '<div class="gw-card"><div class="gw-name"><span>' + esc(p.emoji) + '</span><span>' + esc(p.name) + (top && !tie && p === ps[0] ? ' 👑' : '') + '</span><span>' + p.score + ' pts</span></div>' +
          '<div class="gw-bar" role="img" aria-label="' + p.week + ' of ' + p.goal + ' days">' + bar + '</div>' +
          '<p>' + (p.week >= p.goal ? '⭐ Goal reached: ' + plural(p.week, 'day') + ' this week' : p.week + ' of ' + p.goal + ' days this week') + '</p>' +
          '<div class="gw-facts gw-dim"><span><b>' + p.streak + '</b> ' + (p.streak === 1 ? 'week' : 'weeks') + ' in a row</span><span><b>' + p.weeksMet + '</b> goal ' + (p.weeksMet === 1 ? 'week' : 'weeks') + ' in all</span></div>' +
          '<button class="go" data-go="pick" data-v="' + esc(p.id) + '">' + esc(p.name) + ', let’s move</button></div>';
      }).join('') + '</div><div class="gw-card" style="margin-top:1em"><h2>Active days each month</h2><table class="gw-table"><tr><th></th>' +
      months.map(function (m, k) { return '<th class="' + (k < 2 ? 'gw-far' : '') + '">' + m.toLocaleDateString('en-US', { month: 'short' }) + '</th>'; }).join('') + '</tr>' +
      S.people.map(function (p) { return '<tr><td>' + esc(p.emoji + ' ' + p.name) + '</td>' + months.map(function (m, k) { var n = p.months[m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0')] || 0; return '<td class="' + (k < 2 ? 'gw-far' : '') + '">' + (n || '·') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' +
      '<p class="gw-dim">Reaching your own weekly goal is worth 100 points. A day counts once, so extra workouts in a day don’t add points.' + (waiting ? ' ' + plural(waiting, 'workout') + ' will be sent when the internet is back.' : '') + '</p>',
      { pick: pick });
  }

  /* ── One person ── */
  function sore(p) { var a = read('gpSore', {}); return a[p.id] || p.easy || []; }
  function lastDate(p, kind) { var r = p.recent.filter(function (x) { return x.kind === kind; })[0]; return r ? r.date : ''; }
  function upNext(p) {
    var last = p.recent.filter(function (x) { return x.kind === 'strength'; })[0];
    if (last && daysAgo(last.date) <= 1) return 'walk';   /* muscles get a day off between exercise days */
    var k = last ? p.days.map(function (d) { return d.name; }).indexOf(last.title) : -1;
    return p.days[(k + 1) % p.days.length].id;
  }
  /* How much to do today, for people whose plan has `adjust` ("easier" leaves out the stronger day). It's chosen on this device and is back to usual the next day. */
  var EFFORT = { easy: ['🐢 Taking it easy', 'A shorter walk, and fewer of each exercise.'], usual: ['🙂 As usual', ''], strong: ['💪 Feeling strong', 'A longer walk, and a few more of each exercise. Don’t add weight to the vest today.'] };
  function efforts(p) { return Object.keys(EFFORT).filter(function (e) { return p.adjust === true || p.adjust === 'easier' && e !== 'strong'; }); }
  function effort(p) { var t = read('gpToday', {})[p.id]; return !p.recovery && t && t.date === S.today && efforts(p).indexOf(t.effort) !== -1 ? t.effort : 'usual'; }
  function walkMinutes(p) {
    var n = p.walk.minutes[Math.min(p.step.walk, p.walk.minutes.length - 1)], e = effort(p), m = n * (e === 'easy' ? .6 : 1.3);
    return e === 'usual' ? n : m < 5 ? Math.max(3, Math.round(m)) : Math.round(m / 5) * 5;
  }
  function build(p, d, kind) {
    if (d.own) return { moves: d.own.map(function (x) { return { id: x.move, own: x, reps: x.unit === 'reps' ? x.n : 0, secs: x.unit === 'secs' ? x.n : 0, sets: x.sets }; }), rested: [] };   /* just as they set them */
    var e = kind === 'gentle' ? 'usual' : effort(p), b = G.build(d.moves, Math.max(0, p.step.strength - (e === 'easy' ? 1 : 0)), sore(p));
    b.moves.forEach(function (m) {
      if (e === 'easy') { m.sets = 1; if (m.reps) m.reps = Math.max(3, Math.round(m.reps * .7)); else m.secs = Math.max(5, Math.round(m.secs * .7 / 5) * 5); }
      if (e === 'strong' && m.reps) m.reps = Math.ceil(m.reps * 1.25);   /* timed moves are mostly balance, so those stay as they are */
    });
    return b;
  }
  function sum(p, d) { var b = build(p, d); return plural(b.moves.length, 'exercise') + ', about ' + Math.max(3, Math.round(length(b.moves) / 60)) + ' minutes'; }
  /* What to show for an exercise: one of ours, or one they typed in. */
  function about(m) { return G.MOVES[m.id] || { name: esc(m.own.name || 'Exercise'), emoji: '📝', each: m.own.each ? 'side' : '', how: m.own.note ? [esc(m.own.note)] : [], care: '' }; }
  function length(moves) { return moves.reduce(function (t, m) { var one = m.secs || m.reps * 5; return t + 35 + m.sets * one * (about(m).each ? 2 : 1) + (m.sets - 1) * 45; }, 0); }
  function ownButton(p) { var n = (p.own || []).length; return '<button data-go="own">My exercises<small>' + (n ? plural(n, 'exercise') + ' you added' : 'Add ones from your doctor or therapist') + '</small></button>'; }
  /* After an operation: the surgeon's and therapist's exercises replace ours, and doing them or walking still counts. */
  function recovering(p) {
    screen('pick', '<div class="gw-top"><h1>' + esc(p.emoji + ' ' + p.name) + '</h1><button data-go="board">‹ Leaderboard</button></div>' +
      '<div class="gw-note"><b>Recovery time.</b> ' + esc(p.recovery) + '</div><div class="gw-two"><div><h2>What did you do?</h2><div class="gw-pick">' +
      '<button data-go="therapy">I did my therapy exercises</button><button data-go="walk">I went for a walk</button>' + ownButton(p) + '<button data-go="past">📖 Past workouts</button></div></div>' +
      '<div class="gw-stop"><b>Call 911</b> for chest pain or sudden trouble breathing. <b>Call the surgeon’s office right away</b> for new pain, swelling or redness in your calf, a fever, more redness or drainage at the wound, pain that’s getting worse, or a fall.</div></div>',
      { board: board, own: function () { own(p); }, therapy: function () { walk(p, 1); }, walk: function () { walk(p); }, past: function () { past(p); } });
  }
  function pick(id) {
    W = null; keepOn(false);
    if (person(id).recovery) return recovering(person(id));
    var p = person(id), next = upNext(p), done = p.recent.some(function (x) { return x.date === S.today; });
    var mins = walkMinutes(p), sr = sore(p), eff = effort(p);
    var mark = function (x) { return next === x && !done ? ' class="next"' : ''; }, tag = function (x) { return next === x && !done ? '⭐ ' : ''; };
    screen('pick', '<div class="gw-top"><h1>' + esc(p.emoji + ' ' + p.name) + '</h1><button data-go="board">‹ Leaderboard</button></div>' +
      (done ? '<div class="gw-note">Today already counts. ' + ((p.own || []).length ? 'Resting now is fine, unless your doctor or therapist wants more.' : 'Resting now is a good choice.') + '</div>' : '') +
      '<div class="gw-two"><div><h2>What would you like to do?</h2><div class="gw-pick">' +
      p.days.map(function (d) { return '<button data-go="plan" data-v="' + esc(d.id) + '"' + mark(d.id) + '>' + tag(d.id) + esc(d.name) + '<small>' + sum(p, d) + '</small></button>'; }).join('') +
      '<button data-go="walk"' + mark('walk') + '>' + tag('walk') + 'Log a walk<small>Aim for about ' + mins + ' minutes</small></button>' +
      ownButton(p) +
      '<button data-go="gentle">Gentle day<small>Easy moves in a chair</small></button></div></div>' +
      '<div><h2>How are you today?</h2>' + (p.adjust ? '<div class="gw-grid">' + efforts(p).map(function (e) { return '<button data-go="effort" data-v="' + e + '" class="' + (e === eff ? 'on' : '') + '" aria-pressed="' + (e === eff) + '">' + EFFORT[e][0] + '</button>'; }).join('') + '</div>' + (EFFORT[eff][1] ? '<p>' + EFFORT[eff][1] + '</p>' : '') : '') + '<div class="gw-pick"><button data-go="sore">🩹 ' + (sr.length ? 'Going easy on: ' + sr.map(function (a) { return G.AREAS[a].toLowerCase(); }).join(', ') : 'Is anything sore?') + '<small>Tap to change what to go easy on</small></button>' +
      '<button data-go="head">🤕 Headache, dizzy or unwell</button><button data-go="past">📖 Past workouts</button></div>' +
      '<p class="gw-dim">Exercises: step ' + (p.step.strength + 1) + ' of 5. Walking: step ' + (p.step.walk + 1) + ' of ' + p.walk.minutes.length + '. Steps go up slowly after workouts that feel fine.</p></div></div>',
      { board: board, plan: function (d) { plan(p, p.days.filter(function (x) { return x.id === d; })[0], 'strength'); }, gentle: function () { plan(p, { name: 'Gentle day', moves: p.gentle }, 'gentle'); },
        effort: function (e) { var t = read('gpToday', {}); t[p.id] = { date: S.today, effort: e }; save('gpToday', t); pick(p.id); },
        own: function () { own(p); }, walk: function () { walk(p); }, sore: function () { soreScreen(p); }, past: function () { past(p); },
        head: function () {
          screen('head', '<div class="gw-narrow"><h1>Rest today</h1><p>Skip the workout until it passes. Your goal leaves room for days off, so there’s nothing to make up.</p>' +
            '<div class="gw-stop"><b>Call 911</b> for a sudden, worst-ever headache, or one with weakness, numbness, confusion, or trouble speaking or seeing. Call the doctor about a headache that’s new or different from your usual ones, or that comes on with exercise.</div><button class="go" data-go="pick">OK</button></div>', { pick: function () { pick(p.id); } });
        } });
  }
  function soreScreen(p) {
    var on = sore(p);
    screen('sore', '<div class="gw-narrow"><h1>What should we go easy on?</h1><p>Exercises that work it are swapped or left out until you turn it off here.</p><div class="gw-grid">' +
      Object.keys(G.AREAS).map(function (a) { var x = on.indexOf(a) !== -1; return '<button data-go="flip" data-v="' + a + '" class="' + (x ? 'on' : '') + '" aria-pressed="' + x + '">' + (x ? '✓ ' : '') + G.AREAS[a] + '</button>'; }).join('') + '</div>' +
      '<div class="gw-stop">See a doctor soon for back pain after a fall, or pain that’s severe, wakes you at night or isn’t improving. Get help right away for new leg weakness, numbness around the groin, or trouble with your bladder or bowels.</div>' +
      '<button class="go" data-go="ok">Done</button></div>',
      { ok: function () { pick(p.id); }, flip: function (a) { var all = read('gpSore', {}); all[p.id] = on.indexOf(a) === -1 ? on.concat(a) : on.filter(function (x) { return x !== a; }); save('gpSore', all); soreScreen(p); } });
  }

  /* ── A workout ── */
  function dose(m) { var e = about(m).each; return (m.secs ? m.secs >= 60 && m.secs % 60 === 0 ? plural(m.secs / 60, 'minute') : m.secs + ' seconds' : plural(m.reps, 'time')) + (e ? ' each ' + e : ''); }
  function plan(p, d, kind) {
    var b = build(p, d, kind);
    screen('plan', '<div class="gw-top"><h1>' + esc(d.name) + '</h1><button data-go="back">‹ Back</button></div>' + (p.before ? '<div class="gw-note">' + esc(p.before) + '</div>' : '') +
      '<div class="gw-two" style="margin-top:0"><div><ol class="gw-list">' + b.moves.map(function (m) {
        return '<li><span aria-hidden="true">' + about(m).emoji + '</span><div><b>' + about(m).name + '</b><small>' + (m.sets > 1 ? m.sets + ' rounds of ' : '') + dose(m) + (m.was ? '. In place of ' + G.MOVES[m.was].name.toLowerCase() + ', to go easy on your ' + areas(m.why) : '') + '</small></div></li>';
      }).join('') + b.rested.map(function (m) { return '<li class="gw-dim"><span aria-hidden="true">💤</span><div>' + G.MOVES[m.id].name + '<small>Resting today, to go easy on your ' + areas(m.why) + '</small></div></li>'; }).join('') + '</ol></div>' +
      '<div><p>Have a sturdy chair, a clear counter and some water ready. Wear shoes with grip.</p>' + WARN + '<button class="go" data-go="start">Start</button></div></div>',
      { back: function () { pick(p.id); }, start: function () { unlockSound(); W = { p: p, own: !!d.own, effort: effort(p), name: d.name, kind: kind, moves: b.moves, i: 0, set: 1, at: Date.now(), skipped: 0, did: 0 }; keepOn(true); move(); } });
  }
  function areas(a) { return a.map(function (x) { return G.AREAS[x].toLowerCase(); }).join(' and '); }
  function move() {
    var m = W.moves[W.i]; if (!m) return finish();
    var x = about(m), both = x.each && m.secs, side = W.side || 1;
    screen('move', '<div class="gw-top"><span class="gw-dim">' + (W.i + 1) + ' of ' + W.moves.length + (m.sets > 1 ? ' · round ' + W.set + ' of ' + m.sets : '') + '</span><button data-go="hurt">🤕 Something hurts</button></div>' +
      '<div class="' + (G.FIG[m.id] ? 'gw-two"><div class="gw-fig"><canvas data-fig="' + m.id + '" role="img" aria-label="A figure showing ' + x.name.toLowerCase() + '"></canvas><div id="figsay"></div></div>' : 'gw-narrow">') + '<div><h1>' + x.name + '</h1>' +
      '<div class="gw-do">' + dose(m) + '</div>' + (m.note ? '<p><b>' + esc(m.note) + '</b></p>' : '') + '<ol class="gw-how">' + x.how.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol><div class="gw-note">' + x.care + ' Keep breathing.</div>' +
      (m.secs ? '<div class="gw-clock" id="gw-t">' + clock(m.secs) + '</div><button class="go" data-go="time">Start' + (both ? (side === 1 ? ' first ' : ' other ') + x.each : ' the timer') + '</button>' : '<button class="go" data-go="next">Done</button>') +
      '<div class="gw-top" style="margin-top:.4em"><button class="plain" data-go="skip">Skip this one</button>' + (W.i ? '<button class="plain" data-go="prev">‹ Go back one</button>' : '') + '</div></div></div>',
      { next: function () { unlockSound(); W.did++; after(m); }, hurt: hurt,
        skip: function () { W.skipped++; W.i++; W.set = 1; W.side = 1; move(); }, prev: function () { W.i--; W.set = 1; W.side = 1; move(); },
        time: function (v, b) {
          unlockSound(); var end = Date.now() + m.secs * 1000; b.style.display = 'none';
          timer = setInterval(function () {
            var left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); document.getElementById('gw-t').textContent = clock(left);
            if (left) return; clearInterval(timer); chime();
            if (both && side === 1) { W.side = 2; move(); } else { W.side = 1; W.did++; after(m); }
          }, 250);
        } });
  }
  function after(m) {
    if (W.set < m.sets) { W.set++; rest(45); } else { W.i++; W.set = 1; W.moves[W.i] ? rest(20) : finish(); }
  }
  function rest(n) {
    var m = W.moves[W.i], end = Date.now() + n * 1000;
    screen('rest', '<div class="gw-narrow" style="text-align:center"><h1>Rest</h1><div class="gw-clock" id="gw-t">' + clock(n) + '</div><p>Next: <b>' + about(m).name + '</b></p><button class="go" data-go="go">I’m ready</button><p class="gw-dim">Take longer if you want. It waits for you.</p></div>', { go: move });
    timer = setInterval(function () { var left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); document.getElementById('gw-t').textContent = clock(left); if (!left) { clearInterval(timer); chime(); } }, 250);
  }
  function hurt() {
    screen('hurt', '<div class="gw-narrow"><h1>Stop that one</h1>' + WARN + '<p>Muscles working is fine. Sharp pain, or pain that spreads, isn’t.</p><div class="gw-pick"><button data-go="skip">Skip this exercise and carry on<small>Only if the pain has gone</small></button><button data-go="end">Stop for today<small>What you did still counts' + (W.own ? '' : ', and next time will be easier') + '</small></button><button data-go="back">I’m fine, go back</button></div></div>',
      { skip: function () { W.skipped++; W.hurt = 1; W.i++; W.set = 1; W.side = 1; move(); }, end: function () { W.hurt = 1; W.did ? store('hurt') : pick(W.p.id); }, back: move });
  }
  function finish() {
    if (!W.did) return pick(W.p.id);
    if (W.hurt) return store('hurt');
    screen('finish', '<div class="gw-narrow"><h1>Well done, ' + esc(W.p.name) + '!</h1><p>How did that feel?' + (W.own ? '' : ' This sets how much to do next time.') + '</p>' + feels() + '</div>', { feel: store });
  }
  function feels() { return '<div class="gw-pick">' + Object.keys(FEEL).map(function (f) { return '<button data-go="feel" data-v="' + f + '">' + FEEL[f] + '</button>'; }).join('') + '</div>'; }
  function store(feel) { log({ person: W.p.id, effort: W.kind === 'strength' ? W.effort : 'usual', kind: W.kind, title: W.name, date: S.today, minutes: Math.min(600, Math.max(1, Math.round((Date.now() - W.at) / 60000))), feel: feel, vest: false }); }

  function newId() { return Array.from(crypto.getRandomValues(new Uint8Array(12)), function (b) { return b.toString(16).padStart(2, '0'); }).join(''); }
  function log(s) {
    s.id = newId();
    save('gpOutbox', read('gpOutbox', []).concat(s)); W = null; keepOn(false);
    var bad = s.feel === 'hurt' || s.feel === 'hard';
    screen('saved', '<div class="gw-narrow" style="text-align:center"><div class="gw-clock">' + (bad ? '💛' : '🎉') + '</div><h1>' + (bad ? 'Saved. Good call to say so.' : 'Saved. Nice work!') + '</h1><p>' +
      (bad && s.title === OWN ? 'Go easier next time, and tell your doctor or therapist if it keeps bothering you.' : bad && person(s.person).recovery ? 'Tell your therapist or the surgeon’s office how it felt before you do more.' : s.feel === 'hurt' ? 'Next time will be easier. Rest tomorrow, and call the doctor if the pain is severe, spreads or lasts more than a few days.' : bad ? 'Next time will be easier.' : 'That’s one more day toward the goal.') + '</p><button class="go" data-go="ok">See the leaderboard</button></div>',
      { ok: function () { board(); refresh(); } });
    sync().catch(function () {});
  }

  /* ── Their own exercises ── kept by the service, so one added on a phone shows up on the big screen too. */
  var OWN = 'My exercises';
  function own(p, sure, oops) {
    p = person(p.id); var list = p.own || [], day = { name: OWN, own: list }, b = build(p, day);
    screen('own', '<div class="gw-top"><h1>' + OWN + '</h1><button data-go="back">‹ Back</button></div><p>For exercises from your doctor or therapist, or extra ones you like. Add only the ones you know are OK for you.</p><p id="gw-e" role="alert">' + (oops || '') + '</p>' +
      (list.length ? '<ul class="gw-list gw-own">' + b.moves.map(function (m) {
        return '<li><span aria-hidden="true">' + about(m).emoji + '</span><div><b>' + about(m).name + '</b><small>' + (m.sets > 1 ? m.sets + ' rounds of ' : '') + dose(m) + '</small></div><button data-go="edit" data-v="' + esc(m.own.id) + '">Change</button><button data-go="del" data-v="' + esc(m.own.id) + '">' + (sure === m.own.id ? 'Tap again to remove' : 'Remove') + '</button></li>';
      }).join('') + '</ul><button class="go" data-go="plan">Do these now, about ' + plural(Math.max(1, Math.round(length(b.moves) / 60)), 'minute') + '</button>' : '') +
      '<button class="' + (list.length ? '' : 'go') + '" style="width:100%;margin-top:.6em" data-go="add">➕ Add an exercise</button>',
      { back: function () { pick(p.id); }, add: function () { choose(p); }, plan: function () { plan(p, day, 'gentle'); },
        edit: function (id) { form(p, list.filter(function (x) { return x.id === id; })[0]); },
        del: function (id) { if (sure !== id) return own(p, id); saveOwn(p, { remove: id }); } });
  }
  async function saveOwn(p, change) {
    try { S = await call('/own', Object.assign({ person: p.id }, change)); save('gpState', S); own(p); }
    catch (e) { if (e.message !== 'locked') { var m = document.getElementById('gw-e'); if (m) { m.textContent = e.status === 400 ? 'That didn’t fit. There’s room for 20 exercises.' : 'Couldn’t save it. Check the internet connection and try again.'; m.scrollIntoView({ block: 'center' }); } } }
  }
  function choose(p) {
    var have = (p.own || []).map(function (x) { return x.move; });
    screen('choose', '<div class="gw-top"><h1>Add an exercise</h1><button data-go="back">‹ Back</button></div><button class="go" data-go="type">✏️ Type in a different one</button>' +
      G.GROUPS.map(function (g) {
        return '<h2 style="margin-top:1em">' + g[0] + '</h2><div class="gw-grid" style="grid-template-columns:repeat(auto-fill,minmax(13em,1fr))">' + g[1].map(function (id) {
          return '<button data-go="move" data-v="' + id + '" style="text-align:left">' + (have.indexOf(id) !== -1 ? '✓ ' : '') + G.MOVES[id].name + '</button>'; }).join('') + '</div>';
      }).join(''),
      { back: function () { own(p); }, type: function () { form(p, { name: '', note: '', unit: 'reps', n: 10, sets: 1, each: false }); },
        move: function (id) { var d = G.MOVES[id].dose; form(p, (p.own || []).filter(function (x) { return x.move === id; })[0] || { move: id, unit: d.secs ? 'secs' : 'reps', n: d.secs || d.reps, sets: 1 }); } });
  }
  function form(p, was) {
    var x = Object.assign({}, was), M = G.MOVES[x.move], typed = !x.move, step = function () { return x.unit === 'secs' ? 5 : 1; };
    var pickOne = function (go, v, text, on) { return '<button data-go="' + go + '" data-v="' + v + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '">' + text + '</button>'; };
    function show() {
      screen('form', '<div class="' + (typed ? 'gw-narrow' : '') + '"><div class="gw-top"><h1>' + (typed ? (was.id ? 'Change it' : 'Your exercise') : M.name) + '</h1><button data-go="back">‹ Back</button></div>' +
        (typed ? '<label>Name<input id="gw-name" maxlength="60" autocomplete="off" value="' + esc(x.name) + '"></label><label style="display:block;margin-top:.5em">What to do, in the therapist’s words (you can leave this empty)<textarea id="gw-note" maxlength="300" rows="3">' + esc(x.note) + '</textarea></label>'
          : '<div class="gw-two"><div><div class="gw-fig"><canvas data-fig="' + x.move + '" style="height:min(34vh,14em)"></canvas><div id="figsay"></div></div><ol class="gw-how">' + M.how.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol><p>' + M.care + '</p></div><div>') +
        '<h2>How much?</h2>' + (typed ? '<div class="gw-grid">' + pickOne('unit', 'reps', 'Count them', x.unit === 'reps') + pickOne('unit', 'secs', 'Time it', x.unit === 'secs') + pickOne('each', '', 'On each side', x.each) + '</div>' : '') +
        '<div class="gw-top" style="flex-wrap:nowrap"><button data-go="less" aria-label="Less">−</button><b class="gw-do" id="gw-n"></b><button data-go="more" aria-label="More">+</button></div>' +
        '<h2>Rounds</h2><div class="gw-grid" style="grid-template-columns:repeat(4,1fr)">' + [1, 2, 3, 4].map(function (k) { return pickOne('sets', k, k, x.sets === k); }).join('') + '</div>' +
        '<p id="gw-e" role="alert"></p><button class="go" data-go="save">Save</button>' + (typed ? '' : '</div></div>') + '</div>',
        { back: function () { was.id ? own(p) : choose(p); }, unit: function (u) { keep(); if (u !== x.unit) { x.unit = u; x.n = u === 'secs' ? 30 : 10; } show(); }, each: function () { keep(); x.each = !x.each; show(); },
          sets: function (k) { keep(); x.sets = +k; show(); }, less: function () { x.n = Math.max(step(), x.n - step()); count(); }, more: function () { x.n = Math.min(600, x.n + step()); count(); },
          save: function () {
            keep(); if (typed && !x.name.trim()) { document.getElementById('gw-e').textContent = 'Give it a name first.'; document.getElementById('gw-name').focus(); return; }
            x.id = x.id || newId(); saveOwn(p, { add: x });
          } });
      count();
    }
    function keep() { if (typed) { x.name = document.getElementById('gw-name').value; x.note = document.getElementById('gw-note').value; } }
    function count() { document.getElementById('gw-n').textContent = dose({ id: x.move, own: x, secs: x.unit === 'secs' ? x.n : 0, reps: x.n }); }
    show();
  }

  /* ── Walks ── */
  function walk(p, therapy) {
    var k = Math.min(p.step.walk, p.walk.minutes.length - 1), notes = p.walk.note || [], note = notes[Math.min(k, notes.length - 1)], day = S.today, vest = false, rec = !!p.recovery, mins = rec ? 5 : walkMinutes(p), eff = effort(p), what = therapy ? 'Therapy exercises' : 'Walk';
    screen('walk', '<div class="gw-narrow"><div class="gw-top"><h1>' + (therapy ? 'Log therapy exercises' : 'Log a walk') + '</h1><button data-go="back">‹ Back</button></div>' + (rec ? '<p>Do as much as your therapist told you to, and no more.</p>' : '<p>Aim for about <b>' + mins + ' minutes</b>. You should be able to talk as you walk.</p>') + (eff === 'easy' ? '<div class="gw-note">Slow and short is a good walk today. ' + (p.walk.vest ? 'Leave the vest off, and turn' : 'Turn') + ' back whenever you like.</div>' : note && !rec ? '<div class="gw-note">' + esc(note) + (eff === 'strong' ? ' Don’t add weight today, since you’re walking longer.' : '') + '</div>' : '') +
      '<div class="gw-grid"><label>Minutes<input id="gw-m" type="number" inputmode="numeric" min="1" max="600" value="' + mins + '"></label><div>Change<div style="display:flex;gap:.4em"><button data-go="add" data-v="-5" aria-label="5 minutes less">−5</button><button data-go="add" data-v="5" aria-label="5 minutes more">+5</button></div></div></div>' +
      '<div class="gw-grid"><button class="on" data-go="day" data-v="0">Today</button><button data-go="day" data-v="1">Yesterday</button>' + (p.walk.vest && !rec && eff !== 'easy' ? '<button data-go="vest" aria-pressed="false">🦺 Wore the vest</button>' : '') + '</div><h2>How did it feel?</h2>' + feels() + '</div>',
      { back: function () { pick(p.id); }, add: function (v) { var m = document.getElementById('gw-m'); m.value = Math.min(600, Math.max(1, (Math.round(+m.value) || 0) + +v)); },
        day: function (v, b) { var d = new Date(S.today + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - v); day = d.toISOString().slice(0, 10); box.querySelectorAll('[data-go=day]').forEach(function (x) { x.classList.toggle('on', x === b); }); },
        vest: function (v, b) { vest = !vest; b.classList.toggle('on', vest); b.setAttribute('aria-pressed', vest); },
        feel: function (f) { var m = Math.round(+document.getElementById('gw-m').value); if (!(m >= 1 && m <= 600)) { document.getElementById('gw-m').focus(); return; } log({ person: p.id, effort: day === S.today ? eff : 'usual', kind: therapy ? 'gentle' : 'walk', title: what, date: day, minutes: m, feel: f, vest: vest }); } });
  }

  /* ── Past workouts ── */
  function past(p, sure) {
    p = person(p.id);
    screen('past', '<div class="gw-narrow"><div class="gw-top"><h1>Past workouts</h1><button data-go="back">‹ Back</button></div><p id="gw-e" role="alert"></p>' + (p.recent.length ? '<ul class="gw-list">' + p.recent.map(function (r) {
      return '<li><div><b>' + nice(r.date) + '</b>: ' + esc(r.title) + (r.vest ? ' with the vest' : '') + '<small>' + plural(r.minutes, 'minute') + ' · ' + FEEL[r.feel] + '</small></div><button data-go="del" data-v="' + esc(r.id) + '">' + (sure === r.id ? 'Tap again to delete' : 'Delete') + '</button></li>';
    }).join('') + '</ul>' : '<p>Nothing yet.</p>') + '</div>',
      { back: function () { pick(p.id); }, del: async function (id) {
        if (sure !== id) return past(p, id);
        try { S = await call('/delete', { id: id }); save('gpState', S); past(p); } catch (e) { var m = document.getElementById('gw-e'); if (m) m.textContent = 'Couldn’t delete it. Check the internet connection.'; }
      } });
  }

  refresh();
  setInterval(refresh, 5 * 60e3);
  window.addEventListener('online', refresh);
})();
</script>
