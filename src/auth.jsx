'use client';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, authEnabled } from './lib/supabase.js';
import { pullAllNotebook } from './notebook.jsx';

const lsGet = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

/* ── progreso del quiz ── */
export const scoreOf = (n) => (typeof window === 'undefined' ? null : lsGet('ddia-quiz-' + n));

export async function saveScore(user, n, best, last) {
  lsSet('ddia-quiz-' + n, { best, last });
  const sb = supabase();
  if (!sb || !user) return;
  await sb.from('quiz_scores').upsert({ user_id: user.id, chapter: n, best, last, updated_at: new Date().toISOString() });
}

/* ── pizarra ── */
export const boardKey = (n) => `ddia-board-${n}`;
export async function pullBoard(user, n) {
  const sb = supabase();
  if (!sb || !user) return null;
  const { data } = await sb.from('boards').select('scene, updated_at').eq('user_id', user.id).eq('chapter', n).maybeSingle();
  return data || null;
}
export async function pushBoard(user, n, scene) {
  const sb = supabase();
  if (!sb || !user) return;
  await sb.from('boards').upsert({ user_id: user.id, chapter: n, scene, updated_at: new Date().toISOString() });
}

/* ── sesión ── */
const Ctx = createContext({ user: null, ready: true, version: 0, signIn: () => {}, signOut: () => {} });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!authEnabled);
  const [version, setVersion] = useState(0);

  // Al iniciar sesión: trae el progreso de la nube y lo mezcla con el del navegador (gana el mejor puntaje).
  const syncScores = useCallback(async (u) => {
    const sb = supabase(); if (!sb || !u) return;
    const { data } = await sb.from('quiz_scores').select('chapter,best,last');
    const remote = new Map((data || []).map(r => [r.chapter, r]));
    const rows = [];
    for (let n = 1; n <= 14; n++) {
      const loc = scoreOf(n), rem = remote.get(n);
      const best = Math.max(loc?.best || 0, rem?.best || 0);
      if (!loc && !rem) continue;
      lsSet('ddia-quiz-' + n, { best, last: rem?.last ?? loc?.last ?? 0 });
      if (best !== (rem?.best ?? -1)) rows.push({ user_id: u.id, chapter: n, best, last: loc?.last ?? rem?.last ?? 0, updated_at: new Date().toISOString() });
    }
    if (rows.length) await sb.from('quiz_scores').upsert(rows);
    await pullAllNotebook(u).catch(() => {});
    setVersion(v => v + 1);
  }, []);

  useEffect(() => {
    const sb = supabase(); if (!sb) return;
    sb.auth.getSession().then(({ data }) => { const u = data.session?.user ?? null; setUser(u); setReady(true); if (u) syncScores(u); });
    const { data: sub } = sb.auth.onAuthStateChange((ev, session) => {
      const u = session?.user ?? null; setUser(u);
      if (ev === 'SIGNED_IN' && u) syncScores(u);
    });
    return () => sub.subscription.unsubscribe();
  }, [syncScores]);

  const signIn = () => supabase()?.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/' } });
  const signOut = async () => { await supabase()?.auth.signOut(); setUser(null); setVersion(v => v + 1); };

  return <Ctx.Provider value={{ user, ready, version, signIn, signOut }}>{children}</Ctx.Provider>;
}
