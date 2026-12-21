const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repo = process.env.GITHUB_WORKSPACE || process.cwd();
process.chdir(repo);

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

function replaceOnce(html, regex, replacement, label) {
  const global = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : regex.flags + 'g');
  const matches = html.match(global);
  if (!matches || matches.length !== 1) {
    throw new Error('Expected 1 match for ' + label + ', found ' + (matches ? matches.length : 0));
  }
  return html.replace(regex, replacement);
}

const CSS_BLOCK = `

/* CASE STUDIES, HERO WALKTHROUGH + PROJECT HIGHLIGHTS */

/* HERO STATUS BADGE */
.hero-badges {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 26px;
}

.hero-badges .hero-label {
    margin-bottom: 0;
}

.hero-status {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 5px 13px 5px 10px;
    border: 1px solid rgba(52, 211, 153, 0.4);
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.1);
    color: #A7F3D0;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
}

.hero-status i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--gold-light);
    animation: statusPulse 2.2s ease-out infinite;
}

@keyframes statusPulse {
    0%   { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55); }
    70%  { box-shadow: 0 0 0 8px rgba(52, 211, 153, 0); }
    100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
}

/* HERO WALKTHROUGH */
.hero-frames {
    position: relative;
    width: 100%;
    aspect-ratio: 2238 / 1800;
    background: #0B120E;
}

.hero-frames .hero-frame {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    opacity: 0;
    transition: opacity 0.9s ease, transform 4s ease;
}

.hero-frames .hero-frame.is-active {
    opacity: 1;
}

.hero-dots {
    position: absolute;
    right: 14px;
    bottom: 24px;
    z-index: 2;
    display: flex;
    gap: 6px;
}

.hero-dots span {
    display: block;
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.3);
    transition: width 0.3s ease, background 0.3s ease;
}

.hero-dots span.is-active {
    width: 20px;
    background: var(--gold-light);
}

/* PROJECT CARD ACTIONS */
.project-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
}

.project-card .project-case-link {
    display: inline-flex;
    align-items: center;
    padding: 12px 20px;
    border-radius: 6px;
    border: 1px solid rgba(16, 185, 129, 0.5);
    color: var(--gold);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    white-space: nowrap;
    transition: all 0.3s ease;
}

.project-card .project-case-link:hover,
.project-card .project-case-link:focus-visible {
    background: rgba(16, 185, 129, 0.14);
    border-color: var(--gold-light);
    color: var(--gold-light);
    transform: translateY(-2px);
}

.project-card.voltix-project .project-case-link {
    border-color: rgba(142, 154, 255, 0.5);
    color: #8E9AFF;
}

.project-card.voltix-project .project-case-link:hover,
.project-card.voltix-project .project-case-link:focus-visible {
    background: rgba(142, 154, 255, 0.14);
    border-color: #C7CEFF;
    color: #C7CEFF;
}

/* PROJECT HIGHLIGHTS */
.project-highlights {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 16px;
}

.project-highlights li {
    padding: 7px 13px;
    border: 1px solid rgba(16, 185, 129, 0.35);
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.07);
    color: var(--gray);
    font-size: 12px;
    line-height: 1.4;
}

.project-highlights strong {
    color: var(--gold-light);
    font-weight: 700;
}

.voltix-project .project-highlights li {
    border-color: rgba(142, 154, 255, 0.35);
    background: rgba(142, 154, 255, 0.08);
}

.voltix-project .project-highlights strong {
    color: #C7CEFF;
}

/* CASE STUDY PAGES */
.case-page {
    --case-accent: #10B981;
    --case-accent-light: #34D399;
    --case-accent-ink: #04120C;
    --case-accent-soft: rgba(16, 185, 129, 0.12);
    --case-accent-border: rgba(16, 185, 129, 0.45);
}

.case-page.case-voltix {
    --case-accent: #8E9AFF;
    --case-accent-light: #C7CEFF;
    --case-accent-ink: #070B1C;
    --case-accent-soft: rgba(142, 154, 255, 0.12);
    --case-accent-border: rgba(142, 154, 255, 0.45);
}

.case-nav {
    gap: 20px;
}

.case-nav-links {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 22px;
}

.case-nav-links a {
    color: var(--gray);
    font-size: 13px;
    transition: color 0.3s ease;
}

.case-nav-links a:hover {
    color: var(--case-accent-light);
}

.case-nav-links a.nav-contact {
    padding: 10px 18px;
    border: 1px solid var(--case-accent);
    border-radius: 4px;
    color: var(--case-accent);
}

.case-nav-links a.nav-contact:hover {
    background: var(--case-accent);
    color: var(--case-accent-ink);
}

.case-main {
    padding: 0 10% 84px;
}

.case-hero {
    padding: 72px 0 48px;
    border-bottom: 1px solid var(--border);
}

.case-hero .eyebrow {
    color: var(--case-accent);
}

.case-hero h1 {
    margin: 14px 0 16px;
    font-size: clamp(40px, 6vw, 72px);
    line-height: 1.05;
    letter-spacing: -2px;
    font-weight: 800;
}

.case-hero h1 span {
    color: var(--case-accent);
}

.case-tagline {
    max-width: 640px;
    color: var(--gray);
    font-size: 16px;
}

.case-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 28px;
}

.case-page .btn-primary {
    background: var(--case-accent);
    border-color: var(--case-accent);
    color: var(--case-accent-ink);
}

.case-page .btn-primary:hover {
    background: var(--case-accent-light);
    border-color: var(--case-accent-light);
    color: var(--case-accent-ink);
}

.case-page .btn-secondary {
    border-color: var(--case-accent-border);
}

.case-page .btn-secondary:hover {
    background: var(--case-accent-soft);
    border-color: var(--case-accent);
    color: var(--case-accent-light);
}

.case-stats {
    list-style: none;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-top: 36px;
}

.case-stats li {
    padding: 18px 16px;
    background: #060B08;
    border: 1px solid var(--border);
    border-radius: 10px;
}

.case-stats strong {
    display: block;
    color: var(--case-accent-light);
    font-size: 26px;
    font-weight: 800;
    line-height: 1.15;
    letter-spacing: -0.5px;
}

.case-stats span {
    display: block;
    margin-top: 4px;
    color: var(--gray);
    font-size: 12px;
    line-height: 1.5;
}

.case-section {
    padding-top: 56px;
}

.case-section h2,
.case-next h2 {
    margin-bottom: 18px;
    font-size: clamp(26px, 3.4vw, 38px);
    font-weight: 800;
    letter-spacing: -1px;
}

.case-section h2 span,
.case-next h2 span {
    color: var(--case-accent);
}

.case-section > p {
    max-width: 760px;
    margin-bottom: 14px;
    color: var(--gray);
    font-size: 15px;
}

.case-features {
    list-style: none;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
    margin-top: 26px;
}

.case-features li {
    padding: 24px 22px;
    background: #060B08;
    border: 1px solid var(--border);
    border-radius: 12px;
}

.case-features h3 {
    margin-bottom: 8px;
    color: var(--white);
    font-size: 17px;
}

.case-features p {
    color: var(--gray);
    font-size: 13px;
    line-height: 1.7;
}

.case-shots {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 22px;
    margin-top: 26px;
}

.case-shots figure {
    margin: 0;
}

.case-shots img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 10px;
    border: 1px solid var(--case-accent-border);
    background: #0B120E;
}

.case-shots figcaption {
    margin-top: 10px;
    color: var(--gray);
    font-size: 13px;
    line-height: 1.5;
}

.case-shots figcaption strong {
    color: var(--case-accent-light);
}

.case-next {
    margin-top: 56px;
    padding: 34px 30px;
    background: #060B08;
    border: 1px solid var(--case-accent-border);
    border-radius: 14px;
}

.case-next > p {
    max-width: 640px;
    color: var(--gray);
    font-size: 14px;
}

.case-note {
    margin-top: 26px;
    color: #7D8A82;
    font-size: 12px;
}

@media (max-width: 900px) {
    .case-stats {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .case-features {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 650px) {
    .case-main {
        padding: 0 6% 60px;
    }

    .case-hero {
        padding: 44px 0 34px;
    }

    .case-nav .logo img {
        width: 190px;
    }

    .case-nav-links {
        gap: 12px;
    }

    .case-nav-links a {
        font-size: 12px;
    }

    .case-nav-links a.nav-contact {
        display: none;
    }

    .case-shots {
        grid-template-columns: 1fr;
    }

    .case-next {
        padding: 26px 20px;
    }

    .case-stats strong {
        font-size: 22px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .hero-status i {
        animation: none;
    }

    .hero-dots span {
        transition: none;
    }
}
`;

