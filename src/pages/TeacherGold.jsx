// Tanári aranypanel: az osztály heti aranyszerzése, osztálycél beállítása, dicséret arannyal.
import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { toast } from '../hero.jsx';

const PRAISES = ['Szép munka! 👏', 'Ügyes vagy, így tovább! 🌟', 'Büszke vagyok rád! 💪', 'Kitartásodért! 🔥', 'Remek felelet volt! 🎤'];

export default function TeacherGold({ classes }) {
  const list = (classes || []).filter((c) => c.active !== false);
  const [cid, setCid] = useState('');
  const [d, setD] = useState(null);
  const [tgt, setTgt] = useState('');
  const [bon, setBon] = useState('');
  const [praise, setPraise] = useState(null); // { id, nickname }
  const [coins, setCoins] = useState(20);
  const [msg, setMsg] = useState(PRAISES[0]);

  useEffect(() => { if (!cid && list.length) setCid(list[0].id); }, [list.length]);
  const load = async () => {
    if (!cid) return;
    const { data, error } = await supabase.rpc('hero_t_class_gold', { p_class: cid });
    if (error) { toast(error.message, 'bad'); return; }
    setD(data); setTgt(String(data.goal?.target ?? '')); setBon(String(data.goal?.bonus ?? 30));
  };
  useEffect(() => { setD(null); load(); }, [cid]);

  const saveGoal = async () => {
    const { error } = await supabase.rpc('hero_t_goal', { p_class: cid, p_target: Number(tgt) || 0, p_bonus: Number(bon) || 30 });
    if (error) toast(error.message, 'bad'); else { toast('Osztálycél mentve.', 'ok'); load(); }
  };
  const sendPraise = async () => {
    const { error } = await supabase.rpc('hero_t_praise', { p_member: praise.id, p_coins: Number(coins) || 10, p_msg: msg });
    if (error) toast(error.message, 'bad'); else { toast(`${praise.nickname} megkapta: +${coins} 🪙`, 'ok'); setPraise(null); load(); }
  };

  if (!list.length) return null;
  const g = d?.goal;
  return (
    <section className="panel mt">
      <h2 className="h3">🪙 Arany és dicséret</h2>
      <p className="small muted">A diákok minden tevékenységért aranyat kapnak (belépés, tanulás, vázlat, játékok, felfedezés), napi korlát nélkül. Itt látod a heti aranyszerzést, beállíthatod az osztály közös heti célját, és arannyal dicsérhetsz meg egy diákot – az üzenetet a diák felugró buborékban látja.</p>
      <div className="row gap wrap">
        <select value={cid} onChange={(e) => setCid(e.target.value)}>{list.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </div>
      {g && (
        <div className="mission mt-s">
          <div className="row space wrap"><b>Heti osztálycél: {g.sum} / {g.target} arany</b><span>{g.paid ? '🎉 teljesítve' : `bónusz: +${g.bonus} 🪙 mindenkinek`}</span></div>
          <div className="mission-bar team"><span style={{ width: `${Math.min(100, Math.round((g.sum / g.target) * 100))}%` }} /></div>
          <div className="row gap wrap small">
            <label>Heti cél (arany): <input type="number" min="0" step="50" value={tgt} onChange={(e) => setTgt(e.target.value)} style={{ width: 100 }} /></label>
            <label>Bónusz fejenként: <input type="number" min="1" max="500" value={bon} onChange={(e) => setBon(e.target.value)} style={{ width: 80 }} /></label>
            <button className="btn btn-sm" onClick={saveGoal}>Mentés</button>
            <span className="muted">0 = automatikus (hősönként 150, legalább 300)</span>
          </div>
        </div>
      )}
      {d && (
        <div className="table-wrap mt-s">
          <table className="table">
            <thead><tr><th>Diák</th><th>Ma</th><th>A héten</th><th>Összes arany</th><th>Szint</th><th /></tr></thead>
            <tbody>
              {d.students.length === 0 && <tr><td colSpan={6} className="muted">Ebben az osztályban még senkinek nincs hőse.</td></tr>}
              {d.students.map((s) => (
                <tr key={s.id}>
                  <td>{s.nickname}</td><td>{s.today}</td><td><b>{s.week}</b></td><td>🪙 {s.coins}</td><td>{s.level}.</td>
                  <td><button className="btn btn-sm" onClick={() => setPraise({ id: s.id, nickname: s.nickname })}>👏 Dicséret</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {praise && (
        <div className="mission mt-s">
          <b>Dicséret: {praise.nickname}</b>
          <div className="row gap wrap">
            <label className="small">Arany: <input type="number" min="1" max="200" value={coins} onChange={(e) => setCoins(e.target.value)} style={{ width: 80 }} /></label>
            <input value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={200} style={{ flex: 1, minWidth: 200 }} />
          </div>
          <div className="row gap wrap">{PRAISES.map((p) => <button key={p} className="chip" onClick={() => setMsg(p)}>{p}</button>)}</div>
          <div className="row gap"><button className="btn btn-primary btn-sm" onClick={sendPraise}>Küldés</button><button className="btn btn-sm" onClick={() => setPraise(null)}>Mégse</button></div>
        </div>
      )}
    </section>
  );
}
