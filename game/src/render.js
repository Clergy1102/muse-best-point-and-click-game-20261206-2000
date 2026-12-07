import { STAGE_W, STAGE_H, PALETTE, STAGE, POCKET_ITEMS, COPY, STEP } from "./config.js";

// ---------------------------------------------------------------
// Small canvas helpers. Everything draws in stage coordinates
// on a fixed 1280x720 canvas; the page scales the canvas.
// ---------------------------------------------------------------
function rr(c, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + k, y);
  c.lineTo(x + w - k, y);
  c.quadraticCurveTo(x + w, y, x + w, y + k);
  c.lineTo(x + w, y + h - k);
  c.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
  c.lineTo(x + k, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - k);
  c.lineTo(x, y + k);
  c.quadraticCurveTo(x, y, x + k, y);
  c.closePath();
}

function txt(c, s, x, y, size, color, align = "center") {
  c.save();
  c.font = `bold ${size}px system-ui, sans-serif`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(s, x, y);
  c.restore();
}

function disc(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function line(c, x0, y0, x1, y1, color, w) {
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}

// A deterministic pseudo-random in [0,1) from an integer, for stars.
function hash01(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// ---------------------------------------------------------------
// Backdrop: dusk sky, stars, crescent moon, sea, rocky shore.
// ---------------------------------------------------------------
function paintSky(c, t) {
  const g = c.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.65, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  c.fillStyle = g;
  c.fillRect(0, 0, STAGE_W, 490);

  for (let i = 0; i < 85; i++) {
    const a = 0.45 + 0.4 * Math.sin(t * 1.3 + i);
    disc(
      c,
      hash01(i + 1) * STAGE_W,
      hash01(i + 100) * 330,
      0.8 + hash01(i + 200) * 1.4,
      `rgba(255,244,208,${Math.max(0.2, a)})`,
    );
  }

  // Crescent moon, top right.
  const glow = c.createRadialGradient(1080, 105, 5, 1080, 105, 95);
  glow.addColorStop(0, "rgba(255,232,185,0.18)");
  glow.addColorStop(1, "rgba(255,232,185,0)");
  c.fillStyle = glow;
  c.fillRect(985, 10, 190, 190);
  disc(c, 1080, 105, 30, "#f0dfc0");
  disc(c, 1094, 96, 27, "#30385b");
}

function paintSea(c, t, lit) {
  const g = c.createLinearGradient(0, 350, 0, 610);
  g.addColorStop(0, PALETTE.seaTop);
  g.addColorStop(0.55, PALETTE.seaMid);
  g.addColorStop(1, PALETTE.seaLow);
  c.fillStyle = g;
  c.fillRect(0, 350, STAGE_W, 270);

  c.lineWidth = 1.5;
  for (let row = 0; row < 13; row++) {
    const y = 380 + row * 17;
    for (let i = 0; i < 8; i++) {
      const x = i * 180 + (row % 2) * 75 + Math.sin(t * 1.2 + i + row) * 7;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 20, y - 3, x + 44, y);
      c.strokeStyle = `rgba(178,196,220,${0.12 + row * 0.008})`;
      c.stroke();
    }
  }

  // Warm path on the water once the lamp is lit.
  if (lit) {
    const refl = c.createLinearGradient(850, 390, 850, 600);
    refl.addColorStop(0, "rgba(242,193,78,0.28)");
    refl.addColorStop(1, "rgba(242,193,78,0)");
    c.fillStyle = refl;
    c.fillRect(690, 390, 330, 210);
  }
}

function paintShore(c) {
  c.beginPath();
  c.moveTo(0, 455);
  c.quadraticCurveTo(130, 410, 260, 450);
  c.quadraticCurveTo(420, 420, 550, 465);
  c.quadraticCurveTo(680, 410, 810, 460);
  c.quadraticCurveTo(950, 425, 1110, 470);
  c.lineTo(1280, 495);
  c.lineTo(1280, 620);
  c.lineTo(0, 620);
  c.closePath();
  const g = c.createLinearGradient(0, 420, 0, 620);
  g.addColorStop(0, "#55566f");
  g.addColorStop(1, "#242a45");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "#77738a";
  c.lineWidth = 3;
  c.stroke();

  for (let i = 0; i < 38; i++) {
    const x = (i * 137) % 1280;
    const y = 470 + ((i * 61) % 115);
    c.beginPath();
    c.ellipse(x, y, 8 + (i % 4) * 3, 3, 0.15, 0, Math.PI * 2);
    c.fillStyle = i % 2 ? "#464a64" : "#66647b";
    c.fill();
  }
}

// ---------------------------------------------------------------
// The lighthouse: striped tower, lantern room, cracked lens.
// Lit only at the final step; the lens mends one step earlier.
// ---------------------------------------------------------------
function paintTower(c, step) {
  const { x, y, w, h } = STAGE.tower;
  const lit = step >= STEP.LIT;
  const mended = step >= STEP.LENS;
  const cx = x + 150;

  c.save();
  c.fillStyle = "rgba(10,15,34,0.28)";
  c.beginPath();
  c.ellipse(cx + 5, y + h - 3, 175, 28, 0, 0, Math.PI * 2);
  c.fill();

  // Tapered tower body.
  c.beginPath();
  c.moveTo(x + 82, y + 95);
  c.lineTo(x + 218, y + 95);
  c.lineTo(x + 245, y + h);
  c.lineTo(x + 55, y + h);
  c.closePath();
  const body = c.createLinearGradient(x, y, x + w, y);
  body.addColorStop(0, "#a89a8c");
  body.addColorStop(0.45, PALETTE.paper);
  body.addColorStop(1, "#b4a18b");
  c.fillStyle = body;
  c.fill();
  c.strokeStyle = "#756d70";
  c.lineWidth = 3;
  c.lineJoin = "round";
  c.stroke();

  // Painted bands.
  for (let i = 0; i < 4; i++) {
    const bandY = y + 180 + i * 52;
    c.beginPath();
    c.moveTo(x + 69 - i * 6, bandY);
    c.lineTo(x + 231 + i * 5, bandY);
    c.strokeStyle = i % 2 === 0 ? PALETTE.brick : "#e5d4b7";
    c.lineWidth = 17;
    c.stroke();
  }

  // Gallery platform under the lantern room.
  c.fillStyle = "#4c4b5e";
  c.fillRect(x + 48, y + 78, 204, 17);
  c.fillRect(x + 38, y + 67, 224, 9);

  // Lantern-room glow.
  const glow = c.createRadialGradient(cx, y + 45, 8, cx, y + 45, lit ? 175 : 95);
  glow.addColorStop(0, lit ? "rgba(255,225,131,0.8)" : "rgba(255,225,131,0.12)");
  glow.addColorStop(1, "rgba(255,225,131,0)");
  c.fillStyle = glow;
  c.fillRect(x - 20, y - 60, 340, 230);

  // Glass housing.
  rr(c, x + 88, y + 8, 124, 66, 9);
  c.fillStyle = lit ? "rgba(255,220,125,0.55)" : "rgba(93,133,163,0.38)";
  c.fill();
  c.strokeStyle = "#8e8179";
  c.lineWidth = 5;
  c.stroke();
  line(c, cx, y + 10, cx, y + 73, "#a99a86", 5);

  // Roof.
  c.beginPath();
  c.moveTo(x + 72, y + 7);
  c.lineTo(cx, y - 27);
  c.lineTo(x + 228, y + 7);
  c.closePath();
  c.fillStyle = "#a95c57";
  c.fill();
  c.strokeStyle = "#714b53";
  c.lineWidth = 3;
  c.stroke();

  // Fresnel lens: dark and cracked, gold once mended, blazing when lit.
  c.beginPath();
  c.ellipse(cx, y + 42, 25, 29, 0, 0, Math.PI * 2);
  c.fillStyle = lit ? "#fff0ae" : mended ? PALETTE.gold : "#58728b";
  c.fill();
  c.strokeStyle = mended ? PALETTE.goldSoft : "#394d68";
  c.lineWidth = 3;
  c.stroke();
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(cx, y + 42, 9 + i * 7, 12 + i * 6, 0, 0, Math.PI * 2);
    c.strokeStyle = mended ? "rgba(255,248,199,0.8)" : "rgba(195,218,225,0.6)";
    c.lineWidth = 1.5;
    c.stroke();
  }
  if (!mended) {
    // The crack: a dark notch on the lens edge.
    c.beginPath();
    c.moveTo(x + 168, y + 26);
    c.lineTo(x + 180, y + 32);
    c.lineTo(x + 169, y + 42);
    c.closePath();
    c.fillStyle = "#27304c";
    c.fill();
    c.strokeStyle = "#d8d0b9";
    c.lineWidth = 2;
    c.stroke();
  } else {
    c.save();
    c.shadowColor = PALETTE.gold;
    c.shadowBlur = 16;
    disc(c, x + 170, y + 35, 7, PALETTE.goldSoft);
    c.restore();
  }

  // Tower windows and door.
  for (const wy of [y + 145, y + 240, y + 335]) {
    rr(c, x + 130, wy, 40, 33, 8);
    c.fillStyle = "#343e5d";
    c.fill();
    c.strokeStyle = "#d3c4a7";
    c.lineWidth = 3;
    c.stroke();
  }
  c.beginPath();
  c.arc(cx, y + h - 30, 24, Math.PI, 0);
  c.lineTo(x + 174, y + h);
  c.lineTo(x + 126, y + h);
  c.closePath();
  c.fillStyle = "#574b55";
  c.fill();
  c.strokeStyle = "#bba68b";
  c.lineWidth = 3;
  c.stroke();
  c.restore();

  // The beam, only once the lamp wakes.
  if (lit) {
    c.save();
    c.translate(cx, y + 40);
    c.rotate(-0.12);
    c.beginPath();
    c.moveTo(0, -7);
    c.lineTo(-610, -220);
    c.lineTo(-610, 220);
    c.closePath();
    const beam = c.createLinearGradient(0, 0, -610, 0);
    beam.addColorStop(0, "rgba(255,233,138,0.36)");
    beam.addColorStop(1, "rgba(255,233,138,0.015)");
    c.fillStyle = beam;
    c.fill();
    c.restore();
  }
}

