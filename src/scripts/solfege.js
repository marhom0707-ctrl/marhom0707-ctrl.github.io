/* Solfège : cercle des notes, piano, portée, exercices de chaque chapitre, lecture de partitions, suivi.
   Le texte du cours est dans src/cours/solfege.html ; ce script y branche les schémas et les exercices.
   La progression est dans localStorage, clé « solfege-progress-v1 ». */
import { serie } from '../serie.mjs';

(function () {
'use strict';
/* ======================= DONNÉES DES NOTES ======================= */
const NOTES = [
  { sf: 'Do',  en: 'C', color: '#ef4444' },
  { sf: 'Ré',  en: 'D', color: '#f97316' },
  { sf: 'Mi',  en: 'E', color: '#eab308' },
  { sf: 'Fa',  en: 'F', color: '#22c55e' },
  { sf: 'Sol', en: 'G', color: '#14b8a6' },
  { sf: 'La',  en: 'A', color: '#3b82f6' },
  { sf: 'Si',  en: 'B', color: '#a855f7' },
];
const NOTE_ORDER = ['C','D','E','F','G','A','B'];
const NOTE_BY_LETTER = Object.fromEntries(NOTES.map(n => [n.en, n]));
const LETTER_SEMITONE = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
const LETTER_INDEX = { C:0, D:1, E:2, F:3, G:4, A:5, B:6 };

function hexToRgb(hex) {
  const h = hex.replace('#','');
  return { r: parseInt(h.substring(0,2),16), g: parseInt(h.substring(2,4),16), b: parseInt(h.substring(4,6),16) };
}
function rgbToHex(r,g,b){ return '#' + [r,g,b].map(v => Math.round(v).toString(16).padStart(2,'0')).join(''); }
function mixColors(hex1, hex2, t) {
  t = t === undefined ? 0.5 : t;
  const a = hexToRgb(hex1), b = hexToRgb(hex2);
  return rgbToHex(a.r+(b.r-a.r)*t, a.g+(b.g-a.g)*t, a.b+(b.b-a.b)*t);
}
function contrastColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lum = (0.299*r + 0.587*g + 0.114*b) / 255;
  return lum > 0.6 ? '#14121c' : '#ffffff';
}
function noteColor(letter, sharp) {
  if (!sharp) return NOTE_BY_LETTER[letter].color;
  const i = NOTE_ORDER.indexOf(letter);
  const next = NOTE_ORDER[(i+1) % 7];
  return mixColors(NOTE_BY_LETTER[letter].color, NOTE_BY_LETTER[next].color, 0.5);
}
function noteFreq(letter, octave, sharp) {
  const semi = LETTER_SEMITONE[letter] + (sharp ? 1 : 0);
  const semitonesFromA4 = (octave - 4) * 12 + (semi - 9);
  return 440 * Math.pow(2, semitonesFromA4 / 12);
}
function diatonicIndex(letter, octave) { return octave * 7 + LETTER_INDEX[letter]; }
function chromaticList() {
  const list = [];
  NOTE_ORDER.forEach(l => {
    list.push({ en: l, sharp: false, color: noteColor(l, false), label: NOTE_BY_LETTER[l].sf });
    if (l !== 'E' && l !== 'B') {
      list.push({ en: l, sharp: true, color: noteColor(l, true), label: NOTE_BY_LETTER[l].sf + '♯' });
    }
  });
  return list;
}
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function pick(arr, n) { return shuffle(arr.slice()).slice(0, n); }

/* ======================= AUDIO ======================= */
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function playTone(freq) {
  if (typeof progress !== 'undefined' && !progress.settings.sound) return;
  const ctx = ensureAudio();
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, now);
  master.gain.linearRampToValueAtTime(0.3, now + 0.012);
  master.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 3400;
  master.connect(filter); filter.connect(ctx.destination);

  const osc1 = ctx.createOscillator(); osc1.type = 'triangle'; osc1.frequency.value = freq;
  osc1.connect(master);

  const osc2 = ctx.createOscillator(); osc2.type = 'sine'; osc2.frequency.value = freq * 2;
  const g2 = ctx.createGain(); g2.gain.value = 0.13;
  osc2.connect(g2); g2.connect(master);

  osc1.start(now); osc2.start(now);
  osc1.stop(now + 1.15); osc2.stop(now + 1.15);
}
function playSequence(seq, gap) {
  gap = gap || 380;
  seq.forEach((n, i) => setTimeout(() => playTone(noteFreq(n.letter, n.octave, !!n.sharp)), i * gap));
}
/* Petits sons d'interface : bonne réponse, erreur, victoire */
function playFx(kind) {
  if (typeof progress !== 'undefined' && !progress.settings.sound) return;
  const ctx = ensureAudio();
  const now = ctx.currentTime;
  function beep(freq, t0, dur, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, now + t0);
    g.gain.linearRampToValueAtTime(vol || 0.16, now + t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + t0 + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(now + t0); o.stop(now + t0 + dur + 0.05);
  }
  if (kind === 'ok') { beep(880, 0, 0.16); beep(1318.5, 0.09, 0.22); }
  else if (kind === 'ko') { beep(165, 0, 0.22, 'square', 0.09); beep(124, 0.12, 0.28, 'square', 0.09); }
  else if (kind === 'win') { beep(659.25, 0, 0.16); beep(783.99, 0.12, 0.16); beep(1046.5, 0.24, 0.4); }
}
function burstConfetti() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = NOTES.map(n => n.color);
  const box = document.createElement('div');
  box.className = 'so-confetti-box';
  for (let i = 0; i < 44; i++) {
    const p = document.createElement('span');
    p.className = 'so-confetti-piece';
    p.style.left = (Math.random() * 100) + '%';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = (1.2 + Math.random() * 1.4) + 's';
    p.style.animationDelay = (Math.random() * 0.5) + 's';
    p.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3400);
}
function playScaleDemo() {
  playSequence([
    {letter:'C',octave:4},{letter:'D',octave:4},{letter:'E',octave:4},{letter:'F',octave:4},
    {letter:'G',octave:4},{letter:'A',octave:4},{letter:'B',octave:4},{letter:'C',octave:5},
  ]);
}
function playOctaveDemo() {
  playSequence([{letter:'C',octave:4},{letter:'C',octave:5}], 650);
}

/* ======================= PIANO ======================= */
function buildPiano(container, opts) {
  opts = opts || {};
  const startOctave = opts.startOctave || 4;
  const octaves = opts.octaves || 2;
  const onPlay = opts.onPlay || function(){};
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'piano';

  const hasSharpAfter = { C:true, D:true, E:false, F:true, G:true, A:true, B:false };
  const whiteKeys = [];
  for (let o = 0; o < octaves; o++) NOTE_ORDER.forEach(l => whiteKeys.push({ letter: l, octave: startOctave + o }));
  whiteKeys.push({ letter: 'C', octave: startOctave + octaves });

  const total = whiteKeys.length;
  const whitePct = 100 / total;
  const blackPct = whitePct * 0.6;

  whiteKeys.forEach((n, i) => {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'key white';
    key.style.setProperty('--kc', noteColor(n.letter, false));
    key.innerHTML = '<span class="key-label">' + NOTE_BY_LETTER[n.letter].sf + '</span>';
    bindKeyPlay(key, n.letter, n.octave, false, onPlay);
    wrap.appendChild(key);

    if (hasSharpAfter[n.letter] && i < total - 1) {
      const bk = document.createElement('button');
      bk.type = 'button';
      bk.className = 'key black';
      bk.style.left = ((i+1)*whitePct - blackPct/2) + '%';
      bk.style.width = blackPct + '%';
      bk.style.setProperty('--kc', noteColor(n.letter, true));
      bindKeyPlay(bk, n.letter, n.octave, true, onPlay);
      wrap.appendChild(bk);
    }
  });

  container.appendChild(wrap);
  return { el: wrap, whiteKeys: whiteKeys };
}
function bindKeyPlay(el, letter, octave, sharp, onPlay) {
  const trigger = (e) => {
    e.preventDefault();
    playTone(noteFreq(letter, octave, sharp));
    el.classList.add('pressed');
    setTimeout(() => el.classList.remove('pressed'), 150);
    onPlay(letter, octave, sharp);
  };
  el.addEventListener('pointerdown', trigger);
}

