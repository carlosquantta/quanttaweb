import { readFileSync } from 'node:fs';
import { en } from '../../i18n/home.en';

// /en = public/index.html con los textos de home.en.ts. Se genera en el build.
export function GET() {
  const html = readFileSync('public/index.html', 'utf-8');
  const dict = new Map(en);
  const unused = new Set(dict.keys());
  // Una sola pasada, llaves largas primero: una traducción nunca se vuelve a traducir.
  const keys = [...dict.keys()].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  const out = html.replace(pattern, (k) => {
    unused.delete(k);
    return dict.get(k)!;
  });
  if (unused.size) {
    throw new Error(
      `Estos textos ya no existen en public/index.html; actualice src/i18n/home.en.ts:\n- ${[...unused].join('\n- ')}`,
    );
  }
  return new Response(out, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
