"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { usePathname } from "next/navigation";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "@/lib/use-media-query";

/** Length of the closing animation; matches the animate-*-out classes. */
export const DIALOG_CLOSE_MS = 300;

const FOCUSABLE =
  'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

interface Entry {
  panel: HTMLElement | null;
  onEscape: () => void;
  opener: HTMLElement | null;
  fallback: () => HTMLElement | null;
}

/** Open dialogs, oldest first. Only the last one is active. */
const stack: Entry[] = [];
let scrollLock: { overflow: string; paddingRight: string } | null = null;
const inertTouched = new Set<HTMLElement>();
let bodyObserver: MutationObserver | null = null;
let listening = false;
let skipNextReturn = false;
/** The dialog that closed last. A dialog opened from inside it (cart -> confirmation) returns focus to its opener. */
let lastClosed: {
  panel: HTMLElement | null;
  opener: HTMLElement | null;
} | null = null;

const topEntry = (): Entry | undefined => stack[stack.length - 1];

const activeElement = (): HTMLElement | null => {
  const el = document.activeElement;
  return el instanceof HTMLElement && el !== document.body ? el : null;
};

const focusablesIn = (root: HTMLElement): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) =>
      !(el as HTMLButtonElement).disabled &&
      !el.closest("[inert]") &&
      el.getClientRects().length > 0
  );

const isUsable = (el: HTMLElement | null): el is HTMLElement =>
  !!el &&
  el.isConnected &&
  !el.closest("[inert]") &&
  !(el as HTMLButtonElement).disabled &&
  el.getClientRects().length > 0;

/** Scroll lock: the page keeps its position; the scrollbar's width is kept as padding. */
function lockScroll() {
  if (scrollLock) return;
  const root = document.documentElement;
  const scrollbar = window.innerWidth - root.clientWidth;
  const padding = parseFloat(getComputedStyle(root).paddingRight) || 0;
  scrollLock = {
    overflow: root.style.overflow,
    paddingRight: root.style.paddingRight,
  };
  root.style.overflow = "hidden";
  if (scrollbar > 0) root.style.paddingRight = `${padding + scrollbar}px`;
}

function unlockScroll() {
  if (!scrollLock) return;
  const root = document.documentElement;
  root.style.overflow = scrollLock.overflow;
  root.style.paddingRight = scrollLock.paddingRight;
  scrollLock = null;
}

/**
 * Everything directly under body is inert except the top dialog's root.
 * Sonner's toaster stays live so its announcements still reach assistive tech.
 */
function syncInert() {
  const active = topEntry();
  const panel = active?.panel ?? null;
  for (const child of Array.from(document.body.children)) {
    if (!(child instanceof HTMLElement)) continue;
    const inert =
      !!active &&
      !(panel && child.contains(panel)) &&
      !child.matches("[data-sonner-toaster]") &&
      !child.querySelector("[data-sonner-toaster]");
    if (inert) {
      child.inert = true;
      inertTouched.add(child);
    } else if (inertTouched.has(child)) {
      child.inert = false;
      inertTouched.delete(child);
    }
  }
}

function onKeyDown(event: KeyboardEvent) {
  const active = topEntry();
  if (!active) return;

  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    active.onEscape();
    return;
  }
  if (event.key !== "Tab") return;

  const panel = active.panel;
  if (!panel) return;
  const items = focusablesIn(panel);
  if (items.length === 0) {
    event.preventDefault();
    panel.focus({ preventScroll: true });
    return;
  }

  const first = items[0];
  const last = items[items.length - 1];
  const current = document.activeElement;
  const inside = current instanceof Node && panel.contains(current);
  if (!inside || current === panel) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus({ preventScroll: true });
  } else if (event.shiftKey && current === first) {
    event.preventDefault();
    last.focus({ preventScroll: true });
  } else if (!event.shiftKey && current === last) {
    event.preventDefault();
    first.focus({ preventScroll: true });
  }
}

/** Focus that lands outside the top dialog is pulled back in. */
function onFocusIn(event: FocusEvent) {
  const panel = topEntry()?.panel;
  if (!panel || !(event.target instanceof Node)) return;
  if (panel.contains(event.target)) return;
  const [first] = focusablesIn(panel);
  (first ?? panel).focus({ preventScroll: true });
}

function startGlobalListeners() {
  if (!listening) {
    listening = true;
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", onFocusIn, true);
  }
  if (!bodyObserver) {
    bodyObserver = new MutationObserver(() => syncInert());
  }
  // Subtree: the toaster appears empty and fills in later, inside its section
  bodyObserver.observe(document.body, { childList: true, subtree: true });
}

function stopGlobalListeners() {
  bodyObserver?.disconnect();
}

/** Last resort for focus: the page's main region, else its first heading. */
function pageFocusTarget(): HTMLElement | null {
  const target =
    document.querySelector<HTMLElement>("main") ??
    document.querySelector<HTMLElement>("h1, h2");
  if (target && !target.hasAttribute("tabindex")) target.tabIndex = -1;
  return target;
}

