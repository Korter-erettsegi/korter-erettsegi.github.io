// Tanári felugró panel egy diákhoz: dicsérő üzenet és ajándék arany (hero_t_praise).
// A diák a következő percben felugró buborékban látja: „👏 A tanárod megdicsért: …”, és jóváíródik az arany.
import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { toast } from '../hero.jsx';

const MESSAGES = [
  'Szép munka! 👏',
  'Ügyes vagy, így tovább! 🌟',
  'Büszke vagyok rád! 💪',
  'Kitartásodért! 🔥',
  'Remek felelet volt! 🎤',
  'Kiváló esszé! ✍️',
  'Sokat fejlődtél a héten! 📈',
  'Köszönöm a segítségedet az órán! 🤝',
];
const GIFTS = [
  [5, 'Apró figyelmesség'],
  [10, 'Jó munka'],
  [25, 'Szép teljesítmény'],
  [50, 'Kiemelkedő munka'],
  [100, 'Különdíj'],
  [200, 'Nagydíj'],
];

export default function StudentPraise({ student, onClose, onSent }) {
  const [msg, setMsg] = useState(MESSAGES[0]);
  const [coins, setCoins] = useState(10);
  const [busy, setBusy] = useState(false);
  const hasHero = student.level != null;

  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const send = async () => {
    const c = Math.max(1, Math.min(200, Number(coins) || 1));
    setBusy(true);
    const { error } = await supabase.rpc('hero_t_praise', { p_member: student.id, p_coins: c, p_msg: msg });
    setBusy(false);
    if (error) { toast(error.message, 'bad'); return; }
    toast(`${student.nickname} megkapta az üzenetet és +${c} 🪙 aranyat.`, 'ok');
    onSent?.(c);
    onClose();
  };

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal praise-modal" role="dialog" aria-modal="true" aria-label={`Üzenet és ajándék: ${student.nickname}`} onClick={(e) => e.stopPropagation()}>
        <div className="row space center-v">
          <div>
            <h2 className="h3" style={{ margin: 0 }}>{student.nickname}</h2>
            <div className="muted small">
              {student.hero_name ? `${student.hero_name} · ` : ''}
              {hasHero ? `${student.level}. szint · 🪙 ${student.coins}` : 'még nincs hőse'}
            </div>
          </div>
          <button className="btn btn-sm" onClick={onClose} aria-label="Bezárás">✕</button>
        </div>

        {!hasHero ? (
          <p className="tip mt-s">
            Ez a diák még nem hozta létre a hősét, ezért most nem tud üzenetet és aranyat fogadni.
            Amint belép és választ hőst, itt megdicsérheted.
          </p>
        ) : (
          <>
            <label className="small mt-s" style={{ display: 'block' }}><b>Üzenet</b> (legfeljebb 200 karakter)</label>
            <textarea className="input" rows={2} maxLength={200} value={msg} onChange={(e) => setMsg(e.target.value)} />
            <div className="row gap wrap mt-s">
              {MESSAGES.map((m) => <button key={m} type="button" className={`chip${msg === m ? ' on' : ''}`} onClick={() => setMsg(m)}>{m}</button>)}
            </div>

            <label className="small mt" style={{ display: 'block' }}><b>Ajándék arany</b></label>
            <div className="praise-gifts">
              {GIFTS.map(([c, label]) => (
                <button key={c} type="button" className={`praise-gift${Number(coins) === c ? ' on' : ''}`} onClick={() => setCoins(c)}>
                  <b>🪙 {c}</b><span>{label}</span>
                </button>
              ))}
            </div>
            <label className="small row gap center-v mt-s">
              Egyéni összeg: <input type="number" min="1" max="200" value={coins} onChange={(e) => setCoins(e.target.value)} style={{ width: 90 }} className="input input-sm" />
            </label>

            <div className="row space center-v mt">
              <span className="muted small">A diák a következő belépéskor (vagy egy percen belül) felugró üzenetben látja.</span>
              <button className="btn btn-primary" disabled={busy || !msg.trim()} onClick={send}>{busy ? 'Küldés…' : `Küldés · +${Math.max(1, Math.min(200, Number(coins) || 1))} 🪙`}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