/* Clavier d'ordinateur : actif seulement quand le grand piano est à l'écran */
function pianoVisible() {
  const el = document.getElementById('so-piano');
  const page = document.getElementById('p-solfege');
  if (!el || !page || page.hidden) return false;
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
}
const KB_WHITE = ['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon'];
const KB_WHITE_LETTERS = ['C','D','E','F','G','A','B','C','D','E'];
const KB_BLACK = { KeyW:0, KeyE:1, KeyT:3, KeyY:4, KeyU:5, KeyO:7, KeyP:8 };
let kbBaseOctave = 4;
const kbPressed = new Set();
function keyboardOctaveFor(idx) { return kbBaseOctave + (idx >= 7 ? 1 : 0); }
document.addEventListener('keydown', (e) => {
  if (!pianoVisible() || e.ctrlKey || e.metaKey || e.altKey) return;
  if (kbPressed.has(e.code)) return;
  if (e.code === 'KeyZ') { kbBaseOctave = Math.max(2, kbBaseOctave - 1); updatePianoOctaveLabel(); return; }
  if (e.code === 'KeyX') { kbBaseOctave = Math.min(6, kbBaseOctave + 1); updatePianoOctaveLabel(); return; }
  const wi = KB_WHITE.indexOf(e.code);
  if (wi !== -1) { kbPressed.add(e.code); playTone(noteFreq(KB_WHITE_LETTERS[wi], keyboardOctaveFor(wi), false)); return; }
  if (e.code in KB_BLACK) {
    kbPressed.add(e.code);
    const idx = KB_BLACK[e.code];
    const letter = KB_WHITE_LETTERS[idx];
    const octave = keyboardOctaveFor(idx);
    playTone(noteFreq(letter, octave, true));
  }
});
document.addEventListener('keyup', (e) => kbPressed.delete(e.code));
function updatePianoOctaveLabel() {
  const lbl = document.getElementById('so-octave');
  if (lbl) lbl.textContent = 'Octave clavier : ' + kbBaseOctave;
}

/* ======================= CERCLE DES NOTES (anneau en segments) ======================= */
function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg - 90) * Math.PI / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}
function arcPath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = (endAngle - startAngle) > 180 ? 1 : 0;
  return 'M ' + start.x + ' ' + start.y + ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 1 ' + end.x + ' ' + end.y;
}
function buildCircleSVG(container, opts) {
  opts = opts || {};
  const size = opts.size || 380;
  const showSharps = !!opts.showSharps;
  const onSelect = opts.onSelect || function(){};
  const pool = opts.pool || null; // optional array of letters to keep highlighted, others dimmed
  const neutral = !!opts.neutral; // grey ring: same shape, no note colors
  const items = showSharps ? chromaticList() : NOTES.map(n => ({ en: n.en, sharp: false, color: n.color, label: n.sf }));
  const n = items.length;
  const cx = size/2, cy = size/2;
  const ringR = size * 0.335;
  const thickness = n > 7 ? size * 0.07 : size * 0.14;
  const gapDeg = n > 7 ? 9 : 20;
  const segAngle = (360 / n) - gapDeg;
  const fontSize = n > 7 ? size * 0.028 : size * 0.046;

  let svg = '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">';
  items.forEach((it, i) => {
    const startA = i * (360 / n) + gapDeg / 2;
    const endA = startA + segAngle;
    const midA = (startA + endA) / 2;
    const d = arcPath(cx, cy, ringR, startA, endA);
    const lp = polarToCartesian(cx, cy, ringR, midA);
    const dim = pool && !pool.includes(it.en);
    const arcColor = neutral ? 'var(--exhaust)' : it.color;
    const labelColor = neutral ? 'var(--on-exhaust)' : contrastColor(it.color);
    svg += '<g class="note-node' + (dim ? ' note-dim' : '') + '" data-letter="' + it.en + '" data-sharp="' + (it.sharp?1:0) + '">' +
      '<path d="' + d + '" fill="none" style="stroke:' + arcColor + '" stroke-width="' + thickness + '" stroke-linecap="round" class="note-arc"/>' +
      '<text x="' + lp.x + '" y="' + lp.y + '" text-anchor="middle" dominant-baseline="middle" style="fill:' + labelColor + '" font-size="' + fontSize + '" font-weight="700" class="note-arc-label">' + it.label + '</text>' +
      '</g>';
  });
  svg += '<g text-anchor="middle">' +
    '<text x="' + cx + '" y="' + (cy - size*0.02) + '" font-size="' + (size*0.078) + '" font-weight="800" style="fill:var(--ink)" class="circle-center-note">🎵</text>' +
    '<text x="' + cx + '" y="' + (cy + size*0.06) + '" font-size="' + (size*0.032) + '" style="fill:var(--muted)" class="circle-center-sub">Touche une note</text>' +
    '</g>';
  svg += '</svg>';
  container.innerHTML = svg;

  let locked = false;
  const api = {
    lock() { locked = true; },
    getNode(letter, sharp) {
      return container.querySelector('.note-node[data-letter="' + letter + '"][data-sharp="' + (sharp ? 1 : 0) + '"]');
    },
    setCenter(mainText, subText, color) {
      const cn = container.querySelector('.circle-center-note');
      const cs = container.querySelector('.circle-center-sub');
      cn.textContent = mainText;
      cn.style.fill = color || 'var(--ink)';
      cs.textContent = subText;
    }
  };

  container.querySelectorAll('.note-node').forEach(g => {
    g.style.cursor = 'pointer';
    g.addEventListener('click', () => {
      if (locked) return;
      const letter = g.getAttribute('data-letter');
      const sharp = g.getAttribute('data-sharp') === '1';
      playTone(noteFreq(letter, 4, sharp));
      container.querySelectorAll('.note-node').forEach(x => x.classList.remove('sel'));
      g.classList.add('sel');
      const nt = NOTE_BY_LETTER[letter];
      api.setCenter(nt.sf + (sharp ? '♯' : ''), nt.en + (sharp ? '♯' : '') + ' · ' + noteFreq(letter, 4, sharp).toFixed(1) + ' Hz', nt.color);
      onSelect(letter, sharp, g, api);
    });
  });

  return api;
}

/* ======================= PORTÉE (SVG) ======================= */
const CLEF_REF = {
  sol: { letter: 'E', octave: 4 },
  fa:  { letter: 'G', octave: 2 },
  ut:  { letter: 'F', octave: 3 },
};
const CLEF_GLYPH = { sol: '𝄞', fa: '𝄢', ut: '𝄡' };
const CLEF_NAME = { sol: 'Clé de Sol', fa: 'Clé de Fa', ut: "Clé d'Ut" };

function ledgerPositions(pos) {
  const arr = [];
  if (pos < 0) for (let p = -2; p >= pos; p -= 2) arr.push(p);
  else if (pos > 8) for (let p = 10; p <= pos; p += 2) arr.push(p);
  return arr;
}
function buildStaffSVG(opts) {
  opts = opts || {};
  const clef = opts.clef || 'sol';
  const notes = opts.notes || [];
  const lineGap = 16, half = lineGap/2;
  const marginL = 64, marginR = 34, marginTop = 44, marginBottom = 44;
  const noteSpacing = 66;
  const w = opts.width || (marginL + marginR + Math.max(1, notes.length) * noteSpacing);
  const h = marginTop + 4*lineGap + marginBottom;
  const bottomLineY = marginTop + 4*lineGap;
  const ref = CLEF_REF[clef];
  const refDiatonic = diatonicIndex(ref.letter, ref.octave);
  function posOf(letter, octave) { return diatonicIndex(letter, octave) - refDiatonic; }
  function yOf(pos) { return bottomLineY - pos*half; }

  let svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">';
  for (let i = 0; i < 5; i++) {
    const y = marginTop + i*lineGap;
    svg += '<line x1="' + (marginL-16) + '" x2="' + (w-marginR+16) + '" y1="' + y + '" y2="' + y + '" style="stroke:var(--muted)" stroke-width="1.4"/>';
  }
  const glyphSize = clef === 'sol' ? lineGap*7.4 : lineGap*4.2;
  const glyphY = clef === 'sol' ? bottomLineY + lineGap*0.15 : (clef === 'fa' ? marginTop + lineGap*1.55 : marginTop + lineGap*2.4);
  svg += '<text x="' + (marginL-52) + '" y="' + glyphY + '" font-size="' + glyphSize + '" style="fill:var(--ink)" font-family="serif">' + CLEF_GLYPH[clef] + '</text>';

  notes.forEach((n, i) => {
    const x = marginL + 44 + i * noteSpacing;
    const pos = posOf(n.letter, n.octave);
    const y = yOf(pos);
    ledgerPositions(pos).forEach(p => {
      const ly = yOf(p);
      svg += '<line x1="' + (x-15) + '" x2="' + (x+15) + '" y1="' + ly + '" y2="' + ly + '" style="stroke:var(--muted)" stroke-width="1.6"/>';
    });
    const color = n.color || noteColor(n.letter, false);
    svg += '<ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="6.8" style="fill:' + color + '" stroke="rgba(0,0,0,.5)" stroke-width="1" transform="rotate(-16 ' + x + ' ' + y + ')"/>';
  });
  svg += '</svg>';
  return svg;
}

