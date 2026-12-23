"use client";

/* eslint-disable @next/next/no-img-element -- decorative sprites are moved and clipped by the animation loop; next/image adds nothing here */

import React, { useEffect, useRef } from "react";
import {
  CARD_SELECTOR,
  DESKTOP_QUERY,
  MAX_PERCHED_PER_CARD,
  PERCH_ZONE_SELECTOR,
  POOL_SIZE,
  ROW_GAP_PX,
  SPAWN_INTERVAL_MS,
  SPRITE_SOURCES,
  TIP_MS,
  WOBBLE_MS,
  airborneTarget,
  between,
  clamp,
  coversHorizontally,
  createMotion,
  crossesEdge,
  driftAnchor,
  frameSeconds,
  isFullyBelow,
  landingChance,
  maxPerched,
  perchDurationMs,
  pickPerchOffset,
  rebaseAnchor,
  revealAmount,
  spriteHeight,
  squashAmount,
  swayX,
  tipDeg,
  tiltDeg,
  wobbleDeg,
  type Motion,
  type Rng,
} from "@/lib/ravioli-snow";

/** Spawns in the first seconds use random heights inside the viewport, so the screen is not empty on load. */
const INITIAL_WAVE_MS = 3000;
const INITIAL_STAGGER_MS = 3000;
const RECYCLE_MARGIN_PX = 40;
const SPAWN_ABOVE_PX = 80;
const RESPAWN_MIN_MS = 300;
const RESPAWN_MAX_MS = 1500;

type Phase = "rest" | "wobble" | "tip";
type Layer = "back" | "front" | "none";

interface LayoutBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface CardRect {
  el: HTMLElement;
  rect: DOMRectReadOnly;
  /** Where a raviolo may perch on this card, or null when the card has no perch zone. */
  zone: DOMRectReadOnly | null;
}

/**
 * One pool entry. Each entry owns two DOM wrappers, one in the back layer and
 * one in the front layer. Only one of them is displayed at a time. The base
 * (pivot) of the sprite is at (x, y); the wrapper is a square of 2 * width
 * centred on that pivot, so rotation never leaves it.
 */
interface Slot {
  back: HTMLElement;
  front: HTMLElement;
  backSprite: HTMLElement;
  frontSprite: HTMLElement;
  state: "idle" | "falling" | "perched";
  /** Which layer the raviolo is drawn in while falling or perched. */
  layer: "back" | "front";
  shown: Layer;
  sized: number;
  width: number;
  motion: Motion;
  x: number;
  y: number;
  rot: number;
  squash: number;
  activateAt: number;
  /** Cards this raviolo has already rolled for. One decision per card. */
  decided: WeakSet<Element>;
  card: HTMLElement | null;
  /** Left edge of the perch zone, from the left edge of the card. */
  zoneInset: number;
  /** Centre of the raviolo, from the left edge of the perch zone. */
  cardOffset: number;
  layoutBox: LayoutBox | null;
  edgeY: number;
  phase: Phase;
  phaseStart: number;
  landedAt: number;
  leaveAt: number;
  revealStart: number;
  tipDir: 1 | -1;
}

function createSlot(
  back: HTMLElement,
  front: HTMLElement,
  rng: Rng,
  now: number
): Slot {
  back.style.display = "none";
  front.style.display = "none";
  return {
    back,
    front,
    backSprite: back.firstElementChild as HTMLElement,
    frontSprite: front.firstElementChild as HTMLElement,
    state: "idle",
    layer: "back",
    shown: "none",
    sized: 0,
    width: 27,
    motion: createMotion(rng, 0),
    x: 0,
    y: 0,
    rot: 0,
    squash: 0,
    activateAt: now + between(rng, 0, INITIAL_STAGGER_MS),
    decided: new WeakSet(),
    card: null,
    zoneInset: 0,
    cardOffset: 0,
    layoutBox: null,
    edgeY: 0,
    phase: "rest",
    phaseStart: 0,
    landedAt: 0,
    leaveAt: 0,
    revealStart: 0,
    tipDir: 1,
  };
}

function spawn(
  slot: Slot,
  rng: Rng,
  vw: number,
  vh: number,
  initial: boolean
): void {
  const width = between(rng, 22, 32);
  slot.width = width;
  slot.motion = createMotion(rng, vw);
  slot.x = swayX(slot.motion, 0);
  slot.y = initial
    ? between(rng, 0, vh)
    : -spriteHeight(width) - between(rng, 0, SPAWN_ABOVE_PX);
  slot.rot = 0;
  slot.squash = 0;
  slot.state = "falling";
  slot.layer = "back";
  slot.card = null;
  slot.layoutBox = null;
  slot.decided = new WeakSet();
}

