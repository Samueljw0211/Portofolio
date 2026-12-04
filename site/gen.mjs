// Builds the static pages of samuel-winoto-portfolio from one shared shell.
// node gen.mjs  -> writes index.html, work.html, experience.html, contact.html, hora.html, feelo.html
import { writeFileSync, readFileSync } from 'node:fs';
const DIMS = JSON.parse(readFileSync(new URL('img/dims.json', import.meta.url)));
// every site picture gets its size (no layout shift), a 600px copy for small slots, and lazy loading unless it is the hero
function sizeImgs(html) {
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    const src = (tag.match(/ src="(img\/[^"]+\.webp)"/) || [])[1];
    if (/photo-m28989985-1200\.webp/.test(tag) && !/ width=/.test(tag)) return tag.replace('<img', '<img width="1200" height="858"');
    if (!src || !DIMS[src] || / srcset=/.test(tag)) return tag;
    const [w, h, small] = DIMS[src];
    let add = ` width="${w}" height="${h}"`;
    if (!/ width=/.test(tag)) tag = tag.replace('<img', '<img' + add);
    if (small) {
      const sizes = tag.includes('frame__img') && /data-slot="card"/.test(tag) ? '300px' : '(max-width: 1023px) 92vw, 50vw';
      const sz = small === 300 ? '(max-width: 639px) 45vw, 236px' : sizes;
      tag = tag.replace(' src=', ` srcset="${src.replace(/\.webp$/, `-${small}.webp`)} ${small}w, ${src} ${w}w" sizes="${sz}" src=`);
    }
    if (!/ loading=| fetchpriority=/.test(tag)) tag = tag.replace('<img', '<img loading="lazy" decoding="async"');
    return tag;
  });
}

const EMAIL = 'mailto:samueljw.02@gmail.com?subject=Hello%20Samuel';
const MAIN = 'Email Samuel';
const CV = 'cv/samuel-winoto-cv.pdf';
const LINKEDIN = 'https://www.linkedin.com/in/samuelwinoto/';
const GITHUB = 'https://github.com/Samueljw0211';
const ARROW = '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const img = (src, alt, extra = '') =>
  `<img class="frame__img" src="${src}" alt="${alt}" loading="lazy" decoding="async" ${extra}>`;

function head({ title, desc, moments = [], css = '' }) {
  const mo = moments.length
    ? `<script>document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)</script>
<link rel="modulepreload" href="assets/moments/moments.js"><link rel="modulepreload" href="assets/moments/lib.js">
${moments.map(m => `<link rel="modulepreload" href="assets/moments/${m}/moment.js">`).join('')}`
    : '';
  return `<!doctype html>
<html lang="en" data-type="service" data-radius="soft" data-buttons="block" data-motion>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#ebe5e3">
<!-- <link rel="canonical" href="https://samuel-winoto-portfolio.vercel.app/"> once the domain is final -->
<meta name="site-kind" content="other">
<meta name="page-type" content="service">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/system.css">
<link rel="stylesheet" href="assets/ui/cards.css">
<link rel="stylesheet" href="assets/motion/motion.css">
<link rel="stylesheet" href="assets/layout/layout.css">
<link rel="stylesheet" href="assets/icons/icon.css">
<link rel="stylesheet" href="assets/diagrams/diagram.css">
<style>
:root {
  --p-bg: #ebe5e3; --p-surface: #e1dad7; --p-ink: #2b2622; --p-muted: #655c58;
  --p-accent: #0f7d45; --p-accent-ink: #ffffff; --p-action: #0f7d45; --p-action-ink: #ffffff;
  --p-inv-bg: #2b2622; --p-inv-surface: #36312d; --p-inv-ink: #ebe5e3; --p-inv-muted: #a29c99;
  --p-inv-accent: #ebe5e3; --p-inv-accent-ink: #2b2622; --p-inv-action: #ebe5e3; --p-inv-action-ink: #2b2622;
  --font-display: "Hanken Grotesk", system-ui, sans-serif;
  --font-text: "Hanken Grotesk", system-ui, sans-serif;
  --display-weight: 400;
  --display-tracking: -0.03em;
  --display-tracking-xl: -0.038em;
}
</style>
<link rel="stylesheet" href="site.css">
${css ? `<style>${css}</style>` : ''}
<script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)</script>
${mo}
</head>`;
}

const NAV = [
  ['index.html', 'About'],
  ['work.html', 'Work'],
  ['experience.html', 'Experience'],
  ['contact.html', 'Contact'],
];