/* ======================= PROGRESSION (localStorage) ======================= */
const STORAGE_KEY = 'solfege-progress-v1';
function loadProgress() {
  const empty = {
    completed: {}, scores: {}, bestStreak: {}, xp: 0, badges: {},
    stats: { correct: 0, answered: 0 },
    practice: { target: 20, lives: 3, staffColor: true, ringColor: true },
    settings: { sound: true },
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return Object.assign(empty, p, {
        stats: Object.assign(empty.stats, p.stats || {}),
        practice: Object.assign(empty.practice, p.practice || {}),
        settings: Object.assign(empty.settings, p.settings || {}),
      });
    }
  } catch (e) {}
  return empty;
}
function saveProgress(p) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {} }
let progress = loadProgress();

/* ======================= GAMIFICATION (XP, niveaux, badges) ======================= */
const LEVELS = [
  { xp: 0,    name: 'Débutant' },
  { xp: 100,  name: 'Apprenti' },
  { xp: 250,  name: 'Élève appliqué' },
  { xp: 450,  name: 'Musicien en herbe' },
  { xp: 700,  name: 'Musicien' },
  { xp: 1000, name: 'Soliste' },
  { xp: 1400, name: 'Virtuose' },
  { xp: 1900, name: 'Maestro' },
  { xp: 2500, name: 'Prodige' },
  { xp: 3200, name: 'Légende' },
];
function levelInfo(xp) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i+1].xp) i++;
  const cur = LEVELS[i].xp;
  const next = i + 1 < LEVELS.length ? LEVELS[i+1].xp : null;
  return {
    level: i + 1,
    name: LEVELS[i].name,
    pct: next === null ? 100 : Math.round(100 * (xp - cur) / (next - cur)),
    next: next,
  };
}
const BADGES = [
  { id: 'premiere-lecon',   icon: '🎓', name: 'Premiers pas',      desc: 'Terminer ta première leçon',                  test: p => Object.keys(p.completed).length >= 1 },
  { id: 'sans-faute',       icon: '💯', name: 'Sans faute',        desc: 'Terminer une leçon à 100 %',                  test: p => Object.values(p.scores).some(s => s === 100) },
  { id: 'badge-sol',        icon: '🔑', name: 'Lecteur de Sol',    desc: 'Terminer la leçon Clé de Sol',               test: p => !!p.completed['cle-sol'] },
  { id: 'badge-fa',         icon: '🗝️', name: 'Lecteur de Fa',     desc: 'Terminer la leçon Clé de Fa',                test: p => !!p.completed['cle-fa'] },
  { id: 'badge-ut',         icon: '✨', name: "Lecteur d'Ut",      desc: "Terminer la leçon Clé d'Ut",                 test: p => !!p.completed['cle-ut'] },
  { id: 'serie-10',         icon: '🔥', name: 'En feu !',          desc: 'Série de 10 en lecture de partitions',        test: p => Object.values(p.bestStreak).some(s => s >= 10) },
  { id: 'serie-25',         icon: '🌋', name: 'Inarrêtable',       desc: 'Série de 25 en lecture de partitions',        test: p => Object.values(p.bestStreak).some(s => s >= 25) },
  { id: 'centurion',        icon: '🏛️', name: 'Centurion',         desc: '100 bonnes réponses au total',                test: p => p.stats.correct >= 100 },
  { id: 'lecture-pure',     icon: '🎩', name: 'Lecture pure',      desc: 'Gagner une session d\'entraînement sans aucune couleur', test: p => !!p.stats.hardWin },
  { id: 'niveau-5',         icon: '⭐', name: 'Étoile montante',   desc: 'Atteindre le niveau 5',                       test: p => levelInfo(p.xp).level >= 5 },
  { id: 'parcours-complet', icon: '🏆', name: 'Maître du solfège', desc: 'Terminer toutes les leçons',                  test: p => LESSONS.every(l => p.completed[l.id]) },
];
function toastBox() {
  let b = document.getElementById('so-toasts');
  if (!b) { b = document.createElement('div'); b.id = 'so-toasts'; b.className = 'so-toasts'; document.body.appendChild(b); }
  return b;
}
function showToast(icon, title, desc) {
  const box = toastBox();
  const t = document.createElement('div');
  t.className = 'so-toast';
  t.innerHTML = '<span class="t-icon">' + icon + '</span><span><span class="t-title">' + title + '</span><br><span class="t-desc">' + desc + '</span></span>';
  box.appendChild(t);
  setTimeout(() => { t.classList.add('fade-out'); setTimeout(() => t.remove(), 450); }, 3500);
}
function checkBadges() {
  BADGES.forEach(b => {
    if (!progress.badges[b.id] && b.test(progress)) {
      progress.badges[b.id] = Date.now();
      showToast(b.icon, 'Badge débloqué : ' + b.name, b.desc);
    }
  });
}
function awardXP(n) {
  const before = levelInfo(progress.xp).level;
  progress.xp += n;
  const after = levelInfo(progress.xp);
  if (after.level > before) showToast('🎉', 'Niveau ' + after.level + ' !', 'Tu es maintenant « ' + after.name + ' »');
  checkBadges();
  saveProgress(progress);
  updateXpWidget();
}
function recordAnswer(correct, xpValue) {
  progress.stats.answered++;
  if (correct) { progress.stats.correct++; awardXP(xpValue); }
  else { checkBadges(); saveProgress(progress); }
}
function updateXpWidget() {
  const w = document.getElementById('xp-widget');
  if (!w) return;
  const li = levelInfo(progress.xp);
  w.innerHTML = '<span class="lvl">⭐ Niv. ' + li.level + ' · ' + li.name + '</span>' +
    '<span class="xp-bar"><span class="xp-fill" style="width:' + li.pct + '%"></span></span>' +
    '<span class="xp-num">' + progress.xp + ' XP</span>';
}
function starsFor(score) { return score >= 100 ? 3 : (score >= 70 ? 2 : 1); }
function starsHtml(count, big) {
  let s = '';
  for (let i = 1; i <= 3; i++) s += '<span class="' + (i <= count ? '' : 'off') + '">★</span>';
  return '<span class="stars">' + s + '</span>';
}

