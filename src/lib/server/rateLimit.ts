// Server only. A simple limit on how often the form can be sent, kept in memory
// (no database). On serverless hosting each running copy counts on its own, so
// this slows down abuse rather than stopping every case of it.

const WINDOW = 10 * 60 * 1000;
const PER_VISITOR = 5;
const IN_TOTAL = 40;

const hits = new Map<string, number[]>();

export function allowRequest(visitor: string, now = Date.now()) {
  let total = 0;
  for (const [key, times] of hits) {
    const recent = times.filter((time) => now - time < WINDOW);
    if (recent.length) hits.set(key, recent);
    else hits.delete(key);
    total += recent.length;
  }

  const mine = hits.get(visitor) ?? [];
  if (mine.length >= PER_VISITOR || total >= IN_TOTAL) return false;
  hits.set(visitor, [...mine, now]);
  return true;
}