function nav(current) {
  const items = NAV.map(([href, word]) => {
    const cur = href === current ? ' aria-current="page"' : '';
    if (word === 'Work') {
      return `<div class="nav__item">
        <a class="nav__link" href="work.html"${cur}>Work ${CHEV}</a>
        <div class="nav__menu"><div class="wrap grid">
          <a class="menu-card span-3" href="hora.html"><div class="panel"><img data-slot="card" class="frame__img" src="img/work/hora-card.webp" alt="Hora's Focus Hearing screen on an iPhone" loading="lazy"></div><span class="t-card">Hora</span><span class="t-small muted">Expo audio in your AirPods</span></a>
          <a class="menu-card span-3" href="feelo.html"><div class="panel"><img data-slot="card" class="frame__img" src="img/work/feelo-card.webp" alt="Feelo's home screen on an iPad" loading="lazy"></div><span class="t-card">Feelo</span><span class="t-small muted">Emotions for kids, on iPad</span></a>
          <a class="menu-card span-3" href="work.html#recipe"><div class="panel"><img data-slot="card" class="frame__img" src="img/work/recipe-card.webp" alt="The bread baking recipe app's home screen" loading="lazy"></div><span class="t-card">Recipe app</span><span class="t-small muted">A baking design system</span></a>
          <a class="menu-card span-3" href="work.html#tse"><div class="panel"><img data-slot="card" class="frame__img" src="img/work/tse-card.webp" alt="A chart of separation quality for the speaker extraction models" loading="lazy"></div><span class="t-card">Speaker extraction</span><span class="t-small muted">Hear one voice in a crowd</span></a>
        </div></div>
      </div>`;
    }
    return `<div class="nav__item"><a class="nav__link" href="${href}"${cur}>${word}</a></div>`;
  }).join('\n      ');
  return `<header class="nav nav--split">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">Skip to content</a>
    <a class="nav__logo" href="index.html"><span class="mark" data-mark="stack" aria-hidden="true"></span><span>Samuel<span class="nav__last"> Winoto</span></span></a>
    <nav class="nav__links" aria-label="Main">
      ${items}
    </nav>
    <div class="nav__actions">
      <a class="nav__link" href="${CV}" download>CV</a>
      <a class="btn btn--primary" href="${EMAIL}">${MAIN}</a>
    </div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </div>
</header>`;
}

function footer({ h2, line, photo, alt, pos = '50% 50%' }) {
  return `<footer class="footer closing" id="contact" aria-labelledby="close-h">
  <div class="wrap">
    <div class="closing__cta close--photo">
      <div class="section-head--split">
        <div><h2 id="close-h">${h2}</h2><p class="t-lead">${line}</p></div>
        <a class="btn btn--primary" href="${EMAIL}">${MAIN}${ARROW}</a>
      </div>
      <div class="close__media"><img src="${photo}" alt="${alt}" loading="lazy" style="--pos: ${pos}" data-source="library" data-subject="coffee"></div>
    </div>
    <div class="closing__links">
      <div class="grid">
        <div class="span-4 stack-4">
          <a class="nav__logo" href="index.html"><span class="mark" data-mark="stack" aria-hidden="true"></span><span>Samuel<span class="nav__last"> Winoto</span></span></a>
          <p class="footer__lede">UI/UX design and iOS development, from Tangerang.</p>
        </div>
        <div class="span-2 footer__col"><h3>Pages</h3><ul><li><a href="index.html">About</a></li><li><a href="work.html">Work</a></li><li><a href="experience.html">Experience</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Case studies</h3><ul><li><a href="hora.html">Hora</a></li><li><a href="feelo.html">Feelo</a></li><li><a href="work.html#recipe">Recipe app</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Elsewhere</h3><ul><li><a href="${LINKEDIN}" rel="noopener">LinkedIn</a></li><li><a href="${GITHUB}" rel="noopener">GitHub</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Contact</h3><ul><li><a href="contact.html">Ways to reach me</a></li><li><a href="${CV}" download>CV as PDF</a></li></ul></div>
      </div>
      <div class="footer__legal">
        <span>&copy; 2026 Samuel Jeremy Winoto</span>
        <a class="credits" href="credits.html">Photographs via Wikimedia Commons</a>
      </div>
    </div>
  </div>
</footer>`;
}

const scripts = (diagram = false) => `<script type="module" src="assets/system.js"></script>
<script type="module" src="assets/motion/motion.js"></script>
<script type="module" src="assets/layout/layout.js"></script>
${diagram ? '<script type="module" src="assets/diagrams/mount.js"></script>' : ''}`;

function splitHero({ h1, lead, primary = [EMAIL, MAIN], secondary, media, alt, pos = '50% 50%', kicker }) {
  return `<section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text span-5">
        ${kicker ? `<p class="hero__kicker">${kicker}</p>` : ''}
        <h1 id="hero-h">${h1}</h1>
        <p class="hero__lead">${lead}</p>
        <div class="btn-row"><a class="btn btn--primary" href="${primary[0]}">${primary[1]}${ARROW}</a>${secondary ? `<a class="btn btn--secondary" href="${secondary[0]}">${secondary[1]}</a>` : ''}</div>
      </div>
      <div class="hero__media span-6 start-7">
        <img src="${media}" alt="${alt}" style="--ly-pos: ${pos}" fetchpriority="high" data-source="client" data-subject="work">
      </div>
    </div></div>
  </section>`;
}

function page({ file, title, desc, plan, body, close, moments, css, diagram }) {
  const html = `${head({ title, desc, moments, css })}
<body>
<!-- ${plan} -->
${nav(file)}
<main id="top">
  ${body}
</main>
${footer(close)}
${scripts(diagram)}
</body>
</html>
`;
  writeFileSync(new URL(file, import.meta.url), sizeImgs(html));
}

