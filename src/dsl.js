export const box = (id, x, y, w, h, text, c = 'w', o = {}) => ({ t: 'box', shape: 'rect', id, x, y, w, h, text, c, ...o });
export const db = (id, x, y, w, h, text, c = 'w', o = {}) => ({ t: 'box', shape: 'db', id, x, y, w, h, text, c, ...o });
export const ell = (id, x, y, w, h, text, c = 'w', o = {}) => ({ t: 'box', shape: 'ell', id, x, y, w, h, text, c, ...o });
export const dia = (id, x, y, w, h, text, c = 'w', o = {}) => ({ t: 'box', shape: 'dia', id, x, y, w, h, text, c, ...o });
export const note = (x, y, w, h, text, o = {}) => ({ t: 'box', shape: 'note', id: o.id, x, y, w, h, text, c: 'y', ...o });
export const arr = (from, to, label, o = {}) => ({ t: 'arr', from, to, label, ...o });
export const txt = (x, y, text, o = {}) => ({ t: 'txt', x, y, text, ...o });
export const D = (w, h, ...items) => ({ w, h, items: items.flat() });

