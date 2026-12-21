// "Places & Perspectives" (About page): an SVG map of destinations from src/data/places.json.
// Pins are coloured by type and can be filtered; selecting one (pin or list) zooms the map
// to it and shows its photos and text in the card. The base map (Natural Earth land and
// borders) is fetched only when the section comes into view: public/data/places-basemap.json,
// built by tools/make_basemap.py in the same projection used here.
import { places as placesData } from '../data/places.json';

interface Photo { src: string; alt: string }
interface Place {
  id: string; name: string; country: string; lat: number; lng: number;
  type: 'lived' | 'visit' | 'conference' | 'personal';
  when?: string; title?: string; text?: string; photos: Photo[]; missing?: string; draft?: boolean; area?: string; purposes?: string[];
}
const LABEL = { lived: 'Lived & worked', visit: 'Scientific visit', conference: 'Conference', personal: 'Personal travel' } as const;

const NS = 'http://www.w3.org/2000/svg';
const DEV = import.meta.env.DEV; // "to add" notes only on the local preview
const root = document.getElementById('pl-root');
const mapEl = document.getElementById('pl-map');
const card = document.getElementById('pl-card');
const resetBtn = document.getElementById('pl-reset') as HTMLButtonElement | null;

if (root && mapEl && card) init(root, mapEl, card);

