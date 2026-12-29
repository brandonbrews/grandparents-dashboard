/* Gentle exercises for the grandparents' workouts: what each one is, which joints it loads, what to do instead,
   and a moving figure that shows how, drawn in code at the speed to follow.
   In a pose, angles are degrees on screen (0 right, 90 down, -90 up) and spots are on a 100 x 100 box with the floor
   at y = 93. A hand or foot goes to a spot (t) or hangs at fixed angles (a). Side views face right. */
(function () {
  var RAD = Math.PI / 180, LEN = { torso: 28, head: 10.5, ua: 14, fa: 13, th: 20, sh: 20, foot: 6 };
  function dir(a) { return [Math.cos(a * RAD), Math.sin(a * RAD)]; }
  function add(p, v, k) { return [p[0] + v[0] * k, p[1] + v[1] * k]; }

  /* Two-joint reach from base to target. bend 1 puts the middle joint forward (a knee), -1 back (an elbow). */
  function reach(base, target, l1, l2, bend) {
    var dx = target[0] - base[0], dy = target[1] - base[1], a = Math.atan2(dy, dx);
    var d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
    var A = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
    return [[base[0] + l1 * Math.cos(a - bend * A), base[1] + l1 * Math.sin(a - bend * A)], [base[0] + d * Math.cos(a), base[1] + d * Math.sin(a)]];
  }
  function limb(base, spec, l1, l2, bend) {
    if (spec.t) return reach(base, spec.t, l1, l2, bend);
    var m = add(base, dir(spec.a[0]), l1); return [m, add(m, dir(spec.a[1]), l2)];
  }
  function joints(p) {
    var hw = p.hw || 0, sw = p.sw || 0, side = dir(p.torso + 90), sh = add(p.hip, dir(p.torso), LEN.torso), J = { hip: p.hip, sh: sh };
    J.head = add(sh, dir(p.torso + (p.tilt || 0)), LEN.head);
    [['N', -1], ['F', 1]].forEach(function (x) {
      J['hip' + x[0]] = add(p.hip, side, x[1] * hw); J['sh' + x[0]] = add(sh, side, x[1] * sw);
      var leg = limb(J['hip' + x[0]], p['l' + x[0]], LEN.th, LEN.sh, p.kb === undefined ? 1 : p.kb), arm = limb(J['sh' + x[0]], p['a' + x[0]], LEN.ua, LEN.fa, p.eb || -1);
      J['k' + x[0]] = leg[0]; J['a' + x[0]] = leg[1]; J['e' + x[0]] = arm[0]; J['w' + x[0]] = arm[1];
    });
    return J;
  }
  function mix(a, b, f) {
    if (typeof a === 'number') return a + ((b === undefined ? a : b) - a) * f;
    if (Array.isArray(a)) return a.map(function (x, k) { return mix(x, b[k], f); });
    var o = {}; for (var k in a) o[k] = mix(a[k], b[k] === undefined ? a[k] : b[k], f); return o;
  }
  function o(base, more) { return Object.assign({}, base, more); }

  /* ── Poses ── foot tilt: tN and tF turn a foot; above 0 is up on the toes, below 0 lifts the toes. */
  var HOLD = { t: [61, 48] }, HOLD2 = { t: [62, 48] };
  var STAND = { hip: [48, 52.5], torso: -90, tN: 0, tF: 0, lN: { t: [49, 92] }, lF: { t: [46, 92] }, aN: HOLD, aF: HOLD2 };
  var FREE = o(STAND, { aN: { a: [98, 80] }, aF: { a: [84, 78] } });
  var SIT = { hip: [36, 72], torso: -92, tN: 0, tF: 0, lN: { t: [57, 92] }, lF: { t: [55, 92] }, aN: { t: [52, 68] }, aF: { t: [50, 68] } };
  var FRONT = { hip: [50, 52.5], torso: -90, hw: 4, sw: 8, kb: -1, lN: { t: [45, 92] }, lF: { t: [55, 92] }, aN: { t: [38, 49] }, aF: { t: [62, 49] }, eb: 1 };
  var LIE = { hip: [50, 87], torso: 180, tN: 0, tF: 0, lN: { a: [0, 0] }, lF: { a: [0, 0] }, aN: { a: [6, 0] }, aF: { a: [6, 0] } }, KNEEUP = o(LIE, { lF: { t: [77, 87] }, tF: 42 });
  var BRIDGE = o(LIE, { tilt: 0, lN: { t: [76, 87] }, lF: { t: [77, 87] }, tN: 41, tF: 41 });
  var ABOVE = { hip: [50, 72], torso: 180, hw: 4, sw: 8, lN: { a: [3, 3] }, lF: { a: [-3, -3] }, aN: { a: [14, 4] }, aF: { a: [-14, -4] } };
  var BED = { bed: 1 }, COUNTER = { counter: [59, 50] }, BACKCOUNTER = { back: 50 }, CHAIR = { chair: 36 };

  /* kf: poses in order, looping. t: seconds to reach the next pose. wait: seconds held first. say: label on the way. */
  var FIG = {
    seated_march: { kf: [SIT, o(SIT, { lN: { t: [57, 83] } }), SIT, o(SIT, { lF: { t: [55, 83] } })], t: [0.7, 0.7, 0.7, 0.7], say: ['Lift…', 'Lower', 'Other foot…', 'Lower'], props: CHAIR },
    ankle_pumps: { kf: [o(SIT, { lN: { t: [57, 92] }, tN: -28, tF: -28 }), o(SIT, { lN: { t: [57, 88.5] }, lF: { t: [55, 88.5] }, tN: 38, tF: 38 })], t: [1, 1], wait: [0.3, 0.3], say: ['Heels up…', 'Toes up…'], props: CHAIR },
    knee_extend: { kf: [SIT, o(SIT, { lN: { t: [75.5, 78] } })], t: [1.5, 2], wait: [0.3, 5], say: ['Straighten…', 'Lower slowly…'], props: CHAIR },
    thigh_squeeze: { kf: [o(SIT, { lN: { t: [73, 90] }, tN: -20 }), o(SIT, { lN: { t: [74.5, 90] }, tN: -32 })], t: [1, 1.2], wait: [0.6, 5], say: ['Tighten your thigh…', 'Let go…'], props: CHAIR },
    knee_bend: { kf: [o(SIT, { lN: { t: [66, 91.5] } }), o(SIT, { lN: { t: [48, 91] }, tN: 14 })], t: [2, 2], wait: [0.3, 1], say: ['Slide your foot back…', 'Slide it forward…'], props: CHAIR },
    sit_stand: { kf: [o(SIT, { aN: { a: [80, 20] }, aF: { a: [82, 22] } }), o(SIT, { torso: -60, tilt: -10, aN: { a: [70, 20] }, aF: { a: [72, 22] } }), o(STAND, { hip: [55, 52.5], lN: { t: [57, 92] }, lF: { t: [55, 92] }, aN: { a: [80, 20] }, aF: { a: [82, 22] } }), o(SIT, { torso: -62, tilt: -10, aN: { a: [70, 20] }, aF: { a: [72, 22] } })],
      t: [0.8, 1.4, 2, 0.8], wait: [0.4, 0, 0.6, 0], say: ['Lean forward…', 'Stand up…', 'Sit down slowly…', 'Rest'], props: CHAIR },
    blade_squeeze: { kf: [o(SIT, { aN: { a: [80, 5] }, aF: { a: [84, 5] } }), o(SIT, { aN: { a: [135, 15] }, aF: { a: [131, 15] } })], t: [1.2, 1.4], wait: [0.3, 2], say: ['Elbows back…', 'Let go…'], props: CHAIR },
    breathe: { kf: [SIT, o(SIT, { hip: [36, 71.6], torso: -90, aN: { t: [52, 67.4] }, aF: { t: [50, 67.4] } })], t: [4, 5], say: ['Breathe in…', 'Breathe out slowly…'], props: CHAIR },
    heel_raise: { kf: [STAND, o(STAND, { hip: [49.5, 48.5], lN: { t: [50, 88] }, lF: { t: [47, 88] }, tN: 42, tF: 42 })], t: [1.2, 2], wait: [0.3, 0.8], say: ['Up on your toes…', 'Lower slowly…'], props: COUNTER },
    toe_raise: { kf: [STAND, o(STAND, { hip: [46.5, 52.6], torso: -87, tN: -30, tF: -30 })], t: [1, 1.5], wait: [0.3, 0.8], say: ['Toes up…', 'Lower slowly…'], props: COUNTER },
    stand_march: { kf: [STAND, o(STAND, { lN: { t: [53, 78] } }), STAND, o(STAND, { lF: { t: [50, 78] } })], t: [0.7, 0.7, 0.7, 0.7], say: ['Lift…', 'Lower', 'Other foot…', 'Lower'], props: COUNTER },
    one_leg: { kf: [o(STAND, { lF: { t: [38, 84] }, tF: 25 }), o(STAND, { hip: [48.4, 52.5], lF: { t: [38, 83.6] }, tF: 25 })], t: [1.5, 1.5], say: ['Stand tall…', 'Breathe…'], props: COUNTER },
    heel_toe_stand: { kf: [o(STAND, { lN: { t: [54, 92] }, lF: { t: [45, 92] } }), o(STAND, { hip: [48.4, 52.5], lN: { t: [54, 92] }, lF: { t: [45, 92] } })], t: [1.5, 1.5], say: ['Stand tall…', 'Breathe…'], props: COUNTER },
    heel_toe_walk: { kf: [o(FREE, { lN: { t: [54, 92] }, lF: { t: [44, 92] } }), o(FREE, { lN: { t: [49, 92] }, lF: { t: [50, 84] } }), o(FREE, { lN: { t: [44, 92] }, lF: { t: [54, 92] } }), o(FREE, { lN: { t: [50, 84] }, lF: { t: [49, 92] } })],
      t: [0.9, 0.9, 0.9, 0.9], wait: [0.3, 0, 0.3, 0], say: ['Heel to toe…', 'Step', 'Heel to toe…', 'Step'], props: BACKCOUNTER },
    walk: { kf: [o(FREE, { hip: [48, 53.5], lN: { t: [59, 91] }, lF: { t: [38, 89] }, tN: -12, tF: 28, aN: { a: [112, 95] }, aF: { a: [68, 50] } }), o(FREE, { lN: { t: [49, 92] }, lF: { t: [46, 85] } }), o(FREE, { hip: [48, 53.5], lN: { t: [38, 89] }, lF: { t: [59, 91] }, tN: 28, tF: -12, aN: { a: [68, 50] }, aF: { a: [112, 95] } }), o(FREE, { lN: { t: [46, 85] }, lF: { t: [49, 92] } })],
      t: [0.4, 0.4, 0.4, 0.4], say: ['Easy pace', 'Easy pace', 'Easy pace', 'Easy pace'] },
    side_leg: { kf: [FRONT, o(FRONT, { lF: { t: [77, 87] } }), FRONT, o(FRONT, { lN: { t: [23, 87] } })], t: [1.2, 1.6, 1.2, 1.6], wait: [0.3, 0.6, 0.3, 0.6], say: ['Out to the side…', 'Back in slowly…', 'Other leg…', 'Back in slowly…'], props: BACKCOUNTER },
    side_steps: { kf: [o(FRONT, { hip: [38, 52.5], lN: { t: [33, 92] }, lF: { t: [43, 92] }, aN: { t: [26, 49] }, aF: { t: [50, 49] } }), o(FRONT, { hip: [46, 53.5], lN: { t: [33, 92] }, lF: { t: [59, 92] }, aN: { t: [34, 49] }, aF: { t: [58, 49] } }), o(FRONT, { hip: [54, 52.5], lN: { t: [49, 92] }, lF: { t: [59, 92] }, aN: { t: [42, 49] }, aF: { t: [66, 49] } }), o(FRONT, { hip: [46, 53.5], lN: { t: [33, 92] }, lF: { t: [59, 92] }, aN: { t: [34, 49] }, aF: { t: [58, 49] } })],
      t: [0.9, 0.9, 0.9, 0.9], wait: [0.3, 0.1, 0.3, 0.1], say: ['Step out…', 'Feet together', 'Step back…', 'Feet together'], props: BACKCOUNTER },
    wall_push: { kf: [{ hip: [50.4, 53.4], torso: -75, tN: 0, tF: 0, lN: { t: [40, 92] }, lF: { t: [38, 92] }, aN: { t: [80, 34] }, aF: { t: [80, 32] } }, { hip: [54.4, 54.6], torso: -69, tN: 6, tF: 6, lN: { t: [40, 92] }, lF: { t: [38, 92] }, aN: { t: [80, 34] }, aF: { t: [80, 32] } }],
      t: [2, 1.4], wait: [0.3, 0.3], say: ['Lean in slowly…', 'Push away…'], props: { wall: 82 } },
    counter_push: { kf: [{ hip: [44.6, 59.5], torso: -54, tN: 12, tF: 12, lN: { t: [21, 91] }, lF: { t: [19, 91] }, aN: { t: [74, 55] }, aF: { t: [76, 55] } }, { hip: [50, 63.5], torso: -44, tN: 16, tF: 16, lN: { t: [21, 91] }, lF: { t: [19, 91] }, aN: { t: [74, 55] }, aF: { t: [76, 55] } }],
      t: [2, 1.4], wait: [0.3, 0.3], say: ['Lower slowly…', 'Push away…'], props: { counter: [70, 57] } },
    step_up: { kf: [STAND, o(STAND, { lN: { t: [58, 79] } }), o(STAND, { hip: [54, 46], lN: { t: [59, 83] }, lF: { t: [47, 90] }, tF: 25 }), o(STAND, { hip: [58, 43.5], lN: { t: [59, 83] }, lF: { t: [57, 83] }, aN: { t: [66, 40] }, aF: { t: [67, 40] } }), o(STAND, { hip: [54, 46], lN: { t: [59, 83] }, lF: { t: [47, 90] }, tF: 25 }), o(STAND, { lN: { t: [58, 79] } })],
      t: [0.8, 0.7, 1, 1, 0.7, 0.8], wait: [0.3, 0, 0, 0.6, 0, 0], say: ['One foot up…', 'Step up…', 'Stand tall', 'One foot down…', 'Other foot down', ''], props: { step: [53, 72, 84], rail: 1 } },
    counter_squat: { kf: [STAND, o(STAND, { hip: [36, 65], torso: -62, tilt: -10 })], t: [2, 1.5], wait: [0.4, 0.5], say: ['Sit back slowly…', 'Stand up tall…'], props: COUNTER },
    chair_push: { kf: [o(SIT, { aN: { t: [44, 62] }, aF: { t: [45, 62] } }), o(SIT, { hip: [37, 65], torso: -88, aN: { t: [44, 62] }, aF: { t: [45, 62] } })], t: [1.4, 1.8], wait: [0.4, 1.5], say: ['Push down, lift up…', 'Lower slowly…'], props: { chair: 36, arms: 36 } },
    lying_squeeze: { kf: [o(LIE, { lN: { t: [89.5, 87] }, tN: 8 }), o(LIE, { lN: { a: [0, 0] }, tN: -18 })], t: [1, 1.2], wait: [0.6, 5], say: ['Press your knee down…', 'Let go…'], props: BED },
    glute_squeeze: { kf: [LIE, o(LIE, { hip: [50, 85.8] })], t: [1, 1.2], wait: [0.6, 5], say: ['Squeeze your buttocks…', 'Let go…'], props: BED },
    heel_slide: { kf: [LIE, o(LIE, { lN: { t: [74, 87] }, tN: 25 })], t: [2, 2], wait: [0.3, 1], say: ['Slide your heel up…', 'Slide it back…'], props: BED },
    leg_raise: { kf: [KNEEUP, o(KNEEUP, { lN: { a: [-20, -20] }, tN: -10 })], t: [1.6, 2], wait: [0.4, 2], say: ['Lift, knee straight…', 'Lower slowly…'], props: BED },
    lying_pumps: { kf: [o(LIE, { tN: 45, tF: 45 }), o(LIE, { tN: -20, tF: -20 })], t: [1.2, 1.2], wait: [0.4, 0.4], say: ['Pull your toes up…', 'Point them down…'], props: BED },
    bridge: { kf: [BRIDGE, o(BRIDGE, { hip: [48, 76.5], torso: 158, tilt: 22, tN: 28, tF: 28 })], t: [1.5, 2], wait: [0.5, 1.5], say: ['Squeeze and lift…', 'Lower slowly…'], props: BED },
    leg_slide: { kf: [ABOVE, o(ABOVE, { lF: { a: [-24, -24] } })], t: [1.8, 1.8], wait: [0.4, 0.4], say: ['Slide out to the side…', 'Slide back in…'], props: { above: 1 } },
    side_leg_one: { kf: [FRONT, o(FRONT, { lF: { t: [73, 88] } })], t: [1.2, 1.6], wait: [0.4, 0.6], say: ['Out to the side…', 'Back in slowly…'], props: BACKCOUNTER },
    short_arc: { kf: [o(KNEEUP, { lN: { a: [-24, 24] } }), o(KNEEUP, { lN: { a: [-24, -20] }, tN: -10 })], t: [1.4, 2], wait: [0.4, 5], say: ['Straighten your knee…', 'Lower slowly…'], props: { bed: 1, roll: [68, 85.5] } },
    calf_stretch: { kf: [{ hip: [53, 57], torso: -72, tN: 0, tF: 0, lN: { t: [58, 92] }, lF: { t: [32, 91] }, aN: { t: [80, 36] }, aF: { t: [80, 34] }, eb: 1 }, { hip: [54, 57.2], torso: -72, tN: 0, tF: 0, lN: { t: [58, 92] }, lF: { t: [32, 91] }, aN: { t: [80, 36] }, aF: { t: [80, 34] }, eb: 1 }], t: [2, 2], say: ['Hold, gently…', 'Breathe…'], props: { wall: 82 } }
  };

  /* ── The exercises ── loads: joints it works. instead: what to offer when one of those is sore, best first.
     dose: how much of it to do when it's standing in for something else. each: reps or time are per side. */
  var MOVES = {
    breathe: { name: 'Slow breathing', emoji: '🌬️', loads: [], instead: [], dose: { secs: 60 },
      how: ['Sit back, feet flat, shoulders loose.', 'Breathe in through your nose for about 4 seconds.', 'Breathe out slowly for about 5.'], care: 'Go back to normal breathing if you feel light-headed.' },
    ankle_pumps: { name: 'Seated ankle pumps', emoji: '🦶', loads: ['ankles'], instead: ['blade_squeeze', 'breathe'], dose: { reps: 10 },
      how: ['Sit with both feet flat.', 'Lift your heels, then lower them.', 'Lift your toes, then lower them. That’s one.'], care: 'Keep it slow and easy.' },
    seated_march: { name: 'Seated marching', emoji: '🪑', loads: ['hips'], instead: ['ankle_pumps', 'blade_squeeze'], dose: { secs: 30 },
      how: ['Sit tall near the front of a sturdy chair.', 'Lift one foot a few inches, then lower it.', 'Switch feet at a comfortable pace.'], care: 'Small lifts are fine. Don’t lean back.' },
    knee_extend: { name: 'Seated leg straightening', emoji: '🦵', loads: ['knees'], instead: ['thigh_squeeze', 'ankle_pumps', 'blade_squeeze'], dose: { reps: 6 }, each: 'leg',
      how: ['Sit back with your thighs supported.', 'Straighten one leg as far as is comfortable.', 'Hold for up to 5 seconds, then lower it slowly.'], care: 'Stop short of straight if it pulls in your back or behind your knee.' },
    thigh_squeeze: { name: 'Thigh squeeze', emoji: '🦵', loads: [], instead: [], dose: { reps: 5 }, each: 'leg',
      how: ['Sit back with one leg out in front, heel on the floor.', 'Tighten the top of your thigh, as if pressing your knee down.', 'Hold for 5 seconds, then let go.'], care: 'It should feel like the muscle working, not pain in the knee.' },
    knee_bend: { name: 'Seated knee bends', emoji: '🪑', loads: ['knees'], instead: ['thigh_squeeze', 'ankle_pumps'], dose: { reps: 8 }, each: 'leg',
      how: ['Sit near the front of a sturdy chair, foot flat.', 'Slide your foot back under the chair as far as is comfortable.', 'Slide it forward again.'], care: 'Go to a mild stretch, never into sharp pain.' },
    sit_stand: { name: 'Stand up and sit down', emoji: '🪑', loads: ['knees', 'hips', 'back'], instead: ['knee_extend', 'thigh_squeeze', 'heel_raise', 'seated_march'], dose: { reps: 5 },
      how: ['Use a sturdy chair with its back against a wall.', 'Feet under your knees. Lean forward, nose over toes.', 'Push up to standing, then sit down slowly.'], care: 'Use your hands as much as you need. Pause standing if you feel dizzy.' },
    blade_squeeze: { name: 'Shoulder blade squeeze', emoji: '🤗', loads: ['shoulders'], instead: ['ankle_pumps', 'breathe'], dose: { reps: 8 },
      how: ['Sit tall, elbows bent at your sides.', 'Draw your elbows back and gently squeeze your shoulder blades.', 'Hold for 2 seconds, then let go.'], care: 'Keep your shoulders down and your neck relaxed.' },
    heel_raise: { name: 'Heel raises at the counter', emoji: '🩰', loads: ['ankles'], instead: ['knee_extend', 'seated_march'], dose: { reps: 8 },
      how: ['Stand at the counter with both hands on it.', 'Rise up onto your toes.', 'Lower your heels slowly.'], care: 'Keep your weight over your big toes so your ankles don’t roll out.' },
    toe_raise: { name: 'Toe raises at the counter', emoji: '👣', loads: ['ankles'], instead: ['knee_extend', 'seated_march'], dose: { reps: 8 },
      how: ['Stand at the counter with both hands on it.', 'Lift the front of both feet, heels down.', 'Lower slowly.'], care: 'Hold on with both hands. Don’t lean back.' },
    stand_march: { name: 'Marching at the counter', emoji: '🥁', loads: ['hips', 'knees', 'ankles'], instead: ['seated_march', 'ankle_pumps'], dose: { secs: 45 },
      how: ['Stand tall with your hands on the counter.', 'Lift one knee, then the other.', 'Keep a steady, easy pace.'], care: 'Knees don’t need to go high.' },
    side_leg: { name: 'Side leg lifts', emoji: '↔️', loads: ['hips', 'back'], instead: ['knee_extend', 'ankle_pumps'], dose: { reps: 5 }, each: 'leg',
      how: ['Face the counter with both hands on it.', 'Move one leg out to the side, toes facing forward.', 'Bring it back slowly. Then the other leg.'], care: 'Stay upright. A small lift done tall beats a big one leaning over.' },
    side_steps: { name: 'Side steps along the counter', emoji: '🦀', loads: ['hips', 'knees', 'ankles'], instead: ['seated_march', 'ankle_pumps'], dose: { secs: 20 },
      how: ['Face the counter, hands resting on it.', 'Step to the side, then bring your feet together.', 'Go to the end and come back.'], care: 'Clear rugs and anything on the floor first.' },
    heel_toe_stand: { name: 'Heel-to-toe stand', emoji: '⚖️', loads: ['ankles'], instead: ['seated_march', 'ankle_pumps'], dose: { secs: 10 }, each: 'side',
      how: ['Stand at the counter, hands on it.', 'Put one foot in front of the other, heel near toe.', 'Look straight ahead and hold. Then swap feet.'], care: 'Set your feet a little wider if you wobble. Keep the counter in reach.' },
    one_leg: { name: 'One-leg stand', emoji: '🦩', loads: ['ankles', 'knees', 'hips'], instead: ['heel_toe_stand', 'knee_extend', 'ankle_pumps'], dose: { secs: 10 }, each: 'leg',
      how: ['Stand at the counter, hands on it.', 'Lift one foot just off the floor.', 'Stand tall and hold. Then the other leg.'], care: 'Keep the counter in reach the whole time.' },
    heel_toe_walk: { name: 'Heel-to-toe walk', emoji: '👣', loads: ['ankles', 'knees'], instead: ['heel_toe_stand', 'seated_march', 'ankle_pumps'], dose: { secs: 20 },
      how: ['Walk beside the counter with one hand on it.', 'Put each heel just in front of the other toes.', 'Look ahead, not down. Turn around slowly.'], care: 'Clear rugs and anything on the floor first.' },
    wall_push: { name: 'Wall push-ups', emoji: '🧱', loads: ['shoulders', 'wrists', 'neck'], instead: ['blade_squeeze', 'ankle_pumps'], dose: { reps: 6 },
      how: ['Stand at arm’s length, hands flat on the wall at chest height.', 'Bend your elbows and lean in slowly.', 'Push yourself back.'], care: 'Keep your neck in line with your back. Don’t poke your chin forward.' },
    counter_push: { name: 'Counter push-ups', emoji: '💪', loads: ['shoulders', 'wrists', 'neck', 'back'], instead: ['wall_push', 'blade_squeeze', 'ankle_pumps'], dose: { reps: 6 },
      how: ['Hands on the edge of a fixed counter, feet stepped back.', 'Body straight, lower your chest toward the counter.', 'Push yourself back.'], care: 'Use a counter that can’t move, never a table or chair.' },
    step_up: { name: 'Step-ups', emoji: '🪜', loads: ['knees', 'hips', 'ankles', 'back'], instead: ['sit_stand', 'knee_extend', 'heel_raise', 'ankle_pumps'], dose: { reps: 5 }, each: 'leg',
      how: ['Use the bottom stair and hold the rail.', 'Step up with one foot, then the other.', 'Step down slowly. Switch the leading foot halfway.'], care: 'Whole foot on the step. Always hold the rail.' },
    counter_squat: { name: 'Counter squats', emoji: '🏋️', loads: ['knees', 'hips', 'back'], instead: ['heel_raise', 'knee_extend', 'thigh_squeeze', 'seated_march'], dose: { reps: 8 },
      how: ['Stand at the counter, hands on it, feet hip-width apart.', 'Sit back as if there’s a chair behind you, only as low as feels good.', 'Push through your heels to stand tall.'], care: 'Keep your heels down. Go less deep if your knees complain.' },
    chair_push: { name: 'Chair push-ups', emoji: '💺', loads: ['shoulders', 'wrists'], instead: ['blade_squeeze', 'ankle_pumps'], dose: { reps: 5 },
      how: ['Sit in a sturdy chair with arms, hands on the armrests.', 'Push down to lift yourself a few inches. Your legs can help.', 'Hold for a second or two, then lower slowly.'], care: 'Use a chair without wheels. Put the chair against a wall so it can’t slide.' },
    lying_squeeze: { name: 'Thigh squeeze, lying down', emoji: '🛏️', loads: [], instead: [], dose: { reps: 5 }, each: 'leg',
      how: ['Lie on your back, legs straight.', 'Tighten the top of your thigh and press the back of your knee down.', 'Hold for 5 seconds, then let go.'], care: 'Also called a quad set. It should feel like the muscle working, not pain in the knee.' },
    glute_squeeze: { name: 'Buttock squeeze, lying down', emoji: '🛏️', loads: [], instead: [], dose: { reps: 5 },
      how: ['Lie on your back, legs straight.', 'Squeeze your buttocks together.', 'Hold for 5 seconds, then let go.'], care: 'Keep your back relaxed on the bed.' },
    heel_slide: { name: 'Heel slides', emoji: '🛏️', loads: ['knees'], instead: ['lying_squeeze', 'lying_pumps'], dose: { reps: 5 }, each: 'leg',
      how: ['Lie on your back, legs straight, kneecap pointing up.', 'Slide your heel along the bed toward you to bend your knee.', 'Slide it back until your leg is straight.'], care: 'Go to a mild stretch, never into sharp pain.' },
    leg_raise: { name: 'Straight leg raises', emoji: '🛏️', loads: ['hips', 'back'], instead: ['lying_squeeze', 'lying_pumps'], dose: { reps: 5 }, each: 'leg',
      how: ['Lie on your back with your other knee bent, foot flat.', 'Keep this knee straight and lift the leg, no higher than 12 inches.', 'Hold for a few seconds, then lower it slowly.'], care: 'Stop if it pulls in your back.' },
    lying_pumps: { name: 'Ankle pumps, lying down', emoji: '🛏️', loads: ['ankles'], instead: ['glute_squeeze', 'blade_squeeze'], dose: { reps: 10 },
      how: ['Lie on your back, legs straight.', 'Point both feet down, away from you.', 'Pull them back up toward you. That’s one.'], care: 'Keep it slow and easy.' },
    bridge: { name: 'Bridges', emoji: '🛏️', loads: ['back', 'hips'], instead: ['glute_squeeze', 'lying_squeeze', 'lying_pumps'], dose: { reps: 5 },
      how: ['Lie on your back, knees bent, feet flat.', 'Tighten your buttocks and lift your hips off the bed.', 'Hold for a second or two, then lower slowly.'], care: 'Keep your neck relaxed. Stop if it pulls in your back.' },
    leg_slide: { name: 'Straight leg slides', emoji: '🛏️', loads: ['hips'], instead: ['lying_squeeze', 'lying_pumps'], dose: { reps: 5 }, each: 'leg',
      how: ['Lie on your back, legs straight, toes pointing up.', 'Slide one leg out to the side, knee straight.', 'Slide it back to the middle.'], care: 'Keep your heel on the bed. A small slide is fine.' },
    side_leg_one: { name: 'Side leg lifts, one leg', emoji: '↔️', loads: ['hips', 'back'], instead: ['knee_extend', 'ankle_pumps'], dose: { reps: 5 },
      how: ['Hold the counter and stand on your stronger leg.', 'Move the other leg out to the side about 12 inches, knee straight.', 'Bring it back slowly. Do them all with the same leg.'], care: 'Stay upright. A small lift done tall beats a big one leaning over.' },
    short_arc: { name: 'Lying kicks over a towel roll', emoji: '🛏️', loads: ['knees'], instead: ['lying_squeeze', 'lying_pumps'], dose: { reps: 5 }, each: 'leg',
      how: ['Lie on your back with a rolled towel or blanket under your knee.', 'Lift your foot until your knee is straight. The knee stays on the roll.', 'Hold for 5 seconds, then lower it slowly.'], care: 'Also called short arc quads. Stop short of straight if it hurts.' },
    calf_stretch: { name: 'Calf stretch at the wall', emoji: '🧘', loads: ['ankles'], instead: ['breathe'], dose: { secs: 20 }, each: 'side',
      how: ['Hands on the wall, one foot back.', 'Keep your back heel down and lean in a little.', 'Hold a gentle stretch. Then switch.'], care: 'It should feel like a mild pull, never a pain.' }
  };
  var AREAS = { neck: 'Neck', shoulders: 'Shoulders', wrists: 'Wrists', back: 'Back', hips: 'Hips', knees: 'Knees', ankles: 'Ankles or feet' };

  /* For choosing extra exercises. The first group is done lying down. */
  var GROUPS = [['For the knee, lying down', ['lying_squeeze', 'heel_slide', 'leg_raise', 'short_arc', 'glute_squeeze', 'bridge', 'leg_slide', 'lying_pumps']],
    ['In a chair', ['ankle_pumps', 'thigh_squeeze', 'knee_bend', 'knee_extend', 'chair_push', 'seated_march', 'sit_stand', 'blade_squeeze', 'breathe']],
    ['Standing', ['heel_raise', 'toe_raise', 'stand_march', 'counter_squat', 'side_leg', 'side_leg_one', 'side_steps', 'step_up', 'wall_push', 'counter_push', 'heel_toe_stand', 'one_leg', 'heel_toe_walk', 'calf_stretch']]];

  /* One day's exercises at someone's step (0 = first), changed to go easy on sore joints. A move that loads one is
     replaced by the first stand-in that doesn't and isn't already there, or left out. */
  function build(list, step, sore) {
    var at = function (v) { return v ? v[Math.min(step, v.length - 1)] : undefined; };
    var hurts = function (id) { return MOVES[id].loads.filter(function (a) { return sore.indexOf(a) !== -1; }); };
    var plan = list.filter(function (x) { return MOVES[x.move] && step + 1 >= (x.from || 1) && step + 1 <= (x.to || 99); });
    var used = plan.map(function (x) { return x.move; }), out = [], rested = [];
    plan.forEach(function (x) {
      var why = hurts(x.move);
      if (!why.length) { out.push({ id: x.move, reps: at(x.reps), secs: at(x.secs), sets: at(x.sets) || 1, note: at(x.note) || '' }); return; }
      var next = MOVES[x.move].instead.filter(function (id) { return used.indexOf(id) === -1 && !hurts(id).length; })[0];
      if (!next) { rested.push({ id: x.move, why: why }); return; }
      used.push(next);
      out.push({ id: next, reps: MOVES[next].dose.reps, secs: MOVES[next].dose.secs, sets: 1, note: '', was: x.move, why: why });
    });
    return { moves: out, rested: rested };
  }

  /* ── Drawing ── */
  var COL = { main: '#F2F4F8', far: '#7C8BA5', prop: '#4A5A75', edge: '#FFD166' };
  function poseAt(d, ts) {
    var n = d.kf.length, total = 0, k;
    for (k = 0; k < n; k++) total += d.t[k] + ((d.wait || [])[k] || 0);
    ts = ts % total;
    for (k = 0; k < n; k++) {
      var w = (d.wait || [])[k] || 0;
      if (ts < w) return { p: d.kf[k], say: d.say[k] };
      ts -= w;
      if (ts < d.t[k]) { var f = ts / d.t[k]; return { p: mix(d.kf[k], d.kf[(k + 1) % n], f * f * (3 - 2 * f)), say: d.say[k] }; }
      ts -= d.t[k];
    }
    return { p: d.kf[0], say: d.say[0] };
  }
  function draw(ctx, w, h, d, p) {
    var s = Math.min(w / 100, h / 90), ox = (w - 100 * s) / 2, oy = h - 97 * s, J = joints(p), pr = d.props || {}, front = !!p.hw;
    function line(pts, c, lw) {
      ctx.strokeStyle = c; ctx.lineWidth = lw * s; ctx.beginPath();
      pts.forEach(function (q, k) { ctx[k ? 'lineTo' : 'moveTo'](ox + q[0] * s, oy + q[1] * s); }); ctx.stroke();
    }
    ctx.lineCap = ctx.lineJoin = 'round';
    if (pr.above) line([[4, 48], [96, 48], [96, 94], [4, 94], [4, 48]], COL.edge, 2);
    else line([[4, 95.5], [96, 95.5]], COL.prop, 1.5);
    if (pr.chair) { var c = pr.chair; line([[c - 9, 77], [c + 11, 77]], COL.prop, 4); line([[c - 9, 77], [c - 12, 42]], COL.prop, 4); line([[c - 9, 79], [c - 9, 94]], COL.prop, 3); line([[c + 10, 79], [c + 10, 94]], COL.prop, 3); }
    if (pr.arms) line([[pr.arms - 9, 63.5], [pr.arms + 10, 63.5], [pr.arms + 10, 77]], COL.edge, 2.5);
    if (pr.bed) line([[3, 92], [97, 92]], COL.edge, 3);
    if (pr.roll) { ctx.fillStyle = COL.prop; ctx.beginPath(); ctx.arc(ox + pr.roll[0] * s, oy + pr.roll[1] * s, 5 * s, 0, 7); ctx.fill(); }
    if (pr.counter) { var x = pr.counter[0], y = pr.counter[1]; line([[x, y], [94, y]], COL.edge, 3); line([[x + 5, y + 3], [x + 5, 94]], COL.prop, 2.5); line([[92, y + 3], [92, 94]], COL.prop, 2.5); }
    if (pr.back) { line([[8, pr.back], [92, pr.back]], COL.edge, 3); line([[12, pr.back + 3], [12, 94]], COL.prop, 2.5); line([[88, pr.back + 3], [88, 94]], COL.prop, 2.5); }
    if (pr.wall) line([[pr.wall, 14], [pr.wall, 95]], COL.edge, 3);
    if (pr.step) { var q = pr.step; line([[q[0], q[2] + 3], [q[1], q[2] + 3], [q[1], 94], [q[0], 94], [q[0], q[2] + 3]], COL.prop, 3); }
    if (pr.rail) { line([[58, 50], [74, 34]], COL.edge, 3); line([[74, 34], [74, 94]], COL.prop, 2.5); }
    function foot(k, a, tilt) { return add(a, front ? [0, 1] : dir(Math.atan2(a[1] - k[1], a[0] - k[0]) / RAD - 90 + (tilt || 0)), front ? 1 : LEN.foot); }
    var far = front ? COL.main : COL.far;
    line([J.hipF, J.kF, J.aF], far, 6); line([J.aF, foot(J.kF, J.aF, p.tF)], far, 5); line([J.shF, J.eF, J.wF], far, 5);
    line([J.hipN, J.hipF], COL.main, 6); line([J.shN, J.shF], COL.main, 6); line([J.hip, J.sh], COL.main, 7);
    line([J.hipN, J.kN, J.aN], COL.main, 6); line([J.aN, foot(J.kN, J.aN, p.tN)], COL.main, 5); line([J.shN, J.eN, J.wN], COL.main, 5);
    ctx.fillStyle = COL.main; ctx.beginPath(); ctx.arc(ox + J.head[0] * s, oy + J.head[1] * s, 6.5 * s, 0, 7); ctx.fill();
  }
  var raf = 0, born = 0;
  function frame(now) {
    raf = 0; var c = document.querySelector('canvas[data-fig]'); if (!c) return;
    var d = FIG[c.dataset.fig]; if (!d) return;
    var r = c.getBoundingClientRect(), k = window.devicePixelRatio || 1, W = Math.round(r.width * k), H = Math.round(r.height * k);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    var at = poseAt(d, (now - born) / 1000), ctx = c.getContext('2d'); ctx.clearRect(0, 0, W, H); draw(ctx, W, H, d, at.p);
    var label = document.getElementById('figsay'); if (label && label.textContent !== at.say) label.textContent = at.say;
    raf = requestAnimationFrame(frame);
  }
  window.Gentle = { MOVES: MOVES, AREAS: AREAS, GROUPS: GROUPS, FIG: FIG, build: build, draw: draw, poseAt: poseAt,
    animate: function () { born = performance.now(); if (!raf) raf = requestAnimationFrame(frame); } };
})();
