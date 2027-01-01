import FejlecbeVagyLebeg from './fejlecHely.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSubject, useSubject } from './subject.jsx';
import { askAI, mdToHtml } from './ai.js';
import { loadLexika, normalize, SUBJECTS, LEVELS } from './data.js';

// A kérdéshez illő szócikkek a Követelményekből – ezekre építve válaszol az MI
async function lexContext(question) {
  try {
    const lex = await loadLexika();
    const nq = normalize(question);
    const words = nq.split(/[^a-z0-9áéíóöőúüű]+/).filter((w) => w.length >= 4);
    const scored = [];
    for (const x of lex) {
      const t = normalize(x.t || '');
      if (!t) continue;
      let s = 0;
      if (t.length >= 3 && nq.includes(t)) s += 10 + t.length / 10;
      for (const w of words) if (t.includes(w)) s += 2;
      // a kiválasztott tantárgy szócikkei előnyt kapnak
      if (s > 0) scored.push([x.s === getSubject() ? s * 1.5 + 1 : s, x]);
    }
    scored.sort((a, b) => b[0] - a[0]);
    return scored.slice(0, 6).map(([, x]) =>
      `• ${x.t}${x.e ? ` – ${x.e}` : ''} (${SUBJECTS[x.s] || x.s}, ${LEVELS[x.l] || x.l}${x.tk ? `, ${x.tk}` : ''}): ${x.x}`).join('\n');
  } catch {
    return '';
  }
}

// a diák szintje (a Tanulás oldalon választott): általános iskola vagy érettségi
function szint() {
  try { return localStorage.getItem('kortar-szint') === 'alt' ? 'alt' : 'erettsegi'; } catch { return 'erettsegi'; }
}

// a forrás fejezetének címe a Tanulás oldalon (alfejezetnél ?al=)
function chapterLink(s) {
  const i = Number(s.chapter_idx);
  if (i >= 1000) return `/tanulas/${s.material_id}/${Math.floor((i - 1000) / 50)}?al=${(i - 1000) % 50}`;
  return `/tanulas/${s.material_id}/${i}`;
}

// a válaszban lévő [1] hivatkozások felső indexként jelennek meg
const withCites = (html) => html.replace(/\[(\d{1,2})\]/g, '<sup class="mentor-cite">$1</sup>');

const STARTERS = {
  tortenelem: [
    'Mi az a hűbériség? Magyarázd el egyszerűen!',
    'Miért szakadt három részre Magyarország?',
  ],
  foldrajz: [
    'Hogyan alakul ki a monszun?',
    'Mi a különbség az időjárás és az éghajlat között?',
  ],
};

const ICONS = ['🦉', '🧙', '🤖', '🦊', '🐉', '👑', '📜', '🌍'];
function loadPersona() {
  try { return { name: 'Mentor', icon: '🦉', ...JSON.parse(localStorage.getItem('kortar-mentor') || '{}') }; }
  catch { return { name: 'Mentor', icon: '🦉' }; }
}

