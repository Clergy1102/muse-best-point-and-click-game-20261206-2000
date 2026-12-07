import { setStep } from "./world.js";
import { STEP } from "./config.js";

// ---------------------------------------------------------------
// Screenshot staging: each named shot jumps the game to one
// fixed step and renders at one fixed time, so the frame is
// identical on every run. No clicks are simulated.
// ---------------------------------------------------------------
const SHOTS = {
  start: STEP.OPEN,
  chime: STEP.CHIME,
  lens: STEP.LENS,
  end: STEP.LIT,
};

// The frozen clock for every screenshot frame.
export const SHOT_TIME = 1.2;

export function stageShot(name) {
  if (!(name in SHOTS)) {
    throw new Error(`unknown shot "${name}": want start, chime, lens or end`);
  }
  setStep(SHOTS[name]);
  return { name, step: SHOTS[name], time: SHOT_TIME };
}
