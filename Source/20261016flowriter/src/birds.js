// =====================================================================
// The FloWriter flock: front-facing, slightly blocky birds drawn as SVG,
// and the feather quill they write with. Every bird is the same simple
// body with its own colors, beak, crest and extras, so adding one is a
// line in BIRDS.
// =====================================================================
const BIRD_INK = '#1c1a33';
const BIRDS = {
  jay:      { body: '#3f8ee6', belly: '#ffffff', wing: '#2a6fc4', beak: '#2b2940', feet: '#2b2940', crest: 'spike' },
  owl:      { body: '#c47a3d', belly: '#f7dcae', wing: '#a5622c', beak: '#ffb833', feet: '#ffb833', crest: 'ears', extra: 'rings' },
  robin:    { body: '#8d6b55', belly: '#ff6a45', wing: '#75563f', beak: '#ffc93c', feet: '#e58a2a' },
  chick:    { body: '#ffd23f', belly: '#ffe98a', wing: '#f5b81c', beak: '#ff8a2a', feet: '#ff8a2a', crest: 'tuft', beakShape: 'wide' },
  penguin:  { body: '#2f2d52', belly: '#ffffff', wing: '#2f2d52', beak: '#ff9a2a', feet: '#ff9a2a', extra: 'mask' },
  parrot:   { body: '#f0412e', belly: '#ffd23f', wing: '#3f8ee6', beak: '#f5ead2', feet: '#8a8799', crest: 'plume', beakShape: 'hook' },
  flamingo: { body: '#ff8dc0', belly: '#ffb5d6', wing: '#f76aa6', beak: '#fff1f6', feet: '#f76aa6', beakShape: 'droop', legs: 'long' },
  toucan:   { body: '#2b2940', belly: '#ffffff', wing: '#2b2940', beak: '#ff9a2a', feet: '#3f8ee6', beakShape: 'big' },
  peacock:  { body: '#12a594', belly: '#5fdcc4', wing: '#0c7f8c', beak: '#ffc93c', feet: '#e58a2a', crest: 'crown', extra: 'fan' },
};
const BIRD_KINDS = Object.keys(BIRDS);
// The quill, tip at (0,0) pointing up. One path string, used by SVG here and by the canvases (Path2D).
const QUILL = { vane: 'M0 0C-11-12-12-40 0-62C12-40 11-12 0 0Z', spine: 'M0 9V-50', barbs: 'M0-14l-6-5M0-26l-7-5M0-38l-6-5M0-14l6-5M0-26l7-5M0-38l6-5' };

