import { useState } from 'react';
import { supabase } from '../supabase.js';
import { useAsync } from '../useAsync.js';
import { HeroSvg, DEFAULT_LOOK, FIGURE_BY_ID } from '../heroArt.js';

// Tanári panel: a hősök beállításai és a diákok hősei
export default function HeroAdmin() {
  const [reload, setReload] = useState(0);
  const refresh = () => setReload((r) => r + 1);

  const settings = useAsync(async () => {
    const { data, error } = await supabase.from('hero_settings').select('*').eq('id', 1).maybeSingle();
    if (error) throw error;
    return data;
  }, [reload]);

  const list = useAsync(async () => {
    const { data, error } = await supabase
      .from('avatars')
      .select('member_id,mode,figure,name,look,level,coins,hp,food,dead,streak,total_correct,class_members(nickname,classes(name))')
      .order('level', { ascending: false });
    if (error) throw error;
    return data;
  }, [reload]);

  const save = async (patch) => {
    const { error } = await supabase.from('hero_settings').update(patch).eq('id', 1);
    if (error) alert(error.message); else refresh();
  };
  const revive = async (id) => {
    const { error } = await supabase.rpc('hero_revive', { p_member: id });
    if (error) alert(error.message); else refresh();
  };

  if (settings.error) {
    return (
      <section className="panel">
        <h2 className="h3">Történelmi hősök</h2>
        <div className="notice error">A hősök még nincsenek beállítva: futtasd le a Supabase-ben a <code>03_hosok.sql</code> fájlt.</div>
      </section>
    );
  }
  const s = settings.data;
  return (
    <section className="panel">
      <h2 className="h3">Történelmi hősök</h2>
      <p className="muted small">
        A diák első belépéskor hőst választ. Az A opcióban egy történelmi személyt fogad örökbe, a B opcióban saját
        karaktert épít, mellé történelmi mentort választ.
      </p>
      {s && (
        <>
          <div className="seg wrap">
            {[['both', 'Mindkét opció'], ['hos', 'Csak A: történelmi hőstárs'], ['sajat', 'Csak B: saját hős mentorral']].map(([k, v]) => (
              <button key={k} className={s.modes === k ? 'on' : ''} onClick={() => save({ modes: k })}>{v}</button>
            ))}
          </div>
          <label className="check mt">
            <input type="checkbox" checked={s.paused} onChange={(e) => save({ paused: e.target.checked })} />
            Szünet (vakáció, vizsgaidőszak): a hősök nem éheznek és nem gyengülnek
          </label>
        </>
      )}
      <h3 className="h3 mt">A diákok hősei</h3>
      <p className="muted small">Az elesett hőst vissza is hozhatod, ha a diák például betegség miatt maradt ki.</p>
      {list.data && list.data.length === 0 && <p className="muted">Még senki nem hozott létre hőst.</p>}
      {list.data && list.data.length > 0 && (
        <ul className="member-list">
          {list.data.map((a) => (
            <li key={a.member_id}>
              <span className="board-av">{a.look2 ? <img className="h2-portrait" src={`./assets/korter/jatek/arc/${a.look2.arc}.webp`} alt="" width="34" height="34" /> : <HeroSvg look={{ ...DEFAULT_LOOK, ...a.look, hatter: 'bg_alap' }} size={34} animate={false} mood={a.dead ? 'elesett' : 'jo'} />}</span>
              <span className="grow">
                <b>{a.class_members?.nickname}</b> · {a.name}
                <span className="muted small"> · {a.class_members?.classes?.name} · {a.mode === 'hos' ? 'A' : `B (${FIGURE_BY_ID[a.figure]?.name})`} · {a.level}. szint · 🔥 {a.streak} · {a.total_correct} ✓</span>
              </span>
              <span className="small">❤️ {Math.round(a.hp)} 🍖 {Math.round(a.food)} 🪙 {a.coins}</span>
              {a.dead && <button className="btn btn-sm" onClick={() => revive(a.member_id)}>Visszahozom</button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
