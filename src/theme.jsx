'use client';
import React, { useEffect, useState } from 'react';

// Se ejecuta antes de pintar (en <head>) para que no parpadee el tema.
export const THEME_BOOT = "try{var t=localStorage.getItem('ddia-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}";

export function useTheme() {
  const [theme, setTheme] = useState(null);
  useEffect(() => {
    const read = () => setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    read();
    window.addEventListener('ddia-theme', read);
    return () => window.removeEventListener('ddia-theme', read);
  }, []);
  const toggle = () => {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    try { localStorage.setItem('ddia-theme', next); } catch {}
    window.dispatchEvent(new Event('ddia-theme'));
  };
  return { theme, toggle };
}

export function ThemeSwitch() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button type="button" className="theme-btn" onClick={toggle} aria-label={dark ? 'Light mode' : 'Dark mode'} title={dark ? 'Light' : 'Dark'}>
      <span suppressHydrationWarning>{theme == null ? '' : dark ? '☀️' : '🌙'}</span>
    </button>
  );
}