function quillParts(color, o){
  return `<path d="${QUILL.vane}" fill="${color}" ${o}/><path d="${QUILL.spine}" fill="none" ${o}/><path d="${QUILL.barbs}" fill="none" stroke="${BIRD_INK}" stroke-width="1.6" stroke-linecap="round"/>`;
}
// A feather on its own, for decoration.
function feather(color = '#ff8dc0', cls = ''){
  const o = `stroke="${BIRD_INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  return `<svg class="feather ${cls}" viewBox="-16 -66 32 80" aria-hidden="true">${quillParts(color, o)}</svg>`;
}

const SPARKLE = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c2 9 6 13 17 17-11 4-15 8-17 17-2-9-6-13-17-17 11-4 15-8 17-17z" fill="#ffc93c" stroke="${BIRD_INK}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
// An ink blot like the ones in the scroll intro, as a sticker: a lumpy circle and a few drops. `seed` picks the shape.
function inkBlot(color, seed = 1, cls = ''){
  const r = rng(seed), n = 10, P = Array.from({ length: n }, (_, j) => { const a = j / n * 6.283, m = 30 * (.8 + r() * .4); return [Math.cos(a) * m, Math.sin(a) * m]; });
  const mid = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  const d = `M${mid(P[n - 1], P[0])}` + P.map((p, j) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, P[(j + 1) % n])}`).join('') + 'Z';
  const drops = Array.from({ length: 3 + Math.floor(r() * 3) }, () => { const a = r() * 6.283, k = 38 + r() * 7; return `<circle cx="${(Math.cos(a) * k).toFixed(1)}" cy="${(Math.sin(a) * k).toFixed(1)}" r="${(2.5 + r() * 4).toFixed(1)}"/>`; }).join('');
  return `<svg class="splat ${cls}" viewBox="-50 -50 100 100" aria-hidden="true"><g fill="${color}" stroke="${BIRD_INK}" stroke-width="2.5" stroke-linejoin="round"><path d="${d}"/>${drops}</g></svg>`;
}
// Loose clouds for the sky (styled by .sky in the shell). Each has its own height, size and speed: bigger clouds
// are nearer, so they cross faster. --x and --dx are for the scroll intro, where clouds part instead of drifting.
function sky(n = 5, seed = 4, cls = ''){
  const r = rng(seed);
  return `<div class="sky ${cls}" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const w = 110 + r() * 170, t = 110 - w * .25 + r() * 16;
    return `<i style="--y:${(4 + r() * 62).toFixed(0)}%;--w:${w.toFixed(0)}px;--t:${t.toFixed(0)}s;--d:-${(r() * t).toFixed(0)}s;--x:${(i / n * 92 + r() * 6).toFixed(0)}%;--dx:${(i % 2 ? 1 : -1) * Math.round(60 + r() * 50)}vw"></i>`; }).join('')}</div>`;
}
// A star for the quest path and the HUD: gold when earned, hollow when not.
const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z" fill="${on ? '#ffc93c' : 'rgba(127,135,146,.25)'}" stroke="${BIRD_INK}" stroke-width="1.8" stroke-linejoin="round"${on ? '' : ' stroke-opacity=".45"'}/></svg>`;
// The quill on a canvas, writing: its nib sits on (x, y) and it leans to the right.
let quillPaths = null;
function drawQuill(g, x, y, color, size = 1){
  quillPaths = quillPaths || { vane: new Path2D(QUILL.vane), spine: new Path2D(QUILL.spine), barbs: new Path2D(QUILL.barbs) };
  g.save(); g.translate(x, y); g.rotate(.42); g.scale(size, size); g.translate(0, -9); g.lineJoin = g.lineCap = 'round'; g.setLineDash([]);
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(quillPaths.vane); g.stroke(quillPaths.spine); // light rim, as on the birds
  g.fillStyle = color; g.fill(quillPaths.vane); g.strokeStyle = BIRD_INK; g.lineWidth = 3; g.stroke(quillPaths.vane); g.stroke(quillPaths.spine);
  g.lineWidth = 1.6; g.stroke(quillPaths.barbs); g.restore();
}

