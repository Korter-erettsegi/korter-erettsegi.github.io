// Szabadulószoba – a feladatok ellenőrzése (felület nélkül, külön tesztelhető).
const normalize = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// { ok, bad } (bad = hány elem rossz)
export function checkTask(task, ans) {
  if (!task) return { ok: true, bad: 0 };
  switch (task.type) {
    case 'order': case 'reconstruct': { const bad = task.items.filter((it, k) => ans?.[k] !== it).length; return { ok: !bad, bad }; }
    case 'choice': return { ok: ans === task.answer, bad: ans === task.answer ? 0 : 1 };
    case 'multi': {
      const want = new Set(task.answers); const got = new Set(ans || []);
      const bad = task.options.filter((_, k) => want.has(k) !== got.has(k)).length; return { ok: !bad, bad };
    }
    case 'match': { const bad = task.pairs.filter(([l, r]) => (ans || {})[l] !== r).length; return { ok: !bad, bad }; }
    case 'sort': { const bad = task.items.filter((it, k) => (ans || {})[k] !== it.g).length; return { ok: !bad, bad }; }
    case 'truefalse': { const bad = task.items.filter((it, k) => (ans || {})[k] !== it.t).length; return { ok: !bad, bad }; }
    case 'code': {
      const n = (s) => normalize(String(s || '')).replace(/[^a-z0-9]/g, '');
      const ok = (task.answers || []).some((a) => n(a) && n(a) === n(ans)); return { ok, bad: ok ? 0 : 1 };
    }
    default: return { ok: true, bad: 0 };
  }
}
export const ready = (task, ans) => {
  if (!task) return true;
  if (task.type === 'order') return true;
  if (task.type === 'reconstruct') return (ans || []).length === task.items.length;
  if (task.type === 'choice') return ans != null;
  if (task.type === 'multi') return (ans || []).length > 0;
  if (task.type === 'match') return task.pairs.every(([l]) => (ans || {})[l]);
  if (task.type === 'sort' || task.type === 'truefalse') return task.items.every((_, k) => (ans || {})[k] != null);
  if (task.type === 'code') return String(ans || '').trim().length > 0;
  return true;
};
