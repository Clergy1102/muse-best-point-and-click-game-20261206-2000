import { STAGE_W, STAGE_H, STAGE } from "./config.js";
import { game, pickItem, dropItem, tapHotspot, hoverHotspot, clearHovers } from "./world.js";

// ---------------------------------------------------------------
// Pointer input: map the browser position onto stage coordinates,
// hover the hotspot or pocket under the cursor, and route clicks
// to the world state machine.
// ---------------------------------------------------------------
function toStage(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * STAGE_W) / r.width,
    y: ((e.clientY - r.top) * STAGE_H) / r.height,
  };
}

function pocketAt(x, y) {
  const b = STAGE.pockets;
  if (y < b.y + 28 || y > b.y + 75) return null;
  for (const s of STAGE.slots) {
    if (x >= s.x && x <= s.x + s.w) return s.id;
  }
  return null;
}

function hotspotAt(x, y) {
  for (const spot of Object.values(game.hotspots)) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot.id;
  }
  return null;
}

export function attachInput(canvas) {
  canvas.style.cursor = "default";

  function onMove(e) {
    const { x, y } = toStage(canvas, e);
    clearHovers();
    const pocket = pocketAt(x, y);
    game.hoveredPocket = pocket && game.pockets.includes(pocket) ? pocket : null;
    const spot = hotspotAt(x, y);
    if (spot) hoverHotspot(spot, true);
    canvas.style.cursor = game.hoveredPocket || spot ? "pointer" : "default";
  }

  function onDown(e) {
    if (e.button !== 0) return;
    const { x, y } = toStage(canvas, e);
    const pocket = pocketAt(x, y);
    if (pocket) {
      if (game.pockets.includes(pocket)) pickItem(pocket);
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      tapHotspot(spot);
      return;
    }
    dropItem();
  }

  function onLeave() {
    clearHovers();
    canvas.style.cursor = "default";
  }

  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerleave", onLeave);
  return () => {
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointerleave", onLeave);
  };
}
