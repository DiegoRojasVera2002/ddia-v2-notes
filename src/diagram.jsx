'use client';
import React, { useMemo, useState, useEffect } from 'react';
import rough from 'roughjs/bin/rough';
import { useLang } from './i18n.jsx';
import { DICT } from './content/index.js';

const gen = rough.generator();
export const PAL = {
  b: ['#a5d8ff', '#1971c2'], g: ['#b2f2bb', '#2f9e44'], y: ['#ffec99', '#e67700'],
  r: ['#ffc9c9', '#e03131'], p: ['#d0bfff', '#6741d9'], o: ['#ffd8a8', '#e8590c'],
  t: ['#96f2d7', '#099268'], k: ['#fcc2d7', '#c2255c'], x: ['#e9ecef', '#495057'], w: ['transparent', '#1e1e1e'],
};
const INK = '#1e1e1e';

/* helpers viven en dsl.js */
export { box, db, ell, dia, note, arr, txt, D } from './dsl.js';

/* ---------- geometría ---------- */
function hash(s) { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 9999 + 1; }
function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  return `M${x + r} ${y} L${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} L${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`;
}
function clip(n, tx, ty) {
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2, dx = tx - cx, dy = ty - cy;
  if (!dx && !dy) return [cx, cy];
  const t = Math.min(dx ? (n.w / 2) / Math.abs(dx) : 1e9, dy ? (n.h / 2) / Math.abs(dy) : 1e9);
  const L = Math.hypot(dx, dy), gap = 5;
  return [cx + dx * t + (dx / L) * gap, cy + dy * t + (dy / L) * gap];
}
const pathsOf = (d) => gen.toPaths(d);

function Paths({ d }) {
  return pathsOf(d).map((p, i) => <path key={i} d={p.d} stroke={p.stroke} strokeWidth={p.strokeWidth} fill={p.fill || 'none'} fillOpacity={p.fill && p.fill !== 'none' ? 0.55 : undefined} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={p.strokeLineDash ? p.strokeLineDash.join(' ') : undefined} />);
}

function Label({ text, x, y, s = 16, color = INK, anchor = 'middle', weight, halo, role }) {
  const lines = String(text).split('\n'); const lh = s * 1.22;
  const y0 = y - ((lines.length - 1) * lh) / 2;
  return (
    <text data-role={role || 'text'} x={x} y={y0} textAnchor={anchor} dominantBaseline="central" fontSize={s} fill={color} className={halo ? 'halo' : ''} style={{ fontFamily: 'Excalifont, "Comic Sans MS", cursive', fontWeight: weight }}>
      {lines.map((l, i) => <tspan key={i} x={x} dy={i === 0 ? 0 : lh}>{l}</tspan>)}
    </text>
  );
}

