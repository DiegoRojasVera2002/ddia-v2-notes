'use client';
// Feedback: cualquiera con sesión puede enviar una idea, un error o un comentario.
// Se guarda en la tabla public.feedback de Supabase (solo insertar; se lee desde el panel de Supabase).
import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase.js';
import { useAuth } from './auth.jsx';
import { useLang } from './i18n.jsx';

export const openFeedback = () => window.dispatchEvent(new Event('ddia-feedback'));

export function FeedbackTrigger({ className = '' }) {
  const { t } = useLang();
  return <button type="button" className={'fb-trigger ' + className} onClick={openFeedback}>💬<span className="lbl"> {t.fbOpen}</span></button>;
}

const KINDS = [['idea', '💡'], ['bug', '🐞'], ['content', '📖'], ['other', '💬']];
const MOODS = ['😞', '😐', '🙂', '😍'];

export function FeedbackModal() {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState('idea');
  const [mood, setMood] = useState(null);
  const [msg, setMsg] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | done | error

  useEffect(() => {
    const o = () => { setOpen(true); setState('idle'); };
    window.addEventListener('ddia-feedback', o);
    return () => window.removeEventListener('ddia-feedback', o);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open]);
  if (!open) return null;

  const send = async () => {
    if (!msg.trim()) return;
    setState('sending');
    const sb = supabase();
    try {
      if (!sb || !user) throw new Error('no session');
      const { error } = await sb.from('feedback').insert({
        user_id: user.id, email: user.email ?? null, kind, mood: mood == null ? null : mood + 1,
        message: msg.trim().slice(0, 4000), page: window.location.pathname, lang,
      });
      if (error) throw error;
      setState('done'); setMsg(''); setMood(null);
    } catch { setState('error'); }
  };

  return (
    <div className="fb-bg" onClick={() => setOpen(false)}>
      <div className="fb card" role="dialog" aria-label={t.fbTitle} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="sheet-x fb-x" onClick={() => setOpen(false)} aria-label="✕">✕</button>
        {state === 'done' ? (
          <div className="fb-done">
            <div className="fb-big">🎉</div>
            <h3>{t.fbThanks}</h3>
            <p>{t.fbThanksSub}</p>
            <button type="button" className="btn" onClick={() => setOpen(false)}>{t.fbClose}</button>
          </div>
        ) : (
          <>
            <h3>{t.fbTitle}</h3>
            <p className="fb-sub">{t.fbSub}</p>
            <div className="fb-kinds">
              {KINDS.map(([k, e]) => (
                <button type="button" key={k} className={'fb-kind' + (kind === k ? ' on' : '')} onClick={() => setKind(k)}>{e} {t.fbKinds[k]}</button>
              ))}
            </div>
            <textarea className="fb-msg" rows={5} maxLength={4000} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t.fbPlaceholder[kind]} autoFocus />
            <div className="fb-row">
              <span className="fb-mood-l">{t.fbMood}</span>
              <div className="fb-moods">{MOODS.map((m, i) => <button type="button" key={i} className={'fb-mood' + (mood === i ? ' on' : '')} onClick={() => setMood(mood === i ? null : i)}>{m}</button>)}</div>
            </div>
            {state === 'error' && <p className="fb-err">{t.fbError}</p>}
            <div className="fb-actions">
              <button type="button" className="btn solid" disabled={!msg.trim() || state === 'sending'} onClick={send}>{state === 'sending' ? t.fbSending : t.fbSend}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