// ---------------------------------------------------------------
// The keeper: a small hermit crab facing the tower.
// ---------------------------------------------------------------
function paintKeeper(c, t) {
  const { x, y } = STAGE.keeper;
  c.save();
  c.translate(x, y + Math.sin(t * 2) * 2);

  c.fillStyle = "rgba(10,14,30,0.3)";
  c.beginPath();
  c.ellipse(78, 170, 67, 13, 0, 0, Math.PI * 2);
  c.fill();

  // Legs.
  c.strokeStyle = "#d67c59";
  c.lineWidth = 8;
  c.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    line(c, 70 + i * 14, 128, 57 + i * 17, 153, "#d67c59", 8);
  }

  // Shell with a spiral.
  c.beginPath();
  c.ellipse(91, 95, 51, 47, -0.28, 0, Math.PI * 2);
  const shell = c.createRadialGradient(75, 75, 5, 91, 95, 60);
  shell.addColorStop(0, "#e6cda4");
  shell.addColorStop(0.55, PALETTE.crabShell);
  shell.addColorStop(1, "#80546a");
  c.fillStyle = shell;
  c.fill();
  c.strokeStyle = "#65485b";
  c.lineWidth = 4;
  c.stroke();
  c.beginPath();
  c.arc(94, 96, 25, -0.8, 4.8);
  c.strokeStyle = "#e7bc8b";
  c.lineWidth = 4;
  c.stroke();
  c.beginPath();
  c.arc(94, 96, 12, 0, Math.PI * 1.7);
  c.strokeStyle = "#f0d5aa";
  c.lineWidth = 2;
  c.stroke();

  // Body, neck and eye stalks looking at the tower.
  c.beginPath();
  c.ellipse(52, 119, 31, 39, -0.12, 0, Math.PI * 2);
  c.fillStyle = PALETTE.shell;
  c.fill();
  c.strokeStyle = PALETTE.shellDark;
  c.lineWidth = 3;
  c.stroke();
  c.beginPath();
  c.moveTo(38, 94);
  c.lineTo(48, 66);
  c.lineTo(75, 66);
  c.lineTo(73, 103);
  c.closePath();
  c.fillStyle = PALETTE.shell;
  c.fill();
  c.stroke();
  for (const ex of [44, 75]) {
    line(c, ex, 65, ex + 4, 42, "#b96754", 5);
    disc(c, ex + 4, 39, 10, "#f0a17b");
    c.beginPath();
    c.arc(ex + 4, 39, 10, 0, Math.PI * 2);
    c.strokeStyle = "#99554f";
    c.lineWidth = 2;
    c.stroke();
    disc(c, ex + 7, 38, 4, "#20233a");
    disc(c, ex + 8, 36, 1.5, "#ffffff");
  }

  // Claws: one tucked, one pointing at the tower.
  c.beginPath();
  c.moveTo(24, 125);
  c.lineTo(9, 140);
  c.lineTo(4, 128);
  c.quadraticCurveTo(-7, 119, 3, 108);
  c.quadraticCurveTo(16, 103, 23, 118);
  c.closePath();
  c.fillStyle = PALETTE.shell;
  c.fill();
  c.strokeStyle = PALETTE.shellDark;
  c.lineWidth = 3;
  c.stroke();
  c.beginPath();
  c.moveTo(78, 120);
  c.lineTo(102, 107);
  c.lineTo(114, 111);
  c.lineTo(110, 124);
  c.lineTo(94, 135);
  c.closePath();
  c.fillStyle = PALETTE.shell;
  c.fill();
  c.stroke();
  c.restore();
}

