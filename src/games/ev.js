// Évszám kiolvasása szövegből (felület és adatbázis nélkül, külön tesztelhető)
// „Kr. e. 776” → -776, „1526–1541” → 1526, „Kr. e. 3000 körül – Kr. u. 476” → -3000, „1848. március 15.” → 1848
export function parseYear(t) {
  const s = String(t || '');
  const m = s.match(/(Kr\.\s*e\.\s*)?(\d{1,4})(\.\s*sz)?/i);
  if (!m) return null;
  let y = Number(m[2]);
  if (m[3]) y = (y - 1) * 100 + 50; // század
  if (m[1]) y = -y;
  // a hónap/nap ne keveredjen bele: finomítás a dátum hónapjával
  const mon = s.match(/\d{3,4}\.\s*(január|február|március|április|május|június|július|augusztus|szeptember|október|november|december)/i);
  const MON = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
  if (mon) y += (MON.indexOf(mon[1].toLowerCase()) + 0.5) / 12.5;
  return y;
}

