// Ribbon research map (2026-12-21): fields are arcs on a circle; a ribbon joins two fields
// that share physical phenomena, wider when they share more. Hover/focus highlights,
// click pins and opens the panel (phenomena, papers, projects). Plain SVG, themed by CSS.
import { fields as fieldsData, phenomena as phenData, themes as themesData } from '../data/phenomena.json';
import { funded, independent } from '../data/projects.json';
import { publications } from '../data/content';

type Field = { id: string; label: string; description: string };
type Phen = { id: string; label: string; description: string; fields: string[]; papers?: string[]; projects?: string[] };
type Theme = { id: string; label: string; description: string; fields: string[]; phenomena: string[]; projects: string[] };
type Pair = { a: string; b: string; shared: Phen[]; el?: SVGPathElement; mid?: SVGPathElement };
type Sel = { k: 'field'; id: string } | { k: 'pair'; key: string } | { k: 'theme'; id: string } | null;
type Pj = { id: string; acronym?: string; title?: string; tagline?: string };

const fields = fieldsData as Field[];
const phens = phenData as Phen[];
const themes = themesData as Theme[];
const fieldById = new Map(fields.map((f) => [f.id, f]));
const projectById = new Map<string, Pj>([...(funded as Pj[]), ...(independent as Pj[])].map((p) => [p.id, p]));
const pubs = publications.filter((p) => !/abstract/i.test(p.journal));

const pairs: Pair[] = [];
fields.forEach((a, i) => fields.slice(i + 1).forEach((b) => {
  const shared = phens.filter((p) => p.fields.includes(a.id) && p.fields.includes(b.id));
  if (shared.length) pairs.push({ a: a.id, b: b.id, shared });
}));
const pairKey = (p: Pair) => `${p.a}~${p.b}`;
const pairsOf = (id: string) => pairs.filter((p) => p.a === id || p.b === id);
const other = (p: Pair, id: string) => (p.a === id ? p.b : p.a);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const papersFor = (ph: Phen) => (ph.papers ?? []).map((frag) => pubs.find((p) => p.title.toLowerCase().includes(frag.toLowerCase()))).filter((p): p is (typeof pubs)[number] => !!p);
function paperLi(p: (typeof pubs)[number]) {
  const t = p.doi ? `<a href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a>` : esc(p.title);
  const st = p.status && p.status !== 'Accepted' ? ` · ${esc(p.status)}` : '';
  return `<li>${t}<span class="rb-meta">${esc(p.journal)} · ${esc(p.year)}${st}</span></li>`;
}
function projectsHTML(ids: string[]) {
  const items = [...new Set(ids)].map((id) => projectById.get(id)).filter((p): p is Pj => !!p);
  return items.length ? `<p class="rb-sub">Projects</p><ul class="rb-list">${items.map((p) => `<li><a href="/projects/">${esc(p.acronym ?? p.title ?? p.id)}</a>${p.tagline ? `<span class="rb-meta">${esc(p.tagline)}</span>` : ''}</li>`).join('')}</ul>` : '';
}
function phenHTML(ph: Phen, only?: string[]) {
  const ps = papersFor(ph).filter((p) => !only || p.mapFields?.some((f) => only.includes(f)));
  return `<li><b>${esc(ph.label)}</b><span class="rb-meta">${esc(ph.description)}</span>${ps.length ? `<ul class="rb-papers">${ps.map(paperLi).join('')}</ul>` : ''}</li>`;
}