/* ======================= ÉTAPES DE LEÇON (générateurs) ======================= */
function infoStep(html) {
  return { quiz: false, render(body, next) {
    body.innerHTML = '<div class="lesson-info">' + html + '</div><div class="step-nav"><button class="btn continue-btn">Continuer →</button></div>';
    body.querySelector('.continue-btn').addEventListener('click', () => next());
  }};
}
function listenIdentifyStep(letter, pool) {
  return { quiz: true, render(body, next) {
    body.innerHTML = '<div class="quiz-prompt">🔊 Écoute la note et touche la bonne couleur sur le cercle</div>' +
      '<button class="btn ghost replay-btn">▶️ Rejouer le son</button>' +
      '<div class="circle-svg-box ring-answer"></div><div class="feedback"></div>';
    let answered = false;
    buildCircleSVG(body.querySelector('.ring-answer'), {
      size: 300, showSharps: false, pool: pool || null,
      onSelect(l, sharp, g, api) {
        if (answered) return; answered = true;
        api.lock();
        const correct = l === letter;
        setTimeout(() => playFx(correct ? 'ok' : 'ko'), 160);
        if (correct) {
          g.classList.add('note-correct');
          api.setCenter('✅', NOTE_BY_LETTER[letter].sf, 'var(--so-ok)');
        } else {
          g.classList.add('note-wrong');
          const good = api.getNode(letter, false);
          if (good) good.classList.add('note-correct');
          api.setCenter('❌', 'C\'était ' + NOTE_BY_LETTER[letter].sf, 'var(--so-ko)');
        }
        body.querySelector('.feedback').innerHTML = correct ? '<span class="ok">✅ Bravo !</span>' : ('<span class="ko">❌ C\'était ' + NOTE_BY_LETTER[letter].sf + '</span>');
        setTimeout(() => next(correct), correct ? 900 : 1500);
      }
    });
    body.querySelector('.replay-btn').addEventListener('click', () => playTone(noteFreq(letter, 4, false)));
    playTone(noteFreq(letter, 4, false));
  }};
}
function pianoFindStep(letter) {
  return { quiz: true, render(body, next) {
    const target = NOTE_BY_LETTER[letter];
    body.innerHTML = '<div class="quiz-prompt">🎹 Trouve la note <b style="color:' + target.color + '">' + target.sf + '</b> sur le clavier</div>' +
      '<div class="mini-piano-wrap piano-scroll"></div><div class="feedback"></div>';
    const wrap = body.querySelector('.mini-piano-wrap');
    let answered = false;
    buildPiano(wrap, { startOctave: 4, octaves: 1, onPlay(l, o, sharp) {
      if (answered) return;
      const correct = l === letter && !sharp;
      if (correct) {
        answered = true;
        setTimeout(() => playFx('ok'), 180);
        body.querySelector('.feedback').innerHTML = '<span class="ok">✅ Exact !</span>';
        setTimeout(() => next(true), 800);
      } else {
        body.querySelector('.feedback').innerHTML = '<span class="ko">❌ Essaie encore…</span>';
      }
    }});
  }};
}
function staffIdentifyStep(note, clef, pool) {
  return { quiz: true, render(body, next) {
    const staff = buildStaffSVG({ clef: clef, notes: [{ letter: note.letter, octave: note.octave, color: noteColor(note.letter, false) }] });
    body.innerHTML = '<div class="quiz-prompt">🎼 Quelle est cette note ? (' + CLEF_NAME[clef] + ')</div>' +
      '<div class="staff-box">' + staff + '</div><div class="circle-svg-box ring-answer"></div><div class="feedback"></div>';
    let answered = false;
    buildCircleSVG(body.querySelector('.ring-answer'), {
      size: 300, showSharps: false, pool: pool || null,
      onSelect(l, sharp, g, api) {
        if (answered) return; answered = true;
        api.lock();
        const correct = l === note.letter;
        setTimeout(() => playFx(correct ? 'ok' : 'ko'), 160);
        if (correct) {
          g.classList.add('note-correct');
          api.setCenter('✅', NOTE_BY_LETTER[note.letter].sf, 'var(--so-ok)');
        } else {
          g.classList.add('note-wrong');
          const good = api.getNode(note.letter, false);
          if (good) good.classList.add('note-correct');
          api.setCenter('❌', 'C\'était ' + NOTE_BY_LETTER[note.letter].sf, 'var(--so-ko)');
        }
        body.querySelector('.feedback').innerHTML = correct ? '<span class="ok">✅ Bravo !</span>' : ('<span class="ko">❌ C\'était ' + NOTE_BY_LETTER[note.letter].sf + '</span>');
        setTimeout(() => next(correct), correct ? 900 : 1500);
      }
    });
  }};
}
function multipleChoiceStep(promptHtml, options, correctIndex) {
  return { quiz: true, render(body, next) {
    body.innerHTML = '<div class="quiz-prompt">' + promptHtml + '</div><div class="answer-row"></div><div class="feedback"></div>';
    const row = body.querySelector('.answer-row');
    let answered = false;
    options.forEach((opt, i) => {
      const b = document.createElement('button');
      b.className = 'mc-choice';
      b.innerHTML = opt;
      b.addEventListener('click', () => {
        if (answered) return; answered = true;
        const correct = i === correctIndex;
        playFx(correct ? 'ok' : 'ko');
        b.classList.add(correct ? 'correct' : 'wrong');
        if (!correct) row.children[correctIndex].classList.add('correct');
        body.querySelector('.feedback').innerHTML = correct ? '<span class="ok">✅ Bravo !</span>' : '<span class="ko">❌ Pas tout à fait</span>';
        Array.from(row.children).forEach(c => c.disabled = true);
        setTimeout(() => next(correct), correct ? 900 : 1600);
      });
      row.appendChild(b);
    });
  }};
}

/* ======================= DÉFINITION DES LEÇONS ======================= */
function legendHtml(letters) {
  const list = letters ? NOTES.filter(n => letters.includes(n.en)) : NOTES;
  return '<div class="swatch-row">' + list.map(n =>
    '<span class="swatch"><span class="so-dot" style="background:' + n.color + '"></span>' + n.sf + ' (' + n.en + ')</span>'
  ).join('') + '</div>';
}
function N(list) { return list.map(s => ({ letter: s[0], octave: +s[1] })); }
function tierLetters(tierNotes) { return Array.from(new Set(tierNotes.map(n => n.letter))); }

// Chaque clé est apprise par paliers progressifs : d'abord les notes proches
// de la ligne de repère, puis le reste de l'octave, puis les notes en lignes
// supplémentaires.
const SOL_TIERS = [
  N(['E4','F4','G4','A4']),
  N(['C4','D4','B4','C5']),
  N(['D5','E5','F5','G5']),
];
const FA_TIERS = [
  N(['D3','E3','F3','G3']),
  N(['C3','A3','B3','C4']),
  N(['D4','E4','F4','G4']),
];
const UT_TIERS = [
  N(['A3','B3','C4','D4']),
  N(['F3','G3','E4','F4','G4']),
];
const POOL_SOL = [].concat(...SOL_TIERS);
const POOL_FA = [].concat(...FA_TIERS);
const POOL_UT = [].concat(...UT_TIERS);

