'use client';
// Cuaderno personal por capítulo: notas propias ('n:<ancla>') y textos editados ('e:<idioma>:<campo>').
// Se guarda en el navegador al instante y en Supabase (tabla notebook) si hay sesión.
import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { supabase } from './lib/supabase.js';
import { useAuth } from './auth.jsx';
import { useLang } from './i18n.jsx';

const lsKey = (n) => 'ddia-nb-' + n;
export function readLocal(n) {
  try { return JSON.parse(localStorage.getItem(lsKey(n))) || {}; } catch { return {}; }
}
function writeLocal(n, map) {
  try { localStorage.setItem(lsKey(n), JSON.stringify(map)); } catch {}
}
export function noteCount(n) {
  if (typeof window === 'undefined') return 0;
  return Object.entries(readLocal(n)).filter(([k, v]) => k.startsWith('n:') && v && v.b).length;
}

/* Trae todo el cuaderno de la nube al navegador (se llama al iniciar sesión). */
export async function pullAllNotebook(user) {
  const sb = supabase(); if (!sb || !user) return;
  const { data } = await sb.from('notebook').select('chapter,key,body,updated_at');
  if (!data) return;
  const by = {};
  for (const r of data) (by[r.chapter] ||= {})[r.key] = { b: r.body, t: Date.parse(r.updated_at) || 0 };
  for (let n = 1; n <= 14; n++) {
    const local = readLocal(n), remote = by[n] || {};
    const merged = { ...local };
    for (const [k, v] of Object.entries(remote)) if (!local[k] || (local[k].t || 0) <= v.t) merged[k] = v;
    writeLocal(n, merged);
    // lo que solo existe en este navegador se sube
    const up = Object.entries(local).filter(([k, v]) => !remote[k] && v && v.b).map(([k, v]) => ({ user_id: user.id, chapter: n, key: k, body: v.b, updated_at: new Date(v.t || Date.now()).toISOString() }));
    if (up.length) await sb.from('notebook').upsert(up);
  }
}

const Ctx = createContext(null);
export const useNotebook = () => useContext(Ctx);

export function NotebookProvider({ n, children }) {
  const { user } = useAuth();
  const [map, setMap] = useState({});
  const [on, setOn] = useState(false);
  const timers = useRef({});
  useEffect(() => { setMap(readLocal(n)); setOn(false); }, [n]);
  useEffect(() => { document.body.classList.toggle('nb-on', on); return () => document.body.classList.remove('nb-on'); }, [on]);

  const push = useCallback((key, body) => {
    const sb = supabase(); if (!sb || !user) return;
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(() => {
      if (body == null || body === '') sb.from('notebook').delete().eq('user_id', user.id).eq('chapter', n).eq('key', key).then(() => {});
      else sb.from('notebook').upsert({ user_id: user.id, chapter: n, key, body, updated_at: new Date().toISOString() }).then(() => {});
    }, 800);
  }, [user, n]);

  const set = useCallback((key, body) => {
    setMap(prev => {
      const next = { ...prev };
      if (body == null) delete next[key]; else next[key] = { b: body, t: Date.now() };
      writeLocal(n, next);
      return next;
    });
    push(key, body);
  }, [n, push]);

  const get = (key) => (map[key] ? map[key].b : null);
  const notes = Object.keys(map).filter(k => k.startsWith('n:') && map[k].b).length;
  return <Ctx.Provider value={{ on, setOn, get, set, notes }}>{children}</Ctx.Provider>;
}

/* Texto del libro que el usuario puede reescribir con sus palabras. */
export function Editable({ k, text, as: Tag = 'span', className = '' }) {
  const nb = useNotebook(); const { lang, t } = useLang();
  if (!nb) return <Tag className={className}>{text}</Tag>;
  const key = 'e:' + lang + ':' + k;
  const ov = nb.get(key);
  const shown = ov ?? text;
  if (!nb.on) return <Tag className={className + (ov != null ? ' edited-view' : '')} title={ov != null ? t.nbEdited : undefined}>{shown}</Tag>;
  return (
    <>
      <Tag key={key + (ov ?? '')} className={className + ' editable' + (ov != null ? ' edited' : '')} contentEditable suppressContentEditableWarning spellCheck
        onBlur={(e) => { const v = e.currentTarget.innerText.trim(); nb.set(key, !v || v === String(text).trim() ? null : v); }}>{shown}</Tag>
      {ov != null && <button type="button" className="restore" onClick={() => nb.set(key, null)}>↺ {t.nbRestore}</button>}
    </>
  );
}

/* Nota propia (post-it) pegada a una parte del capítulo. */
export function Note({ k }) {
  const nb = useNotebook(); const { t } = useLang();
  const [draft, setDraft] = useState(null);
  if (!nb) return null;
  const key = 'n:' + k;
  const v = nb.get(key);
  if (v == null && draft == null) {
    if (!nb.on) return null;
    return <button type="button" className="note-add" onClick={() => setDraft('')}>＋ {t.nbAdd}</button>;
  }
  const editing = nb.on || draft != null;
  const val = draft ?? v ?? '';
  return (
    <div className={'note' + (editing ? ' editing' : '')}>
      <div className="note-head"><span>📝 {t.nbMine}</span>
        {editing && <button type="button" className="note-del" onClick={() => { setDraft(null); nb.set(key, null); }} title={t.nbDelete}>🗑</button>}
      </div>
      {editing
        ? <textarea autoFocus={draft === ''} value={val} placeholder={t.nbPlaceholder} rows={Math.max(3, val.split('\n').length + 1)}
            onChange={(e) => { setDraft(e.target.value); nb.set(key, e.target.value); }}
            onBlur={(e) => { if (!e.target.value.trim()) nb.set(key, null); setDraft(null); }} />
        : <p>{v}</p>}
    </div>
  );
}

/* Botón flotante para entrar y salir del modo cuaderno. */
export function NotebookFab() {
  const nb = useNotebook(); const { t } = useLang();
  if (!nb) return null;
  return (
    <>
      {nb.on && <div className="nb-banner">✍️ {t.nbBanner}</div>}
      <button type="button" className={'nb-fab' + (nb.on ? ' on' : '')} onClick={() => nb.setOn(!nb.on)}>
        {nb.on ? '✓ ' + t.nbDone : '✍️ ' + t.nbOpen}{!nb.on && nb.notes > 0 ? <span className="nb-count">{nb.notes}</span> : null}
      </button>
    </>
  );
}