const ICON = (name, label) => `<img class="tool__icon" src="assets/icons/${name}.svg" alt="" width="40" height="40"><span class="tool__name">${label}</span>`;

// ---------------------------------------------------------------- About (index)
page({
  file: 'index.html',
  title: 'Samuel Winoto: iOS developer and UX designer in Tangerang',
  desc: 'Portfolio of Samuel Jeremy Winoto, an Apple Developer Academy intern and BINUS computer science student who researches, designs in Figma and builds in SwiftUI.',
  plan: `type: service (a designer and developer is hired). site-kind other.
     deal: hero photo (coffee roast stand-in, words on its dark calm right side), nav nav-split, close close-photo,
     footer footer-dark, rhythm space, buttons block, mark stack; palette rose-grey-green (warm stone ground and a
     coffee-plant green: the cafe trade's palette for a coffee-loving designer); type hanken.
     moments: picture-develops (#about, the portrait), word-highlight (#coffee, the statement)`,
  moments: ['picture-develops', 'word-highlight'],
  diagram: true,
  css: `#about .develop { margin: 0; border-radius: var(--r-lg); overflow: hidden; height: 100%; }
#about .develop > img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; }
@media (max-width: 1023px) { #about .develop { height: auto; aspect-ratio: 4 / 3; margin-top: var(--s-7); } }
#work .panel { --p-h: 400px; }
@media (min-width: 1024px) and (max-width: 1279px) { #work, #tools { --h: 2; } }
@media (min-width: 640px) and (max-width: 1023px) { #work, #tools { --h: 2; } #about .develop { aspect-ratio: 2 / 1; } }
@media (max-width: 639px) { #work .panel { --p-h: 320px; } #work, #tools, #about { --hm: 2; } }`,
  body: `<section class="hero hero--photo" data-enter data-calm="left" aria-labelledby="hero-h">
    <picture class="hero__bg" data-phone-fill><source media="(max-width: 639px)" srcset="assets/img/photo-m147143898-780x975.webp 780w" sizes="100vw"><img src="assets/img/photo-m147143898-2400.webp" srcset="assets/img/photo-m147143898-1200.webp 1200w, assets/img/photo-m147143898-2400.webp 2400w" sizes="100vw" width="2400" height="1600" alt="A steel sample trier held out of a coffee roaster, holding a few freshly roasted beans" fetchpriority="high" decoding="async" data-source="library-057" data-subject="roast" style="--ly-pos: 30% 50%; object-position: 30% 50%"></picture>
    <div class="wrap"><div class="hero-text">
      <div class="hero__text">
        <h1 id="hero-h">iOS developer and UX designer</h1>
        <p class="hero__lead">I’m Samuel, a BINUS computer science student and one of 1.43% accepted to Apple Developer Academy. I design in Figma and build in SwiftUI.</p>
        <div class="btn-row"><a class="btn btn--primary" href="${EMAIL}">${MAIN}${ARROW}</a><a class="btn btn--secondary" href="work.html">See my work</a></div>
      </div>
      <dl class="hero__facts">
        <div><dt>Apple Developer Academy</dt><dd>1.43% of applicants accepted</dd></div>
        <div><dt>iOS apps</dt><dd>5 team projects in SwiftUI</dd></div>
        <div><dt>Graduation showcase</dt><dd>Hora, 12 of 35 teams</dd></div>
        <div><dt>BINUS University</dt><dd>GPA 3.73 of 4.00</dd></div>
      </dl>
    </div></div>
  </section>

  <section class="section" id="about" aria-labelledby="about-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head">
          <h2 id="about-h">About me. <span class="muted">Research first, then Swift.</span></h2>
        </div>
        <div class="stack-4 measure">
          <p>I study computer science with a focus on artificial intelligence at BINUS University, and since March 2026 I’ve been an intern at Apple Developer Academy @BINUS.</p>
          <p>The Academy runs on Challenge-Based Learning: we interview people, test concepts with them and only then write code. I like that order. Most of my projects start in field notes and end in SwiftUI.</p>
          <p>On a team I usually sit between design and development: I run usability tests, turn the findings into screens and build the parts that need care, like the sticker page in Feelo.</p>
        </div>
        <p><a class="link" href="experience.html">See my experience</a></p>
      </div>
      <figure class="develop frame--fill span-6 start-7" data-moment="picture-develops"><img src="img/samuel-winoto.webp" alt="Samuel Winoto in a light blue shirt and glasses, in front of a wooden wall" width="1200" height="1600" loading="lazy" data-source="client" data-subject="portrait"></figure>
    </div></div>
  </section>

  <section class="section" id="work" aria-labelledby="work-h">
    <div class="wrap">
      <div class="section-head section-head--row">
        <h2 id="work-h">Three apps from Apple Developer Academy</h2>
        <a class="link" href="work.html">See all four projects</a>
      </div>
      <div class="grid">
        <a class="card card--row card--open span-4" href="hora.html">
          <h3>Hora: iOS audio app for expos</h3>
          <p>Hear a booth presenter in your AirPods over the venue Wi-Fi.</p>
          <div class="panel">${img('img/work/hora-card.webp', 'Hora Focus Hearing and Hearing Everyone screens on iPhone')}</div>
        </a>
        <a class="card card--row card--open span-4" href="feelo.html">
          <h3>Feelo: iOS app for kids’ emotions</h3>
          <p>Children act out feelings and Vision follows their body.</p>
          <div class="panel">${img('img/work/feelo-card.webp', 'Feelo home screen with story and emotion cards on iPad')}</div>
        </a>
        <a class="card card--row card--open span-4" href="work.html#recipe">
          <h3>Recipe app design for bakers</h3>
          <p>Step guides, timers and an Atomic Design system in Figma.</p>
          <div class="panel">${img('img/work/recipe-card.webp', 'Bread baking recipe app home and recipe screens')}</div>
        </a>
      </div>
    </div>
  </section>

  <section class="section" id="tools" aria-labelledby="tools-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head"><h2 id="tools-h">Tools I work in. <span class="muted">Design, iOS and machine learning.</span></h2></div>
        <ul class="rows">
          <li><span class="rows__name">Figma<small>Research boards, flows, prototypes and design systems</small></span><span class="rows__value">Design</span></li>
          <li><span class="rows__name">Swift, SwiftUI and Xcode<small>MVVM, Vision, AVFoundation and Nearby Interaction</small></span><span class="rows__value">iOS</span></li>
          <li><span class="rows__name">Python and PyTorch<small>Speech separation, plus TensorFlow and scikit-learn at BINUS</small></span><span class="rows__value">ML</span></li>
          <li><span class="rows__name">Git and GitHub<small>Branches and pull requests on every team project</small></span><span class="rows__value">Team</span></li>
        </ul>
      </div>
      <div class="panel frame--fill span-6 start-7" data-visual><div class="dg" data-diagram><script type="application/json">{"layout":"hub","alt":"Samuel works across Figma, Swift, Xcode, Python, PyTorch and GitHub.","center":{"label":"Samuel","icon":"ui:user"},"spokes":[{"label":"Figma","icon":"figma"},{"label":"Swift","icon":"swift"},{"label":"Xcode","icon":"xcode"},{"label":"Python","icon":"python"},{"label":"PyTorch","icon":"pytorch"},{"label":"GitHub","icon":"github"}]}</script></div></div>
    </div></div>
  </section>

  <section class="section statement" id="coffee" data-moment="word-highlight" aria-label="Coffee">
    <div class="wrap">
      <p class="t-label">Off the clock</p>
      <p class="mo-wh__text">When I’m not in Figma or Xcode, I’m making coffee. Brewing and design reward the same habit: change one thing, taste the result, and keep going until it works for the person <strong>holding the cup</strong>.</p>
    </div>
  </section>`,
  close: { h2: 'Email Samuel about a role', line: 'Internships and projects in UI/UX design or iOS development.', photo: 'assets/img/photo-m187311853-1200.webp', alt: "A barista's hands tamping ground coffee in a portafilter beside an espresso machine", pos: '58% 50%' },
});

