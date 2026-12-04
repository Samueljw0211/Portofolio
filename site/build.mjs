// Copies the static site into dist/ for Vercel (run: npm run build). Leaves out the kit's demos,
// checkers, photo library and screenshots, which the pages never load.
import { cpSync, rmSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = dirname(fileURLToPath(import.meta.url));
const OUT = join(SITE, '..', 'dist');
const SKIP_DIRS = new Set(['photos', 'objects', 'scenes', 'backgrounds', '_demo', '_lab']);
const keep = (src) => {
  const rel = src.slice(SITE.length + 1);
  if (rel.split('/').some((p) => SKIP_DIRS.has(p))) return false;
  if (rel === 'assets/layout/img') return false;
  if (rel.startsWith('assets/') && /\.(html|mjs|md)$/.test(rel)) return false;
  return true;
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(SITE)) {
  if ((/\.html$/.test(f) && f !== 'credits.html') || ['site.css', 'favicon.svg', 'share.jpg', 'img', 'cv', 'assets'].includes(f)) {
    cpSync(join(SITE, f), join(OUT, f), { recursive: true, filter: keep });
  }
}
console.log('built dist/');
