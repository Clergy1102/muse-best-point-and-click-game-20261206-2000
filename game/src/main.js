import { STAGE_W, STAGE_H, COPY } from "./config.js";
import { game } from "./world.js";
import { drawScene } from "./render.js";
import { attachInput } from "./input.js";
import { stageShot } from "./shots.js";

// ---------------------------------------------------------------
// Boot: with ?shot=<name> the page draws one frozen frame for
// screenshots; without it, it runs the live game loop.
// ---------------------------------------------------------------
function boot() {
  const canvas = document.getElementById("game");
  if (!canvas) throw new Error('no <canvas id="game"> found');
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  const c = canvas.getContext("2d", { alpha: false });
  if (!c) throw new Error("no 2d context");
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.lineJoin = "round";
  c.lineCap = "round";

  const shot = new URLSearchParams(window.location.search).get("shot");
  if (shot !== null) {
    const staged = stageShot(shot);
    drawScene(c, game, staged.time);
    document.title = `${staged.name.toUpperCase()} | ${COPY.title}`;
    canvas.setAttribute("aria-label", `${COPY.title} screenshot: ${staged.name}`);
    return;
  }

  attachInput(canvas);
  document.title = COPY.title;
  let alive = true;
  let frame = 0;
  (function loop() {
    if (!alive) return;
    drawScene(c, game, performance.now() / 1000);
    frame = requestAnimationFrame(loop);
  })();
  window.addEventListener("pagehide", () => {
    alive = false;
    cancelAnimationFrame(frame);
  }, { once: true });
}

boot();