// ---------------------------------------------------------------- Work
page({
  file: 'work.html',
  title: 'Work: Samuel Winoto’s iOS, UX and speech AI projects',
  desc: 'Four projects by Samuel Winoto: Hora and Feelo from Apple Developer Academy, a bread baking recipe app design system and live target-speaker extraction.',
  plan: `type: service. deal: hero split (Hora screens), nav nav-split, close close-photo, footer footer-dark, rhythm space,
     buttons block, mark stack. moment: the peek-list (#projects) swaps the picture to the row in focus.`,
  diagram: true,
  css: `#recipe .frame { aspect-ratio: 16 / 10; }
@media (max-width: 639px) { #tse .panel[data-visual] { display: none; } #tse .tse-chart { display: block; } }
.tse-chart { display: none; aspect-ratio: 4 / 3; }
@media (max-width: 1279px) { #tse .grid > * { grid-column: 1 / -1; } }
@media (max-width: 639px) { #projects { --hm: 2; } }`,
  body: `${splitHero({
    h1: 'Case studies in iOS, UX and speech AI',
    lead: 'Four projects from 2025 and 2026: two Apple Developer Academy apps, a design system for a recipe app, and a model that pulls one voice out of a crowd.',
    primary: ['hora.html', 'Read the Hora case'],
    secondary: ['#projects', 'See all four projects'],
    media: 'img/work/hora-hero.webp', alt: 'Three Hora screens on iPhone: main page, Focus Hearing and Hearing Everyone',
  })}

  <section class="section" id="projects" aria-labelledby="projects-h">
    <div class="wrap">
      <div class="section-head"><h2 id="projects-h">Four projects</h2><p>Point at a row to see the work; open a case for the research behind it.</p></div>
      <div class="grid grid--top fill" data-peek>
        <ul class="rows span-5">
          <li data-peek-to="hora" tabindex="0"><a class="rows__name" href="hora.html">Hora</a><p>An expo app that streams booth presenters to visitors’ AirPods over local Wi-Fi.</p><span class="rows__value">iOS, 2026</span></li>
          <li data-peek-to="feelo" tabindex="0"><a class="rows__name" href="feelo.html">Feelo</a><p>An iPad app where children learn emotions through stories and body movement.</p><span class="rows__value">iPadOS, 2026</span></li>
          <li data-peek-to="recipe" tabindex="0"><a class="rows__name" href="#recipe">Bread baking recipe app</a><p>Step-by-step guides, timers and checklists, built on an Atomic Design system.</p><span class="rows__value">Figma, 2026</span></li>
          <li data-peek-to="tse" tabindex="0"><a class="rows__name" href="#tse">Live target-speaker extraction</a><p>A speech model that keeps the voices you choose and drops the rest.</p><span class="rows__value">PyTorch, 2026</span></li>
        </ul>
        <div class="frame frame--photo frame--fill span-6 start-7">
          <img class="frame__img" data-peek-for="hora" src="img/work/hora-card.webp" alt="Hora Focus Hearing and Hearing Everyone screens on iPhone">
          <img class="frame__img" data-peek-for="feelo" src="img/work/feelo-card.webp" alt="Feelo home screen on iPad" hidden>
          <img class="frame__img" data-peek-for="recipe" src="img/work/recipe-card.webp" alt="Bread baking recipe app screens" hidden>
          <img class="frame__img" data-peek-for="tse" src="img/work/tse-card.webp" alt="Bar chart of separation quality for three speech models" hidden>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="recipe" aria-labelledby="recipe-h">
    <div class="wrap">
      <div class="section-head"><h2 id="recipe-h">Bread baking recipe app. <span class="muted">Challenge 3 at the Academy.</span></h2>
        <p>I designed the app in Figma for home bakers: a guide for each step, a timer for each rise and a checklist of ingredients. Every screen is built from one design system of atoms, molecules and organisms.</p></div>
      <div class="grid">
        <div class="frame frame--photo span-6">${img('img/work/recipe-screens.webp', 'Recipe app home, bread list and recipe screens in light and dark mode')}</div>
        <div class="frame frame--photo span-6">${img('img/work/recipe-system.webp', 'Recipe card, step card and ingredient list components from the design system')}</div>
      </div>
    </div>
  </section>

  <section class="section" id="tse" aria-labelledby="tse-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head"><h2 id="tse-h">Live target-speaker extraction</h2>
          <p>A speech model that hears a group conversation and keeps only the people you enrolled with a short voice sample. It grew out of Hora’s research into hearing one presenter in a loud hall.</p></div>
        <ul class="rows">
          <li><span class="rows__name">Compared three models<small>SpeakerBeam-SS, SepFormer and WeSep on Libri3Mix and real recordings</small></span><span class="rows__value">+24 dB</span></li>
          <li><span class="rows__name">Picked the right speaker<small>ECAPA-TDNN embeddings matched 12 of 12 unseen speakers, up from 7</small></span><span class="rows__value">12 / 12</span></li>
          <li><span class="rows__name">Made it live<small>We fine-tuned a causal WeSep model on simulated group talk</small></span><span class="rows__value">0.17 s</span></li>
        </ul>
        <p class="t-small">Python and PyTorch. SI-SDRi rose from +0.7 dB to +24 dB offline, and from about 3 to 11 dB live.</p>
      </div>
      <div class="frame frame--photo tse-chart">${img('img/work/tse-card.webp', 'Bar chart: separation quality rose from +0.7 dB to +24 dB offline and to +11 dB live')}</div>
      <div class="panel frame--fill span-6 start-7" data-visual><div class="dg" data-diagram><script type="application/json">{"layout":"lanes","alt":"A group conversation goes into SepFormer, which splits it into three voices; ECAPA picks the enrolled one.","curve":"curve","input":{"label":"Mix","icon":"ui:mic","meta":"3 voices"},"core":{"label":"SepFormer","icon":"ui:cpu"},"lanes":[{"label":"A","icon":"ui:audio-lines","meta":"kept"},{"label":"B","icon":"ui:audio-lines","meta":"cut"},{"label":"C","icon":"ui:audio-lines","meta":"cut"}],"output":{"label":"Match","icon":"ui:headphones","done":true}}</script></div></div>
    </div></div>
  </section>`,
  close: { h2: 'Email Samuel about a project', line: 'Happy to walk you through any of these cases on a call.', photo: 'assets/img/photo-m28989985-1200.webp', alt: 'A hand holding a small white cup under a bottomless portafilter as espresso runs', pos: '62% 62%' },
});

