/* GastroBar en la página: pinta la carta (menu.ts) y atiende a los botones y al arrastre. El HTML está en components/GastroBarPage.astro. */
import type { Lang } from '../../lib/i18n.ts';
import { COURSES, cleanName, dish, load, place, sample, save, shift, sorted, type Course, type Dish } from './menu.ts';
import { sortable } from './sortable.ts';
import { menuText } from './text.ts';

type UiButton = HTMLElement & { disabled: boolean; label: string };
type UiDialog = HTMLElement & { show(): void; close(value?: string): void };
type UiField = HTMLElement & { value: string; error: string };
type UiSelect = HTMLElement & { value: string; options: { value: string; label: string }[] };
type UiMenu = HTMLElement & { items: object[]; label: string };

/** dgonmej-ui-button no reenvía el foco a su botón: se le da por dentro */
const focusButton = (el?: Element | null) => el?.shadowRoot?.querySelector('button')?.focus();

export function mountGastroBar(root: HTMLElement) {
  const lang = document.documentElement.lang as Lang;
  const t = menuText[lang];
  const $ = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const listOf = (course: Course) => root.querySelector<HTMLElement>(`[data-list="${course}"]`)!;
  const template = $<HTMLTemplateElement>('row');
  const dialog = $<UiDialog>('dialog');
  const nameField = $<UiField>('name');
  const courseField = $<UiSelect>('course');

  let dishes = load() ?? sample(lang);
  let before: Dish[] | null = null; // La carta de antes de borrar, para deshacer
  let removedText = '';
  let editing = 0;
  const selected = new Set<number>();
  const rows = new Map<number, HTMLElement>();
  const find = (id: number) => dishes.find((d) => d.id === id)!;
  const say = (text: string) => ($('live').textContent = text);

  // ---------- Pintar

  function createRow(id: number) {
    const row = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
    row.dataset.id = String(id);
    const check = row.querySelector('input')!;
    check.addEventListener('change', () => {
      if (check.checked) selected.add(id);
      else selected.delete(id);
      paint();
    });
    row.querySelector('dgonmej-ui-menu')!.addEventListener('ui-select', (e) => act((e as CustomEvent<{ value: string }>).detail.value, id));
    return row;
  }

  function updateRow(row: HTMLElement, d: Dish, i: number, total: number) {
    row.classList.toggle('off', d.off);
    row.classList.toggle('selected', selected.has(d.id));
    row.querySelector('input')!.checked = selected.has(d.id);
    row.querySelector('[data-text]')!.textContent = d.name;
    row.querySelector<HTMLElement>('[data-off]')!.hidden = !d.off;
    row.querySelector<UiButton>('dgonmej-ui-button')!.label = t.actions(d.name);
    const menu = row.querySelector<UiMenu>('dgonmej-ui-menu')!;
    menu.label = t.actions(d.name);
    menu.items = [
      { value: 'edit', label: t.edit },
      d.off ? { value: 'restore', label: t.restore } : { value: 'strike', label: t.strike },
      { value: 'up', label: t.up, disabled: i === 0 },
      { value: 'down', label: t.down, disabled: i === total - 1 },
      { separator: true },
      { value: 'remove', label: t.remove, icon: 'trash', destructive: true },
    ];
  }

  function paint() {
    for (const [id, row] of rows)
      if (!dishes.some((d) => d.id === id)) {
        row.remove();
        rows.delete(id);
        selected.delete(id);
      }
    for (const course of COURSES) {
      const list = listOf(course);
      const mates = dishes.filter((d) => d.course === course);
      mates.forEach((d, i) => {
        if (!rows.has(d.id)) rows.set(d.id, createRow(d.id));
        const row = rows.get(d.id)!;
        // Solo se mueve lo que ha cambiado de sitio: así no se pierde el foco
        if (list.children[i] !== row) list.insertBefore(row, list.children[i] ?? null);
        updateRow(row, d, i, mates.length);
      });
      const button = root.querySelector<HTMLButtonElement>(`[data-select="${course}"]`)!;
      const all = mates.length > 0 && mates.every((d) => selected.has(d.id));
      button.hidden = !mates.length;
      button.textContent = all ? t.unselect : t.select;
      button.setAttribute('aria-label', (all ? t.unselectCourse : t.selectCourse)(t.courses[course]));
    }
    $('empty').hidden = dishes.length > 0;
    $('select-all').hidden = !dishes.length;
    $('select-all').textContent = dishes.length && selected.size === dishes.length ? t.unselect : t.selectAll;

    const picked = dishes.filter((d) => selected.has(d.id));
    $('bar').hidden = !picked.length && !before;
    $('selection').hidden = !picked.length;
    $('undo').hidden = Boolean(picked.length) || !before;
    $('status').textContent = picked.length ? t.selected(picked.length) : before ? removedText : '';
    $<UiButton>('strike').disabled = picked.every((d) => d.off);
    $<UiButton>('restore').disabled = !picked.some((d) => d.off);
  }

  /** Cualquier cambio en la carta. Deshacer solo vale para lo último que se ha borrado. */
  function change(next: Dish[], message: string, undo: Dish[] | null = null) {
    dishes = next;
    before = undo;
    save(dishes);
    paint();
    say(message);
  }

  // ---------- Lo que se hace con los platos

  function setOff(ids: number[], off: boolean) {
    const n = dishes.filter((d) => ids.includes(d.id) && d.off !== off).length;
    selected.clear();
    change(dishes.map((d) => (ids.includes(d.id) ? { ...d, off } : d)), (off ? t.struck : t.restored)(n));
  }

  function remove(ids: number[]) {
    const old = dishes;
    selected.clear();
    removedText = t.removed(ids.length, find(ids[0]).name);
    change(dishes.filter((d) => !ids.includes(d.id)), removedText, old);
    focusButton($('undo'));
  }

  function sayPlace(id: number) {
    const { course, name } = find(id);
    const mates = dishes.filter((d) => d.course === course);
    return t.moved(name, mates.findIndex((d) => d.id === id) + 1, mates.length, t.courses[course]);
  }

  function move(next: Dish[], id: number) {
    if (next === dishes) return;
    change(next, '');
    say(sayPlace(id));
  }

  function act(action: string, id: number) {
    if (action === 'edit') openEditor(id);
    else if (action === 'strike' || action === 'restore') {
      setOff([id], action === 'strike');
      focusButton(rows.get(id)!.querySelector('dgonmej-ui-button'));
    } else if (action === 'remove') remove([id]);
    else {
      move(shift(dishes, id, action === 'up' ? -1 : 1), id);
      focusButton(rows.get(id)!.querySelector('dgonmej-ui-button'));
    }
  }

  for (const course of COURSES) {
    const form = root.querySelector<HTMLFormElement>(`[data-add="${course}"]`)!;
    const input = form.querySelector('input')!;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = cleanName(input.value);
      input.value = '';
      input.focus(); // Para escribir el siguiente
      if (name) change(sorted([...dishes, dish(course, name)]), t.added(name));
    });
    root.querySelector(`[data-select="${course}"]`)!.addEventListener('click', () => toggle(dishes.filter((d) => d.course === course)));
  }

  function toggle(group: Dish[]) {
    const all = group.every((d) => selected.has(d.id));
    for (const d of group) {
      if (all) selected.delete(d.id);
      else selected.add(d.id);
    }
    paint();
    say($('status').textContent ?? '');
  }

  $('select-all').addEventListener('ui-click', () => toggle(dishes));
  $('strike').addEventListener('ui-click', () => setOff([...selected], true));
  $('restore').addEventListener('ui-click', () => setOff([...selected], false));
  $('remove').addEventListener('ui-click', () => remove([...selected]));
  $('undo').addEventListener('ui-click', () => {
    if (before) change(before, t.undone);
    $('board-heading').focus({ preventScroll: true });
  });
  $('sample').addEventListener('ui-click', () => {
    change(sample(lang), '');
    $('board-heading').focus({ preventScroll: true });
  });

  // ---------- Editar

  courseField.options = COURSES.map((value) => ({ value, label: t.one[value] }));

  function openEditor(id: number) {
    const d = find(id);
    editing = id;
    nameField.value = d.name;
    nameField.error = '';
    courseField.value = d.course;
    dialog.show();
  }

  function saveEdit() {
    const name = cleanName(nameField.value);
    if (!name) {
      nameField.error = t.needName;
      nameField.focus();
      return;
    }
    const course = courseField.value as Course;
    const old = find(editing);
    const renamed = dishes.map((d) => (d.id === editing ? { ...d, name } : d));
    change(course === old.course ? renamed : place(renamed, editing, course, null), '');
    say(sayPlace(editing));
    dialog.close('save');
  }

  $('save').addEventListener('ui-click', saveEdit);
  nameField.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    saveEdit();
  });
  dialog.addEventListener('ui-close', () => focusButton(rows.get(editing)?.querySelector('dgonmej-ui-button')));

  // ---------- Arrastrar

  sortable($('board'), (row, list, next) => {
    const id = Number(row.dataset.id);
    move(place(dishes, id, list.dataset.list as Course, next ? Number(next.dataset.id) : null), id);
    paint();
  });

  // La carta cambiada en otra pestaña
  addEventListener('storage', () => {
    dishes = load() ?? sample(lang);
    before = null;
    paint();
  });

  for (const list of root.querySelectorAll('[data-list]')) list.replaceChildren();
  for (const input of root.querySelectorAll<HTMLInputElement>('.add input, .add button')) input.disabled = false;
  paint();
}
