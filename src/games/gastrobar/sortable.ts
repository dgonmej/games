/*
 * Ordenar arrastrando del asa, con dedo o ratón: la fila se cambia de sitio en la propia lista, también entre categorías.
 * Con teclado se hace desde el menú de cada plato (Subir, Bajar y Editar).
 */
type Drop = (row: HTMLElement, list: HTMLElement, next: HTMLElement | null) => void;

/** A esta distancia del borde, la página se desplaza sola */
const EDGE = 72;

export function sortable(board: HTMLElement, drop: Drop) {
  board.addEventListener('pointerdown', (e) => {
    const grip = (e.target as Element).closest<HTMLElement>('[data-grip]');
    if (!grip || !e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    const row = grip.closest<HTMLElement>('[data-id]')!;
    const home = { list: row.parentElement!, next: row.nextElementSibling };
    let y = e.clientY;
    let x = e.clientX;
    let frame = 0;
    row.classList.add('dragging');

    function follow() {
      // La categoría que está debajo del dedo; si no hay ninguna, se queda donde está
      const list = [...board.querySelectorAll<HTMLElement>('[data-list]')].find((l) => {
        const box = l.closest('section')!.getBoundingClientRect();
        return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
      });
      if (!list) return;
      const others = [...list.children].filter((r) => r !== row);
      const next = others.find((r) => {
        const box = r.getBoundingClientRect();
        return y < box.top + box.height / 2;
      });
      if (row.parentElement !== list || row.nextElementSibling !== (next ?? null)) list.insertBefore(row, next ?? null);
    }

    function scroll() {
      const by = y < EDGE ? y - EDGE : y > innerHeight - EDGE ? y - innerHeight + EDGE : 0;
      if (by) {
        scrollBy(0, by / 6);
        follow();
      }
      frame = requestAnimationFrame(scroll);
    }
    frame = requestAnimationFrame(scroll);

    // En la ventana y no en el asa: al mover la fila de sitio, el asa pierde la captura del puntero
    const stop = new AbortController();
    const on = (type: string, fn: (e: PointerEvent) => void) => addEventListener(type, (ev) => (ev as PointerEvent).pointerId === e.pointerId && fn(ev as PointerEvent), { signal: stop.signal });
    function end() {
      stop.abort();
      cancelAnimationFrame(frame);
      row.classList.remove('dragging');
    }
    on('pointermove', (ev) => {
      x = ev.clientX;
      y = ev.clientY;
      follow();
    });
    on('pointerup', () => {
      end();
      drop(row, row.parentElement!, row.nextElementSibling as HTMLElement | null);
    });
    on('pointercancel', () => {
      end();
      home.list.insertBefore(row, home.next);
    });
  });
}