// ---------------------------------------------------------------- Hora
page({
  file: 'hora.html',
  title: 'Hora case study: expo audio for visitors in AirPods',
  desc: 'How Samuel Winoto’s Apple Developer Academy team designed Hora, an iOS app that streams booth presenters to visitors over local Wi-Fi.',
  plan: `type: service, case study. deal: hero split (Hora screens), nav nav-split, close close-photo, footer footer-dark,
     rhythm space, buttons block, mark stack.`,
  css: `.screens { display: grid; grid-template-columns: repeat(4, minmax(0, 236px)); justify-content: space-between; gap: var(--s-5); }
.changes { list-style: none; margin: 0 0 var(--s-7); padding: 0; }
.changes .t-card { font-weight: 500; margin: 0 0 var(--s-2); }
.changes p { margin: 0; }
#roast .frame { min-height: 240px; }
@media (max-width: 1023px) { .changes li { grid-column: span 6; } }
@media (max-width: 639px) { .changes li { grid-column: 1 / -1; } #roast { --hm: 2; } }
.screens img { width: 100%; height: auto; border-radius: var(--r-lg); display: block; }
@media (min-width: 640px) and (max-width: 1023px) { .screens { grid-template-columns: repeat(3, minmax(0, 1fr)); justify-content: stretch; } .screens img:nth-child(4) { display: none; } }
@media (max-width: 639px) { .screens { grid-template-columns: repeat(2, minmax(0, 1fr)); justify-content: stretch; gap: var(--s-3); } }`,
  body: `${splitHero({
    h1: 'Hora: iOS app design for loud expos',
    lead: 'An iOS app our Academy team built. Presenters speak into their iPhone; visitors near the booth hear them in their AirPods over the venue Wi-Fi, with no internet.',
    secondary: ['#visitor', 'See the screens'],
    media: 'img/work/hora-hero.webp', alt: 'Three Hora screens on iPhone: main page, Focus Hearing and Hearing Everyone',
    kicker: 'Graduation showcase, 12 of 35 teams',
  })}

  <section class="section" id="problem" aria-labelledby="problem-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head"><h2 id="problem-h">The expo problem Hora solves</h2></div>
        <div class="stack-4 measure">
          <p>At an exhibition, visitors struggle to hear a presenter over the crowd, and presenters end up shouting. Tour-guide headsets fix it, but they cost money and need staff to hand them out.</p>
          <p>Our goal was to make the talk clear without changing how an expo feels: no new hardware for visitors, nothing to install at the door, and no recording of anyone.</p>
        </div>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">${img('img/work/hora-personas.webp', 'Hora research boards: presenter and visitor personas with their needs and pains')}</div>
    </div></div>
  </section>

  <section class="section" id="role" aria-labelledby="role-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head"><h2 id="role-h">My part in the team</h2><p>Hora was a team project; I didn’t lead it. These were mine.</p></div>
        <ul class="rows">
          <li><span class="rows__name">Daily task planning<small>Split each day’s work across design and code</small></span></li>
          <li><span class="rows__name">Voice separation research<small>How to keep one presenter’s voice in a noisy hall</small></span></li>
          <li><span class="rows__name">UWB devices and calibration<small>Paired IoT UWB devices with Nearby Interaction</small></span></li>
          <li><span class="rows__name">Local network relay<small>Streams a presenter’s audio to iPhones with no internet</small></span></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">${img('img/work/hora-presenter.webp', 'Hora presenter screens: fill in identity, microphone on and test mic')}</div>
    </div></div>
  </section>

  <section class="section" id="visitor" aria-labelledby="visitor-h">
    <div class="wrap">
      <div class="section-head"><h2 id="visitor-h">The visitor flow</h2><p>Join the event Wi-Fi, allow nearby access, put on AirPods, then switch between hearing everyone and focusing on one booth.</p></div>
      <div class="screens" data-visual>
        <img src="img/work/hora-permissions.webp" alt="Hora asks to join the event Wi-Fi and find nearby booths" loading="lazy">
        <img src="img/work/hora-airpods.webp" alt="Hora suggests putting on AirPods for better hearing" loading="lazy">
        <img src="img/work/hora-hearing-everyone.webp" alt="Hora Hearing Everyone screen with nearby booths" loading="lazy">
        <img src="img/work/hora-focus-hearing.webp" alt="Hora Focus Hearing screen locked on one booth" loading="lazy">
      </div>
    </div>
  </section>

  <section class="section" id="roast" aria-labelledby="roast-h">
    <div class="wrap">
      <div class="section-head"><h2 id="roast-h">Hora’s design review changes</h2><p>Mentors and peers took the screens apart in a design roast. We kept a list and fixed it in the prototype.</p></div>
      <ul class="changes grid">
        <li class="span-3"><p class="t-card">One page for presenters</p><p>Identity and terms fill in on a single page.</p></li>
        <li class="span-3"><p class="t-card">One permission per button</p><p>No tap asks for several permissions at once.</p></li>
        <li class="span-3"><p class="t-card">Clearer icons</p><p>An icon-only connect button and a transcript icon.</p></li>
        <li class="span-3"><p class="t-card">No recording, in writing</p><p>The terms say plainly that nothing is recorded.</p></li>
      </ul>
      <div class="frame frame--photo fill">${img('img/work/hora-prototype.webp', 'The revised Hora visitor prototype, every screen and the links between them')}</div>
    </div>
  </section>`,
  close: { h2: 'Email Samuel about Hora', line: 'I can demo the flow and talk through the UWB research.', photo: 'assets/img/photo-m147143894-1200.webp', alt: 'A steel sample trier pulled from a coffee roaster drum, holding pale green beans mid-roast' },
});