// ---------------------------------------------------------------
// Hotspot 1: the wind chime on its wooden post.
// ---------------------------------------------------------------
function paintChime(c, g, t) {
  const spot = g.hotspots.chime;
  const mended = g.step >= STEP.CHIME;
  const sway = mended ? Math.sin(t * 2.4) * 0.16 : 0;
  c.save();
  c.translate(spot.x, spot.y);

  // Post down to the rocks.
  line(c, 0, -24, 0, 172, "#6b4f3d", 9);
  line(c, -4, -20, -4, 168, "#8a6a52", 3);

  // Crossbar and hanging shells.
  line(c, -28, -20, 28, -20, "#8c745e", 7);
  c.save();
  c.rotate(sway);
  c.scale(1.25, 1.25);
  c.strokeStyle = mended ? "#e4b64d" : "#6c6d79";
  c.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    line(c, i * 15, -17, i * 15, 8, mended ? "#e4b64d" : "#6c6d79", 2);
    c.beginPath();
    c.moveTo(i * 15 - 7, 8);
    c.lineTo(i * 15 + 7, 8);
    c.lineTo(i * 15, 25);
    c.closePath();
    c.fillStyle = mended ? "#e9bd55" : "#777783";
    c.fill();
    c.stroke();
  }
  c.restore();
  disc(c, 0, -2, 12, mended ? PALETTE.gold : "#747480");
  c.restore();
}

