import './style.css';
import { drawIcon } from './icons';
import { Ride, initialSpeed, type Mode, type Reward } from './ride';
import { Scene } from './scene';

function el<T extends HTMLElement>(selector: string) {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error('Missing element ' + selector);
  return found;
}
const arena = el<HTMLCanvasElement>('#ring');
const stage = el('.stage');
const intro = el('#intro');
const result = el('.result');
const cue = el('#stage-key');
const pace = el('#pace');
const rules = el<HTMLDialogElement>('#rules');
const next = el<HTMLButtonElement>('#continue');
const pause = el<HTMLButtonElement>('#pause');
const sound = el<HTMLButtonElement>('#sound');
const scoreText = el('#score'),
  lapText = el('#lap'),
  bestText = el('#best');
const notice = el('#notice');
const fmt = (n: number) => String(n).padStart(4, '0');

function read(key: string) {
  try {
    return localStorage.getItem('pier-arcade-' + key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem('pier-arcade-' + key, value);
  } catch {
    /* Preferences last for this visit. */
  }
}
let best = Math.max(0, Number.parseInt(read('best') || '0', 10) || 0);
let bestAtStart = best;
let audible = read('sound') !== 'off';
let audio: AudioContext | undefined;
function enableAudio() {
  if (!audible) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
  } catch {
    /* The game also plays silently. */
  }
}
function chime(from: number, to: number, duration: number, delay = 0) {
  if (!audible || !audio || audio.state !== 'running') return;
  const t = audio.currentTime + delay;
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.075, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + duration);
}
let ride = new Ride();
let mode: Mode = 'ready';
let label = '',
  flash = 0;
let frame = 0,
  prev = 0;
const scene = new Scene(arena, draw);
function draw() {
  scene.draw(mode, ride, label, flash);
}
function scores() {
  if (ride.score > best) {
    best = ride.score;
    save('best', String(best));
  }
  scoreText.textContent = fmt(ride.score);
  lapText.textContent = String(ride.lap).padStart(2, '0');
  bestText.textContent = fmt(best);
  pace.textContent = `Ride ${ride.attempt} · ${(ride.speed / initialSpeed).toFixed(2)}× speed`;
}
function modeUI() {
  stage.dataset.mode = mode;
  intro.hidden = mode !== 'ready';
  pace.hidden = mode === 'ready';
  result.hidden = mode !== 'paused' && mode !== 'over';
  cue.hidden = mode !== 'running' || ride.elapsed > 4;
  pause.disabled = mode !== 'paused' && mode !== 'running';
  pause.setAttribute('aria-label', mode === 'paused' ? 'Resume the ride' : 'Pause the ride');
  pause.title = mode === 'paused' ? 'Resume (P)' : 'Pause (P)';
  drawIcon(pause.querySelector('canvas')!, mode === 'paused' ? 'play' : 'pause');
  if (!result.hidden) {
    const stopped = mode === 'paused';
    el('#result-kicker').textContent = stopped
      ? 'Intermission'
      : ride.score > bestAtStart
        ? 'New best score'
        : 'End of the act';
    el('#result-title').textContent = stopped ? 'Ride paused' : 'Off the wire!';
    el('#result-copy').textContent = stopped
      ? 'Your place on the wire is saved.'
      : ride.score === 0
        ? 'Jump just before the red knot to clear it.'
        : ride.score + ' points · ' + ride.fish + ' fish · Lap ' + ride.lap;
    el('#continue-label').textContent = stopped ? 'Resume riding' : 'Ride again';
    next.focus({ preventScroll: true });
    notice.textContent = stopped ? 'Ride paused.' : 'Off the wire. Score ' + ride.score + '.';
  }
  draw();
}
function onReward(reward: Reward) {
  if (reward === 'fall') {
    mode = 'over';
    chime(205, 68, 0.35);
    modeUI();
    return;
  }
  if (reward === 'fish') {
    label = '+35 · FISH!';
    chime(600, 820, 0.1);
    chime(870, 1150, 0.14, 0.1);
  } else if (reward === 'knot') {
    label = '+10';
    chime(440, 630, 0.14);
  } else {
    label = 'LAP ' + ride.lap + ' · +50';
    chime(520, 780, 0.18);
    chime(780, 1040, 0.22, 0.17);
  }
  flash = 1;
  scores();
}
function tick(now: number) {
  if (mode !== 'running') return;
  const dt = Math.min(0.075, (now - prev) / 1000);
  prev = now;
  // Short simulation steps keep jump timing consistent on slower displays.
  let remaining = dt;
  while (remaining > 0 && mode === 'running') {
    const step = Math.min(remaining, 1 / 120);
    remaining -= step;
    for (const reward of ride.advance(step)) onReward(reward);
  }
  flash = Math.max(0, flash - dt * 1.35);
  if (ride.elapsed > 4) cue.hidden = true;
  draw();
  if (mode === 'running') frame = requestAnimationFrame(tick);
}
function run(fresh: boolean) {
  cancelAnimationFrame(frame);
  if (fresh) {
    if (mode === 'over') ride = new Ride(ride.attempt + 1);
    bestAtStart = best;
    label = '';
    flash = 0;
  }
  enableAudio();
  mode = 'running';
  scores();
  modeUI();
  notice.textContent = fresh ? 'The ride has started. Space or tap to jump.' : 'Ride resumed.';
  arena.focus({ preventScroll: true });
  prev = performance.now();
  frame = requestAnimationFrame(tick);
}
function stop() {
  if (mode !== 'running') return;
  cancelAnimationFrame(frame);
  mode = 'paused';
  modeUI();
}
function togglePause() {
  if (mode === 'paused') run(false);
  else stop();
}
function jump() {
  if (mode === 'running' && ride.jump()) {
    cue.hidden = true;
    chime(250, 500, 0.14);
  }
}
function soundUI() {
  sound.setAttribute('aria-pressed', String(audible));
  sound.title = audible ? 'Mute sound' : 'Enable sound';
  drawIcon(sound.querySelector('canvas')!, audible ? 'sound' : 'mute');
}
document
  .querySelectorAll<HTMLCanvasElement>('canvas[data-icon]')
  .forEach((c) => drawIcon(c, c.dataset.icon!));
scores();
soundUI();
el('#start').addEventListener('click', () => run(true));
next.addEventListener('click', () => run(mode === 'over'));
pause.addEventListener('click', togglePause);
sound.addEventListener('click', () => {
  audible = !audible;
  save('sound', audible ? 'on' : 'off');
  soundUI();
  if (audible) {
    enableAudio();
    chime(530, 730, 0.14);
  }
  if (mode === 'running') arena.focus({ preventScroll: true });
});
arena.addEventListener('pointerdown', (e) => {
  if (mode !== 'running' || e.button !== 0) return;
  e.preventDefault();
  arena.focus({ preventScroll: true });
  jump();
});
el('#help').addEventListener('click', () => {
  stop();
  rules.showModal();
});
rules.addEventListener('close', () => {
  if (mode === 'paused') next.focus({ preventScroll: true });
});
document.addEventListener('keydown', (e) => {
  if (rules.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.code === 'KeyP' || (e.key === 'Escape' && mode === 'running')) {
    if (!e.repeat) togglePause();
    return;
  }
  if (
    e.code !== 'Space' ||
    e.composedPath().some((n) => n instanceof HTMLElement && n.matches('a, button, advent-badge'))
  )
    return;
  e.preventDefault();
  if (e.repeat) return;
  if (mode === 'ready' || mode === 'over') run(true);
  else if (mode === 'paused') run(false);
  else jump();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