function Box({ n, i }) {
  const [fill, stroke] = PAL[n.c] || PAL.w;
  const seed = hash((n.id || '') + n.x + n.y + i);
  const base = { seed, roughness: 1.1, stroke: n.stroke || stroke, strokeWidth: 2, fill: fill === 'transparent' ? undefined : fill, fillStyle: 'solid' };
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  let shape;
  if (n.shape === 'ell') shape = <Paths d={gen.ellipse(cx, cy, n.w, n.h, base)} />;
  else if (n.shape === 'dia') shape = <Paths d={gen.polygon([[cx, n.y], [n.x + n.w, cy], [cx, n.y + n.h], [n.x, cy]], base)} />;
  else if (n.shape === 'db') {
    const ry = Math.min(14, n.h / 5);
    const body = `M${n.x} ${n.y + ry} L${n.x} ${n.y + n.h - ry} A${n.w / 2} ${ry} 0 0 0 ${n.x + n.w} ${n.y + n.h - ry} L${n.x + n.w} ${n.y + ry}`;
    shape = (<><Paths d={gen.path(body, base)} /><Paths d={gen.ellipse(cx, n.y + ry, n.w, ry * 2, { ...base, fill: fill === 'transparent' ? '#fff' : fill, fillStyle: 'solid', seed: seed + 1 })} /></>);
  } else if (n.shape === 'note') {
    shape = (<g transform={`rotate(${n.rot ?? -1.2} ${cx} ${cy})`}><Paths d={gen.path(rr(n.x, n.y, n.w, n.h, 4), { ...base, fill: '#fff3bf', fillStyle: 'solid', stroke: '#e67700', strokeWidth: 1.6 })} /></g>);
  } else {
    shape = <Paths d={gen.path(rr(n.x, n.y, n.w, n.h, n.r ?? 10), { ...base, ...(n.dashed ? { strokeLineDash: [7, 7] } : {}) })} />;
  }
  const ty = n.shape === 'db' ? cy + 7 : cy;
  let fs = n.s || 16;
  if (n.text) { const mx = Math.max(...String(n.text).split('\n').map(l => l.length)); const avail = n.shape === 'ell' || n.shape === 'dia' ? n.w * 0.72 : n.w - 14; const fit = avail / (mx * 0.5); if (fit < fs) fs = Math.max(10.5, fit); }
  if (n.text) { const nl = String(n.text).split('\n').length; const availH = n.shape === 'db' ? n.h - 2 * Math.min(14, n.h / 5) - 4 : n.h - 8; const fh = availH / (nl * 1.25); if (fh < fs) fs = Math.max(10.5, fh); }
  const ty2 = n.shape === 'db' ? cy + Math.min(14, n.h / 5) / 2 + 2 : cy;
  return (<g data-box={`${n.x},${n.y},${n.w},${n.h}`} data-id={n.id || ''}>{shape}{n.text != null && <Label text={n.text} x={cx} y={ty2} s={fs} role="box" />}</g>);
}

