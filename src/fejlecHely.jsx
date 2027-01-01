// Keskeny képernyőn a lebegő gombok (Mentor, Üzenőfal) a fejlécbe kerülnek, így semmit nem takarnak.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export function useKeskeny(px) {
  const q = `(max-width: ${px}px)`;
  const [k, setK] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setK(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [q]);
  return k;
}

export default function FejlecbeVagyLebeg({ children, mindig = false }) {
  const keskeny = useKeskeny(900);
  const [hely, setHely] = useState(null);
  useEffect(() => { setHely(keskeny || mindig ? document.getElementById('fejlec-gombok') : null); }, [keskeny, mindig]);
  return hely ? createPortal(children, hely) : mindig ? null : children;
}
