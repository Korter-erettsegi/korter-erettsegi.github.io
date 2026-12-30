// Gépi ellenfelek közös beállításai: három erősség, valószínűségi válaszadás.
// hard: a kérdés nehézsége (0 = könnyű … 0,3 = nagyon nehéz), ennyivel csökken a gép találati esélye.
export const BOT_LEVELS = [[1, '🙂 Kezdő', 'kb. minden második kérdést tudja'], [2, '😐 Haladó', 'kb. 70%-ban helyesen válaszol'], [3, '😤 Mester', 'ritkán hibázik']];
export const BOT_ACC = { 1: 0.5, 2: 0.7, 3: 0.88 };
export const BOT_NAMES = ['Krónikás', 'Lovag', 'Kancellár', 'Vándorkereskedő', 'Tudós'];
export const botLabel = (lv) => (BOT_LEVELS.find((b) => b[0] === lv) || BOT_LEVELS[1])[1];
export const botName = (k, lv) => `🤖 ${BOT_NAMES[k % BOT_NAMES.length]} (${botLabel(lv).replace(/^\S+\s/, '').toLowerCase()})`;
export const botHit = (lv, hard = 0) => Math.random() < Math.max(0.12, (BOT_ACC[lv] || 0.7) - hard);
// válaszidő másodpercben: a mester gyorsabb
export const botSecs = (lv) => (lv === 3 ? 2 + Math.random() * 3 : lv === 2 ? 3.5 + Math.random() * 4 : 5 + Math.random() * 5);
