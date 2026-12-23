/**
 * Pure rules for Ravioli Snow: sizes, timing, sway and landing geometry.
 * Nothing here touches the DOM. components/RavioliSnow.tsx measures the page
 * and applies these results.
 */

export type Rng = () => number;

export const POOL_SIZE = 36;
export const DESKTOP_AIRBORNE = 25;
export const PHONE_AIRBORNE = 6;
/** Tailwind's sm breakpoint. Below it the phone numbers apply. */
export const DESKTOP_QUERY = "(min-width: 640px)";
export const CARD_SELECTOR = "[data-dish-card]";
/** Part of a card where a raviolo may perch: the dish photo, so it never sits on text. */
export const PERCH_ZONE_SELECTOR = "[data-perch-zone]";
export const SPRITE_SOURCES = [
  "/ravioli/raviolo-steamed.svg",
  "/ravioli/raviolo-grilled.svg",
  "/ravioli/raviolo-crescent.svg",
] as const;

/** Sprite viewBox is 64x48, so height = width * 48 / 64. */
export const SPRITE_ASPECT = 48 / 64;
/** Gap between dish card rows (grid gap-4). */
export const ROW_GAP_PX = 16;
export const MAX_PERCHED_PER_CARD = 3;
const SIDE_CLEARANCE_PX = 6;
const PLACEMENT_ATTEMPTS = 8;
export const SPAWN_INTERVAL_MS = 150;
const MAX_FRAME_SECONDS = 0.05;
const PERCH_MIN_MS = 3000;
const PERCH_MAX_MS = 8000;
export const SQUASH_MS = 300;
export const WOBBLE_MS = 450;
export const TIP_MS = 300;
export const REVEAL_MS = 160;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function between(rng: Rng, min: number, max: number): number {
  return min + (max - min) * rng();
}

export function airborneTarget(isDesktop: boolean): number {
  return isDesktop ? DESKTOP_AIRBORNE : PHONE_AIRBORNE;
}

/** Chance that a raviolo meeting a card's top edge lands on it. */
export function landingChance(isDesktop: boolean): number {
  return isDesktop ? 1 / 3 : 2 / 3;
}

/**
 * Perched ravioli may use at most this many pool slots. The rest of the pool
 * always keeps the target number of ravioli falling.
 */
export function maxPerched(target: number): number {
  return POOL_SIZE - target;
}

/** Seconds since the last frame, clamped so a long pause never makes a jump. */
export function frameSeconds(deltaMs: number): number {
  return clamp(deltaMs / 1000, 0, MAX_FRAME_SECONDS);
}

export interface Motion {
  /** Horizontal centre the sway oscillates around, in px. */
  anchorX: number;
  /** Horizontal drift of the anchor, px per second. */
  drift: number;
  /** Fall speed, px per second. */
  speed: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  tiltAmp: number;
  tiltFreq: number;
  tiltPhase: number;
}

export function createMotion(rng: Rng, viewportWidth: number): Motion {
  return {
    anchorX: between(rng, 0, viewportWidth),
    drift: between(rng, -6, 6),
    speed: between(rng, 30, 62),
    swayAmp: between(rng, 6, 16),
    swayFreq: between(rng, 0.4, 1.0),
    swayPhase: between(rng, 0, Math.PI * 2),
    tiltAmp: between(rng, 8, 20),
    tiltFreq: between(rng, 0.5, 1.1),
    tiltPhase: between(rng, 0, Math.PI * 2),
  };
}

export function spriteHeight(width: number): number {
  return width * SPRITE_ASPECT;
}

export function swayX(m: Motion, seconds: number): number {
  return m.anchorX + m.swayAmp * Math.sin(m.swayPhase + seconds * m.swayFreq);
}

/** Changes the anchor so that swayX(m, seconds) returns x. Avoids a jump when a raviolo starts falling again. */
export function rebaseAnchor(m: Motion, x: number, seconds: number): void {
  m.anchorX = x - m.swayAmp * Math.sin(m.swayPhase + seconds * m.swayFreq);
}

