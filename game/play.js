import { paint, seeded } from './paint.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1);
const stage = document.querySelector('#stage');
const ctx = document.querySelector('canvas').getContext('2d');
const spots = document.querySelector('#hotspots');
const inventory = document.querySelector('#inventory');
const win = document.querySelector('#win');
const again = document.querySelector('#again');
const sound = document.querySelector('#sound');
const startLine = "The lamp's out. If I don't light it before dawn, the ships won't see the rocks.";
const bookLine = 'The log says: oil in the chest, matches in my coat. Light the lamp, then raise the wick with the crank.';
const dimLine = "It's lit — but dim. The wick needs raising.";
const endLine = 'The light is back. The ships will see the rocks tonight.';
const beginning = () => ({
  chest: false, book: false, oiled: false, flame: 0, atCrank: false,
  selected: null, line: startLine, narration: 'Wind off the water. A lantern at the door.', panel: false,
});
let state = beginning();
let muted = false;
let audio;
let master;

function say(line, narration = '') {
  state.line = line;
  state.narration = narration;
}

function startAudio() {
  if (muted) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      master = audio.createGain();
      master.connect(audio.destination);
      const buffer = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
      const noise = buffer.getChannelData(0);
      const random = seeded(11);
      for (let i = 0; i < noise.length; i++) {
        noise[i] = (random() * 2 - 1) * (.38 + .28 * Math.cos(i / noise.length * Math.PI * 4));
      }
      const waves = audio.createBufferSource();
      waves.buffer = buffer;
      waves.loop = true;
      const filter = audio.createBiquadFilter();
      filter.frequency.value = 420;
      const level = audio.createGain();
      level.gain.value = .055;
      waves.connect(filter).connect(level).connect(master);
      waves.start();
    }
    audio.resume().catch(() => {});
  } catch {
    // Browser audio can be unavailable or restricted.
  }
}

function playTone(frequencies, length, volume, type = 'sine') {
  if (!audio || !master || muted) return;
  const now = audio.currentTime;
  frequencies.forEach((frequency, index) => {
    const start = now + index * .045;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + .026);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + length);
  });
}

function toggleMute() {
  muted = !muted;
  if (!muted) startAudio();
  if (master) master.gain.setTargetAtTime(muted ? 0 : 1, audio.currentTime, .03);
  sound.textContent = muted ? '◖×' : '◖))';
  sound.setAttribute('aria-pressed', String(muted));
  sound.title = muted ? 'Unmute sound (M)' : 'Mute sound (M)';
  sound.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
}

const hotspots = [
  ['lamp', 'Lamp room', 651, 120, 79, 68],
  ['crank', 'Brass crank', 732, 143, 33, 34],
  ['book', 'Logbook', 440, 409, 68, 37],
  ['chest', 'Wooden chest', 791, 409, 85, 72],
  ['gull', 'Seagull', 1027, 398, 67, 46],
];
const spotButtons = new Map();
for (const [id, label, x, y, width, height] of hotspots) {
  const button = document.createElement('button');
  button.className = 'spot';
  button.setAttribute('aria-label', label);
  button.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
  const caption = document.createElement('span');
  caption.textContent = label;
  button.append(caption);
  button.addEventListener('click', () => {
    startAudio();
    inspect(id);
    render();
    if (state.panel) again.focus();
  });
  spots.append(button);
  spotButtons.set(id, button);
}

function inspect(id) {
  if (state.panel) return;
  state.atCrank = id === 'crank' && state.flame > 0 || id === 'lamp' && state.atCrank;
  if (state.selected) {
    useItem(id, state.selected);
    return;
  }
  switch (id) {
    case 'lamp':
      say(state.flame === 2 ? 'Steady now. Hold until morning.' :
        state.flame ? dimLine : state.oiled ? 'Oil in. Now a match.' : 'Dark. It needs oil — and a light.');
      break;
    case 'chest':
      if (state.chest) {
        say('An empty bottle cradle. I have what I came for.');
      } else {
        state.chest = true;
        say('The oil! There it is, right where I left it.', 'The chest opens. Oil joins the matches.');
        playTone([420, 260], .11, .06, 'triangle');
      }
      break;
    case 'book':
      state.book = true;
      say(bookLine, 'The salt-stiff pages fall open.');
      break;
    case 'gull':
      say("The gull squawks: 'The chest! The chest!'", 'Someone expects a finder’s fee.');
      playTone([530, 470], .16, .026, 'triangle');
      break;
    case 'crank':
      if (state.flame === 1) {
        state.flame = 2;
        state.panel = true;
        say(endLine, 'The wick rises. Gold runs over the water.');
        playTone([196, 246.94, 293.66, 392], 1.65, .075);
      } else {
        state.panel = state.flame === 2;
        say(state.panel ? endLine : "The crank raises the wick — but there's no flame to raise yet.");
      }
      break;
  }
}

