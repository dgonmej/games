/* Erasmus+ on the page: the filters, the map and the list, always together. The HTML is in components/ErasmusPage.astro. */
import type { Lang } from '../../lib/i18n.ts';
import { choices, cluster, countries, courses, frame, KINDS, locate, middle, NONE, route, search, type City, type Filters, type Kind, type View } from './stays.ts';
import { erasmusText } from './text.ts';

type UiSelect = HTMLElement & { value: string; options: { value: string; label: string }[]; disabled: boolean };
type Key = keyof Filters;
const KEYS: Key[] = ['kind', 'course', 'country'];
const SVG = 'http://www.w3.org/2000/svg';

export function mountErasmus(root: HTMLElement) {
  const lang = document.documentElement.lang as Lang;
  const t = erasmusText[lang];
  const $ = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const select = (key: Key) => root.querySelector<UiSelect>(`[data-filter="${key}"]`)!;
  const cityRow = (id: string) => root.querySelector<HTMLDetailsElement>(`[data-city="${id}"]`)!;
  const byName = (a: { label: string }, b: { label: string }) => a.label.localeCompare(b.label, lang);

  let filters: Filters = { ...NONE };
  let open = ''; // The city expanded in the list

  const labels: Record<Key, (value: string) => string> = {
    kind: (v) => t.kinds[v as Kind],
    course: (v) => courses[v][lang],
    country: (v) => countries[v][lang],
  };

  function paintFilters() {
    const available = choices(filters);
    for (const key of KEYS) {
      const values = key === 'kind' ? KINDS.filter((k) => available.kind.has(k)) : [...available[key]];
      const options = values.map((value) => ({ value, label: labels[key](value) }));
      if (key !== 'kind') options.sort(byName);
      const el = select(key);
      el.options = [{ value: '', label: t.all[key] }, ...options];
      el.value = filters[key];
    }
    $('clear').hidden = KEYS.every((key) => !filters[key]);
  }

  function paintList(found: City[]) {
    for (const row of root.querySelectorAll<HTMLDetailsElement>('[data-city]')) {
      const city = found.find((c) => c.id === row.dataset.city);
      row.hidden = !city;
      if (!city) continue;
      for (const stay of row.querySelectorAll<HTMLElement>('[data-stay]')) stay.hidden = !city.stays.some((s) => `${s.kind} ${s.course}` === stay.dataset.stay);
      row.querySelector('[data-count]')!.textContent = t.stays(city.stays.length);
    }
    for (const group of root.querySelectorAll<HTMLElement>('[data-group]')) group.hidden = !found.some((c) => c.country === group.dataset.group);
    $('found').textContent = t.found(found.length, new Set(found.map((c) => c.country)).size);
  }

  // ---------- The map: one marker per country and, within a country, one per city

  function marker(at: { x: number; y: number }, view: View, name: string, count: number, press: () => void) {
    const button = document.createElement('button');
    const place = locate(at, view);
    button.type = 'button';
    button.className = 'marker';
    button.style.cssText = `left: ${place.x * 100}%; top: ${place.y * 100}%`;
    button.innerHTML = '<span class="dot"></span><span class="name"></span>';
    button.querySelector('.dot')!.textContent = count > 1 ? String(count) : '';
    button.querySelector('.name')!.textContent = name;
    button.addEventListener('click', press);
    return button;
  }

  function paintMap(found: City[]) {
    const inCountry = Boolean(filters.country);
    const view = frame(inCountry ? found : []);
    $<SVGGElement>('world').style.transform = `scale(${view.scale}) translate(${-view.x}px, ${-view.y}px)`;
    root.toggleAttribute('data-near', inCountry);
    const visited = new Set(found.map((c) => c.country));
    for (const path of root.querySelectorAll<SVGPathElement>('[data-country]')) path.classList.toggle('visited', visited.has(path.dataset.country!));

    const groups = inCountry ? cluster(found, view) : [...visited].map((id) => found.filter((c) => c.country === id));
    const markers = groups.map((group) => {
      const at = inCountry ? group[0] : middle(group);
      const single = inCountry && group.length === 1;
      const name = single ? group[0].name[lang] : countries[group[0].country][lang];
      const button = marker(at, view, name, group.length, () => {
        if (!inCountry) {
          filter('country', group[0].country);
          focusMap();
        } else if (single) toggleCity(group[0].id);
        else $('list-title').focus();
      });
      if (!single) button.setAttribute('aria-label', `${name}, ${t.cities(group.length)}`);
      if (single) button.dataset.marks = group[0].id;
      return button;
    });
    $('markers').replaceChildren(...markers);
    $('routes').replaceChildren(
      ...groups.map((group) => {
        const path = document.createElementNS(SVG, 'path');
        path.setAttribute('d', route(inCountry ? group[0] : middle(group)));
        path.dataset.to = group.map((c) => c.id).join(' ');
        return path;
      }),
    );
    placeNames(markers);
    paintOpen();
  }

  /** Each name, on the first side of its marker where it overlaps nothing and stays within the map */
  function placeNames(markers: HTMLElement[]) {
    const map = $('markers').parentElement!.getBoundingClientRect();
    const taken = markers.map((m) => m.querySelector('.dot')!.getBoundingClientRect());
    for (const marker of markers) {
      const name = marker.querySelector('.name')!;
      const free = ['right', 'left', 'below', 'above'].find((side) => {
        marker.dataset.side = side;
        const a = name.getBoundingClientRect();
        return a.left >= map.left && a.right <= map.right && a.top >= map.top && a.bottom <= map.bottom && !taken.some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top);
      });
      marker.dataset.side = free ?? (marker.offsetLeft > map.width / 2 ? 'left' : 'right');
      if (filters.country) taken.push(name.getBoundingClientRect());
    }
  }

  /** When the view changes the markers are different: focus goes to the back button */
  const focusMap = () => $('back').focus({ preventScroll: true });

  function paintOpen() {
    for (const button of root.querySelectorAll<HTMLElement>('[data-marks]')) button.setAttribute('aria-pressed', String(button.dataset.marks === open));
    for (const path of root.querySelectorAll<SVGPathElement>('[data-to]')) path.classList.toggle('on', Boolean(open) && path.dataset.to!.split(' ').includes(open));
  }

  // ---------- Changes

  function toggleCity(id: string) {
    const row = cityRow(id);
    row.open = !row.open;
    if (row.open) row.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function paint() {
    const found = search(filters);
    if (open && !found.some((c) => c.id === open)) cityRow(open).open = false;
    paintFilters();
    paintList(found);
    paintMap(found);
  }

  function filter(key: Key, value: string) {
    filters = { ...filters, [key]: value };
    paint();
  }

  for (const key of KEYS) {
    const el = select(key);
    el.addEventListener('ui-change', (e) => filter(key, (e as CustomEvent<{ value: string }>).detail.value));
    el.disabled = false;
  }
  $('clear').addEventListener('click', () => {
    filters = { ...NONE };
    paint();
    $('list-title').focus({ preventScroll: true });
  });
  $('back').addEventListener('click', () => {
    const from = filters.country;
    filter('country', '');
    const name = countries[from][lang];
    [...root.querySelectorAll<HTMLElement>('.marker')].find((m) => m.textContent!.includes(name))?.focus({ preventScroll: true });
  });
  for (const row of root.querySelectorAll<HTMLDetailsElement>('[data-city]'))
    row.addEventListener('toggle', () => {
      if (row.open) open = row.dataset.city!;
      else if (open === row.dataset.city) open = '';
      paintOpen();
    });

  paint();
  // Rotating the phone or loading the font changes the dimensions
  const again = () => placeNames([...root.querySelectorAll<HTMLElement>('.marker')]);
  new ResizeObserver(again).observe($('markers').parentElement!);
  void document.fonts.ready.then(again);
}
