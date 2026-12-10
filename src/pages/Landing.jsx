import { useState } from 'react';
import { joinClass } from '../student.js';
import { useAuth } from '../App.jsx';

export default function Landing() {
  const { setStudent } = useAuth();
  const [code, setCode] = useState('');
  const [nick, setNick] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    if (!code.trim()) return setErr('Írd be az osztálykódot.');
    if (nick.trim().length < 2) return setErr('Adj meg egy legalább 2 betűs becenevet.');
    setBusy(true);
    try {
      setStudent(await joinClass(code, nick));
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="landing">
      <img src="./logo.png" alt="KorTér logó" className="landing-logo" />
      <h1>KorTér</h1>
      <p className="landing-tag">Érettségi felkészítő történelemből és földrajzból</p>
      <p className="landing-lead">
        Órai összefoglalók, a vizsgakövetelmények több mint 3000 fogalma és évszáma magyarázattal,
        pörgős kvízjáték és esszéírás mintaesszékkel. Minden, ami az érettségihez kell, egy helyen –
        telefonon is.
      </p>

      <form className="landing-card" onSubmit={submit}>
        <h2>Diák belépés</h2>
        <label className="field-label" htmlFor="code">Osztálykód</label>
        <input
          id="code" className="input code-input" value={code} autoComplete="off" autoCapitalize="characters"
          onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="pl. KT7FQ2" maxLength={16}
        />
        <label className="field-label" htmlFor="nick">Becenév</label>
        <input
          id="nick" className="input" value={nick} autoComplete="nickname" maxLength={30}
          onChange={(e) => setNick(e.target.value)} placeholder="ne a teljes neved"
        />
        {err && <div className="notice error">{err}</div>}
        <button className="btn btn-primary btn-lg full mt" disabled={busy}>{busy ? 'Belépés…' : 'Belépés'}</button>
        <p className="muted small mt-s">Az osztálykódot a tanárodtól kapod. Ugyanazzal a becenévvel később is visszatérhetsz.</p>
      </form>
    </div>
  );
}