// ---------------------------------------------------------------
// Hotspot 3: the tide bell on its post.
// ---------------------------------------------------------------
function paintBell(c, g) {
  const spot = g.hotspots.bell;
  const ringing = g.step >= STEP.LIT;
  c.save();
  c.translate(spot.x, spot.y);

  rr(c, -6, 5, 12, 57, 4);
  c.fillStyle = "#765c52";
  c.fill();

  c.beginPath();
  c.moveTo(-23, -12);
  c.quadraticCurveTo(-22, -38, 0, -40);
  c.quadraticCurveTo(22, -38, 23, -12);
  c.lineTo(30, 1);
  c.lineTo(-30, 1);
  c.closePath();
  c.fillStyle = ringing ? PALETTE.gold : "#85828a";
  c.fill();
  c.strokeStyle = ringing ? "#fff0a5" : "#545567";
  c.lineWidth = 3;
  c.stroke();
  line(c, -30, 1, 30, 1, ringing ? "#fff0a5" : "#4f5368", 5);
  disc(c, 0, 10, 6, ringing ? PALETTE.gold : "#686879");

  if (ringing) {
    for (const r of [42, 54]) {
      c.beginPath();
      c.arc(0, -15, r, -0.9, 0.9);
      c.strokeStyle = "rgba(255,233,138,0.7)";
      c.lineWidth = 2;
      c.stroke();
    }
  }
  c.restore();
}