const LESSONS = [
  {
    id: 'couleurs', icon: '🎨', title: 'Les 7 notes et leurs couleurs',
    summary: 'Découvre Do Ré Mi Fa Sol La Si, trois par trois.',
    steps() {
      const groups = [['C','D','E'], ['F','G'], ['A','B']];
      const groupIntros = [
        '<p>On commence petit à petit avec <b>3 notes</b> : <b style="color:' + NOTE_BY_LETTER.C.color + '">Do</b>, <b style="color:' + NOTE_BY_LETTER.D.color + '">Ré</b> et <b style="color:' + NOTE_BY_LETTER.E.color + '">Mi</b>. Écoute bien et associe chaque son à sa couleur.</p>',
        '<p>Ajoutons deux notes de plus : <b style="color:' + NOTE_BY_LETTER.F.color + '">Fa</b> et <b style="color:' + NOTE_BY_LETTER.G.color + '">Sol</b>.</p>',
        '<p>Et voici les deux dernières : <b style="color:' + NOTE_BY_LETTER.A.color + '">La</b> et <b style="color:' + NOTE_BY_LETTER.B.color + '">Si</b>. Tu connais maintenant les 7 notes !</p>',
      ];
      const quizCounts = [3, 3, 4];
      const s = [];
      let cumulative = [];
      groups.forEach((grp, i) => {
        cumulative = cumulative.concat(grp);
        s.push(infoStep(groupIntros[i] + legendHtml(cumulative)));
        const pool = cumulative.length < 7 ? cumulative.slice() : null;
        pick(cumulative, quizCounts[i]).forEach(letter => s.push(listenIdentifyStep(letter, pool)));
      });
      s.push(infoStep('<p>Bien joué ! Pour finir, quelques questions pour ancrer ce que tu viens d\'apprendre. 🧠</p>'));
      s.push(multipleChoiceStep('Combien y a-t-il de noms de notes différents en musique ?', ['5', '7', '8', '12'], 1));
      s.push(multipleChoiceStep('Quelle note vient juste après Sol ?', ['Fa', 'Si', 'La', 'Do'], 2));
      s.push(multipleChoiceStep('Quelle note vient juste après Si ?', ['Do', 'La', 'Ré', 'Mi'], 0));
      s.push(multipleChoiceStep('Un son produit par une vibration rapide est…', ['Grave', 'Aigu', 'Fort', 'Doux'], 1));
      return s;
    }
  },
  {
    id: 'clavier', icon: '🎹', title: 'Le clavier du piano',
    summary: 'Repère les notes sur les touches blanches et noires.',
    steps() {
      return [
        multipleChoiceStep('Devant quel groupe de touches noires se trouve toujours Do ?', ['Le groupe de 2', 'Le groupe de 3', 'Ça dépend du piano', 'Do est une touche noire'], 0),
        multipleChoiceStep('Devant quel groupe de touches noires se trouve toujours Fa ?', ['Le groupe de 2', 'Le groupe de 3', 'Aucun', 'Ça change à chaque octave'], 1),
        infoStep('<p>À toi de jouer ! Commence par bien repérer le <b style="color:' + NOTE_BY_LETTER.C.color + '">Do</b> et ses voisines immédiates.</p>'),
        ...pick(['C','C','D','E'], 4).map(l => pianoFindStep(l)),
        infoStep('<p>Maintenant, utilise le repère du <b style="color:' + NOTE_BY_LETTER.F.color + '">Fa</b> (avant le groupe de 3) pour retrouver le reste des notes.</p>'),
        ...shuffle(['F','G','A','B']).map(l => pianoFindStep(l)),
      ];
    }
  },
  {
    id: 'gamme', icon: '🪜', title: "La gamme et l'octave",
    summary: 'La montée Do → Do et la notion d\'octave.',
    steps() {
      return [
        multipleChoiceStep('Comment s\'appelle la distance entre un Do et le Do suivant ?', ['Une gamme', 'Une octave', 'Un intervalle de Si', 'Un ton'], 1),
        multipleChoiceStep('Dans la gamme de Do, quelle est la 5<sup>e</sup> note ?', ['Fa', 'Mi', 'Sol', 'La'], 2),
        multipleChoiceStep('Que trouve-t-on juste après Mi dans la gamme ?', ['Ré', 'Fa', 'Sol', 'Si'], 1),
        multipleChoiceStep('Deux notes à une octave d\'écart…', ['Portent le même nom', 'Portent des noms différents', 'Ont exactement le même son', 'N\'existent pas au piano'], 0),
        infoStep('<p>Pour finir, réécoute et reconnais quelques notes — maintenant que ton oreille connaît toute la gamme. 👂</p>'),
        ...pick(NOTE_ORDER, 3).map(l => listenIdentifyStep(l)),
      ];
    }
  },
  {
    id: 'portee', icon: '🎼', title: 'La portée musicale',
    summary: 'Les 5 lignes et 4 espaces où se placent les notes.',
    steps() {
      return [
        multipleChoiceStep('Combien de lignes composent une portée ?', ['4', '5', '6', '7'], 1),
        multipleChoiceStep('Combien d\'espaces y a-t-il entre les lignes ?', ['3', '4', '5', '6'], 1),
        multipleChoiceStep('Dans quel sens compte-t-on les lignes d\'une portée ?', ['De haut en bas', 'De bas en haut', 'De gauche à droite', 'Peu importe'], 1),
        multipleChoiceStep('Que fait-on pour écrire une note trop grave pour la portée ?', ['On la dessine plus grosse', 'On ajoute des lignes supplémentaires', 'On change sa couleur', 'On ne peut pas l\'écrire'], 1),
        multipleChoiceStep('À quoi sert la clé au début de la portée ?', ['À décorer', 'À donner le nom des lignes', 'À indiquer le tempo', 'À compter les mesures'], 1),
      ];
    }
  },
  {
    id: 'cle-sol', icon: '🔑', title: 'La clé de Sol', clef: 'sol',
    summary: 'Apprends à lire les notes en clé de Sol, étape par étape.',
    steps() {
      const tierIntros = [
        '<p>Commence tout près de la ligne de repère : la <b>2<sup>e</sup> ligne</b> en partant du bas représente toujours <b style="color:' + NOTE_BY_LETTER.G.color + '">Sol</b>. Repère les notes juste autour d\'elle.</p>',
        '<p>Élargissons un peu : voici les notes qui complètent la première octave, du <b style="color:' + NOTE_BY_LETTER.C.color + '">Do</b> du milieu jusqu\'au Do suivant.</p>',
        '<p>Pour finir, des notes plus aiguës qui utilisent des <b>lignes supplémentaires</b> au-dessus de la portée.</p>',
      ];
      const s = [
      multipleChoiceStep('Quelle ligne la clé de Sol entoure-t-elle ?', ['La 1<sup>re</sup> en partant du bas', 'La 2<sup>e</sup> en partant du bas', 'La 3<sup>e</sup>', 'La 5<sup>e</sup>'], 1),
      multipleChoiceStep('Quelle note se trouve sur cette ligne de repère ?', ['Fa', 'Do', 'Sol', 'Si'], 2)];
      SOL_TIERS.forEach((tier, i) => {
        s.push(infoStep(tierIntros[i]));
        const pool = tierLetters(tier);
        shuffle(tier.slice()).forEach(n => s.push(staffIdentifyStep(n, 'sol', pool)));
      });
      return s;
    }
  },
  {
    id: 'cle-fa', icon: '🗝️', title: 'La clé de Fa', clef: 'fa',
    summary: 'Apprends à lire les notes en clé de Fa, étape par étape.',
    steps() {
      const tierIntros = [
        '<p>Commence tout près de la ligne de repère : la <b>4<sup>e</sup> ligne</b> en partant du bas représente toujours <b style="color:' + NOTE_BY_LETTER.F.color + '">Fa</b>. Repère les notes juste autour d\'elle.</p>',
        '<p>Élargissons à toute l\'octave, jusqu\'au <b style="color:' + NOTE_BY_LETTER.C.color + '">Do</b> du milieu, juste au-dessus de la portée.</p>',
        '<p>Pour finir, des notes plus aiguës, encore au-dessus, avec plusieurs lignes supplémentaires.</p>',
      ];
      const s = [
      multipleChoiceStep('Quelle ligne les deux points de la clé de Fa encadrent-ils ?', ['La 1<sup>re</sup> en partant du bas', 'La 2<sup>e</sup>', 'La 4<sup>e</sup> en partant du bas', 'La 5<sup>e</sup>'], 2),
      multipleChoiceStep('La clé de Fa sert surtout à écrire…', ['Les sons aigus', 'Les sons graves', 'Les silences', 'Les percussions'], 1)];
      FA_TIERS.forEach((tier, i) => {
        s.push(infoStep(tierIntros[i]));
        const pool = tierLetters(tier);
        shuffle(tier.slice()).forEach(n => s.push(staffIdentifyStep(n, 'fa', pool)));
      });
      return s;
    }
  },
  {
    id: 'cle-ut', icon: '✨', title: "La clé d'Ut (bonus)", clef: 'ut',
    summary: "La clé de l'alto, centrée sur le Do du milieu.",
    steps() {
      const tierIntros = [
        '<p>Commence par les notes centrales, tout près du <b style="color:' + NOTE_BY_LETTER.C.color + '">Do</b> du milieu, posé sur la 3<sup>e</sup> ligne.</p>',
        '<p>Élargissons vers des notes un peu plus graves et un peu plus aiguës.</p>',
      ];
      const s = [
      multipleChoiceStep('Quel est l\'ancien nom de la note Do ?', ['Ut', 'Ré', 'Alta', 'Solfa'], 0),
      multipleChoiceStep('Sur quelle ligne le centre de la clé d\'Ut pointe-t-il ?', ['La 1<sup>re</sup>', 'La 2<sup>e</sup>', 'La 3<sup>e</sup>', 'La 4<sup>e</sup>'], 2)];
      UT_TIERS.forEach((tier, i) => {
        s.push(infoStep(tierIntros[i]));
        const pool = tierLetters(tier);
        shuffle(tier.slice()).forEach(n => s.push(staffIdentifyStep(n, 'ut', pool)));
      });
      return s;
    }
  },
  {
    id: 'rythme', icon: '⏱️', title: 'Rythme, durées et silences',
    summary: 'Ronde, blanche, noire, croche… et leurs silences.',
    steps() {
      return [
        multipleChoiceStep('Quelle figure dure le plus longtemps ?', ['♩ Noire', '♪ Croche', '𝅝 Ronde', '𝅗𝅥 Blanche'], 2),
        multipleChoiceStep('Quelle figure dure le moins longtemps ?', ['♩ Noire', '♪ Croche', '𝅝 Ronde', '𝅗𝅥 Blanche'], 1),
        multipleChoiceStep('Combien de temps dure une noire (♩) ?', ['4 temps', '2 temps', '1 temps', '1/2 temps'], 2),
        multipleChoiceStep('Combien de blanches (𝅗𝅥) faut-il pour égaler une ronde (𝅝) ?', ['2', '3', '4', '8'], 0),
        multipleChoiceStep('Combien de croches (♪) faut-il pour égaler une noire (♩) ?', ['2', '3', '4', '8'], 0),
        multipleChoiceStep('Quel silence dure 1 temps, comme la noire ?', ['𝄻 La pause', '𝄽 Le soupir', '𝄼 La demi-pause', '𝄾 Le demi-soupir'], 1),
        multipleChoiceStep('Combien de temps dure une pause (𝄻) ?', ['1 temps', '2 temps', '4 temps', '8 temps'], 2),
        multipleChoiceStep('Pendant un silence, que fait le musicien ?', ['Il s\'arrête de compter', 'Il compte les temps sans jouer', 'Il rejoue la note précédente', 'Il accélère'], 1),
      ];
    }
  },
  {
    id: 'final', icon: '🏆', title: 'Quiz final', clef: 'mixed',
    summary: 'Le grand examen : tout ce que tu as appris !',
    steps() {
      const s = [];
      s.push(infoStep('<p>Dernière étape : le <b>grand quiz</b> qui mélange tout — couleurs, clavier, théorie, clé de Sol, clé de Fa et rythme. Vise le sans-faute pour décrocher les 3 étoiles ! 🌟</p>'));
      pick(NOTES.map(n=>n.en), 3).forEach(l => s.push(listenIdentifyStep(l)));
      s.push(multipleChoiceStep('Quelle note se trouve sur la 2<sup>e</sup> ligne en clé de Sol ?', ['Fa', 'Sol', 'Do', 'Mi'], 1));
      pick(POOL_SOL, 3).forEach(n => s.push(staffIdentifyStep(n, 'sol')));
      s.push(multipleChoiceStep('Quelle note se trouve sur la 4<sup>e</sup> ligne en clé de Fa ?', ['Sol', 'Si', 'Fa', 'La'], 2));
      pick(POOL_FA, 3).forEach(n => s.push(staffIdentifyStep(n, 'fa')));
      s.push(multipleChoiceStep('Quelle figure vaut 2 temps ?', ['𝅝 Ronde', '♩ Noire', '𝅗𝅥 Blanche', '♪ Croche'], 2));
      s.push(multipleChoiceStep('Comment s\'appelle la distance entre deux Do successifs ?', ['Une gamme', 'Un soupir', 'Une octave', 'Une portée'], 2));
      pick(NOTES.map(n=>n.en), 3).forEach(l => s.push(pianoFindStep(l)));
      return s;
    }
  },
];