function init(root: HTMLElement, mapEl: HTMLElement, card: HTMLElement) {
  root.classList.add('is-live');
  const places = (placesData as Place[]).filter((p) => !p.draft);
  const listHTML = card.innerHTML; // the overview: hint + list (rendered at build time)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const K = Math.cos((42 * Math.PI) / 180); // must match LAT0 in tools/make_basemap.py
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

  // projected position; places sharing a city get a small sideways offset
  const seen = new Map<string, number>();
  const pos = new Map(places.map((p) => {
    const key = `${p.lat.toFixed(2)},${p.lng.toFixed(2)}`;
    const n = seen.get(key) ?? 0;
    seen.set(key, n + 1);
    return [p.id, { x: p.lng * K + n * 0.14, y: -p.lat }];
  }));

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Map of places I have lived, worked and travelled to');
  const landG = document.createElementNS(NS, 'g');
  const pinsG = document.createElementNS(NS, 'g');
  svg.append(landG, pinsG);
  mapEl.prepend(svg);

  // ——— pins ———
  const pins = new Map<string, SVGGElement>();
  for (const p of places) {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', `pl-pin is-${p.type}`);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `${p.name}: ${LABEL[p.type]}`);
    const { x, y } = pos.get(p.id)!;
    g.innerHTML = `<circle class="pl-halo" cx="${x}" cy="${y}"/><circle cx="${x}" cy="${y}"/><text x="${x}" y="${y}">${esc(p.name)}</text>`;
    g.addEventListener('click', () => select(p.id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(p.id); } });
    pinsG.append(g);
    pins.set(p.id, g);
  }

  // ——— view box: fit everything visible, or zoom to one place; animated ———
  let vb = [0, 0, 1, 1];
  let anim = 0;
  const visible = () => places.filter((p) => active.has(p.type));
  // Two views: the Americas sit far west of everything else, so the overview shows one region at a time.
  const isUS = (p: Place) => p.lng < -30;
  let region: 'eu' | 'us' = 'eu';
  const inRegion = () => {
    const v = visible().filter((p) => isUS(p) === (region === 'us'));
    return (v.length ? v : visible()).map((p) => p.id);
  };
  const regionBtns = root.querySelectorAll<HTMLButtonElement>('[data-region]');
  function setRegion(r: 'eu' | 'us') {
    region = r;
    regionBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.region === r)));
  }
  function fit(ids: string[], minW: number): number[] {
    const pts = ids.map((id) => pos.get(id)!);
    if (!pts.length) return vb;
    let x0 = Math.min(...pts.map((p) => p.x)), x1 = Math.max(...pts.map((p) => p.x));
    let y0 = Math.min(...pts.map((p) => p.y)), y1 = Math.max(...pts.map((p) => p.y));
    const aspect = mapEl.clientWidth / Math.max(1, mapEl.clientHeight);
    let w = Math.max(minW, (x1 - x0) * 1.35), h = Math.max((y1 - y0) * 1.35, w / aspect);
    w = Math.max(w, h * aspect);
    return [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h];
  }
  function apply(v: number[]) {
    vb = v;
    svg.setAttribute('viewBox', v.map((n) => n.toFixed(3)).join(' '));
    const r = v[2] / 130, fs = v[2] / 55;
    pins.forEach((g) => {
      const [halo, dot] = g.querySelectorAll('circle');
      halo.setAttribute('r', String(r * 1.9));
      dot.setAttribute('r', String(r));
      const t = g.querySelector('text')!;
      t.setAttribute('font-size', String(fs));
      t.setAttribute('stroke-width', String(fs * 0.3));
      t.setAttribute('dx', String(r * 1.6));
      t.setAttribute('dy', String(fs * 0.35));
    });
  }
  function go(target: number[]) {
    cancelAnimationFrame(anim);
    if (reduce || vb[2] === 1) { apply(target); return; }
    const from = vb.slice(), t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 650), e = 1 - Math.pow(1 - k, 3);
      apply(from.map((f, i) => f + (target[i] - f) * e));
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  const overview = () => go(fit(inRegion(), 6));

  // ——— filters ———
  const active = new Set<Place['type']>(['lived', 'visit', 'conference', 'personal']);
  root.querySelectorAll<HTMLButtonElement>('.pl-chip').forEach((b) => b.addEventListener('click', () => {
    const t = b.dataset.type as Place['type'];
    if (active.has(t) && active.size > 1) active.delete(t); else active.add(t);
    root.querySelectorAll<HTMLButtonElement>('.pl-chip').forEach((c) => c.setAttribute('aria-pressed', String(active.has(c.dataset.type as Place['type']))));
    places.forEach((p) => pins.get(p.id)!.classList.toggle('is-hidden', !active.has(p.type)));
    if (selected && !active.has(places.find((p) => p.id === selected)!.type)) select(null);
    else if (!selected) { renderList(); overview(); }
  }));

  // ——— card ———
  let selected: string | null = null;
  function renderList() {
    card.innerHTML = listHTML;
    card.querySelectorAll<HTMLButtonElement>('[data-place]').forEach((b) => {
      const p = places.find((x) => x.id === b.dataset.place);
      b.closest('li')?.classList.toggle('is-hidden', !p || !active.has(p.type));
      b.addEventListener('click', () => select(b.dataset.place!));
    });
  }
  function renderDetail(p: Place, photo = 0) {
    const vis = visible(), i = vis.findIndex((x) => x.id === p.id);
    const prev = vis[(i - 1 + vis.length) % vis.length], next = vis[(i + 1) % vis.length];
    const ph = p.photos[photo];
    card.innerHTML = `<div class="pl-detail is-${p.type}">
      <button type="button" class="pl-back">← All places</button>
      ${ph ? `<figure class="pl-photo"><img src="${esc(ph.src)}" alt="${esc(ph.alt)}"></figure>` : DEV ? '<div class="pl-nophoto">Photo to add</div>' : ''}
      ${p.photos.length > 1 ? `<div class="pl-thumbs">${p.photos.map((q, k) => `<button type="button" data-k="${k}" aria-label="Photo ${k + 1}: ${esc(q.alt)}" aria-current="${k === photo}"><img src="${esc(q.src)}" alt=""></button>`).join('')}</div>` : ''}
      <p class="pl-meta"><span class="pl-swatch"></span>${LABEL[p.type]}${p.when ? ` · ${esc(p.when)}` : ''}</p>
      <h4>${esc(p.name)}, ${esc(p.country)}</h4>
      ${p.purposes?.length ? `<ul class="pl-purposes" aria-label="Visit purposes">${p.purposes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${p.title || p.text ? `<p>${p.title ? `<strong>${esc(p.title)}.</strong> ` : ''}${esc(p.text ?? '')}</p>` : ''}
      ${DEV && p.missing ? `<p class="pl-todo">To add: ${esc(p.missing)}</p>` : ''}
      <div class="pl-nav"><button type="button" data-go="${prev.id}">← ${esc(prev.name)}</button><button type="button" data-go="${next.id}">${esc(next.name)} →</button></div>
    </div>`;
    card.querySelector('.pl-back')!.addEventListener('click', () => select(null));
    card.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((b) => b.addEventListener('click', () => { renderDetail(p, Number(b.dataset.k)); (card.querySelector(`[data-k="${b.dataset.k}"]`) as HTMLElement | null)?.focus(); }));
    card.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((b) => b.addEventListener('click', () => select(b.dataset.go!)));
  }
  function select(id: string | null) {
    selected = id;
    pins.forEach((g, pid) => g.classList.toggle('is-active', pid === id));
    if (resetBtn) resetBtn.hidden = !id;
    const p = places.find((x) => x.id === id);
    if (p) {
      renderDetail(p);
      setRegion(isUS(p) ? 'us' : 'eu');
      pinsG.append(pins.get(p.id)!); // draw the active pin on top
      go(fit([p.id], 3.2));
    } else {
      renderList();
      overview();
    }
  }
  resetBtn?.addEventListener('click', () => select(null));
  regionBtns.forEach((b) => b.addEventListener('click', () => { setRegion(b.dataset.region as 'eu' | 'us'); select(null); }));
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && selected) select(null); });

  // ——— base map: fetched when the section approaches the viewport ———
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    fetch('/data/places-basemap.json')
      .then((r) => r.json())
      .then((m: { land: string; borders: string }) => {
        landG.innerHTML = `<path class="pl-land" d="${m.land}"/><path class="pl-border" d="${m.borders}"/>`;
      })
      .catch(() => { /* pins still work without the base map */ });
  }, { rootMargin: '300px 0px' });
  io.observe(root);

  new ResizeObserver(() => { if (selected) apply(fit([selected], 3.2)); else apply(fit(inRegion(), 6)); }).observe(mapEl);
  renderList();
  apply(fit(inRegion(), 6));
}