export function tiltDeg(m: Motion, seconds: number): number {
  return m.tiltAmp * Math.sin(m.tiltPhase + seconds * m.tiltFreq);
}

/** Moves the anchor across the viewport. Wrapping happens well outside the screen. */
export function driftAnchor(
  m: Motion,
  dt: number,
  viewportWidth: number
): void {
  m.anchorX += m.drift * dt;
  const span = viewportWidth + 80;
  if (m.anchorX < -40) m.anchorX += span;
  else if (m.anchorX > viewportWidth + 40) m.anchorX -= span;
}

/**
 * True when the base (pivot) crossed the edge during this movement.
 * The base is at the bottom of the sprite, so it lands exactly on the edge.
 */
export function crossesEdge(
  previousBaseY: number,
  baseY: number,
  edgeY: number
): boolean {
  return previousBaseY < edgeY && baseY >= edgeY;
}

export function coversHorizontally(
  x: number,
  left: number,
  right: number
): boolean {
  return x >= left && x <= right;
}

/** Highest point of a sprite whose base sits at baseY and that is rotated by rotationDeg (CSS, clockwise). */
export function spriteTopY(
  baseY: number,
  width: number,
  rotationDeg: number
): number {
  const height = spriteHeight(width);
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  let top = Infinity;
  for (const x of [-width / 2, width / 2]) {
    for (const y of [-height, 0]) {
      top = Math.min(top, x * sin + y * cos);
    }
  }
  return baseY + top;
}

export function isFullyBelow(
  baseY: number,
  width: number,
  rotationDeg: number,
  edgeY: number
): boolean {
  return spriteTopY(baseY, width, rotationDeg) >= edgeY;
}

export interface Occupied {
  offset: number;
  width: number;
}

/**
 * Centre for a new perched raviolo, measured from the left of its perch zone,
 * or null when none fits without overlapping another one. The preferred offset
 * (where the raviolo was when it met the card) is tried first, so the landing
 * does not jump sideways.
 */
export function pickPerchOffset(
  rng: Rng,
  zoneWidth: number,
  width: number,
  occupied: Occupied[],
  preferred: number
): number | null {
  const min = width / 2;
  const max = zoneWidth - width / 2;
  if (max < min) return null;
  const fits = (offset: number) =>
    occupied.every(
      (o) =>
        Math.abs(offset - o.offset) >= (width + o.width) / 2 + SIDE_CLEARANCE_PX
    );
  const first = clamp(preferred, min, max);
  if (fits(first)) return first;
  for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS; attempt++) {
    const offset = between(rng, min, max);
    if (fits(offset)) return offset;
  }
  return null;
}

export function perchDurationMs(rng: Rng): number {
  return between(rng, PERCH_MIN_MS, PERCH_MAX_MS);
}

/** 0 to 1 to 0 over SQUASH_MS after landing. */
export function squashAmount(elapsedMs: number): number {
  if (elapsedMs < 0 || elapsedMs >= SQUASH_MS) return 0;
  return Math.sin((Math.PI * elapsedMs) / SQUASH_MS);
}

export function wobbleDeg(elapsedMs: number): number {
  const p = clamp(elapsedMs / WOBBLE_MS, 0, 1);
  return 7 * Math.sin(p * Math.PI * 4) * (1 - p);
}

export function tipDeg(elapsedMs: number, dir: 1 | -1): number {
  const p = clamp(elapsedMs / TIP_MS, 0, 1);
  return dir * 90 * p * p;
}

/** 0 to 1 over REVEAL_MS. Used to uncover the part of a freshly landed raviolo that sits above the row gap. */
export function revealAmount(elapsedMs: number): number {
  return clamp(elapsedMs / REVEAL_MS, 0, 1);
}
