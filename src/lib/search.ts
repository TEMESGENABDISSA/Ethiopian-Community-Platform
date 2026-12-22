// Sanitizes user-supplied search text before it is interpolated into
// PostgREST `.or()` filter strings. Strips characters that are structural
// in PostgREST filter syntax (`,`, `(`, `)`) so a crafted query cannot
// inject additional filter clauses, and caps length.
export function sanitizeSearch(q: string | undefined | null): string {
  if (!q) return "";
  return q.replace(/[(),]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}
