import { useState } from 'react';
import { supabase } from '../supabase.js';
import { useAsync } from '../useAsync.js';
import { JoinLinkModal, classLink } from '../JoinLink.jsx';

// Könnyen olvasható kód: nincs benne 0/O, 1/I/L
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode() {
  const a = new Uint32Array(6);
  crypto.getRandomValues(a);
  return Array.from(a, (n) => ALPHABET[n % ALPHABET.length]).join('');
}

export default function Classes() {
  const [reload, setReload] = useState(0);
  const [name, setName] = useState('');
  const [open, setOpen] = useState(null);
  const [msg, setMsg] = useState(null);
  const [linkFor, setLinkFor] = useState(null);

  const list = useAsync(async () => {
    const { data, error } = await supabase
      .from('classes')
      .select('id,name,code,active,created_at,class_members(count)')
      .order('created_at');
    if (error) throw error;
    return data;
  }, [reload]);

  // tantárgyak osztályonként: alapból mindkettő látszik, a kikapcsolt egy „nincs_…” sor a feature_classes táblában
  const hidden = useAsync(async () => {
    const { data } = await supabase.from('feature_classes').select('feature,class_id').in('feature', ['nincs_tortenelem', 'nincs_foldrajz']);
    return new Set((data || []).map((r) => `${r.feature}:${r.class_id}`));
  }, [reload]);
  const sees = (c, subj) => !hidden.data?.has(`nincs_${subj}:${c.id}`);
  const toggleSubj = async (c, subj) => {
    const other = subj === 'tortenelem' ? 'foldrajz' : 'tortenelem';
    const on = sees(c, subj);
    if (on && !sees(c, other)) { setMsg('Legalább az egyik tantárgynak látszania kell.'); return; }
    setMsg(null);
    const f = `nincs_${subj}`;
    const { error } = on
      ? await supabase.from('feature_classes').insert({ feature: f, class_id: c.id })
      : await supabase.from('feature_classes').delete().eq('feature', f).eq('class_id', c.id);
    if (error) setMsg(error.message); else setReload((r) => r + 1);
  };

  const members = useAsync(async () => {
    if (!open) return [];
    const { data, error } = await supabase
      .from('class_members').select('id,nickname,first_seen,last_seen,visits')
      .eq('class_id', open).order('last_seen', { ascending: false });
    if (error) throw error;
    return data;
  }, [open, reload]);

  const refresh = () => setReload((r) => r + 1);

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setMsg(null);
    for (let i = 0; i < 5; i++) {
      const { error } = await supabase.from('classes').insert({ name: name.trim(), code: newCode() });
      if (!error) { setName(''); refresh(); return; }
      if (!/duplicate|unique/i.test(error.message)) { setMsg(error.message); return; }
    }
  };

  const update = async (c, patch) => {
    const { error } = await supabase.from('classes').update(patch).eq('id', c.id);
    if (error) alert(error.message); else refresh();
  };

  const remove = async (c) => {
    if (!confirm(`Törlöd a(z) „${c.name}” osztályt? A diákok ezzel a kóddal többé nem tudnak belépni.`)) return;
    const { error } = await supabase.from('classes').delete().eq('id', c.id);
    if (error) alert(error.message); else { if (open === c.id) setOpen(null); refresh(); }
  };

  const resetPin = async (m) => {
    if (!confirm(`Törlöd ${m.nickname} PIN-kódját? A következő belépéskor újat választhat, a hőse megmarad.`)) return;
    const { error } = await supabase.rpc('reset_member_pin', { p_member: m.id });
    if (error) alert(error.message); else alert('Kész. A diák a következő belépéskor új PIN-t választ.');
  };

  const kickMember = async (m) => {
    if (!confirm(`Törlöd ${m.nickname} diákot? A hőse is törlődik.`)) return;
    await supabase.from('class_members').delete().eq('id', m.id);
    refresh();
  };

  return (
    <section className="panel">
      <h2 className="h3">Osztályok és belépési kódok</h2>
      <p className="muted small">
        A diákok az osztálykóddal és egy becenévvel lépnek be. A „Tantárgyak” oszlopban választod ki, hogy az osztály a történelmet, a földrajzot vagy mindkettőt látja-e. Ha egy osztályt lezársz, a kódja nem működik,
        és a már belépett diákokat is kilépteti.
      </p>
      {list.error && (
        <div className="notice error">
          {list.error.message}. Ha „relation does not exist” a hiba, futtasd le a Supabase-ben a <code>02_osztalyok.sql</code> fájlt.
        </div>
      )}
      <form className="row gap wrap mb" onSubmit={create}>
        <input className="input grow" placeholder="Új osztály neve, pl. 12.E esti" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn btn-primary">＋ Osztály létrehozása</button>
      </form>
      {msg && <div className="notice error">{msg}</div>}
      {list.data && list.data.length === 0 && <p className="muted">Még nincs osztály.</p>}
      {list.data && list.data.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Osztály</th><th>Kód</th><th>Diákok</th><th title="Kattintásra be- és kikapcsolhatod, mit láthat az osztály">Tantárgyak</th><th>Állapot</th><th></th></tr></thead>
            <tbody>
              {list.data.map((c) => (
                <tr key={c.id}>
                  <td><b>{c.name}</b></td>
                  <td>
                    <span className="class-code">{c.code}</span>
                    <button className="icon-btn" title="Másolás" onClick={() => navigator.clipboard?.writeText(c.code)}>⧉</button>
                    <button className="btn btn-sm" onClick={() => setLinkFor(c)} title="Tanulói link és QR-kód">🔗 Tanulói link</button>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-ghost" onClick={() => setOpen(open === c.id ? null : c.id)}>
                      {c.class_members?.[0]?.count ?? 0} fő {open === c.id ? '▲' : '▼'}
                    </button>
                  </td>
                  <td className="subj-pills">
                    {[['tortenelem', '📜 Történelem'], ['foldrajz', '🌍 Földrajz']].map(([k, l]) => (
                      <button key={k} className={sees(c, k) ? 'pill pill-ok' : 'pill pill-off'} onClick={() => toggleSubj(c, k)} title={sees(c, k) ? 'Látják – kattints az elrejtéshez' : 'Rejtve – kattints a megnyitáshoz'}>
                        {sees(c, k) ? '✓' : '✕'} {l}
                      </button>
                    ))}
                  </td>
                  <td>
                    <button className={c.active ? 'pill pill-ok' : 'pill'} onClick={() => update(c, { active: !c.active })} title="Kattintásra vált">
                      {c.active ? 'Nyitva' : 'Lezárva'}
                    </button>
                  </td>
                  <td className="row gap">
                    <button className="btn btn-sm" onClick={() => { if (confirm('Új kódot generálsz? A régi kód azonnal érvénytelen lesz, a diákoknak újra be kell lépniük.')) update(c, { code: newCode() }); }}>Új kód</button>
                    <button className="btn btn-sm btn-danger" onClick={() => remove(c)}>Törlés</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {linkFor && (
        <JoinLinkModal
          title={`Tanulói link – ${linkFor.name}`}
          url={classLink(linkFor.code)}
          note="A link megnyitásakor az osztálykód már ki van töltve: a diáknak csak a becenevét és a PIN-kódját kell megadnia. Küldd el a linket (pl. KRÉTA-üzenetben vagy e-mailben), vagy vetítsd ki a QR-kódot."
          onClose={() => setLinkFor(null)}
        />
      )}
      {open && members.data && (
        <div className="members">
          <h3 className="h3">Belépett diákok</h3>
          {members.data.length === 0 && <p className="muted small">Még senki nem lépett be.</p>}
          <ul className="member-list">
            {members.data.map((m) => (
              <li key={m.id}>
                <b>{m.nickname}</b>
                <span className="muted small">
                  utoljára: {new Date(m.last_seen).toLocaleString('hu-HU', { dateStyle: 'short', timeStyle: 'short' })} · {m.visits} belépés
                </span>
                <button className="btn btn-sm btn-ghost" title="Elfelejtett PIN" onClick={() => resetPin(m)}>PIN törlése</button>
                <button className="icon-btn danger" title="Diák törlése (a hősével együtt)" onClick={() => kickMember(m)}>✕</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