/** Returns focus to the opener, else the fallback, else main. Never into a dialog that is still open from outside it. */
function restoreFocus(entry: Entry, suppress: boolean) {
  const topPanel = topEntry()?.panel ?? null;
  const current = document.activeElement;
  // Focus already sits in a dialog that remains open
  if (topPanel && current instanceof Node && topPanel.contains(current)) return;
  if (suppress) return;

  const candidates: Array<() => HTMLElement | null> = [
    () => entry.opener,
    () => entry.fallback(),
    pageFocusTarget,
  ];
  for (const pick of candidates) {
    const candidate = pick();
    if (
      candidate &&
      isUsable(candidate) &&
      (!topPanel || topPanel.contains(candidate))
    ) {
      candidate.focus({ preventScroll: true });
      return;
    }
  }
  topPanel?.focus({ preventScroll: true });
}

/** Call right before a close that navigates away, so focus is not pulled back. */
export function skipFocusReturnOnce() {
  skipNextReturn = true;
}

export interface DialogOptions {
  open: boolean;
  /** Escape, backdrop and route change close through this. Same path as the close button. */
  onClose: () => void;
  /** Focus target on open. Defaults to the panel itself. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Focus target on close when the opener is gone. Defaults to the page's main region. */
  fallbackFocus?: () => HTMLElement | null;
  /**
   * Route change closes the dialog. On by default; off for a dialog that stays
   * mounted across routes and may be opened by the route it lands on.
   */
  closeOnRouteChange?: boolean;
}

export interface DialogState {
  /** Render the dialog: open, or still playing its closing animation. */
  present: boolean;
  closing: boolean;
  /** Attach to the element that carries role="dialog". */
  panelRef: RefObject<HTMLDivElement | null>;
}

/**
 * Shared dialog behaviour for Modal and the cart drawer: focus moves in on
 * open and returns on close, Tab stays inside the topmost dialog, Escape
 * closes it, the page behind is inert, background scroll is locked, and the
 * dialog closes on route change. The closing animation is skipped under
 * reduced motion.
 */
export function useDialog({
  open,
  onClose,
  initialFocusRef,
  fallbackFocus,
  closeOnRouteChange = true,
}: DialogOptions): DialogState {
  const reduceMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const panelRef = useRef<HTMLDivElement>(null);
  const [wasOpen, setWasOpen] = useState(open);
  const [closing, setClosing] = useState(false);

  // Derived during render: closing starts the animation, reopening cancels it
  if (open !== wasOpen) {
    setWasOpen(open);
    setClosing(!open && !reduceMotion);
  }

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => setClosing(false), DIALOG_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [closing]);

  // Latest props for the document listeners and route check
  const latest = useRef({ open, onClose, initialFocusRef, fallbackFocus });
  useLayoutEffect(() => {
    latest.current = { open, onClose, initialFocusRef, fallbackFocus };
  });

  // The entry of the dialog that closed in the current commit
  const closedEntry = useRef<Entry | null>(null);

  // Layout phase: the stack, scroll lock, inert page and initial focus, before paint
  useLayoutEffect(() => {
    if (!open) return;

    // Focus may already be lost (the cart empties on submit) or still inside the dialog that just closed
    let opener = activeElement();
    if (lastClosed?.opener && (!opener || lastClosed.panel?.contains(opener))) {
      opener = lastClosed.opener;
    }
    const entry: Entry = {
      panel: panelRef.current,
      onEscape: () => latest.current.onClose(),
      opener,
      fallback: () => latest.current.fallbackFocus?.() ?? null,
    };
    stack.push(entry);
    startGlobalListeners();
    lockScroll();
    syncInert();

    const panel = panelRef.current;
    if (panel && !panel.contains(document.activeElement)) {
      const target = latest.current.initialFocusRef?.current ?? panel;
      target.focus({ preventScroll: true });
    }

    return () => {
      const index = stack.indexOf(entry);
      if (index >= 0) stack.splice(index, 1);
      lastClosed = { panel: entry.panel, opener: entry.opener };
      closedEntry.current = entry;
      syncInert();
      if (stack.length === 0) {
        unlockScroll();
        stopGlobalListeners();
      }
    };
  }, [open]);

  // Passive phase: give focus back after React has committed. Its selection
  // restore would otherwise undo a focus change made during the layout phase.
  useEffect(() => {
    return () => {
      const entry = closedEntry.current;
      closedEntry.current = null;
      const suppress = skipNextReturn;
      skipNextReturn = false;
      if (entry) restoreFocus(entry, suppress);
      lastClosed = null;
    };
  }, [open]);

  // Route change closes the dialog
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (closeOnRouteChange && latest.current.open) latest.current.onClose();
  }, [pathname, closeOnRouteChange]);

  return { present: open || closing, closing, panelRef };
}