// hold: 'quill' | 'note' | 'star' (what the bird has with it). mood: 'wink' | 'happy' (eyes).
function bird(kind, { cls = '', hold = '', mood = '', quill = '#ff8dc0' } = {}){
  const b = BIRDS[kind] || BIRDS.jay, K = BIRD_INK;
  const o = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const up = b.legs === 'long' ? -16 : 0; // long legs lift the body
  let back = '', top = '';
  if (b.extra === 'fan') back += `<path d="M2 82A58 58 0 0 1 118 82Z" fill="${b.wing}" ${o}/>`
    + [[14, 66], [24, 44], [44, 29], [76, 29], [96, 44], [106, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#ffc93c" stroke="${K}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2.6" fill="#3f8ee6"/>`).join('');
  if (b.crest === 'ears') back += `<path d="M31 46L27 20L48 34ZM89 46L93 20L72 34Z" fill="${b.body}" ${o}/>`;
  if (b.crest === 'spike') back += `<path d="M46 38Q50 14 68 8Q65 22 74 38Z" fill="${b.wing}" ${o}/>`;
  if (b.crest === 'plume') back += `<ellipse cx="49" cy="24" rx="6" ry="13" transform="rotate(-26 49 24)" fill="#ffd23f" ${o}/><ellipse cx="71" cy="24" rx="6" ry="13" transform="rotate(26 71 24)" fill="#5cc66c" ${o}/><ellipse cx="60" cy="20" rx="6" ry="14" fill="#3f8ee6" ${o}/>`;
  if (b.crest === 'crown') back += `<path d="M60 34L46 14M60 34V10M60 34L74 14" fill="none" ${o}/>` + [[46, 13], [60, 9], [74, 13]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#ffc93c" stroke="${K}" stroke-width="2"/>`).join('');
  if (b.crest === 'tuft') top += `<path d="M60 31q-10-13-17-6M60 31q-2-15 3-18M60 31q9-11 16-4" fill="none" ${o}/>`;

  const legs = `<path d="M49 ${102 + up}V122M71 ${102 + up}V122" fill="none" ${o}/><path d="M40 126q9-10 18 0zM62 126q9-10 18 0z" fill="${b.feet}" ${o}/>`;
  const wingL = `<ellipse cx="25" cy="78" rx="10" ry="20" transform="rotate(14 25 78)" fill="${b.wing}" ${o}/>`;
  // the right wing lifts to hold the quill
  const wingR = hold === 'quill' ? `<ellipse cx="97" cy="82" rx="9" ry="19" transform="rotate(-42 97 82)" fill="${b.wing}" ${o}/>` : `<ellipse cx="95" cy="78" rx="10" ry="20" transform="rotate(-14 95 78)" fill="${b.wing}" ${o}/>`;
  const body = `<rect x="24" y="30" width="72" height="78" rx="32" fill="${b.body}" ${o}/>`;
  let front = b.extra === 'mask'
    ? `<path d="M60 47c-9-9-28-5-28 12 0 6 3 10 4 15-4 18 8 30 24 30s28-12 24-30c1-5 4-9 4-15 0-17-19-21-28-12z" fill="${b.belly}"/>`
    : `<ellipse cx="60" cy="84" rx="25" ry="20" fill="${b.belly}"/>`;
  if (b.extra === 'rings') front += `<circle cx="45" cy="58" r="15" fill="${b.belly}"/><circle cx="75" cy="58" r="15" fill="${b.belly}"/><path d="M48 86l5 5 5-5M62 86l5 5 5-5M55 96l5 5 5-5" fill="none" stroke="${b.wing}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  front += `<circle cx="33" cy="72" r="5.5" fill="#ff7fb0" opacity=".8"/><circle cx="87" cy="72" r="5.5" fill="#ff7fb0" opacity=".8"/>`;
  const eye = (x, shut) => shut ? `<path d="M${x - 9} 60q9-10 18 0" fill="none" ${o}/>`
    : `<circle cx="${x}" cy="58" r="10.5" fill="#fff" stroke="${K}" stroke-width="2.5"/><circle cx="${x + (x < 60 ? 1.5 : -1.5)}" cy="59.5" r="5.4" fill="${K}"/><circle cx="${x + (x < 60 ? 3.4 : .4)}" cy="57.4" r="1.9" fill="#fff"/>`;
  front += eye(45, mood === 'happy') + eye(75, mood === 'happy' || mood === 'wink');
  front += b.beakShape === 'wide' ? `<path d="M48 67q12-6 24 0q-2 11-12 11t-12-11z" fill="${b.beak}" ${o}/>`
    : b.beakShape === 'hook' ? `<path d="M50 65q10-6 20 0q2 13-10 20q-12-7-10-20z" fill="${b.beak}" ${o}/><path d="M54 73q6 3 12 0" fill="none" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>`
    : b.beakShape === 'droop' ? `<path d="M49 64h22l-11 24z" fill="${b.beak}" ${o}/><path d="M54.5 76h11l-5.5 12z" fill="${K}" ${o}/>` // long beak with a dark tip
    : b.beakShape === 'big' ? `<path d="M49 63q28-13 54 6q3 11-6 18q-24 7-48-9z" fill="${b.beak}" ${o}/><path d="M53 64q25-9 46 5q-24-6-46 5z" fill="#ffd23f"/><path d="M98 68q7 6 0 18q-5 1-8 0q6-8 8-18z" fill="${K}"/>`
    : `<path d="M51 66h18l-9 13z" fill="${b.beak}" ${o}/>`;
  const held = hold === 'quill' ? `<g transform="translate(104 ${104 + up}) rotate(20)">${quillParts(quill, o)}</g>`
    : hold === 'note' ? `<path d="M108 34V14l16-4v18" fill="none" ${o}/><circle cx="104" cy="35" r="5.5" fill="${K}"/><circle cx="120" cy="29" r="5.5" fill="${K}"/>`
    : hold === 'star' ? `<path d="M114 8l4.4 9.6 10.6 1-8 7 2.5 10.4-9.5-5.5-9.5 5.5L107 25.6l-8-7 10.6-1z" fill="#ffc93c" ${o}/>` : '';
  const g = up ? `<g transform="translate(0 ${up})">` : '<g>';
  return `<svg class="bird ${cls}" viewBox="0 0 ${hold ? 136 : 120} 132" aria-hidden="true">${legs}${g}${back}${wingL}${hold === 'quill' ? held : ''}${wingR}${body}${front}${top}</g>${hold && hold !== 'quill' ? held : ''}</svg>`;
}
// Every student keeps the same bird: it is picked from their id.
function birdFor(u){
  const s = String((u && u.id) || ''); let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return BIRD_KINDS[h % BIRD_KINDS.length];
}
