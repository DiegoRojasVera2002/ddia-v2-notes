'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';

export const UI = {
  es: {
    edition: '2ª edición', chapters: 'Capítulos', chap: 'Cap.', chapterWord: 'Capítulo', home: 'Inicio', collapse: 'Reducir barra', expand: 'Expandir barra', toggleAria: 'Reducir o expandir barra',
    short: ['Trade-offs', 'Requisitos no funcionales', 'Modelos de datos', 'Almacenamiento', 'Codificación', 'Replicación', 'Sharding', 'Transacciones', 'Sistemas distribuidos', 'Consistencia y consenso', 'Batch', 'Streaming', 'Filosofía del streaming', 'Hacer lo correcto'],
    partShort: ['I · Fundamentos', 'II · Datos distribuidos', 'III · Datos derivados'],
    heroSub: (u) => <>Los 14 capítulos explicados {u('a mano alzada')}: concepto, dibujito, quiz y un problema de system design para resolver en tu propia pizarra.</>,
    handDrawn: 'a mano alzada',
    mastered: (n) => `${n}/14 capítulos dominados (quiz ≥ 4/5)`, quizBadge: (n) => `Quiz: ${n}/5`, untried: 'Sin intentar', enter: 'entrar →',
    foot: 'Hecho para estudiar sin dormirse. Tus dibujos y puntajes se guardan en tu cuenta.',
    question: 'Pregunta', right: '¡Eso! ', wrong: 'Ojo: ', perfect: '¡Perfecto! Ya puedes explicárselo a alguien más.', good: 'Muy bien, capítulo dominado.', retryMsg: 'Releé los conceptos y vuelve a intentarlo, vas bien.', retry: 'Reintentar',
    requirements: 'Requisitos', hints: 'Pistas', hintBtn: '💡 Dame una pista', board: '🖍️ Tu pizarra (se guarda sola)', active: ' · activa', clear: 'Limpiar', full: 'Pantalla completa', exitFull: 'Salir (Esc)',
    veil: '🖱️ Haz clic para dibujar · mientras tanto el scroll mueve la página', boardLoading: 'Abriendo pizarra…', boardIdle: 'Pizarra',
    showSol: '👀 Ver una solución sugerida', tryFirst: '(intenta primero tú)', hideSol: 'Ocultar', solCap: 'Una posible arquitectura',
    nav: ['1 · Conceptos', '2 · Quiz', '3 · System design', '4 · Proyecto real'], quick: 'Resumen rápido', concepts: 'Conceptos clave', simple: 'En simple:', quiz: 'Cuestionario', design: 'Ejercicio de System Design', real: 'Cómo se usaría en la vida real', backHome: 'Volver al inicio',
    nbOpen: 'Cuaderno', nbDone: 'Listo', nbBanner: 'Modo cuaderno: toca cualquier texto para reescribirlo con tus palabras, o agrega tus notas. Todo se guarda solo.', nbAdd: 'Agregar nota', nbMine: 'Mi nota', nbDelete: 'Borrar nota', nbPlaceholder: 'Escribe aquí con tus palabras…', nbRestore: 'volver al original', nbEdited: 'Editado por ti', figures: 'Figuras', insertFig: 'Insertar figura', figNote: 'Aparece en el centro de la pizarra. Luego puedes moverla y cambiarle el texto.', shapesHint: 'Insertar figuras listas (también en Biblioteca)', shapeNames: { db: 'Base de datos', server: 'Servidor', cache: 'Caché', queue: 'Cola', lb: 'Balanceador', user: 'Usuario' }, signIn: 'Entrar con Google', signOut: 'Salir', yourTurn: 'Tu turno: dibuja la arquitectura', tip: 'Tip: pulsa R (caja), A (flecha), T (texto), D (rombo)', langName: 'Idioma',
  },
  en: {
    edition: '2nd edition', chapters: 'Chapters', chap: 'Ch.', chapterWord: 'Chapter', home: 'Home', collapse: 'Collapse sidebar', expand: 'Expand sidebar', toggleAria: 'Collapse or expand sidebar',
    short: ['Trade-offs', 'Nonfunctional requirements', 'Data models', 'Storage', 'Encoding', 'Replication', 'Sharding', 'Transactions', 'Distributed systems', 'Consistency & consensus', 'Batch', 'Streaming', 'Streaming philosophy', 'Doing the right thing'],
    partShort: ['I · Foundations', 'II · Distributed data', 'III · Derived data'],
    heroSub: (u) => <>All 14 chapters explained {u('hand-drawn')}: concepts, sketches, a quiz and a system design problem to solve on your own whiteboard.</>,
    handDrawn: 'hand-drawn',
    mastered: (n) => `${n}/14 chapters mastered (quiz ≥ 4/5)`, quizBadge: (n) => `Quiz: ${n}/5`, untried: 'Not tried', enter: 'enter →',
    foot: 'Made for studying without falling asleep. Your drawings and scores are saved to your account.',
    question: 'Question', right: 'Yes! ', wrong: 'Careful: ', perfect: 'Perfect! You can now explain it to someone else.', good: 'Great, chapter mastered.', retryMsg: 'Re-read the concepts and try again, you are getting there.', retry: 'Try again',
    requirements: 'Requirements', hints: 'Hints', hintBtn: '💡 Give me a hint', board: '🖍️ Your whiteboard (saves itself)', active: ' · active', clear: 'Clear', full: 'Full screen', exitFull: 'Exit (Esc)',
    veil: '🖱️ Click to draw · until then, scrolling moves the page', boardLoading: 'Opening whiteboard…', boardIdle: 'Whiteboard',
    showSol: '👀 Show a suggested solution', tryFirst: '(try it yourself first)', hideSol: 'Hide', solCap: 'One possible architecture',
    nav: ['1 · Concepts', '2 · Quiz', '3 · System design', '4 · Real-life project'], quick: 'Quick summary', concepts: 'Key concepts', simple: 'In plain words:', quiz: 'Quiz', design: 'System Design Exercise', real: 'How you would use it in real life', backHome: 'Back to home',
    nbOpen: 'Notebook', nbDone: 'Done', nbBanner: 'Notebook mode: tap any text to rewrite it in your own words, or add your notes. Everything saves itself.', nbAdd: 'Add note', nbMine: 'My note', nbDelete: 'Delete note', nbPlaceholder: 'Write here in your own words…', nbRestore: 'back to original', nbEdited: 'Edited by you', figures: 'Shapes', insertFig: 'Insert a shape', figNote: 'It appears in the middle of the board. Then you can move it and edit its text.', shapesHint: 'Insert ready-made shapes (also in Library)', shapeNames: { db: 'Database', server: 'Server', cache: 'Cache', queue: 'Queue', lb: 'Balancer', user: 'User' }, signIn: 'Sign in with Google', signOut: 'Sign out', yourTurn: 'Your turn: draw the architecture', tip: 'Tip: press R (box), A (arrow), T (text), D (diamond)', langName: 'Language',
  },
};

const Ctx = createContext({ lang: 'es', setLang: () => {}, t: UI.es });
export function LangProvider({ children }) {
  const [lang, setLangState] = useState('es');
  useEffect(() => { const l = localStorage.getItem('ddia-lang'); if (l === 'en' || l === 'es') setLangState(l); }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l) => { setLangState(l); try { localStorage.setItem('ddia-lang', l); } catch {} };
  return <Ctx.Provider value={{ lang, setLang, t: UI[lang] }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
