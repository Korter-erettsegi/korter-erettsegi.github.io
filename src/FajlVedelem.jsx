// Tanári gomb: a még nyilvános tananyagfájlok, tankönyvi oldalak és ábrák átköltöztetése a zárt tárhelyre. Ha nincs több, a panel eltűnik.
import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

export default function FajlVedelem() {
  const [db, setDb] = useState(0); const [fut, setFut] = useState(false); const [msg, setMsg] = useState(''); const [hiba, setHiba] = useState('');
  const hiv = async (body) => { const { data, error } = await supabase.functions.invoke('fajl', { body }); if (error) throw error; return data; };
  const szamol = useCallback(async () => {
    const [r, k] = await Promise.all([supabase.rpc('vedendo_fajlok', { p_db: 1 }), hiv({ action: 'atvesz', csakSzamol: true }).catch(() => null)]);
    setDb((r.data?.osszes || 0) + (k?.maradt || 0));
  }, []);
  useEffect(() => { szamol(); }, [szamol]);
  const indit = async () => {
    setFut(true); setHiba(''); setMsg('');
    try {
      let konyv = (await hiv({ action: 'atvesz', csakSzamol: true })).maradt;
      for (const action of ['athelyez', 'atvesz']) {
        for (let i = 0; i < 300; i += 1) {
          const d = await hiv({ action });
          if (action === 'atvesz') konyv = d.maradt;
          setDb((action === 'athelyez' ? d.maradt : 0) + konyv);
          if (!d.maradt) break;
          if (!d.kesz) throw new Error(d.hibak?.[0] || 'Nem sikerült áthelyezni a fájlokat.');
        }
      }
      setMsg('Kész. A fájlok a zárt tárhelyen vannak.');
    } catch (e) { setHiba(e.message || 'Nem sikerült, próbáld újra.'); }
    await szamol(); setFut(false);
  };
  if (!db && !msg) return null;
  return (
    <section className="panel" aria-labelledby="fv-cim">
      <h2 id="fv-cim" className="h3">Tananyagfájlok védelme</h2>
      {db > 0 && <><p><b>{db} fájl</b> még belépés nélkül is letölthető. A gomb zárt tárhelyre költözteti őket. A tartalmuk nem változik, a diákok belépve ugyanúgy látják. Az oldalt közben ne zárd be.</p>
        <p><button type="button" className="btn btn-primary" disabled={fut} onClick={indit}>{fut ? 'Áthelyezés folyamatban…' : 'Fájlok védelme'}</button></p></>}
      {msg && <p className="notice" role="status">{msg}</p>}
      {hiba && <p className="notice error" role="alert">{hiba}</p>}
    </section>
  );
}