/* ======================= EXERCICES D'UNE LEÇON ======================= */
function runSteps(container, steps, onFinish) {
  let idx = 0, correctCount = 0;
  const quizTotal = steps.filter(s => s.quiz).length || 1;
  function renderStep() {
    container.innerHTML = '';
    const bar = document.createElement('div');
    bar.className = 'step-progress';
    bar.innerHTML = steps.map((_, i) => '<span class="so-dot ' + (i < idx ? 'done' : (i === idx ? 'cur' : '')) + '"></span>').join('') +
      '<span class="step-count">Étape ' + (idx + 1) + ' / ' + steps.length + '</span>';
    container.appendChild(bar);
    const body = document.createElement('div');
    body.className = 'step-body';
    container.appendChild(body);
    if (idx > 0) { try { container.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ } }
    const s = steps[idx];
    s.render(body, (isCorrect) => {
      if (s.quiz) {
        recordAnswer(!!isCorrect, 10);
        if (isCorrect) correctCount++;
      }
      idx++;
      if (idx >= steps.length) onFinish(Math.round(100 * correctCount / quizTotal), correctCount);
      else renderStep();
    });
  }
  renderStep();
}

function mountExo(host) {
  const id = host.getAttribute('data-lecon');
  const lesson = LESSONS.find(l => l.id === id);
  if (!lesson) return;
  function accueil() {
    const n = lesson.steps().filter(s => s.quiz).length;
    const sc = progress.scores[id];
    host.innerHTML = '<h3>Exercices</h3>' +
      '<p class="so-mut">' + n + ' questions' + (progress.completed[id] ? ' · meilleur score : ' + sc + ' %' : '') + '. Mets le son si une question se fait à l’oreille.</p>' +
      '<button type="button" class="btn so-go">' + (progress.completed[id] ? 'Recommencer' : 'Commencer') + '</button>';
    host.querySelector('.so-go').addEventListener('click', lancer);
  }
  function lancer() {
    runSteps(host, lesson.steps(), (pct, correctCount) => {
      const firstTime = !progress.completed[id];
      const prevScore = progress.scores[id] || 0;
      progress.completed[id] = true;
      progress.scores[id] = Math.max(prevScore, pct);
      const bonus = pct === 100 ? 100 : 50;
      awardXP(bonus);
      saveProgress(progress);
      playFx('win');
      if (pct === 100) burstConfetti();
      const xpGained = correctCount * 10 + bonus;
      host.innerHTML =
        '<div class="recap">' +
          '<div class="score">' + pct + ' %</div>' +
          starsHtml(starsFor(pct)) +
          '<p class="so-mut">Exercices terminés : ' + esc(lesson.title) + '</p>' +
          '<div class="xp-gain">+' + xpGained + ' XP' + (pct === 100 ? ' · bonus sans-faute !' : '') + '</div>' +
          (!firstTime && pct < prevScore ? '<p class="so-mut">Ton meilleur score reste ' + prevScore + ' %.</p>' : '') +
          '<div class="recap-actions"><button type="button" class="btn so-go">Recommencer</button></div>' +
        '</div>';
      host.querySelector('.so-go').addEventListener('click', lancer);
      updateSuivi();
    });
  }
  accueil();
}

/* ======================= LECTURE DE PARTITIONS (entraînement libre) ======================= */
const PRACTICE_TIERS = { sol: SOL_TIERS, fa: FA_TIERS, ut: UT_TIERS };
function practicePoolForLevel(clef, level) { return [].concat(...PRACTICE_TIERS[clef].slice(0, level)); }

