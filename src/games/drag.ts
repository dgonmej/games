/*
 * Dragging with a finger, pen or mouse (Pointer Events). What is dragged is a copy floating over the
 * page; with a finger it sits above it, so the finger does not cover it. A tap without moving is not a drag: it arrives as a click.
 */
export interface DragOptions {
  /** The floating copy, already sized; null to not start */
  create: () => HTMLElement | null;
  /** The copy has moved: its box on the screen */
  move: (box: DOMRect) => void;
  /** It has been dropped: true if it landed on a valid spot; otherwise the copy returns to its origin */
  drop: (box: DOMRect) => boolean;
  /** It is over, whether dropped or cancelled */
  end: () => void;
}

const THRESHOLD = 6;
const LIFT = 56;

/** Returns a function that cancels the ongoing drag */
export function draggable(source: HTMLElement, { create, move, drop, end }: DragOptions) {
  let pointer: number | null = null;
  let origin = { x: 0, y: 0 };
  let copy: HTMLElement | null = null;
  let size = { width: 0, height: 0 };
  let suppressClick = false;

  function position(e: PointerEvent) {
    const x = e.clientX - size.width / 2;
    // With a finger, the copy goes above it; near the bottom edge it moves down to it, to reach the last row
    const lift = e.pointerType === 'mouse' ? -size.height / 2 : LIFT * Math.min(1, Math.max(0, (innerHeight - e.clientY) / 80));
    const y = e.clientY - size.height - lift;
    copy!.style.transform = `translate(${x}px, ${y}px)`;
    return new DOMRect(x, y, size.width, size.height);
  }

  function finish(back: boolean) {
    const old = copy;
    copy = null;
    pointer = null;
    if (!old) return;
    end();
    if (!back || matchMedia('(prefers-reduced-motion: reduce)').matches) return old.remove();
    const home = source.getBoundingClientRect();
    const scale = home.width / size.width;
    old.animate([{}, { transform: `translate(${home.x}px, ${home.y + (home.height - size.height * scale) / 2}px) scale(${scale})`, opacity: 0.4 }], { duration: 220, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }).finished.finally(() => old.remove());
  }

  source.addEventListener('pointerdown', (e) => {
    suppressClick = false;
    if (pointer !== null || !e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    origin = { x: e.clientX, y: e.clientY };
    source.setPointerCapture(e.pointerId);
  });

  source.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointer) return;
    if (!copy) {
      if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) < THRESHOLD) return;
      copy = create();
      if (!copy) {
        pointer = null;
        return;
      }
      suppressClick = true;
      Object.assign(copy.style, { position: 'fixed', left: '0', top: '0', zIndex: '50', pointerEvents: 'none', transformOrigin: '0 0' });
      document.body.append(copy);
      size = { width: copy.offsetWidth, height: copy.offsetHeight };
    }
    move(position(e));
  });

  source.addEventListener('pointerup', (e) => {
    if (e.pointerId !== pointer) return;
    const dropped = copy ? drop(position(e)) : false;
    finish(!dropped);
  });

  const cancel = () => finish(true);
  source.addEventListener('pointercancel', (e) => e.pointerId === pointer && cancel());
  source.addEventListener('lostpointercapture', (e) => e.pointerId === pointer && cancel());

  // The click the browser sends when the mouse is released over the origin is not a press
  source.addEventListener('click', (e) => {
    if (!suppressClick) return;
    suppressClick = false;
    e.stopImmediatePropagation();
    e.preventDefault();
  }, { capture: true });

  return cancel;
}