function recycle(slot: Slot, rng: Rng, now: number): void {
  slot.state = "idle";
  slot.layer = "back";
  slot.card = null;
  slot.layoutBox = null;
  slot.activateAt = now + between(rng, RESPAWN_MIN_MS, RESPAWN_MAX_MS);
}

/** Layout box in document coordinates, ignoring the element's own transform (hover lift, entry animation). */
function readLayoutBox(el: HTMLElement, rect: DOMRectReadOnly): LayoutBox {
  const transform = getComputedStyle(el).transform;
  const matrix =
    transform && transform !== "none" ? new DOMMatrixReadOnly(transform) : null;
  return {
    top: rect.top + window.scrollY - (matrix ? matrix.f : 0),
    left: rect.left + window.scrollX - (matrix ? matrix.e : 0),
    width: rect.width,
    height: rect.height,
  };
}

function sameLayout(a: LayoutBox, b: LayoutBox | null): boolean {
  if (!b) return false;
  const eps = 0.5;
  return (
    Math.abs(a.top - b.top) < eps &&
    Math.abs(a.left - b.left) < eps &&
    Math.abs(a.width - b.width) < eps &&
    Math.abs(a.height - b.height) < eps
  );
}

function cardFor(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  return target.closest(CARD_SELECTOR);
}

function setShown(slot: Slot, layer: Layer): void {
  if (slot.shown === layer) return;
  slot.shown = layer;
  slot.back.style.display = layer === "back" ? "" : "none";
  slot.front.style.display = layer === "front" ? "" : "none";
}

function sizeSlot(slot: Slot): void {
  const size = slot.width * 2;
  const w = slot.width;
  const h = spriteHeight(w);
  for (const wrapper of [slot.back, slot.front]) {
    wrapper.style.width = `${size}px`;
    wrapper.style.height = `${size}px`;
  }
  for (const sprite of [slot.backSprite, slot.frontSprite]) {
    sprite.style.width = `${w}px`;
    sprite.style.height = `${h}px`;
    sprite.style.left = `${size / 2 - w / 2}px`;
    sprite.style.top = `${size / 2 - h}px`;
    sprite.style.transformOrigin = "50% 100%";
  }
  slot.sized = slot.width;
}

/**
 * Clip for the front wrapper. Hides everything below the card's top edge, so a
 * raviolo sinking behind its card is cut off at the edge. During the first
 * moments after landing, the part above the row gap is hidden and then revealed
 * quickly. That part sat behind the card above and is only now shown.
 */
function frontClip(slot: Slot, now: number): string {
  const size = slot.width * 2;
  const wrapperTop = slot.y - slot.width;
  const spriteTop = slot.y - spriteHeight(slot.width);
  const reveal = revealAmount(now - slot.revealStart);
  let clipTop = 0;
  if (reveal < 1) {
    const startTop = Math.max(spriteTop, slot.edgeY - ROW_GAP_PX);
    const visibleTop = startTop + (spriteTop - startTop) * reveal;
    clipTop = clamp(visibleTop - wrapperTop, 0, size);
  }
  const clipBottom = clamp(wrapperTop + size - slot.edgeY, 0, size);
  return `inset(${clipTop}px 0px ${clipBottom}px 0px)`;
}

function writeSlot(slot: Slot, now: number): void {
  if (slot.state === "idle") {
    setShown(slot, "none");
    return;
  }
  if (slot.sized !== slot.width) sizeSlot(slot);
  setShown(slot, slot.layer);
  const isFront = slot.layer === "front";
  const wrapper = isFront ? slot.front : slot.back;
  const sprite = isFront ? slot.frontSprite : slot.backSprite;
  const half = slot.width;
  wrapper.style.transform = `translate3d(${slot.x - half}px, ${slot.y - half}px, 0)`;
  sprite.style.transform = `rotate(${slot.rot}deg) scale(${1 + 0.08 * slot.squash}, ${1 - 0.14 * slot.squash})`;
  if (isFront) wrapper.style.clipPath = frontClip(slot, now);
}