// ---------------------------------------------------------------- Feelo
page({
  file: 'feelo.html',
  title: 'Feelo case study: an iPad app that teaches kids emotions',
  desc: 'How Samuel Winoto researched colour and shape for children and built Feelo’s sticker page in SwiftUI at Apple Developer Academy.',
  plan: `type: service, case study. deal: hero split (Feelo on iPad), nav nav-split, close close-photo, footer footer-dark,
     rhythm space, buttons block, mark stack.`,
  css: `.screens3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s-5); }
.screens3 img { width: 100%; height: auto; border-radius: var(--r-lg); display: block; }
@media (min-width: 1024px) { .screens3 { grid-template-columns: 1fr 1fr; } .screens3 img:nth-child(3) { display: none; } }
@media (min-width: 640px) and (max-width: 1023px) { .screens3 { grid-template-columns: 1fr; } .screens3 img:not(:first-child) { display: none; } }
@media (max-width: 639px) { .screens3 { grid-template-columns: 1fr; gap: var(--s-4); } .screens3 img:nth-child(3) { display: none; } }`,
  body: `${splitHero({
    h1: 'Feelo: iOS design that teaches kids emotions',
    lead: 'A team app from Apple Developer Academy. Children follow a short story, then act out the feeling with their body while Apple’s Vision framework follows the movement.',
    secondary: ['#stickers', 'See the sticker page'],
    media: 'img/work/feelo-hero.webp', alt: 'Feelo home screen on iPad with stories and emotion cards',
  })}

  <section class="section" id="research" aria-labelledby="research-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head"><h2 id="research-h">Feelo’s colours and shapes</h2></div>
        <div class="stack-4 measure">
          <p>Bright, saturated screens overstimulate young children. I read up on child-friendly shapes, characters and palettes and chose soft, low-brightness colours and rounded shapes.</p>
          <p>Then I turned the findings into the UI, checking colour contrast and working to Apple’s Human Interface Guidelines and the Gestalt principles, so grouped things look grouped.</p>
        </div>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">${img('img/work/feelo-components.webp', 'Feelo master components: rounded buttons, cards and the soft colour palette')}</div>
    </div></div>
  </section>

  <section class="section" id="flow" aria-labelledby="flow-h">
    <div class="wrap">
      <div class="section-head"><h2 id="flow-h">Feelo’s story flow</h2><p>An animated opening sets the scene, then an activity asks the child to move; finishing it earns a sticker.</p></div>
      <div class="screens3" data-visual>
        <img src="img/work/feelo-intro.webp" alt="Feelo story opening scene" loading="lazy">
        <img src="img/work/feelo-activity.webp" alt="Feelo activity scene where the child acts out the emotion" loading="lazy">
        <img src="img/work/feelo-completion.webp" alt="Feelo completion page with a new sticker" loading="lazy">
      </div>
    </div>
  </section>

  <section class="section" id="stickers" aria-labelledby="stickers-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head"><h2 id="stickers-h">Feelo’s sticker page, built by me</h2><p>Each finished activity earns the child a sticker. Tap one and it flips to show the emotion it teaches.</p></div>
        <ul class="rows">
          <li><span class="rows__name">SwiftUI with MVVM<small>A view model loads stickers from the story progress</small></span></li>
          <li><span class="rows__name">Flip cards and idle motion<small>A spring flip on tap; unlocked stickers bob gently</small></span></li>
          <li><span class="rows__name">Rounded shapes for every slot<small>Triangles, stars and diamonds with soft corners</small></span></li>
          <li><span class="rows__name">Fits every iPad<small>One canvas that scales, and it respects Reduce Motion</small></span></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">${img('img/work/feelo-stickers.webp', 'Feelo sticker collection page with a 3 by 2 grid of stickers')}</div>
    </div></div>
  </section>`,
  close: { h2: 'Email Samuel about Feelo', line: 'I’d gladly show the sticker page code and the research boards.', photo: 'assets/img/photo-m28989985-1200.webp', alt: 'A hand holding a small white cup under a bottomless portafilter as espresso runs', pos: '62% 62%' },
});

