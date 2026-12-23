"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import { useOrderCheckout } from "@/lib/use-order-checkout";
import { skipFocusReturnOnce, useDialog } from "@/lib/use-dialog";
import { LARGE_SCREEN_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { cutleryLabel, type SubmittedOrder } from "@/lib/submitted-order";
import { formatPrice } from "@/lib/format-price";
import { CartCheckoutFields } from "./CartCheckoutFields";
import { TrayDishes } from "./tray/TrayDishes";
import { TrayFoot } from "./tray/TrayFoot";
import { TrayPhotos } from "./tray/TrayPhotos";
import { TraySent } from "./tray/TraySent";

/** A press on "Invia ordine" counts only this long after the tray opens */
const SEND_ARM_MS = 400;
/** Downward drag on the handle that closes the tray, in px */
const SWIPE_CLOSE_PX = 48;
/** How long a popped photo keeps its animation class */
const POP_MS = 300;

const CLOSED_HEIGHT = "calc(150px + env(safe-area-inset-bottom))";
/** The open tray is as tall as its content, never taller than this */
const OPEN_HEIGHT = "90dvh";

/** Title of the order tray: the dialog's name below 1024px, the column's name beside the list. ReorderBlock focuses it. */
export const ORDER_TRAY_TITLE_ID = "order-tray-title";

/** The first "Aggiungi" button of the menu: where focus goes when the tray closes with no opener left */
const firstDishButton = () =>
  document.querySelector<HTMLElement>(
    "[data-dish-card] button[aria-label^='Aggiungi']"
  );

interface OrderTrayProps {
  /** Ordering is open. When it closes the tray hides, but a sent order's confirmation stays. */
  canOrder: boolean;
  /** The tray lives on the menu page only */
  active: boolean;
}

/**
 * closed: the summary strip (below 1024px only); open: the dish list and checkout (the bottom
 * tray below 1024px, the column from 1024px); column: the open contents as the desktop column;
 * sent: the confirmation, in the tray or the column.
 */
type Mode = "closed" | "open" | "column" | "sent";

/**
 * The order tray: one element that is the bottom tray below 1024px (closed summary, then the
 * open dish list, then the confirmation) and the order column beside the menu from 1024px. Both
 * read the same checkout state, which lives here, so resizing never loses it.
 */
export const OrderTray: React.FC<OrderTrayProps> = ({ canOrder, active }) => {
  const {
    items,
    totalItems,
    totalPrice,
    isCartOpen,
    setIsCartOpen,
    isHydrated,
    updateQuantity,
  } = useCart();
  const large = useMediaQuery(LARGE_SCREEN_QUERY);
  const [sent, setSent] = useState<SubmittedOrder | null>(null);
  const [popIds, setPopIds] = useState<string[]>([]);
  const [keyboard, setKeyboard] = useState<{
    lift: number;
    height: number;
  } | null>(null);
  const titleId = ORDER_TRAY_TITLE_ID;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const openedAtRef = useRef(0);
  // Presses in progress: a press that opened the tray has been released before the tray opens
  const pointerHeldRef = useRef(false);
  const keyRepeatRef = useRef(false);
  const swipeRef = useRef<{ y: number } | null>(null);
  const suppressClickRef = useRef(false);
  const seenIdsRef = useRef<Set<string> | null>(null);

  const handleSubmitted = (order: SubmittedOrder) => {
    setSent(order);
    setIsCartOpen(false);
  };
  // Where the state is when a send fails, read when it fails (the send may outlive a render)
  const liveRef = useRef({ active, canOrder });
  useEffect(() => {
    liveRef.current = { active, canOrder };
  }, [active, canOrder]);
  // A failed send is shown in the tray, reopened if it was closed; anywhere else as a toast
  const handleFailed = (message: string) => {
    const live = liveRef.current;
    if (live.active && live.canOrder) setIsCartOpen(true);
    else toast.error(message);
  };
  const checkout = useOrderCheckout(handleSubmitted, handleFailed);
  const { values, isSending, clearSendError } = checkout;
  // Ordering reopening starts clean: a refusal from the closed shop is not shown as if it were still true
  useEffect(() => {
    if (canOrder) clearSendError();
  }, [canOrder, clearSendError]);

  const mode: Mode = !active
    ? "closed"
    : sent
      ? "sent"
      : canOrder && large
        ? "column"
        : canOrder && isCartOpen
          ? "open"
          : "closed";
  const expanded = mode === "open" || mode === "sent";
  // The bottom tray is a dialog; the column from 1024px is a labelled region, not a dialog
  const dialogOpen = active && expanded && !large;
  // The column shows from 1024px while ordering is open, or while a confirmation shows
  const column = large && isHydrated && (mode === "column" || mode === "sent");

  // The column with nothing to order: the heading and a hint, no name, cutlery or total.
  const emptyColumn = large && totalItems === 0;
  const columnEmptied = column && mode === "column" && emptyColumn;
  const focusHeading = useCallback(
    () => headingRef.current?.focus({ preventScroll: true }),
    []
  );
  // Emptied from its own stepper, the button in focus is gone: focus moves to the heading
  useEffect(() => {
    if (columnEmptied && document.activeElement === document.body) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [columnEmptied]);

  // Escape, backdrop, handle and swipe all come through here
  const dismiss = () => {
    if (sent) dismissSent();
    else setIsCartOpen(false);
  };

  // A dismissed confirmation hands focus to the menu row of the dish ordered first, not to the tray
  const dismissSent = () => {
    const dishName = sent?.items[0]?.name;
    skipFocusReturnOnce();
    setSent(null);
    window.requestAnimationFrame(() => {
      const card = [
        ...document.querySelectorAll<HTMLElement>("[data-dish-card]"),
      ].find((row) => row.querySelector("h3")?.textContent === dishName);
      const target =
        card?.querySelector<HTMLElement>("button[aria-label^='Aggiungi']") ??
        firstDishButton();
      target?.focus({ preventScroll: true });
    });
  };

  const dialog = useDialog({
    open: dialogOpen,
    onClose: dismiss,
    initialFocusRef: headingRef,
    fallbackFocus: firstDishButton,
    // The tray stays mounted across routes and may be opened by the menu it lands on
    closeOnRouteChange: false,
  });

  // Leaving the menu drops an open tray and a confirmation; the cart stays
  useEffect(() => {
    if (!active) {
      setIsCartOpen(false);
      setSent(null);
    }
  }, [active, setIsCartOpen]);

  // Ordering closed while the tray was open: close it
  useEffect(() => {
    if (!canOrder && isCartOpen) setIsCartOpen(false);
  }, [canOrder, isCartOpen, setIsCartOpen]);

  // The column has no closing step, so a send needs no arming delay
  useEffect(() => {
    if (mode === "open") openedAtRef.current = Date.now();
    else if (mode === "column") openedAtRef.current = 0;
  }, [mode]);

  // The bottom tray is as tall as its content. Its natural height is the padding,
  // the heading and the foot (fixed), plus the content of the scrolling region. The region itself is
  // not read: it shrinks to nothing while the panel is still at its closed height.
  const regionRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!expanded || large) return;
    const panel = dialog.panelRef.current;
    const inner = innerRef.current;
    if (!panel || !inner) return;
    const measure = () => {
      const style = getComputedStyle(panel);
      let fixed =
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth);
      if (mode === "open") {
        fixed +=
          (headingRef.current?.offsetHeight ?? 0) +
          (footRef.current?.offsetHeight ?? 0);
      }
      setContentHeight(Math.ceil(fixed + inner.offsetHeight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(inner);
    if (mode === "open") {
      if (headingRef.current) observer.observe(headingRef.current);
      if (footRef.current) observer.observe(footRef.current);
    }
    return () => observer.disconnect();
  }, [expanded, mode, dialog.panelRef, large]);

  // The closed tray's real height, so the footer clears it even when it grows at large text sizes
  useLayoutEffect(() => {
    const panel = dialog.panelRef.current;
    if (!panel || large) return;
    const root = document.documentElement;
    const write = () =>
      root.style.setProperty("--tray-height", `${panel.offsetHeight}px`);
    write();
    const observer = new ResizeObserver(write);
    observer.observe(panel);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--tray-height");
    };
  }, [dialog.panelRef, large, active]);

  // Presses are tracked on the window so they are seen before any button handles them
  useEffect(() => {
    const down = () => {
      pointerHeldRef.current = true;
    };
    const up = () => {
      pointerHeldRef.current = false;
    };
    const keyDown = (event: KeyboardEvent) => {
      keyRepeatRef.current = event.repeat;
    };
    const keyUp = () => {
      keyRepeatRef.current = false;
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    window.addEventListener("keydown", keyDown, true);
    window.addEventListener("keyup", keyUp, true);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      window.removeEventListener("keydown", keyDown, true);
      window.removeEventListener("keyup", keyUp, true);
    };
  }, []);

  // The phone keyboard covers the bottom of the layout viewport: lift the tray above it
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport || !expanded || large) return;
    const update = () => {
      const lift = Math.max(
        0,
        window.innerHeight - viewport.height - viewport.offsetTop
      );
      setKeyboard(lift > 0 ? { lift, height: viewport.height } : null);
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      setKeyboard(null);
    };
  }, [expanded, large]);

  // Photos of dishes chosen just now pop in; the dishes already there only change their count
  const trayIds = items
    .filter((item) => item.quantity > 0)
    .map((item) => item.id)
    .join("|");
  useEffect(() => {
    if (!isHydrated) return;
    const ids = trayIds ? trayIds.split("|") : [];
    const seen = seenIdsRef.current;
    seenIdsRef.current = new Set(ids);
    // The first render after loading the saved cart shows its photos without a pop
    const fresh = seen ? ids.filter((id) => !seen.has(id)) : [];
    setPopIds(fresh);
    if (fresh.length === 0) return;
    const timer = window.setTimeout(() => setPopIds([]), POP_MS);
    return () => window.clearTimeout(timer);
  }, [trayIds, isHydrated]);
  const popSet = useMemo(() => new Set(popIds), [popIds]);

  // A send needs a deliberate press: not during the opening, not while a press or key is held
  const sendAllowed = () =>
    (mode === "open" || mode === "column") &&
    totalItems > 0 &&
    !isSending &&
    Date.now() >= openedAtRef.current + SEND_ARM_MS &&
    !pointerHeldRef.current &&
    !keyRepeatRef.current;

  const sendTray = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!sendAllowed()) return;
    void checkout.submit();
  };

  // The handle is the only swipe target: a swipe on the dish list scrolls the list
  const onHandlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    suppressClickRef.current = false;
    if (!expanded) return;
    swipeRef.current = { y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onHandlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const swipe = swipeRef.current;
    if (!swipe || event.clientY - swipe.y < SWIPE_CLOSE_PX) return;
    swipeRef.current = null;
    suppressClickRef.current = true;
    dismiss();
  };
  const onHandlePointerEnd = () => {
    swipeRef.current = null;
  };
  const onHandleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (expanded) dismiss();
    else setIsCartOpen(true);
  };

  if (!active) return null;

  const visible = isHydrated && (dialogOpen || (canOrder && items.length > 0));
  const trayDishes = items.filter((item) => item.quantity > 0);
  // The form is open in the bottom tray's "open" mode and always in the column
  const open = mode === "open" || mode === "column";
  const lift = keyboard?.lift ?? 0;
  const limit = keyboard
    ? `min(${OPEN_HEIGHT}, ${keyboard.height * 0.9}px)`
    : OPEN_HEIGHT;
  // Closed, the tray is at least about 150px and grows with its content at large text sizes
  const sizeStyle = !expanded
    ? { minHeight: CLOSED_HEIGHT }
    : {
        height:
          contentHeight === null ? limit : `min(${contentHeight}px, ${limit})`,
      };

  const sentBody = sent && (
    <div ref={regionRef} className="min-h-0 flex-1 overflow-y-auto">
      <div ref={innerRef}>
        <TraySent
          order={sent}
          titleId={titleId}
          headingRef={headingRef}
          onDismiss={dismiss}
          queued={
            totalItems > 0 ? { count: totalItems, total: totalPrice } : null
          }
        />
      </div>
    </div>
  );

  // One form and one foot for both modes, so the red button is the same element when its label changes
  const formBody = (
    <form
      onSubmit={sendTray}
      noValidate
      className="flex min-h-0 min-w-0 flex-1 flex-col px-4"
    >
      {open && (
        // Just under the handle bar; the handle's touch area runs behind it, and taps on the title do nothing
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="relative z-20 inline-flex h-8 shrink-0 items-center self-start text-base font-bold text-ink outline-none"
        >
          Il tuo vassoio
        </h2>
      )}

      <div
        ref={regionRef}
        className={open ? "min-h-0 flex-1 overflow-y-auto" : "shrink-0"}
      >
        <div ref={innerRef}>
          {open ? (
            emptyColumn ? (
              <p className="py-2 text-base leading-6 text-ink-muted">
                Aggiungi i piatti dal menu: li vedi qui, con il totale e il
                pulsante per inviare.
              </p>
            ) : (
              <>
                {items.length === 0 ? (
                  <p className="py-6 text-center text-ink-muted">
                    Il tuo vassoio è vuoto
                  </p>
                ) : (
                  <TrayDishes
                    items={items}
                    onQuantityChange={updateQuantity}
                    sending={isSending}
                    onRowGone={focusHeading}
                  />
                )}
                <div className="mt-4">
                  <CartCheckoutFields
                    customerName={values.customerName}
                    onCustomerNameChange={checkout.setCustomerName}
                    nameError={checkout.nameError}
                    nameInputRef={checkout.nameInputRef}
                    forks={values.forks}
                    chopsticks={values.chopsticks}
                    onCutleryChange={checkout.setCutlery}
                    sending={isSending}
                  />
                </div>
              </>
            )
          ) : (
            // At least 48px, and taller when the total wraps at large text sizes
            <div className="flex min-h-[48px] items-center justify-between gap-3">
              <TrayPhotos items={trayDishes} popIds={popSet} />
              <div className="shrink-0 text-right">
                <p className="text-sm leading-4 text-ink-muted">
                  {totalItems === 1 ? "1 piatto" : `${totalItems} piatti`}
                </p>
                <p className="whitespace-nowrap font-display text-[28px] tabular-nums leading-8 text-gold">
                  {formatPrice(totalPrice)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {!emptyColumn && (
        <div
          ref={footRef}
          className={`min-w-0 shrink-0 ${open ? "pt-3" : "pt-2"}`}
        >
          <TrayFoot
            open={open}
            totalPrice={totalPrice}
            totalItems={totalItems}
            customerName={values.customerName.trim()}
            cutlery={cutleryLabel(values)}
            sendError={checkout.sendError}
            sending={isSending}
            onOpen={() => setIsCartOpen(true)}
          />
        </div>
      )}
    </form>
  );

  // From 1024px: the column beside the list. Its own region, not a dialog: no backdrop, focus trap, handle or scroll lock.
  // Its sticky top is under the header, and only the dish list inside it scrolls.
  if (large) {
    if (!column) return null;
    return (
      <section
        aria-labelledby={titleId}
        data-tray-mode={mode}
        className="sticky top-[calc(var(--sticky-header,0px)+16px)] z-20 mt-4 flex max-h-[calc(100dvh_-_var(--sticky-header,0px)_-_32px)] w-80 shrink-0 flex-col self-start overflow-hidden rounded-xl bg-surface-raised pb-4 pt-4 text-ink xl:w-[360px]"
      >
        {mode === "sent" && sent ? sentBody : formBody}
      </section>
    );
  }

  // Below 1024px: the bottom tray
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-40">
      <div
        aria-hidden="true"
        onClick={dismiss}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-200 ease-out motion-reduce:transition-none ${
          expanded && visible
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <div
        ref={dialog.panelRef}
        data-tray-mode={mode}
        role={expanded ? "dialog" : undefined}
        aria-modal={expanded || undefined}
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ ...sizeStyle, bottom: lift }}
        className={`pointer-events-auto absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-[640px] flex-col overflow-hidden rounded-t-2xl border-t border-border bg-surface-raised pb-[calc(20px+env(safe-area-inset-bottom))] text-ink outline-none transition-[height,transform,visibility] duration-200 ease-out motion-reduce:transition-none ${
          visible ? "translate-y-0" : "invisible translate-y-full"
        } ${expanded ? "pt-3" : "pt-[22px]"}`}
      >
        {/* The handle: a 44px touch area at the top. Tap opens or closes; a downward swipe closes. */}
        <button
          type="button"
          onClick={onHandleClick}
          onPointerDown={onHandlePointerDown}
          onPointerMove={onHandlePointerMove}
          onPointerUp={onHandlePointerEnd}
          onPointerCancel={onHandlePointerEnd}
          aria-label={expanded ? "Chiudi il vassoio" : "Apri il vassoio"}
          className="absolute inset-x-0 top-0 z-10 flex h-11 touch-none items-start justify-center pt-2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neon-red"
        >
          <span
            aria-hidden="true"
            className="h-1 w-9 rounded-full bg-[#5a4248]"
          />
        </button>

        {mode === "sent" && sent ? sentBody : formBody}
      </div>
    </div>,
    document.body
  );
};