export default function Mentor() {
  const [subj] = useSubject();
  const [open, setOpen] = useState(false);
  const [persona, setPersona] = useState(loadPersona);
  const [naming, setNaming] = useState(false);
  const [draft, setDraft] = useState(persona);
  const savePersona = () => {
    const p = { name: (draft.name || '').trim().slice(0, 24) || 'Mentor', icon: draft.icon || '🦉' };
    setPersona(p);
    try { localStorage.setItem('kortar-mentor', JSON.stringify(p)); } catch { /* nincs tárhely */ }
    setNaming(false);
  };
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  const send = async (text) => {
    const q = (text ?? input).trim();
    if (!q || busy) return;
    setInput('');
    setErr(null);
    const next = [...msgs, { role: 'user', content: q }];
    setMsgs(next);
    setBusy(true);
    try {
      const context = await lexContext(q);
      const { answer, sources } = await askAI({
        action: 'explain', messages: next.map(({ role, content }) => ({ role, content })), context,
        mentor_name: persona.name, szint: szint(), subject: getSubject(),
      });
      setMsgs([...next, { role: 'assistant', content: answer, sources: sources || [] }]);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  // Más oldalakról is kérdezhetünk (pl. Követelmények: „Magyarázd el”)
  useEffect(() => {
    const onAsk = (e) => { setOpen(true); send(e.detail?.question); };
    const onOpen = () => setOpen(true);
    window.addEventListener('kortar-ask', onAsk);
    window.addEventListener('kortar-open-mentor', onOpen);
    return () => { window.removeEventListener('kortar-ask', onAsk); window.removeEventListener('kortar-open-mentor', onOpen); };
  });

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, busy, open]);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 50); }, [open]);

  return (
    <>
      {!open && (
        <FejlecbeVagyLebeg><button className="mentor-fab" onClick={() => setOpen(true)} aria-label={`${persona.name}: kérdezz a tananyagról`}>
          <span aria-hidden="true">{persona.icon}</span><b>{persona.name}</b>
        </button></FejlecbeVagyLebeg>
      )}
      {open && (
        <section className="mentor-panel" aria-label="Mentor asszisztens">
          <header className="mentor-head">
            <span className="mentor-ava" aria-hidden="true">{persona.icon}</span>
            <div>
              <b>{persona.name}</b>
              <div className="small muted">Fogalmakat magyarázok történelemből és földrajzból</div>
            </div>
            <span className="grow" />
            <button className="icon-btn" title="Nevet adok a segítőmnek" onClick={() => { setDraft(persona); setNaming((x) => !x); }}>✏️</button>
            {msgs.length > 0 && <button className="icon-btn" title="Új beszélgetés" onClick={() => { setMsgs([]); setErr(null); }}>↺</button>}
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Bezárás">✕</button>
          </header>
          {naming && (
            <form className="mentor-name" onSubmit={(e) => { e.preventDefault(); savePersona(); }}>
              <label className="field-label">Hogy hívják a segítődet?</label>
              <input className="input" value={draft.name} maxLength={24} autoFocus onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Pl. Bölcs Bagoly, Clio, Herodotosz" />
              <div className="mentor-icons">
                {ICONS.map((ic) => <button type="button" key={ic} className={`chip${draft.icon === ic ? ' active' : ''}`} onClick={() => setDraft({ ...draft, icon: ic })}>{ic}</button>)}
              </div>
              <div className="row gap"><button className="btn btn-primary btn-sm">Mentés</button><button type="button" className="btn btn-sm" onClick={() => setNaming(false)}>Mégse</button></div>
            </form>
          )}
          <div className="mentor-list" ref={listRef}>
            {msgs.length === 0 && (
              <div className="mentor-hello">
                <p>Szia! Kérdezz bármit, amit nem értesz a tananyagból: egy fogalmat, egy eseményt vagy egy folyamatot. A tankönyvi fejezetekre és a Követelmények szócikkeire építve válaszolok, és megmutatom, melyik fejezetben olvashatsz róla.</p>
                <div className="mentor-starters">
                  {(STARTERS[subj] || STARTERS.tortenelem).map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
                </div>
              </div>
            )}
            {msgs.map((m, i) => (
              m.role === 'user'
                ? <div key={i} className="mentor-msg me">{m.content}</div>
                : (
                  <div key={i} className="mentor-msg bot">
                    <div dangerouslySetInnerHTML={{ __html: withCites(mdToHtml(m.content)) }} />
                    {m.sources?.length > 0 && (
                      <div className="mentor-sources small">
                        <b>📚 Forrás a tananyagból:</b>
                        {m.sources.map((s) => (
                          <Link key={s.n} to={chapterLink(s)} onClick={() => setOpen(false)}>
                            <sup>{s.n}</sup> {s.chapter_title}{s.material_title ? <span className="muted"> – {s.material_title}</span> : null}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )
            ))}
            {busy && <div className="mentor-msg bot typing"><span /><span /><span /></div>}
            {err && <div className="notice error small">{err}</div>}
          </div>
          <form className="mentor-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <textarea
              ref={inputRef}
              className="input"
              rows={2}
              value={input}
              placeholder={subj === 'foldrajz' ? 'Pl. Mi az a monszun?' : 'Pl. Mi az a reformkor?'}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              maxLength={1500}
            />
            <button className="btn btn-primary" disabled={busy || !input.trim()}>Küldés</button>
          </form>
          <div className="mentor-foot small muted">Az MI is tévedhet: a fontos adatokat ellenőrizd a Követelményekben.</div>
        </section>
      )}
    </>
  );
}
