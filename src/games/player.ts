/*
 * The player, shared by the games with scores: their name, stored only in the browser (listed on the dgonmej.com
 * legal page), and the button to delete everything the games store. The HTML is in GamePage.astro.
 */
import type { CommonText } from './text.ts';

const KEY = 'games-player';
/** What BlockBreaker and Clasifica store, the games with «Borrar mis datos». The other projects do not offer it: their keys are left alone */
const ALL_KEYS = [KEY, 'games-blockbreaker', 'games-professions'];
export const NAME_MAX = 24;

type UiField = HTMLElement & { value: string };
type UiDialog = HTMLElement & { show(): void; close(value?: string): void };

function read(key: string): Record<string, unknown> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) ?? '{}');
    return raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  } catch {
    // No storage or broken data: start from scratch
    return {};
  }
}

const clean = (name: unknown) => (typeof name === 'string' ? name.trim().slice(0, NAME_MAX) : '');

/** The player's name. The one from before the shared profile was in BlockBreaker: it is moved here the first time */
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
    // Private browsing or out of space: the game can be played anyway
  }
}

export function forgetAll() {
  for (const key of ALL_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Without storage there is nothing to delete
    }
  }
}

interface Options {
  /** When the name changes: to put it on the latest score */
  onName(name: string): void;
  /** After deleting the data: the game starts again from scratch */
  onForget(): void;
}

/** The name field and the button to delete the data */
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