const PRACTICE_TARGETS = [10, 20, 50, 0]; // 0 = libre (sans objectif)
const PRACTICE_LIVES = [1, 3, 5, 0];      // 0 = illimité
function mountLecture(page) {
  let clef = null, level = null, current = null;
  let score = 0, errors = 0, streak = 0, correctCount = 0, totalCount = 0;
  const opts = progress.practice;

  function renderClefSelect() {
    page.innerHTML =
      '<h3>Choisis une clé</h3>' +
      '<div class="clef-picker">' + ['sol', 'fa', 'ut'].map(c =>
        '<button type="button" class="clef-btn" data-clef="' + c + '">' +
          '<span class="clef-glyph">' + CLEF_GLYPH[c] + '</span>' +
          '<span class="clef-name">' + CLEF_NAME[c] + '</span>' +
        '</button>').join('') + '</div>';
    page.querySelectorAll('.clef-btn').forEach(btn => {
      btn.addEventListener('click', () => { clef = btn.getAttribute('data-clef'); renderLevelSelect(); });
    });
  }

  function segRow(label, key, values, fmt) {
    return '<div class="opt-row"><span class="opt-label">' + label + '</span><span class="so-seg" data-opt="' + key + '">' +
      values.map(v => '<button type="button" class="so-seg-btn' + (opts[key] === v ? ' active' : '') + '" data-val="' + v + '">' + fmt(v) + '</button>').join('') +
      '</span></div>';
  }
  function boolRow(label, key) {
    return '<div class="opt-row"><span class="opt-label">' + label + '</span><span class="so-seg" data-opt="' + key + '">' +
      '<button type="button" class="so-seg-btn' + (opts[key] ? ' active' : '') + '" data-val="1">Oui</button>' +
      '<button type="button" class="so-seg-btn' + (!opts[key] ? ' active' : '') + '" data-val="0">Non</button>' +
      '</span></div>';
  }

  function renderLevelSelect() {
    const tiers = PRACTICE_TIERS[clef];
    page.innerHTML =
      '<div class="so-head"><h3>' + CLEF_NAME[clef] + '</h3>' +
        '<button type="button" class="btn ghost" id="so-back-clef">Changer de clé</button></div>' +
      '<p class="so-mut">Règle ta partie, puis choisis un niveau pour commencer.</p>' +
      '<div class="so-card opt-card">' +
        '<h4>Options de la partie</h4>' +
        segRow('🎯 Objectif de points', 'target', PRACTICE_TARGETS, v => v === 0 ? '∞ Libre' : v + ' pts') +
        segRow('❤️ Erreurs autorisées', 'lives', PRACTICE_LIVES, v => v === 0 ? '∞' : String(v)) +
        boolRow('🎼 Portée en couleurs', 'staffColor') +
        boolRow('🌈 Roue en couleurs', 'ringColor') +
      '</div>' +
      '<div class="so-card"><h4>Choisis un niveau</h4>' +
        '<div class="level-picker">' + tiers.map((t, i) => {
          const lvl = i + 1;
          const best = progress.bestStreak[clef + '-' + lvl] || 0;
          return '<button type="button" class="level-btn" data-level="' + lvl + '">' +
            '<div class="level-num">Niveau ' + lvl + '</div>' +
            '<div class="level-range">' + practicePoolForLevel(clef, lvl).length + ' notes</div>' +
            (best ? '<div class="level-best">🔥 Record : ' + best + '</div>' : '') +
          '</button>';
        }).join('') + '</div>' +
      '</div>';
    page.querySelector('#so-back-clef').addEventListener('click', renderClefSelect);
    page.querySelectorAll('.so-seg').forEach(seg => {
      seg.addEventListener('click', (e) => {
        const b = e.target.closest('.so-seg-btn');
        if (!b) return;
        const key = seg.getAttribute('data-opt');
        const val = +b.getAttribute('data-val');
        opts[key] = (key === 'staffColor' || key === 'ringColor') ? !!val : val;
        saveProgress(progress);
        seg.querySelectorAll('.so-seg-btn').forEach(x => x.classList.toggle('active', x === b));
      });
    });
    page.querySelectorAll('.level-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        level = +btn.getAttribute('data-level');
        score = 0; errors = 0; streak = 0; correctCount = 0; totalCount = 0;
        current = null;
        current = pickNextNote();
        renderDrill();
      });
    });
  }

  function pickNextNote() {
    const pool = practicePoolForLevel(clef, level);
    let candidates = pool;
    if (current && pool.length > 1) candidates = pool.filter(n => !(n.letter === current.letter && n.octave === current.octave));
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function livesHtml() {
    if (opts.lives === 0) return '∞';
    let s = '';
    for (let i = 0; i < opts.lives; i++) s += i < opts.lives - errors ? '❤️' : '🖤';
    return s;
  }

  function renderDrill() {
    const pool = practicePoolForLevel(clef, level);
    const poolLetters = tierLetters(pool);
    const staffNoteColor = opts.staffColor ? noteColor(current.letter, false) : 'var(--ink)';
    const staff = buildStaffSVG({ clef: clef, notes: [{ letter: current.letter, octave: current.octave, color: staffNoteColor }] });
    page.innerHTML =
      '<div class="so-head"><h3>' + CLEF_NAME[clef] + ' · niveau ' + level + '</h3>' +
        '<button type="button" class="btn ghost" id="so-back-level">Quitter la partie</button></div>' +
      '<p class="so-mut">Identifie la note affichée sur la portée.</p>' +
      '<div class="drill-stats">' +
        '<div class="drill-stat"><div class="num">' + score + (opts.target ? ' / ' + opts.target : '') + '</div><div class="lbl">Points</div></div>' +
        '<div class="drill-stat"><div class="num lives">' + livesHtml() + '</div><div class="lbl">Vies</div></div>' +
        '<div class="drill-stat"><div class="num">' + streak + '</div><div class="lbl">Série</div></div>' +
        '<div class="drill-stat"><div class="num">' + (progress.bestStreak[clef + '-' + level] || 0) + '</div><div class="lbl">Record</div></div>' +
        '<div class="drill-stat"><div class="num">' + (totalCount ? Math.round(100 * correctCount / totalCount) : 100) + ' %</div><div class="lbl">Précision</div></div>' +
      '</div>' +
      '<div class="staff-box">' + staff + '</div>' +
      '<div class="circle-svg-box ring-answer"></div>' +
      '<div class="feedback" id="so-drill-feedback"></div>';
    page.querySelector('#so-back-level').addEventListener('click', renderLevelSelect);
    let answered = false;
    buildCircleSVG(page.querySelector('.ring-answer'), {
      size: 300, showSharps: false, pool: poolLetters, neutral: !opts.ringColor,
      onSelect(letter, sharp, g, api) {
        if (answered) return; answered = true;
        api.lock();
        totalCount++;
        const correct = letter === current.letter;
        recordAnswer(correct, 5);
        setTimeout(() => playFx(correct ? 'ok' : 'ko'), 160);
        if (correct) {
          correctCount++; streak++; score++;
          g.classList.add('note-correct');
          const key = clef + '-' + level;
          if (streak > (progress.bestStreak[key] || 0)) { progress.bestStreak[key] = streak; saveProgress(progress); checkBadges(); }
          api.setCenter('✅', NOTE_BY_LETTER[current.letter].sf, 'var(--so-ok)');
          page.querySelector('#so-drill-feedback').innerHTML = '<span class="ok">✅ Bravo !</span>';
        } else {
          streak = 0; errors++;
          g.classList.add('note-wrong');
          const good = api.getNode(current.letter, false);
          if (good) good.classList.add('note-correct');
          api.setCenter('❌', 'C\'était ' + NOTE_BY_LETTER[current.letter].sf, 'var(--so-ko)');
          page.querySelector('#so-drill-feedback').innerHTML = '<span class="ko">❌ C\'était ' + NOTE_BY_LETTER[current.letter].sf + '</span>';
        }
        setTimeout(() => {
          if (!page.isConnected) return;
          if (opts.target && score >= opts.target) { renderSessionEnd(true); return; }
          if (opts.lives && errors >= opts.lives) { renderSessionEnd(false); return; }
          current = pickNextNote();
          renderDrill();
        }, correct ? 900 : 1500);
      }
    });
  }

  function renderSessionEnd(won) {
    const acc = totalCount ? Math.round(100 * correctCount / totalCount) : 0;
    let bonus = 0;
    if (won) {
      bonus = opts.target * 2;
      if (!opts.staffColor && !opts.ringColor) { progress.stats.hardWin = true; }
      awardXP(bonus);
      playFx('win');
      burstConfetti();
    } else {
      checkBadges(); saveProgress(progress);
    }
    page.innerHTML =
      '<div class="so-head"><h3>' + CLEF_NAME[clef] + ' · niveau ' + level + '</h3>' +
        '<button type="button" class="btn ghost" id="so-back-level">Retour aux niveaux</button></div>' +
      '<div class="session-end">' +
        '<div class="big">' + (won ? '🏆' : '💔') + '</div>' +
        '<h4>' + (won ? 'Objectif atteint !' : 'Plus de vies…') + '</h4>' +
        '<p>' + score + ' point' + (score > 1 ? 's' : '') + ' · ' + acc + ' % de précision · ' + errors + ' erreur' + (errors > 1 ? 's' : '') + '</p>' +
        (won ? '<div class="xp-gain">+' + (bonus + correctCount * 5) + ' XP au total</div>' : '<p>Retente ta chance, tu y es presque !</p>') +
        '<div class="recap-actions">' +
          '<button type="button" class="btn" id="so-replay">Rejouer</button>' +
          '<button type="button" class="btn ghost" id="so-settings">Changer les options</button>' +
        '</div>' +
      '</div>';
    page.querySelector('#so-back-level').addEventListener('click', renderLevelSelect);
    page.querySelector('#so-settings').addEventListener('click', renderLevelSelect);
    page.querySelector('#so-replay').addEventListener('click', () => {
      score = 0; errors = 0; streak = 0; correctCount = 0; totalCount = 0;
      current = null;
      current = pickNextNote();
      renderDrill();
    });
    updateSuivi();
  }

  renderClefSelect();
}