function main() {
  const indexPath = path.join(repo, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');

  // 1. Hero badge row
  html = replaceOnce(
    html,
    /<span class="hero-label">WEB DESIGN &amp; DEVELOPMENT<\/span>/,
    '<div class="hero-badges">\n            <span class="hero-status"><i aria-hidden="true"></i> Open for new projects</span>\n            <span class="hero-label">WEB DESIGN &amp; DEVELOPMENT</span>\n        </div>',
    'hero label'
  );

  // 2. Hero walkthrough frames
  html = replaceOnce(
    html,
    /<img src="Images\/touchline-home\.png" alt="TOUCHLINE online sports equipment store homepage">/,
    '<div class="hero-frames">\n                <img class="hero-frame is-active" src="Images/touchline-home.png" alt="TOUCHLINE online sports equipment store homepage">\n                <img class="hero-frame" src="Images/touchline-shop-all-products.png" alt="TOUCHLINE shop all products page with filters" loading="lazy">\n                <img class="hero-frame" src="Images/touchline-product-page.png" alt="TOUCHLINE product page for Adidas Predator Pro goalkeeper gloves" loading="lazy">\n            </div>\n            <div class="hero-dots" aria-hidden="true"><span class="is-active"></span><span></span><span></span></div>',
    'hero image'
  );

  // 3. TOUCHLINE card actions
  html = replaceOnce(
    html,
    /<a href="https:\/\/juk3p\.github\.io\/TOUCHLINE\/"\s+target="_blank"\s+rel="noopener noreferrer"\s+class="project-link">\s*Visit Live Site ↗\s*<\/a>/,
    '<div class="project-actions">\n                        <a href="https://juk3p.github.io/TOUCHLINE/"\n                           target="_blank"\n                           rel="noopener noreferrer"\n                           class="project-link">Visit Live Site ↗</a>\n                        <a href="case-touchline.html" class="project-case-link">Read Case Study →</a>\n                    </div>',
    'TOUCHLINE live button'
  );

  // 4. VOLTIX card actions
  html = replaceOnce(
    html,
    /<a href="https:\/\/juk3p\.github\.io\/VOLTIX\/"\s+target="_blank"\s+rel="noopener noreferrer"\s+class="project-link">\s*Visit Live Site ↗\s*<\/a>/,
    '<div class="project-actions">\n                        <a href="https://juk3p.github.io/VOLTIX/"\n                           target="_blank"\n                           rel="noopener noreferrer"\n                           class="project-link">Visit Live Site ↗</a>\n                        <a href="case-voltix.html" class="project-case-link">Read Case Study →</a>\n                    </div>',
    'VOLTIX live button'
  );

  // 5. TOUCHLINE highlights
  html = replaceOnce(
    html,
    /(and links to trusted retailers\.\s*<\/p>)/,
    '$1\n\n                <ul class="project-highlights" aria-label="TOUCHLINE highlights">\n                    <li><strong>12</strong> products</li>\n                    <li><strong>3</strong> category filters</li>\n                    <li><strong>14</strong> product pages</li>\n                    <li><strong>Demo</strong> cart</li>\n                </ul>',
    'TOUCHLINE description'
  );

  // 6. VOLTIX highlights
  html = replaceOnce(
    html,
    /(has its own logo, drawn as a custom vector graphic\.\s*<\/p>)/,
    '$1\n\n                <ul class="project-highlights" aria-label="VOLTIX highlights">\n                    <li><strong>12</strong> real store listings</li>\n                    <li><strong>3</strong> stores: Newegg, Amazon, Walmart</li>\n                    <li><strong>1080p / 1440p / 4K</strong> filters</li>\n                    <li><strong>Demo</strong> cart</li>\n                </ul>',
    'VOLTIX description'
  );

  // 7. Walkthrough script
  html = replaceOnce(
    html,
    /<script src="script\.js\?v=3" defer><\/script>/,
    '<script src="script.js?v=3" defer></script>\n    <script src="walkthrough.js?v=1" defer></script>',
    'script tag'
  );

  // 8. Stylesheet version
  if (!html.includes('style-update.css?v=6')) {
    throw new Error('Expected style-update.css?v=6 in index.html');
  }
  html = html.replace('style-update.css?v=6', 'style-update.css?v=7');

  // Sanity checks
  const caseLinks = (html.match(/class="project-case-link"/g) || []).length;
  const frames = (html.match(/class="hero-frame(?: is-active)?"/g) || []).length;
  if (caseLinks !== 2) throw new Error('Expected 2 case study links, found ' + caseLinks);
  if (frames !== 3) throw new Error('Expected 3 hero frames, found ' + frames);
  if (!html.includes('walkthrough.js?v=1')) throw new Error('Walkthrough script missing');
  fs.writeFileSync(indexPath, html);
  console.log('index.html patched: case links=' + caseLinks + ', hero frames=' + frames);

  // CSS append
  const cssPath = path.join(repo, 'style-update.css');
  let css = fs.readFileSync(cssPath, 'utf8');
  const marker = 'CASE STUDIES, HERO WALKTHROUGH + PROJECT HIGHLIGHTS';
  if (!css.includes(marker)) {
    fs.writeFileSync(cssPath, css.replace(/\s+$/, '') + CSS_BLOCK);
    console.log('style-update.css patched');
  } else {
    console.log('CSS block already present');
  }

  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  run('git add index.html style-update.css');
  run('git commit -m "Add case study links, hero walkthrough, project highlights and status badge" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      run('git push origin HEAD:main');
      console.log('Pushed on attempt', attempt);
      return;
    } catch (error) {
      console.log('Push attempt', attempt, 'failed, rebasing and retrying');
      run('git pull --rebase origin main');
    }
  }

  throw new Error('Could not push after 5 attempts');
}

main();
