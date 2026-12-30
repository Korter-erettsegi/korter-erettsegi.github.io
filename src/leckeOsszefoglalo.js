// Egy lecke saját összefoglalója. A fejezet összefoglalója csak akkor illik a leckére, ha a fejezetben egyetlen lecke van,
// különben egy másik lecke szövegét mutatná (például Pannóniát a görög kultúránál).
export function leckeOsszefoglalo({ jegyzet, sub, chapter, level } = {}) {
  const sajat = (level !== 'emelt' && jegyzet?.summaryK) || jegyzet?.summary || sub?.summary;
  return sajat || ((chapter?.subs?.length || 0) > 1 ? '' : chapter?.summary || '');
}