export function RavioliSnow() {
  const backRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const backLayer = backRef.current;
    const frontLayer = frontRef.current;
    if (!backLayer || !frontLayer) return;

    const rng: Rng = Math.random;
    const desktopQuery = window.matchMedia(DESKTOP_QUERY);
    const startedAt = performance.now();
    const slots: Slot[] = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      slots.push(
        createSlot(
          backLayer.children[i] as HTMLElement,
          frontLayer.children[i] as HTMLElement,
          rng,
          startedAt
        )
      );
    }

    let raf = 0;
    let last: number | null = null;
    let lastSpawnAt = -Infinity;

    const resumeFalling = (slot: Slot, seconds: number) => {
      slot.state = "falling";
      slot.squash = 0;
      rebaseAnchor(slot.motion, slot.x, seconds);
    };

    const setPhase = (slot: Slot, phase: Phase, now: number) => {
      slot.phase = phase;
      slot.phaseStart = now;
    };

    const step = (now: number, dt: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isDesktop = desktopQuery.matches;
      const target = airborneTarget(isDesktop);
      const seconds = now / 1000;

      // Reads first: one rect per card, before any transform is written this frame.
      const cards: CardRect[] = Array.from(
        document.querySelectorAll<HTMLElement>(CARD_SELECTOR),
        (el) => ({
          el,
          rect: el.getBoundingClientRect(),
          zone:
            el
              .querySelector<HTMLElement>(PERCH_ZONE_SELECTOR)
              ?.getBoundingClientRect() ?? null,
        })
      );
      const rectOf = new Map<Element, DOMRectReadOnly>(
        cards.map((c) => [c.el, c.rect])
      );
      const visible = cards.filter(
        (c) => c.rect.width > 0 && c.rect.bottom > 0 && c.rect.top < vh
      );

      let perchedCount = 0;
      for (const s of slots) if (s.state === "perched") perchedCount++;
      // Counted fresh at each spawn: a perched raviolo can start falling again during this frame.
      const airborneNow = () =>
        slots.reduce((n, s) => (s.state === "falling" ? n + 1 : n), 0);

      const perchOn = (
        slot: Slot,
        card: CardRect,
        zone: DOMRectReadOnly,
        offset: number
      ) => {
        slot.state = "perched";
        slot.layer = "front";
        slot.card = card.el;
        slot.zoneInset = zone.left - card.rect.left;
        slot.cardOffset = offset;
        slot.layoutBox = readLayoutBox(card.el, card.rect);
        slot.x = zone.left + offset;
        slot.y = card.rect.top;
        slot.edgeY = card.rect.top;
        slot.rot = 0;
        slot.squash = 0;
        setPhase(slot, "rest", now);
        slot.landedAt = now;
        slot.leaveAt = now + perchDurationMs(rng);
        slot.tipDir = rng() < 0.5 ? -1 : 1;
        slot.revealStart = now;
        perchedCount++;
      };

      const updateFalling = (slot: Slot) => {
        const previousY = slot.y;
        slot.y += slot.motion.speed * dt;
        slot.rot +=
          (tiltDeg(slot.motion, seconds) - slot.rot) * Math.min(1, dt * 3);
        if (slot.y > vh + RECYCLE_MARGIN_PX) {
          recycle(slot, rng, now);
          return;
        }

        if (slot.layer === "front") {
          // Tipped off its card: stays clipped at that card's edge until fully below it.
          const edge = slot.card ? rectOf.get(slot.card) : undefined;
          if (!edge || !slot.card) {
            slot.card = null;
            slot.layer = "back";
            return;
          }
          slot.y += edge.top - slot.edgeY; // follow the card while the page scrolls
          slot.edgeY = edge.top;
          if (isFullyBelow(slot.y, slot.width, slot.rot, edge.top)) {
            slot.card = null;
            slot.layer = "back";
          }
          return;
        }

        driftAnchor(slot.motion, dt, vw);
        slot.x = swayX(slot.motion, seconds);

        for (const card of visible) {
          const zone = card.zone;
          if (!zone) continue;
          if (!crossesEdge(previousY, slot.y, card.rect.top)) continue;
          if (!coversHorizontally(slot.x, zone.left, zone.right)) continue;
          if (slot.decided.has(card.el)) continue;
          slot.decided.add(card.el);
          if (rng() >= landingChance(isDesktop)) continue;

          let onCard = 0;
          const occupied: { offset: number; width: number }[] = [];
          for (const s of slots) {
            if (s.state === "perched" && s.card === card.el) {
              onCard++;
              occupied.push({ offset: s.cardOffset, width: s.width });
            }
          }
          if (
            onCard >= MAX_PERCHED_PER_CARD ||
            perchedCount >= maxPerched(target)
          )
            continue;
          const offset = pickPerchOffset(
            rng,
            zone.width,
            slot.width,
            occupied,
            slot.x - zone.left
          );
          if (offset === null) continue;
          perchOn(slot, card, zone, offset);
          return;
        }
      };

      const updatePerched = (slot: Slot) => {
        const edge = slot.card ? rectOf.get(slot.card) : undefined;
        if (!slot.card || !edge) {
          // Card unmounted: drop at once, and stop using its edge.
          slot.card = null;
          slot.layer = "back";
          resumeFalling(slot, seconds);
          return;
        }
        if (!sameLayout(readLayoutBox(slot.card, edge), slot.layoutBox)) {
          // Layout moved (filter or reflow): drop at once, behind the cards. The card's new edge may be
          // far away, so clipping there would let the raviolo fall across other cards.
          slot.card = null;
          slot.layer = "back";
          resumeFalling(slot, seconds);
          return;
        }

        slot.x = edge.left + slot.zoneInset + slot.cardOffset;
        slot.y = edge.top;
        slot.edgeY = edge.top;
        const elapsed = now - slot.phaseStart;
        if (slot.phase === "rest") {
          slot.rot = 0;
          slot.squash = squashAmount(now - slot.landedAt);
          if (now >= slot.leaveAt) setPhase(slot, "wobble", now);
        } else if (slot.phase === "wobble") {
          slot.rot = wobbleDeg(elapsed);
          slot.squash = 0;
          if (elapsed >= WOBBLE_MS) setPhase(slot, "tip", now);
        } else {
          slot.rot = tipDeg(elapsed, slot.tipDir);
          slot.squash = 0;
          if (elapsed >= TIP_MS) {
            slot.rot = slot.tipDir * 90;
            resumeFalling(slot, seconds);
          }
        }
      };

      for (const slot of slots) {
        if (slot.state === "idle") {
          if (
            now >= slot.activateAt &&
            now - lastSpawnAt >= SPAWN_INTERVAL_MS &&
            airborneNow() < target
          ) {
            spawn(slot, rng, vw, vh, now - startedAt < INITIAL_WAVE_MS);
            lastSpawnAt = now;
          }
        } else if (slot.state === "falling") {
          updateFalling(slot);
        } else {
          updatePerched(slot);
        }
      }

      // Writes last.
      for (const slot of slots) writeSlot(slot, now);
    };

    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      const dt = last === null ? 0 : frameSeconds(now - last);
      last = now;
      step(now, dt);
    };

    const shakeCard = (card: Element) => {
      const now = performance.now();
      for (const slot of slots) {
        if (
          slot.state === "perched" &&
          slot.phase === "rest" &&
          slot.card === card
        ) {
          slot.leaveAt = now;
        }
      }
    };

    const onPointerOver = (event: PointerEvent) => {
      const card = cardFor(event.target);
      if (!card) return;
      if (
        event.relatedTarget instanceof Node &&
        card.contains(event.relatedTarget)
      )
        return;
      shakeCard(card);
    };

    const onPointerDown = (event: PointerEvent) => {
      const card = cardFor(event.target);
      if (card) shakeCard(card);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      if (raf === 0) {
        last = null; // no time jump on resume
        raf = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!document.hidden) raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <>
      {/* Behind the cards and text, above the page background. Faded so names stay legible. */}
      <div
        ref={backRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
        style={{ zIndex: -1, opacity: 0.45 }}
      >
        {Array.from({ length: POOL_SIZE }, (_, i) => (
          <RavioliSlot
            key={i}
            source={SPRITE_SOURCES[i % SPRITE_SOURCES.length]}
          />
        ))}
      </div>
      {/* Above the cards, below the header, cart and modals. */}
      <div
        ref={frontRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        {Array.from({ length: POOL_SIZE }, (_, i) => (
          <RavioliSlot
            key={i}
            source={SPRITE_SOURCES[i % SPRITE_SOURCES.length]}
          />
        ))}
      </div>
    </>
  );
}

function RavioliSlot({ source }: { source: string }) {
  // display is managed by the animation loop. React never re-applies it because the prop never changes.
  return (
    <div
      className="pointer-events-none absolute left-0 top-0 will-change-transform"
      style={{ display: "none" }}
    >
      <img
        src={source}
        alt=""
        draggable={false}
        className="pointer-events-none absolute max-w-none select-none"
      />
    </div>
  );
}