function Arrow({ a, nodes, all, i }) {
  const get = (r) => (Array.isArray(r) ? { x: r[0], y: r[1], w: 0, h: 0, pt: true } : nodes[r]);
  const A = get(a.from), B = get(a.to);
  if (!A || !B) return null;
  const bc = [B.x + B.w / 2, B.y + B.h / 2], ac = [A.x + A.w / 2, A.y + A.h / 2];
  const p1 = A.pt ? [A.x, A.y] : clip(A, bc[0], bc[1]);
  const p2 = B.pt ? [B.x, B.y] : clip(B, ac[0], ac[1]);
  const seed = hash('a' + i + (a.label || ''));
  const opts = { seed, roughness: 0.9, stroke: a.color || INK, strokeWidth: 2, ...(a.dashed ? { strokeLineDash: [8, 7] } : {}) };
  let mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
  const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
  let shaft;
  let endAng = ang, startAng = ang + Math.PI;
  if (a.curve) {
    const nx = -Math.sin(ang) * a.curve, ny = Math.cos(ang) * a.curve;
    const c = [mx + nx, my + ny];
    shaft = <Paths d={gen.curve([p1, c, p2], opts)} />;
    endAng = Math.atan2(p2[1] - c[1], p2[0] - c[0]); startAng = Math.atan2(p1[1] - c[1], p1[0] - c[0]);
    mx = c[0] * 0.5 + (p1[0] + p2[0]) / 4; my = c[1] * 0.5 + (p1[1] + p2[1]) / 4;
  } else shaft = <Paths d={gen.line(p1[0], p1[1], p2[0], p2[1], opts)} />;
  const head = (p, ag) => { const L = 13, s = 0.45; return <Paths d={gen.linearPath([[p[0] - L * Math.cos(ag - s), p[1] - L * Math.sin(ag - s)], p, [p[0] - L * Math.cos(ag + s), p[1] - L * Math.sin(ag + s)]], { ...opts, roughness: 0.5 })} />; };
  // colocación automática de la etiqueta: prueba posiciones y elige la que menos estorba
  let lx = mx, ly = my, anchor = 'middle';
  if (a.label) {
    const ls = String(a.label).split('\n'); const fs = a.s || 14;
    const w = Math.max(...ls.map(l => l.length)) * fs * 0.54 + 4, h = ls.length * fs * 1.25 + 2;
    const samples = []; for (let k = 0; k <= 40; k++) { const t = k / 40; samples.push([p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t]); }
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    let best = null;
    const ts = [0.5, 0.38, 0.62, 0.27, 0.73];
    for (const t of ts) for (const side of [-1, 1]) {
      const bx = p1[0] + (p2[0] - p1[0]) * t + (a.curve ? (-Math.sin(ang) * a.curve * 0.5) : 0), by = p1[1] + (p2[1] - p1[1]) * t + (a.curve ? Math.cos(ang) * a.curve * 0.5 : 0);
      // distancia mínima en la normal para no tocar la línea
      const off = Math.abs(nx) * w / 2 + Math.abs(ny) * h / 2 + 7;
      const cx = bx + nx * off * side + (a.dx || 0), cy = by + ny * off * side + (a.dy || 0);
      const r = { x: cx - w / 2, y: cy - h / 2, w, h };
      let score = 0;
      all.forEach(b => { if (b.pt) return; const ix = Math.min(r.x + r.w, b.x + b.w) - Math.max(r.x, b.x), iy = Math.min(r.y + r.h, b.y + b.h) - Math.max(r.y, b.y); if (ix > 0 && iy > 0) score += ix * iy; });
      score += samples.filter(q => q[0] > r.x - 2 && q[0] < r.x + r.w + 2 && q[1] > r.y - 2 && q[1] < r.y + r.h + 2).length * 40;
      if (r.x < 2 || r.y < 2) score += 500;
      score += Math.abs(t - 0.5) * 30 + (side > 0 ? 1 : 0);
      if (!best || score < best.score) best = { score, cx, cy };
    }
    lx = best.cx; ly = best.cy;
  }
  return (<g data-arrow={`${a.from}>${a.to}`}><g data-shaft="1">{shaft}</g>{!a.nohead && head(p2, endAng)}{a.both && head(p1, startAng + Math.PI)}
    {a.label && <Label text={a.label} x={lx} y={ly} s={a.s || 14} color={a.color || '#343a40'} anchor={anchor} halo role="label" />}</g>);
}

export function Diagram({ spec: spec0, caption }) {
  const { lang } = useLang();
  // Los trazos "a mano" se calculan en el navegador: así el HTML del servidor y el del cliente no pueden diferir.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const spec = useMemo(() => {
    if (lang !== 'en') return spec0;
    const tr = (s) => (s != null && DICT.en[s] !== undefined ? DICT.en[s] : s);
    return { ...spec0, items: spec0.items.map(it => it.t === 'box' ? { ...it, text: tr(it.text) } : it.t === 'arr' ? { ...it, label: tr(it.label) } : it.t === 'txt' ? { ...it, text: tr(it.text) } : it) };
  }, [spec0, lang]);
  const nodes = useMemo(() => { const m = {}; spec.items.forEach(it => { if (it.t === 'box' && it.id) m[it.id] = it; }); return m; }, [spec]);
  const allBoxes = useMemo(() => spec.items.filter(it => it.t === 'box'), [spec]);
  return (
    <figure className="diagram">
      <svg viewBox={`0 0 ${spec.w} ${spec.h}`} role="img" aria-label={caption || 'diagrama'}>
        {ready && spec.items.map((it, i) => it.t === 'box' ? <Box key={i} n={it} i={i} /> : it.t === 'arr' ? <Arrow key={i} a={it} nodes={nodes} all={allBoxes} i={i} /> :
          <Label key={i} text={it.text} x={it.x} y={it.y} s={it.s || 16} color={it.color || INK} anchor={it.a || 'middle'} />)}
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
