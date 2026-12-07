// Scene constants for THE LAST TIDE LANTERN.
// One fixed 1280x720 stage; every element is placed in absolute
// stage coordinates so all four screenshots share one layout.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// Dusk palette: cold blue-violet sea and sky, warm gold light.
export const PALETTE = {
  skyTop: "#1b2340",
  skyMid: "#30385f",
  skyLow: "#625276",
  seaTop: "#34416d",
  seaMid: "#2a3560",
  seaLow: "#171f3d",
  gold: "#f2c14e",
  goldSoft: "#ffe98a",
  goldDeep: "#a8752d",
  cream: "#fff4d0",
  paper: "#e8d9b9",
  paperShade: "#b7a78f",
  brick: "#bd625b",
  slate: "#343951",
  slateLight: "#535873",
  ink: "#17213b",
  inkSoft: "#25283d",
  mist: "#8e9ab8",
  panel: "#202b49",
  slot: "#354365",
  shell: "#e68b63",
  shellDark: "#a95f52",
  crabShell: "#b67c60",
};

// Fixed stage positions. The lighthouse anchors the right side,
// the keeper stands bottom-left, the dialogue sits above the
// pockets strip so no hotspot is ever covered by UI.
export const STAGE = {
  tower: { x: 760, y: 65, w: 300, h: 410 },
  keeper: { x: 210, y: 355, w: 160, h: 190 },
  chime: { x: 440, y: 285, r: 48 },
  lens: { x: 855, y: 130, r: 55 },
  bell: { x: 650, y: 430, r: 48 },
  speech: { x: 300, y: 485, w: 680, h: 75 },
  pockets: { x: 390, y: 610, w: 500, h: 82 },
  // Pockets slots, laid out left to right inside the strip.
  slots: [
    { id: "brassKey", x: 535, w: 105 },
    { id: "silverMirror", x: 670, w: 105 },
  ],
};

// The two pocket items. Both start in the strip and both are used.
export const POCKET_ITEMS = {
  brassKey: { name: "BRASS KEY", label: "KEY", color: "#d9a441" },
  silverMirror: { name: "SILVER MIRROR", label: "MIRROR", color: "#c5d7e6" },
};

// The three hotspots, in the order the puzzle unlocks them.
export const HOTSPOT_DEFS = {
  chime: { name: "WIND CHIME", needs: "brassKey", step: 0 },
  lens: { name: "LIGHT LENS", needs: "silverMirror", step: 1 },
  bell: { name: "TIDE BELL", needs: null, step: 2 },
};

// All spoken lines. Short, so they stay readable at screenshot size.
export const LINES = {
  opening: "The tide is rising. The light must wake!",
  chimeDone: "There! The old chime is singing again!",
  lensDone: "A little light can mend a broken star.",
  ending: "Safe travels, little light.",
  notYet: "Not yet. The sea is still waiting.",
  wrongItem: "That won't help here.",
  alreadyDone: "This part is already complete.",
  pickItem: "Choose an item to use.",
  locked: "Something is still missing.",
  done: "The tide remembers.",
};

// Fixed seed: the same seed always scatters the fireflies the
// same way, so every screenshot run is identical.
export const FIREFLY_SEED = 20261207;
export const FIREFLY_COUNT = 24;
export const FIREFLY_AREA = { x0: 600, x1: 1030, y0: 90, y1: 430 };

// Progress steps: 0 opening, 1 chime mended, 2 lens mended, 3 lit.
export const STEP = { OPEN: 0, CHIME: 1, LENS: 2, LIT: 3 };

export const COPY = {
  title: "THE LAST TIDE LANTERN",
  subtitle: "A HAND-DRAWN POINT & CLICK ADVENTURE",
  endingTitle: "THE TIDE REMEMBERS.",
  pocketsTitle: "YOUR POCKETS",
};
