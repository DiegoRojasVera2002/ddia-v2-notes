'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Diagram } from './diagram.jsx';
import { CHAPTERS, PARTS, PARTS_EN, chapterIn } from './content/index.js';
import { LangProvider, useLang } from './i18n.jsx';
import { AuthProvider, useAuth, scoreOf, saveScore } from './auth.jsx';
import { authEnabled } from './lib/supabase.js';
import { NotebookProvider, Editable, Note, NotebookFab, noteCount } from './notebook.jsx';
import { ThemeSwitch, useTheme } from './theme.jsx';
import { FeedbackModal, FeedbackTrigger } from './Feedback.jsx';

const Board = dynamic(() => { window.EXCALIDRAW_ASSET_PATH = '/excal/'; return import('./Board.jsx'); }, { ssr: false, loading: () => <div className="loading">…</div> });
const href = (n) => `/capitulo/${n}`;
function useMounted() { const [m, setM] = useState(false); useEffect(() => setM(true), []); return m; }

export function LangSwitch() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="lang" role="group" aria-label={t.langName}>
      <button className={lang === 'es' ? 'on' : ''} onClick={() => setLang('es')}>ES</button>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
    </div>
  );
}

function AuthButton() {
  const { user, ready, signIn, signOut } = useAuth();
  const { t } = useLang();
  if (!authEnabled || !ready) return null;
  if (!user) return <button className="btn small gbtn" onClick={signIn}><span className="g">G</span> {t.signIn}</button>;
  const name = user.user_metadata?.full_name || user.email || '';
  const pic = user.user_metadata?.avatar_url;
  return (
    <div className="who" title={user.email}>
      {pic ? <img src={pic} alt="" referrerPolicy="no-referrer" /> : <span className="av">{name.slice(0, 1).toUpperCase()}</span>}
      <span className="nm">{name.split(' ')[0]}</span>
      <button className="btn small" onClick={signOut}>{t.signOut}</button>
    </div>
  );
}

function Topbar({ cur }) {
  const { lang, t } = useLang();
  useAuth();
  const parts = lang === 'en' ? PARTS_EN : PARTS;
  const [open, setOpen] = useState(false);
  const m = useMounted();
  const [mini, setMini] = useState(false);
  useEffect(() => { setMini(localStorage.getItem('ddia-side-mini') === '1'); }, []);
  useEffect(() => { document.body.classList.toggle('side-mini', mini); }, [mini]);
  // El menú se vuelve a montar en cada página: guarda y restaura su scroll,
  // y se asegura de que el capítulo actual quede a la vista.
  useEffect(() => { setOpen(false); }, [cur]);
  const sideRef = useRef(null);
  useEffect(() => {
    const el = sideRef.current; if (!el) return;
    const saved = Number(sessionStorage.getItem('ddia-side-scroll'));
    if (saved) el.scrollTop = saved;
    const on = el.querySelector('.side-item.on');
    if (on) {
      const top = on.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop, bottom = top + on.offsetHeight;
      if (top < el.scrollTop + 8 || bottom > el.scrollTop + el.clientHeight - 8) el.scrollTop = Math.max(0, top - el.clientHeight / 2 + on.offsetHeight / 2);
    }
    const save = () => sessionStorage.setItem('ddia-side-scroll', String(el.scrollTop));
    el.addEventListener('scroll', save, { passive: true });
    return () => el.removeEventListener('scroll', save);
  }, [cur]);
  const toggle = () => { const v = !mini; setMini(v); localStorage.setItem('ddia-side-mini', v ? '1' : '0'); };
  return (
    <>
      <header className="topbar">
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label={t.chapters}>☰</button>
        <Link className="logo" href="/">✏️ <b>ddia-v2-notes</b></Link>
        <div className="tb-right">
          {cur ? <span className="cur">{t.chap} {cur}</span> : null}
          <AuthButton />
          <ThemeSwitch />
          <LangSwitch />
        </div>
      </header>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside ref={sideRef} className={'side' + (open ? ' open' : '')}>
        <div className="side-top">
          <Link className={'side-home' + (!cur ? ' on' : '')} href="/" title={t.home}>🏠<span className="lbl"> {t.home}</span></Link>
          <button className="side-toggle" onClick={toggle} title={mini ? t.expand : t.collapse} aria-label={t.toggleAria}>{mini ? '»' : '«'}</button>
        </div>
        {parts.map((p, pi) => (
          <div key={pi} className="side-part">
            <div className="side-title" title={t.partShort[pi]}><span className="lbl">{t.partShort[pi]}</span><span className="dots">{pi + 1 === 1 ? 'I' : pi + 1 === 2 ? 'II' : 'III'}</span></div>
            {CHAPTERS.filter(c => c.part === pi).map(c => (
              <Link key={c.n} href={href(c.n)} className={'side-item c-' + c.c + (c.n === cur ? ' on' : '')} title={t.short[c.n - 1]}>
                <span className="sn">{c.n}</span>
                <span className="st">{t.short[c.n - 1]}</span>
                {m && scoreOf(c.n)?.best >= 4 && <span className="ck">✓</span>}
              </Link>
            ))}
          </div>
        ))}
        <div className="side-foot"><FeedbackTrigger className="side-fb" /></div>
      </aside>
      <FeedbackModal />
    </>
  );
}