// ---------------------------------------------------------------- Experience
page({
  file: 'experience.html',
  title: 'Experience: Samuel Winoto at Apple Developer Academy and BINUS',
  desc: 'Samuel Winoto’s experience: Apple Developer Academy @BINUS intern in 2026, HIMTI and BNCC at BINUS University, and a computer science degree in AI.',
  plan: `type: service. deal: hero split (coffee stand-in), nav nav-split, close close-photo, footer footer-dark, rhythm space,
     buttons block, mark stack.`,
  body: `${splitHero({
    h1: 'Experience at Apple Developer Academy',
    lead: 'Ten months as an intern in Apple’s research-led iOS programme at BINUS, two student organisations, and a computer science degree in artificial intelligence.',
    secondary: [CV, 'Download my CV'],
    media: 'img/work/hora-presenter.webp', alt: 'Hora presenter screens built during the Academy',
  })}

  <section class="section" id="academy" aria-labelledby="academy-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head"><h2 id="academy-h">Intern, Apple Developer Academy @BINUS</h2><p>March to December 2026, Tangerang.</p></div>
        <ul class="rows">
          <li><span class="rows__name">Selected for the programme<small>An intake that accepted 1.43% of applicants</small></span></li>
          <li><span class="rows__name">Challenge-Based Learning<small>Field and desk research shaped into iOS concepts</small></span></li>
          <li><span class="rows__name">Concept and usability tests<small>Prototypes changed by real users before we built them</small></span></li>
          <li><span class="rows__name">Five team apps in SwiftUI<small>Across design and development, on every project</small></span></li>
          <li><span class="rows__name">Graduation showcase<small>Hora, chosen as one of 12 out of 35 teams</small></span></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">${img('img/work/feelo-card.webp', 'Feelo on iPad, one of the Academy team apps')}</div>
    </div></div>
  </section>

  <section class="section" id="campus" aria-labelledby="campus-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head"><h2 id="campus-h">BINUS University and its clubs</h2></div>
        <ul class="rows">
          <li><span class="rows__name">Computer Science, Artificial Intelligence<small>Bina Nusantara University, since September 2023</small></span><span class="rows__value">GPA 3.73</span></li>
          <li><span class="rows__name">HIMTI, Activist of Academic Event<small>Technical subdivision of the HIMTI Techno Event</small></span><span class="rows__value">2025 to 2026</span></li>
          <li><span class="rows__name">BNCC, Regeneration Candidate<small>Laravel back-end, leadership and professional training</small></span><span class="rows__value">2024 to 2025</span></li>
        </ul>
        <p class="t-small muted">Bahasa Indonesia is my first language; I work in English.</p>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7"><img class="frame__img" src="assets/img/photo-m147143894-1200.webp" alt="A steel sample trier pulled from a coffee roaster drum, holding pale green beans mid-roast" loading="lazy" data-source="library-057" data-subject="roast"></div>
    </div></div>
  </section>`,
  close: { h2: 'Email Samuel about an internship', line: 'Design, iOS or both. The CV has the full list.', photo: 'assets/img/photo-m187311853-1200.webp', alt: "A barista's hands tamping ground coffee in a portafilter beside an espresso machine", pos: '58% 50%' },
});