// ---------------------------------------------------------------
// Fireflies: appear once the chime sings, drifting by the lamp.
// ---------------------------------------------------------------
function paintFlies(c, g, t) {
  if (g.step < STEP.CHIME) return;
  for (const f of g.fireflies) {
    const pulse = 0.55 + 0.45 * Math.sin(t * f.speed + f.phase);
    const x = f.x + Math.sin(t * 0.7 + f.phase) * 8;
    const y = f.y + Math.cos(t * 0.9 + f.phase) * 6;
    c.save();
    c.shadowColor = PALETTE.goldSoft;
    c.shadowBlur = 10 + pulse * 12;
    disc(c, x, y, f.r * (0.75 + pulse * 0.4), `rgba(255,233,138,${0.45 + pulse * 0.5})`);
    c.restore();
  }
}

// ---------------------------------------------------------------
// The paper boat, sailing home under the beam.
// ---------------------------------------------------------------
function paintBoat(c, t) {
  const x = 410 + ((t * 35) % 160);
  const y = 390 + Math.sin(t * 2) * 3;
  c.save();
  c.translate(x, y);
  c.fillStyle = "rgba(15,23,48,0.4)";
  c.beginPath();
  c.ellipse(0, 12, 28, 5, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(-26, 0);
  c.lineTo(28, 0);
  c.lineTo(7, 17);
  c.lineTo(-10, 17);
  c.closePath();
  c.fillStyle = "#e8dfc9";
  c.fill();
  c.strokeStyle = "#a8a1a0";
  c.lineWidth = 2;
  c.stroke();
  c.beginPath();
  c.moveTo(-2, -29);
  c.lineTo(-2, -2);
  c.lineTo(18, -2);
  c.closePath();
  c.fillStyle = "#fff2d4";
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(-2, -29);
  c.lineTo(-17, -3);
  c.lineTo(-2, -3);
  c.closePath();
  c.fillStyle = "#d7c9b2";
  c.fill();
  c.stroke();
  c.restore();
}

// ---------------------------------------------------------------
// Hotspot rings and name tags. The bell's tag sits above it:
// below it the speech bubble would hide the name.
// ---------------------------------------------------------------
const TAG_DY = { chime: 35, lens: 48, bell: -78 };

function paintRings(c, g, t) {
  for (const spot of Object.values(g.hotspots)) {
    const open = !spot.done && g.step < STEP.LIT;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    c.beginPath();
    c.arc(spot.x, spot.y, spot.r + (spot.hover ? 8 : pulse * 4), 0, Math.PI * 2);
    c.strokeStyle = spot.hover
      ? "rgba(255,233,138,0.95)"
      : open
        ? `rgba(255,233,138,${0.28 + pulse * 0.2})`
        : "rgba(220,220,230,0.13)";
    c.lineWidth = spot.hover ? 4 : 2;
    c.stroke();
    if (spot.hover) disc(c, spot.x, spot.y, 5, PALETTE.gold);

    // Name tag.
    c.save();
    c.font = "bold 15px system-ui, sans-serif";
    const w = c.measureText(spot.name).width + 22;
    const ty = spot.y + TAG_DY[spot.id];
    rr(c, spot.x - w / 2, ty, w, 27, 8);
    c.fillStyle = "rgba(19,27,49,0.9)";
    c.fill();
    c.strokeStyle = "rgba(242,193,78,0.65)";
    c.lineWidth = 1;
    c.stroke();
    txt(c, spot.name, spot.x, ty + 14, 15, "#fff2d4");
    c.restore();
  }
}

// ---------------------------------------------------------------
// Speech bubble and pockets strip.
// ---------------------------------------------------------------
function paintSpeech(c, g) {
  const b = STAGE.speech;
  rr(c, b.x, b.y, b.w, b.h, 17);
  c.fillStyle = PALETTE.ink;
  c.fill();
  c.strokeStyle = "#e8c879";
  c.lineWidth = 2.5;
  c.stroke();
  c.beginPath();
  c.moveTo(b.x + 78, b.y + b.h);
  c.lineTo(b.x + 94, b.y + b.h);
  c.lineTo(b.x + 77, b.y + b.h + 15);
  c.closePath();
  c.fillStyle = PALETTE.ink;
  c.fill();
  c.strokeStyle = "#e8c879";
  c.lineWidth = 2;
  c.stroke();
  txt(c, g.say, b.x + b.w / 2, b.y + b.h / 2, 19, "#fff3d5");
}

function paintKeyIcon(c, x, y, color) {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = 5;
  c.lineCap = "round";
  c.beginPath();
  c.arc(x - 8, y, 10, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(x + 2, y);
  c.lineTo(x + 29, y);
  c.lineTo(x + 29, y + 8);
  c.moveTo(x + 19, y);
  c.lineTo(x + 19, y + 6);
  c.stroke();
  c.restore();
}

function paintMirrorIcon(c, x, y, color) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.25);
  rr(c, -15, -21, 30, 42, 8);
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = "#eff2f5";
  c.lineWidth = 2;
  c.stroke();
  line(c, -8, -11, 8, -11, "rgba(255,255,255,0.8)", 3);
  c.restore();
}