/* ======================= SUIVI ======================= */
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function updateSuivi() {
  updateXpWidget();
  const host = document.getElementById('so-suivi-box');
  if (!host) return;
  const total = LESSONS.length;
  const doneList = LESSONS.filter(l => progress.completed[l.id]);
  const doneCount = doneList.length;
  const avgScore = doneCount ? Math.round(doneList.reduce((a, l) => a + (progress.scores[l.id] || 0), 0) / doneCount) : 0;
  function clefScore(clef) {
    const l = LESSONS.find(x => x.clef === clef);
    if (!l || !progress.completed[l.id]) return 0;
    return progress.scores[l.id] || 0;
  }
  const li = levelInfo(progress.xp);
  const badgeCount = Object.keys(progress.badges).length;
  host.innerHTML =
    '<div class="so-stats">' +
      '<div class="so-stat"><div class="num">⭐ ' + li.level + '</div><div class="lbl">' + esc(li.name) + (li.next !== null ? ' · ' + progress.xp + ' / ' + li.next + ' XP' : ' · niveau max !') + '</div></div>' +
      '<div class="so-stat"><div class="num">' + doneCount + ' / ' + total + '</div><div class="lbl">Exercices terminés</div></div>' +
      '<div class="so-stat"><div class="num">' + avgScore + ' %</div><div class="lbl">Score moyen</div></div>' +
      '<div class="so-stat"><div class="num">' + progress.stats.correct + '</div><div class="lbl">Bonnes réponses</div></div>' +
    '</div>' +
    '<h3>Badges (' + badgeCount + ' / ' + BADGES.length + ')</h3>' +
    '<div class="badge-grid">' +
      BADGES.map(b => {
        const owned = !!progress.badges[b.id];
        return '<div class="badge-tile' + (owned ? '' : ' locked') + '">' +
          '<div class="b-icon">' + b.icon + '</div>' +
          '<div class="b-name">' + esc(b.name) + '</div>' +
          '<div class="b-desc">' + esc(b.desc) + '</div>' +
        '</div>';
      }).join('') +
    '</div>' +
    '<h3>Maîtrise par clé</h3>' +
    '<div class="clef-mastery">' +
      ['sol', 'fa', 'ut'].map(c => {
        const pct = clefScore(c);
        return '<div class="clef-row"><div class="clef-name">' + CLEF_NAME[c] + '</div><div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div><div class="pct">' + pct + ' %</div></div>';
      }).join('') +
    '</div>' +
    '<h3>Réinitialiser</h3>' +
    '<p class="so-mut">Cela effacera toute ta progression de solfège enregistrée sur cet appareil.</p>' +
    '<button type="button" class="btn ghost" id="so-reset">Réinitialiser ma progression de solfège</button>';
  host.querySelector('#so-reset').addEventListener('click', () => {
    if (confirm('Réinitialiser toute ta progression de solfège ?')) {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
      progress = loadProgress();
      progress.raz = Date.now();      /* la synchronisation ne reprend pas ce qui date d'avant (fusion.mjs) */
      saveProgress(progress);
      updateSound();
      updateSuivi();
      document.querySelectorAll('#p-solfege .so-exo').forEach(mountExo);
    }
  });
}

/* ======================= MISE EN PLACE DANS LA PAGE ======================= */
function updateSound() {
  const b = document.getElementById('so-son');
  if (!b) return;
  b.textContent = progress.settings.sound ? '🔊 Son activé' : '🔇 Son coupé';
  b.setAttribute('aria-pressed', progress.settings.sound ? 'true' : 'false');
}

function mountSolfege() {
  const root = document.getElementById('p-solfege');
  if (!root) return;

  /* cercle des notes */
  const circleBox = root.querySelector('#so-circle-box');
  if (circleBox) {
    let showSharps = false;
    const draw = () => buildCircleSVG(circleBox, { size: 380, showSharps: showSharps, onSelect() {} });
    draw();
    const leg = root.querySelector('#so-legend');
    if (leg) leg.innerHTML = NOTES.map(n => '<span class="legend-item"><span class="so-dot" style="background:' + n.color + '"></span>' + n.sf + ' <span class="so-mut">(' + n.en + ')</span></span>').join('');
    const tg = root.querySelector('#so-sharps');
    if (tg) tg.addEventListener('click', () => {
      showSharps = !showSharps;
      tg.textContent = showSharps ? 'Voir les 7 notes de base' : 'Voir les 12 notes (avec dièses)';
      draw();
    });
  }
  /* piano */
  const piano = root.querySelector('#so-piano');
  if (piano) buildPiano(piano, { startOctave: 3, octaves: 2 });
  /* portée d'illustration */
  root.querySelectorAll('[data-so-staff="gamme"]').forEach(el => {
    el.innerHTML = buildStaffSVG({ clef: 'sol', notes: [
      { letter: 'C', octave: 4, color: noteColor('C', false) }, { letter: 'D', octave: 4, color: noteColor('D', false) },
      { letter: 'E', octave: 4, color: noteColor('E', false) }, { letter: 'F', octave: 4, color: noteColor('F', false) },
      { letter: 'G', octave: 4, color: noteColor('G', false) }, { letter: 'A', octave: 4, color: noteColor('A', false) },
      { letter: 'B', octave: 4, color: noteColor('B', false) }, { letter: 'C', octave: 5, color: noteColor('C', false) },
    ] });
  });
  /* écoute de la gamme et de l'octave */
  root.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-so-demo]');
    if (!b) return;
    if (b.getAttribute('data-so-demo') === 'gamme') playScaleDemo(); else playOctaveDemo();
  });
  /* exercices, entraînement, suivi */
  root.querySelectorAll('.so-exo').forEach(mountExo);
  const lecture = root.querySelector('#so-lecture-box');
  if (lecture) mountLecture(lecture);
  mountSeries();
  /* son */
  const son = root.querySelector('#so-son');
  if (son) son.addEventListener('click', () => {
    progress.settings.sound = !progress.settings.sound;
    saveProgress(progress);
    updateSound();
    if (progress.settings.sound) playFx('ok');
  });
  updateSound();
  updateSuivi();
}

/* ======================= SÉRIES RAPIDES (par cœur) ======================= */
/* sans les couleurs sur la portée et le piano : elles donneraient la réponse ; ne comptent ni en XP ni dans les badges */
function mountSeries() {
  const $ = (id) => document.getElementById(id), DO_SI = NOTES.map(n => n.sf);
  const sept = (letter, html) => ({ html, choix: DO_SI, bonne: LETTER_INDEX[letter] });
  serie($('so-couleurs'), { cle: 'so-couleurs', titre: 'La note de chaque couleur', vise: 2000, elements: () => NOTE_ORDER, nom: e => NOTE_BY_LETTER[e].sf,
    question: e => sept(e, '<p class="sr-g"><i class="sr-p" style="width:72px;height:72px;background:' + NOTE_BY_LETTER[e].color + '"></i></p>') });
  serie($('so-clavier'), { cle: 'so-clavier', titre: 'Le nom de chaque touche blanche', vise: 2000, elements: () => NOTE_ORDER, nom: e => NOTE_BY_LETTER[e].sf,
    question: e => {
      let g = '';
      for (let i = 0; i < 14; i++) g += '<rect x="' + (i*22+1) + '" y="1" width="22" height="92" fill="#fff" stroke="#5E6C7A"/>';
      for (let i = 0; i < 13; i++) if (![2, 6].includes(i % 7)) g += '<rect x="' + (i*22+16) + '" y="1" width="14" height="56" fill="#12161C"/>';
      return sept(e, '<svg viewBox="0 0 310 94" width="310" role="img" aria-label="Clavier avec une touche marquée">' + g + '<circle cx="' + ((LETTER_INDEX[e] + (Math.random() < .5 ? 7 : 0))*22+12) + '" cy="76" r="8" fill="#C73E22"/></svg>');
    } });
  [['so-sol', 'sol', POOL_SOL], ['so-fa', 'fa', POOL_FA], ['so-ut', 'ut', POOL_UT]].forEach(([id, clef, pool]) => {
    const ids = pool.map(n => n.letter + n.octave);
    serie($(id), { cle: id, titre: 'Les notes en ' + CLEF_NAME[clef].replace('Clé', 'clé'), vise: 2500, elements: () => ids, nom: e => NOTE_BY_LETTER[e[0]].sf,
      question: e => sept(e[0], buildStaffSVG({ clef, notes: [{ letter: e[0], octave: +e[1], color: 'var(--ink)' }] })) });
  });
  const FIGURES = { 'ronde': ['𝅝', '4 temps'], 'blanche': ['𝅗𝅥', '2 temps'], 'noire': ['♩', '1 temps'], 'croche': ['♪', '½ temps'],
    'pause': ['𝄻', '4 temps'], 'demi-pause': ['𝄼', '2 temps'], 'soupir': ['𝄽', '1 temps'], 'demi-soupir': ['𝄾', '½ temps'] };
  serie($('so-rythme'), { cle: 'so-rythme', titre: 'La durée de chaque figure et de chaque silence', vise: 2500, elements: () => Object.keys(FIGURES), nom: e => e + ' = ' + FIGURES[e][1],
    question: e => {
      const choix = ['4 temps', '2 temps', '1 temps', '½ temps'];
      return { html: '<p class="sr-g" style="font-size:56px;font-family:serif">' + FIGURES[e][0] + '</p><p class="sr-m">' + e + '</p>', choix, bonne: choix.indexOf(FIGURES[e][1]) };
    } });
}
mountSolfege();
})();
