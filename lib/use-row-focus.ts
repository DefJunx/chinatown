"use client";

import { useEffect, useReducer, useRef } from "react";

/**
 * The control a dialog or action is about, and the Orders either side of its
 * row as they were when it started. Focus goes to those neighbours once the
 * row has gone, so a shift in the list meanwhile does not move it.
 */
export interface RowFocusTarget {
  orderId: string;
  /** Which list and action, e.g. "pending:delete" or "detail:remove" */
  key: string;
  next: string | null;
  prev: string | null;
}

/** Captures the Orders either side of `orderId` in `orderIds`, in the order the list shows them. */
export function captureRow(orderId: string, orderIds: readonly string[], key: string): RowFocusTarget {
  const index = orderIds.indexOf(orderId);
  return {
    orderId,
    key,
    next: index >= 0 ? (orderIds[index + 1] ?? null) : null,
    prev: index > 0 ? orderIds[index - 1] : null,
  };
}

export interface RowFocusOptions {
  /** The control for `key` on the Order's row, or null once the row has no such control */
  controlFor: (orderId: string, key: string) => HTMLElement | null;
  /** The section heading of the list `key` sits in: the last resort */
  headingFor: (key: string) => HTMLElement | null;
  /** True while a dialog over the list is open: a move waits until it closes */
  blocked: boolean;
}

export interface RowFocus {
  /** Focus target once the row has gone: the next Order's control, then the previous one's, then the heading. For a dialog's fallbackFocus. */
  fallback: (captured: RowFocusTarget) => HTMLElement | null;
  /** Moves focus to the fallback target once the row has gone. Call once the write behind it has succeeded. */
  expect: (captured: RowFocusTarget) => void;
}

/**
 * Focus after an Order's row has gone while a dialog or action about it was
 * open. A request waits until the row has actually left the list, so one made
 * before the live update lands is not lost, and it is dropped once used.
 */
export function useRowFocus({ controlFor, headingFor, blocked }: RowFocusOptions): RowFocus {
  const expected = useRef<RowFocusTarget | null>(null);
  const [, requestRender] = useReducer((count: number) => count + 1, 0);

  const fallback = (captured: RowFocusTarget) => {
    const control = (orderId: string | null) =>
      orderId ? controlFor(orderId, captured.key) : null;
    return control(captured.next) ?? control(captured.prev) ?? headingFor(captured.key);
  };

  // No dependency list: runs after every render and returns at once unless a move is waiting
  useEffect(() => {
    const captured = expected.current;
    if (!captured || blocked) return;
    if (controlFor(captured.orderId, captured.key)) return;
    expected.current = null;
    fallback(captured)?.focus();
  });

  return {
    fallback,
    expect: (captured) => {
      expected.current = captured;
      requestRender();
    },
  };
}
