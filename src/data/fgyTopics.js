// Az OH érettségi feladatgyűjtemények (közép és emelt) témaköreinek időhatárai és jellege,
// ezek alapján kerülnek a gyakorló feladatok a Tanulás leckéi mellé.
// [kezdő év, záró év, 'egyetemes' | 'magyar' | 'vegyes']
export const FGY_SECS = {
  '1.1': [-800, -27, 'egyetemes'], '1.2': [-3500, 476, 'egyetemes'], '1.3': [-2000, 400, 'egyetemes'],
  '2.1': [570, 1250, 'egyetemes'], '2.2': [476, 1500, 'egyetemes'], '2.3': [476, 1500, 'vegyes'],
  '2.4': [-1000, 970, 'magyar'], '2.5': [970, 1301, 'magyar'], '2.6': [1301, 1526, 'magyar'],
  '3.1': [1450, 1650, 'egyetemes'], '3.2': [1517, 1648, 'vegyes'], '3.3': [1526, 1711, 'magyar'],
  '3.4': [1541, 1711, 'magyar'], '3.5': [1686, 1825, 'magyar'], '3.6': [1680, 1800, 'egyetemes'],
  '4.1': [1789, 1900, 'egyetemes'], '4.2': [1760, 1850, 'egyetemes'], '4.3': [1825, 1848, 'magyar'],
  '4.4': [1848, 1849, 'magyar'], '4.5': [1850, 1914, 'vegyes'], '4.6': [1840, 1917, 'egyetemes'],
  '4.7': [1815, 1914, 'egyetemes'], '4.8': [1849, 1914, 'magyar'], '4.9': [1790, 1918, 'magyar'],
  '5.1': [1914, 1918, 'vegyes'], '5.2': [1917, 1923, 'vegyes'], '5.3': [1919, 1921, 'vegyes'],
  '5.4': [1919, 1939, 'egyetemes'], '5.5': [1919, 1941, 'magyar'], '5.6': [1919, 1944, 'magyar'],
  '5.7': [1939, 1945, 'egyetemes'], '5.8': [1939, 1945, 'magyar'], '5.9': [1933, 1945, 'vegyes'],
  '5.10': [1944, 1945, 'magyar'],
  '6.1': [1945, 1991, 'egyetemes'], '6.2': [1975, 1991, 'egyetemes'], '6.3': [1945, 1956, 'magyar'],
  '6.4': [1956, 1956, 'magyar'], '6.5': [1956, 1989, 'magyar'], '6.6': [1987, 1990, 'magyar'],
  '7.1': [1945, 2025, 'egyetemes'], '7.2': [1989, 2025, 'magyar'], '7.3': [1989, 2025, 'magyar'],
};
// esszék: a fejezet teljes korszaka (csak kulcsszó-egyezésnél kerülnek a lecke mellé)
export const FGY_CHAPS = {
  I: [-3500, 476], II: [476, 1526], III: [1450, 1790], IV: [1789, 1914], V: [1914, 1945], VI: [1945, 1991], VII: [1989, 2025], K: [-3500, 2025],
};
