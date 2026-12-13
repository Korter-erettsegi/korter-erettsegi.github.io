// Fejléc-ikon az üzenőfalhoz, olvasatlan jelzéssel (diák: szerver számolja; tanár: osztályonként a böngészőben tárolt utolsó látott üzenet)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from './supabase.js';
import { useAuth } from './App.jsx';

export const seenKey = (cid) => `kortar-chat-seen-${cid}`;
export const getSeen = (k) => { try { return +localStorage.getItem(k) || 0; } catch { return 0; } };

// Fejléc-ikon olvasatlan jelzéssel
export default function ChatBell() {
  const { isTeacher, student } = useAuth();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!supabase || (!isTeacher && !student)) return undefined;
    let alive = true;
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      if (isTeacher) {
        const { data } = await supabase.rpc('chat_t_overview');
        if (alive) setN((data || []).filter((c) => c.last_id && c.last_id > getSeen(seenKey(c.id))).length);
      } else {
        const { data } = await supabase.rpc('chat_unread', { p_token: student.token });
        if (alive) setN(data && !data.off ? (data.class || 0) + (data.announce || 0) : -1);
      }
    };
    check();
    const t = setInterval(check, 45000);
    window.addEventListener('korter-chat-seen', check);
    return () => { alive = false; clearInterval(t); window.removeEventListener('korter-chat-seen', check); };
  }, [isTeacher, student]);
  if ((!isTeacher && !student) || n < 0) return null;
  return (
    <Link to="/uzenofal" className="icon-btn chat-bell" title="Üzenőfal" aria-label="Üzenőfal">
      ✉️{n > 0 && <span className="chat-badge">{n > 99 ? '99+' : n}</span>}
    </Link>
  );
}