export function initRibbons(root: HTMLElement) {
  const holder = root.querySelector<HTMLElement>('.rb-svg')!;
  const panel = root.querySelector<HTMLElement>('.rb-panel')!;
  const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-theme-id]')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  const mk = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, String(attrs[k]));
    parent.appendChild(e);
    return e;
  };

  let hover: Sel = null, pinned: Sel = null;
  let arcEls = new Map<string, SVGGElement>();
  let dots: { mid: SVGPathElement; len: number; c: SVGCircleElement; ph: number; back: boolean }[] = [];
  let dotsG: SVGGElement;
  let raf = 0;

  function render() {
    const narrow = holder.clientWidth < 560;
    const W = narrow ? 420 : 720, H = narrow ? 420 : 540, cx = W / 2, cy = H / 2;
    const R = narrow ? 112 : 190, T = narrow ? 6 : 7, GAP = 0.07;
    holder.innerHTML = '';
    const svg = mk('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Research fields joined by shared physical phenomena' }, holder);
    const ribG = mk('g', {}, svg);
    dotsG = mk('g', { 'aria-hidden': 'true' }, svg);
    const arcG = mk('g', {}, svg);

    const tot = new Map(fields.map((f) => [f.id, pairsOf(f.id).reduce((n, p) => n + p.shared.length, 0)]));
    const sum = [...tot.values()].reduce((a, b) => a + b, 0);
    const unit = (2 * Math.PI - GAP * fields.length) / sum;
    const arc = new Map<string, [number, number]>();
    let a0 = -Math.PI / 2 - (tot.get(fields[0].id)! * unit) / 2;
    for (const f of fields) { const w = tot.get(f.id)! * unit; arc.set(f.id, [a0, a0 + w]); a0 += w + GAP; }
    // partner slots inside each arc, in circle order so ribbons do not twist
    const slot = new Map<string, [number, number]>();
    fields.forEach((f, i) => {
      let c = arc.get(f.id)![0];
      [...fields.slice(i + 1), ...fields.slice(0, i)].reverse().forEach((o) => {
        const p = pairs.find((q) => (q.a === f.id && q.b === o.id) || (q.b === f.id && q.a === o.id));
        if (!p) return;
        const w = p.shared.length * unit;
        slot.set(`${f.id}>${o.id}`, [c, c + w]); c += w;
      });
    });
    const pt = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;

    for (const p of pairs) {
      const [s1, e1] = slot.get(`${p.a}>${p.b}`)!, [s2, e2] = slot.get(`${p.b}>${p.a}`)!;
      const label = `${fieldById.get(p.a)!.label} and ${fieldById.get(p.b)!.label}: ${p.shared.map((s) => s.label).join(', ')}`;
      p.el = mk('path', { d: `M${pt(R, s1)} A${R},${R} 0 0 1 ${pt(R, e1)} Q${cx},${cy} ${pt(R, s2)} A${R},${R} 0 0 1 ${pt(R, e2)} Q${cx},${cy} ${pt(R, s1)}Z`, class: 'rb-rib', tabindex: 0, role: 'button', 'aria-label': label }, ribG);
      const m1 = (s1 + e1) / 2, m2 = (s2 + e2) / 2;
      p.mid = mk('path', { d: `M${pt(R, m1)} Q${cx},${cy} ${pt(R, m2)}`, fill: 'none', stroke: 'none' }, dotsG);
      bind(p.el, { k: 'pair', key: pairKey(p) });
    }

    arcEls = new Map();
    for (const f of fields) {
      const [as, ae] = arc.get(f.id)!, big = ae - as > Math.PI ? 1 : 0, r1 = R + 3, r2 = R + 3 + T;
      const g = mk('g', { class: 'rb-field', tabindex: 0, role: 'button', 'aria-label': `${f.label}: ${pairsOf(f.id).length} connected fields` }, arcG);
      mk('path', { d: `M${pt(r1, as)} A${r1},${r1} 0 ${big} 1 ${pt(r1, ae)} L${pt(r2, ae)} A${r2},${r2} 0 ${big} 0 ${pt(r2, as)}Z`, class: 'rb-arc' }, g);
      const m = (as + ae) / 2, c = Math.cos(m), s = Math.sin(m);
      const anchor = Math.abs(c) < 0.3 ? 'middle' : c > 0 ? 'start' : 'end';
      const words = narrow && f.label.includes(' ') ? [f.label.slice(0, f.label.indexOf(' ')), f.label.slice(f.label.indexOf(' ') + 1)] : [f.label];
      const lr = r2 + (narrow ? 12 : 16);
      const x = cx + lr * c, y = cy + lr * s + (s > 0.3 ? 12 : s < -0.3 ? -4 - (words.length - 1) * 14 : 4 - (words.length - 1) * 7);
      const t = mk('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, class: 'rb-lab' }, g);
      words.forEach((w, i) => { const sp = mk('tspan', { x: x.toFixed(1), dy: i ? 15 : 0 }, t); sp.textContent = w; });
      arcEls.set(f.id, g);
      bind(g, { k: 'field', id: f.id });
    }
    apply();
  }

  function bind(el: Element, sel: Sel) {
    el.addEventListener('mouseenter', () => { hover = sel; apply(); });
    el.addEventListener('mouseleave', () => { hover = null; apply(); });
    el.addEventListener('focus', () => { hover = sel; apply(); });
    el.addEventListener('blur', () => { hover = null; apply(); });
    const pick = (e: Event) => { e.stopPropagation(); toggle(sel); };
    el.addEventListener('click', pick);
    el.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(e); } });
  }
  const same = (a: Sel, b: Sel) => JSON.stringify(a) === JSON.stringify(b);
  function toggle(sel: Sel) { pinned = sel && same(sel, pinned) ? null : sel; apply(); }

  function focusSets(sel: Sel) {
    if (!sel) return null;
    if (sel.k === 'pair') { const p = pairs.find((q) => pairKey(q) === sel.key)!; return { pairs: [p], fields: new Set([p.a, p.b]) }; }
    if (sel.k === 'field') { const ps = pairsOf(sel.id); return { pairs: ps, fields: new Set([sel.id, ...ps.map((p) => other(p, sel.id))]) }; }
    const t = themes.find((x) => x.id === sel.id)!;
    const ps = pairs.filter((p) => p.shared.some((s) => t.phenomena.includes(s.id)));
    return { pairs: ps, fields: new Set([...t.fields, ...ps.flatMap((p) => [p.a, p.b])]) };
  }

  function apply() {
    const sel = hover ?? pinned;
    const f = focusSets(sel);
    for (const p of pairs) {
      const on = !!f && f.pairs.includes(p);
      p.el!.classList.toggle('is-on', on);
      p.el!.classList.toggle('is-off', !!f && !on);
    }
    for (const [id, g] of arcEls) {
      g.classList.toggle('is-on', !!sel && sel.k === 'field' && sel.id === id);
      g.classList.toggle('is-off', !!f && !f.fields.has(id));
    }
    chips.forEach((c) => c.setAttribute('aria-pressed', String(pinned?.k === 'theme' && pinned.id === c.dataset.themeId)));
    root.classList.toggle('has-pin', !!pinned);
    // signals along the highlighted ribbons
    dots.forEach((d) => d.c.remove());
    dots = [];
    if (f && !reduce.matches) f.pairs.forEach((p, i) => {
      const n = Math.min(4, p.shared.length + 1), len = p.mid!.getTotalLength();
      for (let q = 0; q < n; q++) dots.push({ mid: p.mid!, len, ph: q / n + i * 0.17, back: q % 2 === 1, c: mk('circle', { r: 2.6, class: 'rb-dot' }, dotsG) });
    });
    if (dots.length && !raf) raf = requestAnimationFrame(tick);
    panel.innerHTML = panelHTML(sel);
  }

  const t0 = performance.now();
  function tick(now: number) {
    raf = 0;
    if (!dots.length) return;
    const t = (now - t0) / 1000;
    for (const d of dots) {
      const u = (t * 0.3 + d.ph) % 1;
      const q = d.mid.getPointAtLength((d.back ? 1 - u : u) * d.len);
      d.c.setAttribute('cx', q.x.toFixed(1));
      d.c.setAttribute('cy', q.y.toFixed(1));
      d.c.setAttribute('opacity', Math.sin(Math.PI * u).toFixed(2));
    }
    raf = requestAnimationFrame(tick);
  }

  function panelHTML(sel: Sel): string {
    if (!sel) return `<p class="rb-k">How to read it</p><h3>Fields joined by shared physics</h3><p class="rb-desc">Each arc is a research field. A ribbon joins two fields that share physical phenomena; the wider the ribbon, the more they share. Hover to explore, click to pin.</p>`;
    if (sel.k === 'pair') {
      const p = pairs.find((q) => pairKey(q) === sel.key)!;
      return `<p class="rb-k">${p.shared.length} shared ${p.shared.length === 1 ? 'phenomenon' : 'phenomena'}</p><h3>${esc(fieldById.get(p.a)!.label)} ↔ ${esc(fieldById.get(p.b)!.label)}</h3><ul class="rb-list">${p.shared.map((s) => phenHTML(s, [p.a, p.b])).join('')}</ul>${projectsHTML(p.shared.flatMap((s) => s.projects ?? []))}`;
    }
    if (sel.k === 'field') {
      const f = fieldById.get(sel.id)!;
      const ps = pairsOf(f.id).sort((x, y) => y.shared.length - x.shared.length);
      const mine = phens.filter((p) => p.fields.includes(f.id));
      const papers = pubs.filter((p) => p.mapFields?.includes(f.id));
      return `<p class="rb-k">Field</p><h3>${esc(f.label)}</h3><p class="rb-desc">${esc(f.description)}</p>
        <p class="rb-sub">Connected to</p><ul class="rb-list">${ps.map((p) => `<li><button type="button" class="rb-go" data-pair="${esc(pairKey(p))}">${esc(fieldById.get(other(p, f.id))!.label)}</button><span class="rb-meta">${esc(p.shared.map((s) => s.label).join(' · '))}</span></li>`).join('')}</ul>
        ${projectsHTML(mine.flatMap((s) => s.projects ?? []))}
        ${papers.length ? `<p class="rb-sub">Papers</p><ul class="rb-papers">${papers.map(paperLi).join('')}</ul>` : ''}`;
    }
    const t = themes.find((x) => x.id === sel.id)!;
    const ph = phens.filter((p) => t.phenomena.includes(p.id));
    const fl = [...(focusSets(sel)?.fields ?? [])].map((id) => fieldById.get(id)!.label);
    return `<p class="rb-k">Across fields</p><h3>${esc(t.label)}</h3><p class="rb-desc">${esc(t.description)}</p>
      ${fl.length ? `<p class="rb-sub">Where it shows up</p><p class="rb-desc">${esc(fl.join(' · '))}</p>` : ''}
      ${ph.length ? `<ul class="rb-list">${ph.map((x) => phenHTML(x)).join('')}</ul>` : ''}${projectsHTML(t.projects)}`;
  }

  panel.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-pair]');
    if (b) { pinned = { k: 'pair', key: b.dataset.pair! }; hover = null; apply(); }
  });
  chips.forEach((c) => {
    const sel: Sel = { k: 'theme', id: c.dataset.themeId! };
    c.addEventListener('mouseenter', () => { hover = sel; apply(); });
    c.addEventListener('mouseleave', () => { hover = null; apply(); });
    c.addEventListener('click', () => { hover = null; toggle(sel); });
  });
  holder.addEventListener('click', () => { if (pinned) { pinned = null; apply(); } });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pinned) { pinned = null; apply(); } });

  let lastNarrow: boolean | null = null;
  new ResizeObserver(() => { const n = holder.clientWidth < 560; if (n !== lastNarrow) { lastNarrow = n; render(); } }).observe(holder);
}