// ---------------------------------------------------------------- Contact
page({
  file: 'contact.html',
  title: 'Contact Samuel Winoto: email, LinkedIn, GitHub and CV',
  desc: 'Reach Samuel Winoto, UI/UX designer and iOS developer in Tangerang, by email or LinkedIn, see his code on GitHub, or download his CV.',
  plan: `type: service. deal: hero split (coffee stand-in; the dealt film hero was dealt again: no film), nav nav-split,
     close close-photo, footer footer-dark, rhythm space, buttons block, mark stack.`,
  css: `.contact-rows .rows__name { display: flex; align-items: center; gap: var(--s-4); }
.contact-rows img { width: 32px; height: 32px; }`,
  body: `${splitHero({
    h1: 'Contact Samuel about design or iOS work',
    lead: 'Email reaches me fastest. My code is on GitHub, my history on LinkedIn, and the one-page CV has the rest.',
    secondary: [CV, 'Download my CV'],
    media: 'assets/img/photo-m28989985-1200.webp', alt: 'A hand holding a small white cup under a bottomless portafilter as espresso runs', pos: '62% 62%',
  })}

  <section class="section" id="links" aria-labelledby="links-h">
    <div class="wrap"><div class="grid grid--top fill">
      <div class="span-6">
        <div class="section-head"><h2 id="links-h">Four ways to reach me</h2><p>Based in Tangerang, Indonesia. I write in English or Bahasa Indonesia.</p></div>
        <ul class="rows contact-rows">
          <li><a class="rows__name" href="${EMAIL}"><img src="assets/icons/gmail.svg" alt="" width="24" height="24" loading="lazy">Email</a><p>For roles, projects and questions about a case.</p></li>
          <li><a class="rows__name" href="${LINKEDIN}" rel="noopener"><img src="assets/icons/linkedin.svg" alt="" width="24" height="24" loading="lazy">LinkedIn</a><p>My experience and the people I’ve worked with.</p></li>
          <li><a class="rows__name" href="${GITHUB}" rel="noopener"><img src="assets/icons/github.svg" alt="" width="24" height="24" loading="lazy">GitHub</a><p>Swift, Python and the code behind my projects.</p></li>
          <li><a class="rows__name" href="${CV}" download><img src="assets/icons/pdf.svg" alt="" width="24" height="24" loading="lazy">CV</a><p>One page, as a PDF.</p></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">${img('img/samuel-winoto.webp', 'Samuel Winoto in a light blue shirt and glasses', 'style="object-position: 50% 30%"')}</div>
    </div></div>
  </section>`,
  close: { h2: 'Email Samuel today', line: 'Tell me about the role or project and when you need someone.', photo: 'assets/img/photo-m147143894-1200.webp', alt: 'A steel sample trier pulled from a coffee roaster drum, holding pale green beans mid-roast' },
});

console.log('pages written');
