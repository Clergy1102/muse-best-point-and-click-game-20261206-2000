import {
  STAGE,
  POCKET_ITEMS,
  HOTSPOT_DEFS,
  LINES,
  FIREFLY_SEED,
  FIREFLY_COUNT,
  FIREFLY_AREA,
  STEP,
} from "./config.js";

// ---------------------------------------------------------------
// Deterministic fireflies: a tiny mulberry-style generator, so
// the same seed always puts every firefly in the same place.
// ---------------------------------------------------------------
function mulberry32(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s + 0x6d2b79f5) >>> 0;
    let v = s;
    v = Math.imul(v ^ (v >>> 15), v | 1);
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}

function scatterFireflies() {
  const rnd = mulberry32(FIREFLY_SEED);
  const out = [];
  for (let i = 0; i < FIREFLY_COUNT; i++) {
    out.push({
      x: FIREFLY_AREA.x0 + rnd() * (FIREFLY_AREA.x1 - FIREFLY_AREA.x0),
      y: FIREFLY_AREA.y0 + rnd() * (FIREFLY_AREA.y1 - FIREFLY_AREA.y0),
      r: 2 + rnd() * 3,
      phase: rnd() * Math.PI * 2,
      speed: 0.5 + rnd() * 1.5,
    });
  }
  return out;
}

// ---------------------------------------------------------------
// The puzzle, as a table: each step names the item it needs, the
// hotspot it unlocks and the line spoken when it completes.
// The bell needs no item, only the lens mended before it.
// ---------------------------------------------------------------
const STEPS = [
  { item: "brassKey", hotspot: "chime", line: LINES.chimeDone },
  { item: "silverMirror", hotspot: "lens", line: LINES.lensDone },
  { item: null, hotspot: "bell", line: LINES.ending },
];

function freshGame() {
  const hotspots = {};
  for (const [id, def] of Object.entries(HOTSPOT_DEFS)) {
    const pos = STAGE[id];
    hotspots[id] = {
      id,
      name: def.name,
      x: pos.x,
      y: pos.y,
      r: pos.r,
      done: false,
      hover: false,
    };
  }
  return {
    step: STEP.OPEN,
    // Both pocket items are always listed; a spent one renders
    // dimmed with a tick instead of leaving the strip.
    pockets: Object.keys(POCKET_ITEMS),
    spent: { brassKey: false, silverMirror: false },
    picked: null,
    hoveredPocket: null,
    say: LINES.opening,
    fireflies: scatterFireflies(),
    lit: false,
    boatAway: false,
    hotspots,
  };
}

export const game = freshGame();

// ---------------------------------------------------------------
// Step control. setStep jumps to any step (0..3) and derives
// every visible flag from it, so screenshots can stage a state
// without playing through the clicks.
// ---------------------------------------------------------------
export function setStep(n) {
  if (!Number.isInteger(n) || n < STEP.OPEN || n > STEP.LIT) {
    throw new RangeError("step must be 0, 1, 2 or 3");
  }
  game.step = n;
  game.picked = null;
  game.hoveredPocket = null;
  game.spent.brassKey = n >= STEP.CHIME;
  game.spent.silverMirror = n >= STEP.LENS;
  game.lit = n >= STEP.LIT;
  game.boatAway = n >= STEP.LIT;
  for (let i = 0; i < STEPS.length; i++) {
    game.hotspots[STEPS[i].hotspot].done = n > i;
    game.hotspots[STEPS[i].hotspot].hover = false;
  }
  game.say =
    n === STEP.OPEN
      ? LINES.opening
      : n === STEP.CHIME
        ? LINES.chimeDone
        : n === STEP.LENS
          ? LINES.lensDone
          : LINES.ending;
  return game;
}

export function resetGame() {
  const next = freshGame();
  for (const k of Object.keys(game)) delete game[k];
  Object.assign(game, next);
  return game;
}

// ---------------------------------------------------------------
// Pockets
// ---------------------------------------------------------------
export function pickItem(id) {
  if (game.step === STEP.LIT) return false;
  if (!game.pockets.includes(id)) {
    game.say = LINES.wrongItem;
    return false;
  }
  if (game.spent[id]) {
    game.say = LINES.alreadyDone;
    return false;
  }
  game.picked = game.picked === id ? null : id;
  return true;
}

export function dropItem() {
  game.picked = null;
}

// ---------------------------------------------------------------
// Hotspots. Tapping a hotspot with the right item picked (or
// the bell, once the lens is mended) advances one step.
// Anything else answers with a short line and changes nothing.
// ---------------------------------------------------------------
export function tapHotspot(id) {
  const spot = game.hotspots[id];
  if (!spot) return false;
  if (game.step === STEP.LIT) {
    game.say = LINES.done;
    return false;
  }
  if (spot.done) {
    game.say = LINES.alreadyDone;
    return false;
  }
  const want = STEPS[game.step];
  if (want.hotspot !== id) {
    game.say = LINES.locked;
    return false;
  }
  if (want.item !== null) {
    if (game.picked !== want.item) {
      game.say = game.picked ? LINES.notYet : LINES.pickItem;
      return false;
    }
    game.spent[want.item] = true;
  }
  setStep(game.step + 1);
  return true;
}

export function hoverHotspot(id, on) {
  const spot = game.hotspots[id];
  if (!spot) return false;
  spot.hover = Boolean(on);
  return true;
}

export function clearHovers() {
  for (const spot of Object.values(game.hotspots)) spot.hover = false;
  game.hoveredPocket = null;
}