function Home() {
  const { lang, t } = useLang();
  useAuth();
  const parts = lang === 'en' ? PARTS_EN : PARTS;
  const m = useMounted();
  const done = m ? CHAPTERS.filter(c => scoreOf(c.n)?.best >= 4).length : 0;
  return (
    <>
      <main className="wrap">
        <section className="home-hero min">
          <div className="kicker">Martin Kleppmann & Chris Riccomini</div>
          <h1>Designing <mark>Data-Intensive</mark> Applications</h1>
          <p className="sub">{t.heroSub((x) => <u>{x}</u>)}</p>
          <div className="dots">{CHAPTERS.map(c0 => <i key={c0.n} className={'c-' + c0.c + (m && scoreOf(c0.n)?.best >= 4 ? ' on' : '')} />)}<span>{t.mastered(done)}</span></div>
        </section>
        {parts.map((p, pi) => (
          <section key={pi} className={'part min c-' + ['b', 'p', 'g'][pi]}>
            <h2><span className="ppill">{['I', 'II', 'III'][pi]}</span>{p.name.replace(/^(Parte|Part) [IVX]+ · /, '')}</h2><p className="muted">{p.desc}</p>
            <div className="tiles">
              {CHAPTERS.filter(c0 => c0.part === pi).map(c0 => {
                const c = chapterIn(c0, lang);
                const s = m ? scoreOf(c.n) : null;
                return (
                  <Link key={c.n} href={href(c.n)} className={'tile c-' + c.c}>
                    <span className="tn">{c.n}</span>
                    <span className="tt"><b>{c.title}</b><small>{c.tagline}</small></span>
                    {m && noteCount(c.n) > 0 ? <span className="tnotes" title={t.nbMine}>📝 {noteCount(c.n)}</span> : null}
                    {s ? <span className={'ts' + (s.best >= 4 ? ' ok' : '')}>{s.best >= 4 ? '✓ ' : ''}{t.quizBadge(s.best)}</span> : null}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
        <footer className="foot">{t.foot}<div className="foot-fb"><FeedbackTrigger className="btn small" /></div></footer>
      </main>
    </>
  );
}

function Quiz({ n, items }) {
  const { t } = useLang();
  const { user } = useAuth();
  const [ans, setAns] = useState({});
  const done = Object.keys(ans).length === items.length;
  const score = items.filter((q, i) => ans[i] === q.a).length;
  useEffect(() => {
    if (done) { const prev = scoreOf(n)?.best || 0; saveScore(user, n, Math.max(prev, score), score); }
  }, [done]);
  return (
    <div className="quiz">
      {items.map((q, i) => (
        <div key={i} className="card q">
          <div className="qn">{t.question} {i + 1}</div>
          <h4>{q.q}</h4>
          <div className="opts">
            {q.o.map((o, j) => {
              const sel = ans[i] !== undefined; const cls = sel ? (j === q.a ? 'right' : ans[i] === j ? 'wrong' : 'dim') : '';
              return <button key={j} className={'opt ' + cls} disabled={sel} onClick={() => setAns({ ...ans, [i]: j })}><span className="ltr">{'ABCD'[j]}</span>{o}</button>;
            })}
          </div>
          {ans[i] !== undefined && <div className={'why ' + (ans[i] === q.a ? 'ok' : 'no')}><b>{ans[i] === q.a ? t.right : t.wrong}</b>{q.why}</div>}
        </div>
      ))}
      {done && (
        <div className="card result">
          <div className="big">{score}/{items.length}</div>
          <p>{score === items.length ? t.perfect : score >= 4 ? t.good : t.retryMsg}</p>
          <button className="btn" onClick={() => setAns({})}>{t.retry}</button>
        </div>
      )}
    </div>
  );
}

const SHAPES = [['db', '🗄️', 'g'], ['server', '🖥️', 'b'], ['cache', '⚡', 'o'], ['queue', '📨', 't'], ['lb', '🔀', 'y'], ['user', '👤', 'k']];

function Design({ c }) {
  const { lang, t } = useLang();
  const { theme } = useTheme();
  const { user } = useAuth();
  const d = c.design; const [open, setOpen] = useState(false); const [hint, setHint] = useState(0); const [sol, setSol] = useState(false); const [full, setFull] = useState(false);
  const ref = useRef(); const api = useRef(); const shell = useRef(); const [seen, setSeen] = useState(false); const [active, setActive] = useState(false); const [pick, setPick] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '400px' }); io.observe(ref.current); return () => io.disconnect(); }, []);
  useEffect(() => { if (!active) return; const out = (e) => { if (shell.current && !shell.current.contains(e.target)) setActive(false); }; document.addEventListener('pointerdown', out); return () => document.removeEventListener('pointerdown', out); }, [active]);
  useEffect(() => { document.body.style.overflow = full ? 'hidden' : ''; const k = (e) => e.key === 'Escape' && setFull(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [full]);
  return (
    <div ref={ref}>
      <div className="card brief">
        <h3>{d.title}</h3>
        <Editable as="p" k="db" text={d.brief} />
        <div className="two">
          <div><h5>{t.requirements}</h5><ul>{d.reqs.map((r, i) => <li key={i}>{r}</li>)}</ul></div>
          <div><h5>{t.hints} {hint > 0 && <small>({hint}/{d.hints.length})</small>}</h5>
            <ul>{d.hints.slice(0, hint).map((r, i) => <li key={i}>{r}</li>)}</ul>
            {hint < d.hints.length && <button className="btn small" onClick={() => setHint(hint + 1)}>{t.hintBtn}</button>}
          </div>
        </div>
      </div>
      <Note k="design" />
      <div ref={shell} className={'board-shell' + (full ? ' full' : '')}>
        <div className="board-bar">
          <span className="bt">🖍️<span className="bt-txt"> {t.board.replace('🖍️ ', '')}{active ? t.active : ''}</span></span>
          <span className="sp" />
          <span className="shapes" title={t.shapesHint}>
            {SHAPES.map(([k, e]) => (
              <button key={k} className="btn small" onClick={() => { setActive(true); api.current?.insertShape?.(k); }} title={t.shapeNames[k]}>{e} {t.shapeNames[k]}</button>
            ))}
          </span>
          <button className="btn small fig-btn" onClick={() => setPick(true)}>＋ {t.figures}</button>
          <button className="btn small ib" onClick={() => api.current?.resetScene()} title={t.clear}>🧹<span className="ib-txt"> {t.clear}</span></button>
          <button className="btn small ib" onClick={() => setFull(!full)} title={full ? t.exitFull : t.full}>{full ? '✕' : '⤢'}<span className="ib-txt"> {full ? t.exitFull : t.full}</span></button>
        </div>
        {pick && (
          <div className="sheet-bg" onClick={() => setPick(false)}>
            <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={t.figures}>
              <div className="sheet-grab" />
              <div className="sheet-head"><b>{t.insertFig}</b><button className="sheet-x" onClick={() => setPick(false)} aria-label="✕">✕</button></div>
              <div className="sheet-grid">
                {SHAPES.map(([k, e, col]) => (
                  <button key={k} className={'sheet-tile c-' + col} onClick={() => { setActive(true); api.current?.insertShape?.(k); setPick(false); }}>
                    <span className="st-e">{e}</span><span className="st-n">{t.shapeNames[k]}</span>
                  </button>
                ))}
              </div>
              <p className="sheet-note">{t.figNote}</p>
            </div>
          </div>
        )}
        <div className="board">{!active && !full && <div className="veil" onClick={() => setActive(true)}><span>{t.veil}</span></div>}{seen ? <Board id={c.n} title={d.title} titles={{ es: CHAPTERS[c.n - 1].design.title, en: chapterIn(CHAPTERS[c.n - 1], 'en').design.title }} apiRef={api} lang={lang} user={user} theme={theme || 'light'} /> : <div className="loading">{t.boardIdle}</div>}</div>
      </div>
      <div className="sol">
        <button className="btn" onClick={() => setSol(!sol)}>{sol ? t.hideSol : t.showSol} {sol ? '' : t.tryFirst}</button>
        {sol && <div className="card solution"><Diagram spec={d.sol.d} caption={t.solCap} /><ul>{d.sol.text.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
      </div>
    </div>
  );
}

function Chapter({ c: c0 }) {
  const { lang, t } = useLang();
  const c = chapterIn(c0, lang);
  const parts = lang === 'en' ? PARTS_EN : PARTS;
  const prev0 = CHAPTERS[c.n - 2], next0 = CHAPTERS[c.n];
  const prev = prev0 && chapterIn(prev0, lang), next = next0 && chapterIn(next0, lang);
  return (
    <>
      <main className={'wrap c-' + c.c}>
        <section className="hero">
          <div className="bignum">{c.n}</div>
          <div>
            <div className="kicker">{parts[c.part].name} · {t.chapterWord} {c.n}</div>
            <h1>{c.title}</h1>
            <p className="sub">{c.tagline}</p>
          </div>
        </section>
        <nav className="jump"><a href="#conceptos">{t.nav[0]}</a><a href="#quiz">{t.nav[1]}</a><a href="#design">{t.nav[2]}</a><a href="#proyecto">{t.nav[3]}</a></nav>

        <section className="tldr card">
          <h3>{t.quick}</h3>
          <ul>{c.takeaways.map((x, i) => <li key={i}><Editable k={'tk' + i} text={x} /></li>)}</ul>
          <Note k="tldr" />
        </section>

        <section id="conceptos">
          <h2 className="squiggle">{t.concepts}</h2>
          {c.concepts.map((k, i) => (
            <article key={i} className={'concept' + (i % 2 ? ' flip' : '')}>
              <div className="ctext">
                <div className="cnum">{i + 1}</div>
                <Editable as="h3" k={'c' + i + 't'} text={k.t} />
                <Editable as="p" k={'c' + i + 'p'} text={k.p} />
                <div className="simple"><b>{t.simple}</b> <Editable k={'c' + i + 's'} text={k.s} /></div>
                <Note k={'c' + i} />
              </div>
              <div className="card cdia"><Diagram spec={k.d} caption={k.cap} /></div>
            </article>
          ))}
        </section>

        <section id="quiz"><h2 className="squiggle">{t.quiz}</h2><Quiz key={c.n + lang} n={c.n} items={c.quiz} /><Note k="quiz" /></section>
        <section id="design"><h2 className="squiggle">{t.design}</h2><Design c={c} /></section>
        <section id="proyecto">
          <h2 className="squiggle">{t.real}</h2>
          <div className="card project">
            <Editable as="h3" k="pt" text={c.project.title} />
            <Editable as="p" k="pp" text={c.project.p} />
            <div className="tags">{c.project.stack.map(s => <span key={s}>{s}</span>)}</div>
          </div>
          <Note k="project" />
        </section>
        <div className="pager">
          {prev ? <Link className="btn" href={href(prev.n)}>← {prev.n}. {prev.title}</Link> : <span />}
          {next ? <Link className="btn solid" href={href(next.n)}>{next.n}. {next.title} →</Link> : <Link className="btn solid" href="/">{t.backHome}</Link>}
        </div>
      </main>
      <NotebookFab />
    </>
  );
}

// Layout compartido: barra superior + menú lateral se montan una sola vez y no se
// vuelven a crear al cambiar de capítulo (así el menú conserva su scroll).
function ShellInner({ children }) {
  const path = usePathname() || '/';
  const { user, ready } = useAuth();
  const router = useRouter();
  const isLogin = path.startsWith('/login');
  const m = path.match(/^\/capitulo\/(\d+)/);
  const cur = m ? Number(m[1]) : 0;
  useEffect(() => { if (!isLogin && authEnabled && ready && !user) router.replace('/login'); }, [isLogin, ready, user, router]);
  if (isLogin) return children;
  const blocked = authEnabled && (!ready || !user);
  return <><Topbar cur={cur} />{blocked ? <div className="login-wait">✏️</div> : children}</>;
}

export function Shell({ children }) {
  return <LangProvider><AuthProvider><ShellInner>{children}</ShellInner></AuthProvider></LangProvider>;
}

export function App({ ch }) {
  return !ch ? <Home /> : <NotebookProvider n={ch}><Chapter c={CHAPTERS[ch - 1]} /></NotebookProvider>;
}
