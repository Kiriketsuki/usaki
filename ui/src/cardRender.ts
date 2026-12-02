import { icon } from './icon';
// Draws a CardView into the card markup of index.html. The rows are a port of
// docs/design/mockup/Card.dc.html.

import { NO_DATA_TEXT } from './centre';
import { CARD_ROW, type AccountRow, type CardView, type PoolBlock, type SeatRow, type WindowRow } from './card';
import { markPoints } from './marks';
import { MOON_DISC } from './moon';

const SVG_NS = 'http://www.w3.org/2000/svg';
/** The opacity of the rows of a stale account, from the mockup. */
const STALE_ROWS = 0.5;

function svg(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function html(tag: string, className: string, text = ''): HTMLElement {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function part<T extends Element>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error('The card markup has no ' + selector + ' element.');
  return el;
}

// The provider mark, the same polygon as the cell mark, in a 12 px box.
const CARD_MARK = 12;

function markNode(a: AccountRow): SVGElement {
  const el = svg('svg', { width: CARD_MARK, height: CARD_MARK, viewBox: '0 0 ' + CARD_MARK + ' ' + CARD_MARK, 'aria-hidden': 'true' });
  el.append(svg('polygon', { points: markPoints(a.provider, CARD_MARK), fill: a.colour }));
  return el;
}

function staleNode(text: string): HTMLElement {
  const el = html('span', 'stale');
  el.append(icon('stale'), document.createTextNode(text));
  return el;
}

function moonNode(w: WindowRow): HTMLElement {
  const box = html('span', 'moon');
  if (!w.moon) return box;
  const el = svg('svg', { width: 12, height: 12, viewBox: '0 0 12 12', role: 'img', 'aria-label': w.moon.label });
  el.append(svg('path', { d: MOON_DISC, fill: '#252836', stroke: '#363a4f', 'stroke-width': 1 }));
  if (w.moon.lit) el.append(svg('path', { d: w.moon.lit, fill: '#e0e2ea' }));
  box.append(el);
  return box;
}

function windowNode(w: WindowRow): HTMLElement {
  const row = html('div', 'win');
  const track = html('div', 'bar');
  const fill = html('div', 'fill');
  fill.style.width = w.bar + '%';
  fill.style.background = w.color;
  track.append(fill);
  const reset = html('span', 'reset' + (w.left === 'ready' ? ' ready' : ''));
  if (w.at) reset.append(icon('reset'));
  reset.append(document.createTextNode(' ' + w.left + ' '), html('span', 'at', w.at));
  row.append(html('span', 'label', w.label), track, html('span', 'pct', w.pct), moonNode(w), reset);
  return row;
}

// The credits row: the label and the balance as the provider gives it.
function creditsNode(text: string): HTMLElement {
  const row = html('div', 'credits');
  row.append(icon('credits'), html('span', 'label', 'credits'), html('span', 'balance', text));
  return row;
}

function accountNode(a: AccountRow): HTMLElement {
  const block = html('div', 'acct');
  block.style.height = a.height + 'px';
  const title = html('div', 'title');
  title.append(markNode(a), html('span', 'name', a.name));
  if (a.tag) {
    const tag = html('span', 'tag', a.tag);
    tag.prepend(icon(a.pool ? 'pool' : a.tag === 'pinned' ? 'pin' : 'auto'));
    title.append(tag);
  }
  title.append(html('span', 'grow'));
  if (a.stale) title.append(staleNode(a.stale));
  const wins = html('div', 'wins');
  wins.style.opacity = a.stale ? String(STALE_ROWS) : '1';
  wins.append(...a.windows.map(windowNode));
  if (a.noData) {
    const message = html('div', 'nodata', NO_DATA_TEXT);
    message.prepend(icon('empty'));
    wins.append(message);
  }
  if (a.credits != null) wins.append(creditsNode(a.credits));
  block.append(title, wins);
  return block;
}

const SEAT_STATE_CLASS = 'state';

function seatNode(s: SeatRow): HTMLElement {
  const row = html('div', 'seat' + (s.dim ? ' dim' : ''));
  const state = html('span', SEAT_STATE_CLASS, s.state);
  state.style.color = s.stateColour;
  const next = html('span', 'next');
  if (s.next) {
    next.append(icon('next'));
    next.setAttribute('aria-label', 'Next seat');
    next.setAttribute('role', 'img');
  }
  row.append(
    next,
    html('span', 'sname', s.name),
    state,
    html('span', 'prio', s.priority),
    html('span', 'sw', '5h ' + s.five.pct + ' ' + s.five.left),
    html('span', 'sw', '7d ' + s.seven.pct + ' ' + s.seven.left),
    html('span', 'live', s.live ?? '')
  );
  return row;
}

function poolNode(a: AccountRow, p: PoolBlock): HTMLElement {
  const block = accountNode(a);
  const wins = part<HTMLElement>(block, '.wins');
  const note = (cls: 'forecast' | 'refill' | 'warn', text: string) => {
    const line = html('div', 'pnote ' + cls, text);
    line.prepend(icon(cls === 'warn' ? 'warning' : cls));
    return line;
  };
  if (p.forecast) wins.append(note('forecast', p.forecast));
  if (p.refill) wins.append(note('refill', p.refill));
  p.warnings.forEach((w) => wins.append(note('warn', w)));
  p.seats.forEach((s) => wins.append(seatNode(s)));
  return block;
}

function emptyNode(): HTMLElement {
  const block = html('div', 'acct empty', 'No account data yet.');
  block.prepend(icon('empty', 16));
  block.style.height = CARD_ROW + 'px';
  return block;
}

export function renderCard(root: HTMLElement, view: CardView): void {
  root.style.width = view.width + 'px';
  root.style.height = view.height + 'px';
  part<HTMLElement>(root, '.updated').textContent = view.updated;
  part<HTMLElement>(root, '.rows').replaceChildren(...(view.rows.length ? view.rows.map((r) => (r.pool ? poolNode(r, r.pool) : accountNode(r))) : [emptyNode()]));
}
