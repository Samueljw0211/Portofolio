# Samuel Winoto, portfolio

A static site: About, Work, Experience and Contact, plus the Hora and Feelo case studies.

- `site/gen.mjs` writes the pages (`npm run pages`).
- `site/tools/compose.py` turns the Figma exports into the pictures in `site/img/work/`.
- `npm run build` copies what the pages load into `dist/`, which Vercel serves (see `vercel.json`).
