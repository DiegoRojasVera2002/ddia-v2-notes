'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LangProvider, useLang } from './i18n.jsx';
import { AuthProvider, useAuth } from './auth.jsx';
import { authEnabled } from './lib/supabase.js';
import { LangSwitch } from './App.jsx';
import { ThemeSwitch } from './theme.jsx';

const COPY = {
  es: { title: 'Entra para estudiar', sub: 'Resumen ilustrado, quiz y pizarra de system design de cada capítulo. Tu progreso se guarda en tu cuenta y te sigue a cualquier dispositivo.', go: 'Continuar con Google', f: ['14 capítulos', 'Quiz con progreso', 'Pizarra que se guarda sola'], note: 'Solo usamos tu nombre, correo y foto para identificarte.', off: 'El login no está configurado en este entorno.' },
  en: { title: 'Sign in to study', sub: 'Illustrated summaries, quizzes and a system-design whiteboard for every chapter. Your progress is saved to your account and follows you across devices.', go: 'Continue with Google', f: ['14 chapters', 'Quiz with progress', 'Self-saving whiteboard'], note: 'We only use your name, email and photo to identify you.', off: 'Login is not configured in this environment.' },
};

function Inner() {
  const { lang } = useLang();
  const { user, ready, signIn } = useAuth();
  const router = useRouter();
  const c = COPY[lang] || COPY.en;
  useEffect(() => { if (!authEnabled || user) router.replace('/'); }, [user, router]);
  const colors = ['var(--b)', 'var(--g)', 'var(--y)'];
  return (
    <div className="login-page">
      <div className="login-lang"><ThemeSwitch /><LangSwitch /></div>
      <div className="card login-card">
        <div className="login-logo">✏️ <b>ddia-v2-notes</b></div>
        <h1>{c.title}</h1>
        <p className="login-sub">{c.sub}</p>
        <div className="login-feats">{c.f.map((x, i) => <span key={x} style={{ background: colors[i] }}>{x}</span>)}</div>
        <button className="btn login-go" onClick={signIn} disabled={!ready || !authEnabled}>
          <span className="g">G</span> {c.go}
        </button>
        <p className="login-note">{authEnabled ? c.note : c.off}</p>
      </div>
    </div>
  );
}

export function Login() {
  return <LangProvider><AuthProvider><Inner /></AuthProvider></LangProvider>;
}
