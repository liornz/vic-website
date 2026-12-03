/** First sentence(s) of a markdown body, up to ~max chars, for meta descriptions and share text. */
export function excerpt(markdown: string, max = 160): string {
  const text = markdown
    .replace(/[#*_>`[\]]/g, '')
    .replace(/\(https?:[^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let out = '';
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  // Too short to describe the page (e.g. a greeting): cut the running text instead.
  if (out.trim().length >= max / 2) return out.trim();
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}
