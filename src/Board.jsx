'use client';
import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Excalidraw, convertToExcalidrawElements, restoreElements } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import { pullBoard, pushBoard } from './auth.jsx';

const LABELS = {
  es: { db: 'Base de datos', server: 'Servidor', cache: 'Caché', queue: 'Cola / Broker', lb: 'Balanceador', user: 'Usuario' },
  en: { db: 'Database', server: 'Server', cache: 'Cache', queue: 'Queue / Broker', lb: 'Load balancer', user: 'User' },
};
const INK = '#1e1e1e';
// Figuras "icono": cada una se parece a lo que representa. Se arman con varias piezas que se insertan agrupadas.
function skeleton(kind, x, y, lang) {
  const L = (LABELS[lang] || LABELS.es)[kind];
  const S = { roughness: 1, strokeWidth: 2, fillStyle: 'solid' };
  const rect = (rx, ry, w, h, st, bg, extra = {}) => ({ ...S, type: 'rectangle', x: rx, y: ry, width: w, height: h, strokeColor: st, backgroundColor: bg, roundness: { type: 3 }, ...extra });
  const ell = (ex, ey, w, h, st, bg) => ({ ...S, type: 'ellipse', x: ex, y: ey, width: w, height: h, strokeColor: st, backgroundColor: bg });
  const line = (lx, ly, pts, st, w = 2) => ({ type: 'line', x: lx, y: ly, points: pts, strokeColor: st, strokeWidth: w, roughness: 1 });
  const label = (cx, ly, text) => ({ type: 'text', x: cx - text.length * 5.2, y: ly, text, fontSize: 18, fontFamily: 5, strokeColor: INK });

  if (kind === 'db') {            // cilindro vertical
    const w = 130, h = 140, ry = 22, st = '#2f9e44', bg = '#b2f2bb';
    return [
      ell(x, y + h - 2 * ry, w, 2 * ry, st, bg),
      rect(x, y + ry, w, h - 2 * ry, 'transparent', bg, { roundness: null }),
      line(x, y + ry, [[0, 0], [0, h - 2 * ry]], st), line(x + w, y + ry, [[0, 0], [0, h - 2 * ry]], st),
      ell(x, y, w, 2 * ry, st, '#d3f9d8'),
      label(x + w / 2, y + h + 8, L),
    ];
  }
  if (kind === 'queue') {         // tubo horizontal con mensajes (cuadritos) adentro
    const w = 230, h = 84, rx = 24, st = '#099268', bg = '#96f2d7';
    const sq = (i) => rect(x + 38 + i * 52, y + h / 2 - 17, 34, 34, '#1e1e1e', '#ffffff', { roundness: { type: 3 } });
    return [
      ell(x, y, 2 * rx, h, st, bg),
      rect(x + rx, y, w - 2 * rx, h, 'transparent', bg, { roundness: null }),
      line(x + rx, y, [[0, 0], [w - 2 * rx, 0]], st), line(x + rx, y + h, [[0, 0], [w - 2 * rx, 0]], st),
      ell(x + w - 2 * rx, y, 2 * rx, h, st, '#c3fae8'),
      sq(0), sq(1), sq(2),
      label(x + w / 2, y + h + 10, L),
    ];
  }
  if (kind === 'server') {        // rack con 3 unidades y luces
    const w = 150, u = 40, g = 8, st = '#1971c2', bg = '#a5d8ff';
    const out = [];
    for (let i = 0; i < 3; i++) {
      const uy = y + i * (u + g);
      out.push(rect(x, uy, w, u, st, bg));
      out.push(ell(x + 14, uy + u / 2 - 6, 12, 12, '#2f9e44', '#69db7c'));
      out.push(line(x + 50, uy + 13, [[0, 0], [w - 70, 0]], st), line(x + 50, uy + 27, [[0, 0], [w - 70, 0]], st));
    }
    out.push(label(x + w / 2, y + 3 * (u + g) + 2, L));
    return out;
  }
  if (kind === 'cache') {         // caja con rayo (rápido) y chip
    const w = 140, h = 96, st = '#e8590c', bg = '#ffd8a8';
    const cx = x + w / 2, cy = y + h / 2;
    return [
      rect(x, y, w, h, st, bg),
      line(cx + 4, cy - 34, [[0, 0], [-22, 36], [-4, 36], [-14, 70], [20, 24], [2, 24], [4, 0]], '#c92a2a', 3),
      line(x + 20, y - 12, [[0, 0], [0, 12]], st), line(x + 60, y - 12, [[0, 0], [0, 12]], st), line(x + 100, y - 12, [[0, 0], [0, 12]], st),
      line(x + 20, y + h, [[0, 0], [0, 12]], st), line(x + 60, y + h, [[0, 0], [0, 12]], st), line(x + 100, y + h, [[0, 0], [0, 12]], st),
      label(x + w / 2, y + h + 18, L),
    ];
  }
  if (kind === 'lb') {            // rombo "LB" que reparte a 3 destinos
    const st = '#e67700', bg = '#ffec99';
    const out = [
      { type: 'arrow', x, y: y + 54, points: [[0, 0], [34, 0]], strokeColor: INK, strokeWidth: 2, roughness: 1 },
      { ...S, type: 'diamond', x: x + 38, y: y + 14, width: 96, height: 80, strokeColor: st, backgroundColor: bg, roundness: { type: 2 }, label: { text: 'LB', fontSize: 20, fontFamily: 5, strokeColor: INK } },
    ];
    [0, 1, 2].forEach(i => {
      const ty = y + i * 48;
      out.push({ type: 'arrow', x: x + 134, y: y + 54, points: [[0, 0], [34, ty + 12 - (y + 54)]], strokeColor: INK, strokeWidth: 2, roughness: 1 });
      out.push(rect(x + 172, ty, 34, 24, '#1971c2', '#a5d8ff'));
    });
    out.push(label(x + 100, y + 108, L));
    return out;
  }
  // user
  const st = '#c2255c', bg = '#fcc2d7';
  return [
    ell(x + 30, y, 44, 44, st, bg),
    rect(x, y + 52, 104, 52, st, bg, { roundness: { type: 3 } }),
    label(x + 52, y + 112, L),
  ];
}
function build(kind, x, y, lang) {
  const els = convertToExcalidrawElements(skeleton(kind, x, y, lang));
  const gid = 'grp-' + kind + '-' + Math.random().toString(36).slice(2, 8);
  return els.map(e => ({ ...e, groupIds: [gid, ...(e.groupIds || [])] }));
}
function libraryFor(lang) {
  return ['db', 'server', 'cache', 'queue', 'lb', 'user'].map(k => ({ id: 'ddia-' + k + '-' + lang, status: 'unpublished', created: Date.now(), name: (LABELS[lang] || LABELS.es)[k], elements: build(k, 0, 0, lang) }));
}

