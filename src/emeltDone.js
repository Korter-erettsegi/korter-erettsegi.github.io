// Az emelt szóbeli „Megtanultam” jelölései (csak ezen az eszközön)
const DONE_KEY = 'korter-emelt-done';
export const loadDone = () => { try { return JSON.parse(localStorage.getItem(DONE_KEY) || '[]'); } catch { return []; } };
export const saveDone = (v) => { try { localStorage.setItem(DONE_KEY, JSON.stringify(v)); } catch { /* nincs tárhely */ } };