function paintPockets(c, g) {
  const b = STAGE.pockets;
  rr(c, b.x, b.y, b.w, b.h, 15);
  c.fillStyle = PALETTE.panel;
  c.fill();
  c.strokeStyle = "#66718f";
  c.lineWidth = 2;
  c.stroke();
  txt(c, COPY.pocketsTitle, b.x + 16, b.y + 17, 15, "#e9d7ae", "left");

  for (const slot of STAGE.slots) {
    const item = POCKET_ITEMS[slot.id];
    const spent = g.spent[slot.id];
    const picked = g.picked === slot.id;
    const hovered = g.hoveredPocket === slot.id;
    const sx = slot.x;
    const sy = b.y + 28;

    rr(c, sx, sy, slot.w, 47, 9);
    c.fillStyle = picked ? "#574c35" : hovered ? "#455473" : PALETTE.slot;
    c.fill();
    c.strokeStyle = picked ? PALETTE.gold : hovered ? "#d9d9c4" : "#63708c";
    c.lineWidth = picked ? 3 : 1.5;
    c.stroke();

    const ink = spent ? "#667086" : item.color;
    if (slot.id === "brassKey") paintKeyIcon(c, sx + 25, sy + 23, ink);
    else paintMirrorIcon(c, sx + 25, sy + 23, ink);
    txt(c, item.label, sx + 70, sy + 23, 13, spent ? "#8790a3" : "#fff0cf");

    if (spent) {
      disc(c, sx + 96, sy + 7, 9, "#8eaf83");
      txt(c, "✓", sx + 96, sy + 7, 13, PALETTE.ink);
    }
    if (picked) disc(c, sx + slot.w - 8, sy + 40, 4, PALETTE.gold);
  }
}

// ---------------------------------------------------------------
// Full frame, back to front.
// ---------------------------------------------------------------
export function drawScene(c, g, t) {
  c.clearRect(0, 0, STAGE_W, STAGE_H);
  paintSky(c, t);
  paintSea(c, t, g.lit);
  paintShore(c);
  paintTower(c, g.step);
  if (g.step >= STEP.LIT) paintBoat(c, t);
  paintChime(c, g, t);
  paintBell(c, g);
  paintFlies(c, g, t);
  paintKeeper(c, t);
  paintRings(c, g, t);
  paintSpeech(c, g);
  paintPockets(c, g);
  if (g.step >= STEP.LIT) {
    c.save();
    c.shadowColor = PALETTE.gold;
    c.shadowBlur = 20;
    txt(c, COPY.endingTitle, STAGE_W / 2, 32, 27, `rgba(255,233,138,${0.88 + Math.sin(t * 2) * 0.12})`);
    c.restore();
  }
}