const STARTER = { es: 'Tu turno: dibuja la arquitectura', en: 'Your turn: draw the architecture' };
const TIP = { es: 'Tip: pulsa R (caja), A (flecha), T (texto), D (rombo)', en: 'Tip: press R (box), A (arrow), T (text), D (diamond)' };
// Pares de textos conocidos [es, en] que se traducen al cambiar de idioma.
function knownPairs(titles) {
  const p = [[TIP.es, TIP.en], [STARTER.es + '\n' + (titles?.es || ''), STARTER.en + '\n' + (titles?.en || '')]];
  for (const k of Object.keys(LABELS.es)) p.push([LABELS.es[k], LABELS.en[k]]);
  return p;
}
function bounds(els) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const e of els) { x1 = Math.min(x1, e.x); y1 = Math.min(y1, e.y); x2 = Math.max(x2, e.x + (e.width || 0)); y2 = Math.max(y2, e.y + (e.height || 0)); }
  return { x1, y1, x2, y2 };
}
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();

export default function Board({ id, title, titles, apiRef, lang = 'es', user = null, theme = 'light' }) {
  const key = `ddia-board-${id}`;
  const timer = useRef();
  const cloud = useRef();
  const initial = useMemo(() => {
    try { const s = JSON.parse(localStorage.getItem(key)); if (s && s.elements) return { ...s, appState: { ...(s.appState || {}), collaborators: new Map() } }; } catch {}
    return {
      elements: convertToExcalidrawElements([
        { type: 'rectangle', x: 80, y: 110, width: 430, height: 100, backgroundColor: '#ffec99', fillStyle: 'solid', strokeColor: '#e67700', roughness: 1, roundness: { type: 3 },
          label: { text: (lang === 'en' ? STARTER.en : STARTER.es) + '\n' + title, fontSize: 20, fontFamily: 5, strokeColor: '#1e1e1e' } },
        { type: 'text', x: 80, y: 240, text: lang === 'en' ? TIP.en : TIP.es, fontSize: 16, fontFamily: 5, strokeColor: '#868e96' },
      ]),
      appState: { viewBackgroundColor: '#fffdf5' },
    };
  }, [key]);

  const onChange = (els, app, files) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      try {
        const scene = { elements: els.filter(e => !e.isDeleted), appState: { viewBackgroundColor: app.viewBackgroundColor }, files: files || {} };
        localStorage.setItem(key, JSON.stringify({ ...scene, ts: Date.now() }));
        clearTimeout(cloud.current);
        if (user) cloud.current = setTimeout(() => { pushBoard(user, id, scene).catch(() => {}); }, 2500);
      } catch {}
    }, 600);
  };
  // Con sesión: si la nube tiene una pizarra más reciente que la de este navegador, se carga.
  useEffect(() => {
    if (!user) return;
    let off = false;
    (async () => {
      const remote = await pullBoard(user, id).catch(() => null);
      if (off || !remote) return;
      let local = null; try { local = JSON.parse(localStorage.getItem(key)); } catch {}
      const rt = Date.parse(remote.updated_at) || 0;
      if (!local || (local.ts || 0) < rt) {
        const api = apiRef?.current; const sc = remote.scene;
        if (api && sc?.elements) { api.updateScene({ elements: sc.elements }); if (sc.files && Object.keys(sc.files).length) api.addFiles(Object.values(sc.files)); localStorage.setItem(key, JSON.stringify({ ...sc, ts: rt })); }
      }
    })();
    return () => { off = true; clearTimeout(cloud.current); };
  }, [user?.id, id]);
  // Al cambiar de idioma, traduce los textos que puso la plataforma (nota inicial, tip y nombres de figuras).
  const firstLang = useRef(lang);
  const langRef = useRef(lang); langRef.current = lang;
  useEffect(() => {
    if (firstLang.current === lang) return;
    firstLang.current = lang;
    const api = apiRef?.current; if (!api) return;
    const from = lang === 'en' ? 0 : 1, to = 1 - from;
    const map = new Map(knownPairs(titles).map(p => [norm(p[from]), p[to]]));
    let changed = false;
    const els = api.getSceneElements().map(e => {
      if (e.type !== 'text') return e;
      const nt = map.get(norm(e.originalText ?? e.text));
      if (!nt) return e;
      changed = true;
      return { ...e, text: nt, originalText: nt, version: e.version + 1, versionNonce: Math.floor(Math.random() * 2 ** 31) };
    });
    if (changed) {
      const before = new Map(api.getSceneElements().map(e => [e.id, e]));
      const fixed = restoreElements(els, null, { refreshDimensions: true, repairBindings: true }).map(e => {
        const o = before.get(e.id);
        // los textos sueltos (nombres bajo las figuras) se mantienen centrados
        if (e.type === 'text' && !e.containerId && o && o.width !== e.width) return { ...e, x: o.x + (o.width - e.width) / 2 };
        return e;
      });
      api.updateScene({ elements: fixed });
    }
    try { api.updateLibrary({ libraryItems: (cur) => [...libraryFor(lang), ...(cur || []).filter(it => !String(it.id).startsWith('ddia-'))], merge: false }); } catch {}
  }, [lang]);
  const wrap = useRef(null);
  const hover = useRef(false);
  // La barra espaciadora = mover el lienzo (mano). Evita que además haga scroll de la página.
  useEffect(() => {
    const h = (e) => {
      if (e.code !== 'Space' && e.key !== ' ') return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const w = wrap.current;
      if (w && (hover.current || w.contains(document.activeElement))) e.preventDefault();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  return (
    <div ref={wrap} style={{ width: '100%', height: '100%' }} onMouseEnter={() => { hover.current = true; }} onMouseLeave={() => { hover.current = false; }}>
    <Excalidraw excalidrawAPI={(api) => {
      if (!apiRef) return;
      api.insertShape = (kind) => {
        const L = langRef.current;
        const scene = api.getSceneElements().filter(e => !e.isDeleted);
        const st = api.getAppState(); const z = st.zoom.value;
        const viewL = -st.scrollX, viewT = -st.scrollY, viewW = st.width / z;
        const pb = bounds(build(kind, 0, 0, L)); const w = pb.x2 - pb.x1;
        const last = api._last && scene.some(e => e.id === api._last.id) ? api._last : null;
        let x, y;
        if (last && last.right + 50 + w <= Math.max(viewL + viewW - 20, last.right + 50 + w)) {
          // a la derecha de la última figura insertada, mientras quepa en la vista
          if (last.right + 50 + w <= viewL + viewW - 20) { x = last.right + 50; y = last.top; }
        }
        if (x === undefined) {
          // fila nueva, debajo de todo lo que ya hay: nunca se enciman
          const b = scene.length ? bounds(scene) : { x1: viewL + 40, y2: viewT };
          x = Math.max(b.x1, viewL + 24); y = b.y2 + 60;
        }
        const els = build(kind, x - pb.x1, y - pb.y1, L);
        api.updateScene({ elements: [...api.getSceneElements(), ...els] });
        api._last = { id: els[0].id, right: x + w, top: y };
        try { api.scrollToContent(els, { animate: true, duration: 300 }); } catch {}
      };
      apiRef.current = api;
      // En pantallas chicas, encuadra el contenido para que no quede cortado.
      if (typeof window !== 'undefined' && wrap.current && wrap.current.clientWidth < 700) setTimeout(() => { try { api.scrollToContent(api.getSceneElements(), { fitToViewport: true, viewportZoomFactor: 0.85 }); } catch {} }, 350);
    }} initialData={{ ...initial, libraryItems: libraryFor(lang) }} onChange={onChange} langCode={lang === 'en' ? 'en' : 'es-ES'} theme={theme} UIOptions={{ canvasActions: { loadScene: true, saveToActiveFile: false } }} />
    </div>
  );
}
