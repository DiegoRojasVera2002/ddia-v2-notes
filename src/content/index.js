import { A } from './a.js';
import { B } from './b.js';
import { C } from './c.js';
import { E } from './e.js';
import { EN_A } from './en-a.js';
import { EN_B } from './en-b.js';
import DICT_EN from './dict.en.json';

export const PARTS = [
  { name: 'Parte I · Fundamentos de los sistemas de datos', desc: 'Cómo se modelan, guardan y codifican los datos en una sola máquina.' },
  { name: 'Parte II · Datos distribuidos', desc: 'Qué pasa cuando los datos viven en muchas máquinas: copias, trozos, transacciones y fallos.' },
  { name: 'Parte III · Datos derivados', desc: 'Cómo combinar sistemas: procesar por lotes, en flujo y hacerlo con responsabilidad.' },
];
export const PARTS_EN = [
  { name: 'Part I · Foundations of Data Systems', desc: 'How data is modeled, stored and encoded on a single machine.' },
  { name: 'Part II · Distributed Data', desc: 'What happens when data lives on many machines: copies, pieces, transactions and failures.' },
  { name: 'Part III · Derived Data', desc: 'How to combine systems: batch, streaming and doing it responsibly.' },
];
export const CHAPTERS = [...A, ...B, ...C, ...E].map((c, i) => ({ ...c, n: i + 1 }));
export const DICT = { en: DICT_EN };

// Devuelve el capítulo en el idioma pedido (los diagramas se traducen al dibujarse, con DICT).
const EN = [...EN_A, ...EN_B];
export function chapterIn(c, lang) {
  if (lang !== 'en') return c;
  const e = EN[c.n - 1];
  if (!e) return c;
  return {
    ...c, title: e.title, tagline: e.tagline, takeaways: e.takeaways,
    concepts: c.concepts.map((k, i) => ({ ...k, ...e.concepts[i] })),
    quiz: c.quiz.map((q, i) => ({ ...q, ...e.quiz[i] })),
    design: { ...c.design, ...e.design, sol: { ...c.design.sol, text: e.design.sol } },
    project: { ...c.project, ...e.project },
  };
}
