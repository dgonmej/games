/*
 * El jugador, común a los juegos con puntuación: su nombre, guardado solo en el navegador (está en la página
 * legal de dgonmej.com), y el botón para borrar todo lo que guardan los juegos. El HTML está en GamePage.astro.
 */
import type { CommonText } from './text.ts';

const KEY = 'games-player';
/** Lo que guardan BlockBreaker y Clasifica, los juegos con «Borrar mis datos». Los demás proyectos no lo ofrecen: sus claves no se tocan */
const ALL_KEYS = [KEY, 'games-blockbreaker', 'games-professions'];
export const NAME_MAX = 24;

type UiField = HTMLElement & { value: string };
type UiDialog = HTMLElement & { show(): void; close(value?: string): void };

function read(key: string): Record<string, unknown> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) ?? '{}');
    return raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  } catch {
    // Sin almacenamiento o con datos rotos: se empieza de cero
    return {};
  }
}

const clean = (name: unknown) => (typeof name === 'string' ? name.trim().slice(0, NAME_MAX) : '');

/** El nombre del jugador. El de antes de haber perfil común estaba en BlockBreaker: se pasa aquí la primera vez */
export function loadName() {
  const player = read(KEY);
  if ('name' in player) return clean(player.name);
  const old = clean(read('games-blockbreaker').name);
  if (old) saveName(old);
  return old;
}

function saveName(name: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ name }));
  } catch {
    // Navegación privada o sin espacio: se puede jugar igual
  }
}

export function forgetAll() {
  for (const key of ALL_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Sin almacenamiento no hay nada que borrar
    }
  }
}

interface Options {
  /** Al cambiar el nombre: para ponérselo a la última puntuación */
  onName(name: string): void;
  /** Después de borrar los datos: el juego vuelve a empezar de cero */
  onForget(): void;
}

/** El campo del nombre y el botón de borrar los datos */
export function mountPlayer(root: HTMLElement, t: CommonText, { onName, onForget }: Options) {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const field = $<UiField>('player-name');
  const dialog = $<UiDialog>('forget-dialog');
  let name = loadName();
  field.value = name;

  field.addEventListener('ui-input', () => {
    name = clean(field.value);
    saveName(name);
    onName(name);
  });

  $('forget').addEventListener('ui-click', () => dialog.show());
  $('forget-cancel').addEventListener('ui-click', () => dialog.close());
  $('forget-confirm').addEventListener('ui-click', () => {
    dialog.close('forget');
    forgetAll();
    name = '';
    field.value = '';
    onForget();
    $('live').textContent = t.forgotten;
  });
  dialog.addEventListener('ui-close', () => $('forget').focus());

  return { name: () => name };
}