function useItem(id, item) {
  state.selected = null;
  if (id !== 'lamp') {
    const object = { chest: 'chest', book: 'logbook', gull: 'gull', crank: 'crank' }[id];
    say(item === 'oil' ? `The ${object} doesn't need oil.` : `I’ll save the matches for the lamp, away from the ${object}.`);
  } else if (item === 'oil') {
    if (state.oiled) {
      say('There’s enough oil in the lamp already.');
    } else {
      state.oiled = true;
      say('Oil in. Now a match.', 'A wet glint pools beneath the wick.');
    }
  } else if (!state.oiled) {
    say('Nothing to burn yet — the lamp needs oil first.');
  } else if (state.flame) {
    say(state.flame === 1 ? dimLine : 'It’s burning steadily now.');
  } else {
    state.flame = 1;
    state.atCrank = true;
    say(dimLine, 'A small flame catches behind the glass.');
    playTone([220, 329.63], .9, .075);
  }
}

function itemIcon(id) {
  const canvas = document.createElement('canvas');
  canvas.width = 56;
  canvas.height = 60;
  const icon = canvas.getContext('2d');
  const shape = (outline, fill) => {
    icon.fillStyle = fill;
    icon.fill(new Path2D(outline));
  };
  const amber = icon.createLinearGradient(12, 0, 46, 0);
  amber.addColorStop(0, '#654126');
  amber.addColorStop(.48, '#edb873');
  amber.addColorStop(1, '#6b4b2d');
  if (id === 'oil') {
    shape('M22 5 H35 V19 Q44 24 45 34 V53 Q34 59 15 53 V33 Q16 24 22 19Z', amber);
    shape('M21 6 H36 V13 H21Z', '#cfaf73');
    shape('M17 34 Q28 31 43 34 V47 Q28 50 17 47Z', '#d7c49d');
    shape('M23 38 H38 V40 H23Z M25 43 H37 V44 H25Z', '#64513c');
  } else {
    shape('M10 18 L36 9 48 18 48 45 22 54 10 46Z', amber);
    shape('M10 18 L36 9 48 18 22 28Z', '#edc49a');
    shape('M11 25 L20 32 20 47 11 41Z', '#61362d');
    shape('M22 32 L46 23 46 38 22 47Z', '#b2644d');
    shape('M28 33 L39 29 37 35 27 39Z', '#efca91');
  }
  const image = document.createElement('img');
  image.alt = '';
  image.src = canvas.toDataURL();
  return image;
}

const inventoryLabel = document.createElement('b');
inventoryLabel.textContent = 'Inventory';
inventory.append(inventoryLabel);
const items = new Map();
for (const [id, label] of [['matches', 'Matches'], ['oil', 'Lamp oil']]) {
  const button = document.createElement('button');
  button.className = 'item';
  const caption = document.createElement('span');
  caption.textContent = label;
  button.append(itemIcon(id), caption);
  button.addEventListener('click', () => {
    if (state.panel) return;
    startAudio();
    state.selected = state.selected === id ? null : id;
    render();
  });
  inventory.append(button);
  items.set(id, button);
}
const instruction = document.createElement('small');
inventory.append(instruction);

function render() {
  paint(ctx, state, seed);
  document.querySelector('#line').textContent = state.line;
  document.querySelector('#narration').textContent = state.narration;
  win.hidden = !state.panel;
  spots.inert = state.panel;
  inventory.inert = state.panel;
  const oil = items.get('oil');
  oil.disabled = !state.chest;
  oil.querySelector('span').textContent = state.chest ? 'Lamp oil' : 'Empty slot';
  oil.querySelector('img').style.visibility = state.chest ? 'visible' : 'hidden';
  for (const [id, button] of items) button.setAttribute('aria-pressed', String(id === state.selected));
  instruction.textContent = state.selected ? 'Choose where to use it · click again to deselect' : 'Select an item to use it · M toggles sound';
}

again.addEventListener('click', () => {
  state = beginning();
  render();
  spotButtons.get('lamp').focus({ preventScroll: true });
});
sound.addEventListener('click', toggleMute);
window.addEventListener('keydown', event => {
  if (event.repeat) return;
  if (event.key.toLowerCase() === 'm') toggleMute();
  if (event.key === 'Escape' && (state.panel || state.selected)) {
    state.panel = false;
    state.selected = null;
    render();
    if (state.flame === 2) spotButtons.get('crank').focus({ preventScroll: true });
  }
});

function fit() {
  stage.style.transform = `scale(${stage.parentElement.clientWidth / 1280})`;
}
new ResizeObserver(fit).observe(stage.parentElement);
fit();

// Reuse player actions for the four reproducible camera states.
const shot = params.get('shot');
if (['discover', 'interact', 'end'].includes(shot)) {
  inspect('chest');
  inspect('book');
}
if (['interact', 'end'].includes(shot)) {
  state.selected = 'oil';
  inspect('lamp');
  state.selected = 'matches';
  inspect('lamp');
}
if (shot === 'interact') state.selected = 'matches';
if (shot === 'end') inspect('crank');
render();
