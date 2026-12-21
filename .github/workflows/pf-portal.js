const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repo = process.env.GITHUB_WORKSPACE || process.cwd();
process.chdir(repo);

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

function replaceCount(text, from, to, expected, label) {
  const parts = text.split(from);
  const count = parts.length - 1;
  if (count !== expected) {
    throw new Error('Expected ' + expected + ' of [' + label + '], found ' + count);
  }
  return parts.join(to);
}

const CSS_BLOCK = `

/* CLIENT PORTAL (DEMO) + NAV FIT FOR EXTRA LINK */

/* NAV FIT WITH CLIENT LOGIN LINK */
@media (min-width: 651px) and (max-width: 1240px) {
    .navbar {
        padding: 0 5%;
    }

    .nav-links {
        gap: 20px;
    }

    .nav-links a {
        font-size: 12px;
    }

    .nav-links .nav-contact {
        padding: 10px 16px;
    }

    .logo img {
        width: 220px;
    }
}

@media (min-width: 651px) and (max-width: 820px) {
    .nav-links {
        gap: 12px;
    }

    .nav-links a {
        font-size: 11px;
    }

    .nav-links .nav-contact {
        padding: 8px 12px;
    }

    .logo img {
        width: 165px;
    }
}

@media (max-width: 650px) {
    .case-nav .logo img {
        width: 150px;
    }

    .case-nav-links {
        gap: 10px;
    }

    .case-nav-links a {
        font-size: 11px;
    }
}

/* PORTAL LAYOUT */
.portal-main {
    padding: 44px 10% 84px;
}

.portal-demo-note {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    padding: 13px 18px;
    border: 1px solid rgba(251, 191, 36, 0.4);
    border-radius: 10px;
    background: rgba(251, 191, 36, 0.08);
    color: #D6C89A;
    font-size: 13px;
    line-height: 1.5;
}

.portal-demo-note strong {
    padding: 3px 9px;
    border-radius: 999px;
    background: rgba(251, 191, 36, 0.9);
    color: #1B1404;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.8px;
    text-transform: uppercase;
}

.portal-login[hidden],
.portal-dashboard[hidden],
.portal-panel[hidden] {
    display: none;
}

/* LOGIN CARD */
.portal-card {
    max-width: 470px;
    margin: 36px auto 0;
    padding: 36px 34px;
    background: #060B08;
    border: 1px solid rgba(16, 185, 129, 0.35);
    border-radius: 16px;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}

.portal-card h1 {
    margin: 12px 0 10px;
    font-size: clamp(30px, 4vw, 40px);
    font-weight: 800;
    letter-spacing: -1px;
    line-height: 1.1;
}

.portal-card h1 span {
    color: var(--gold);
}

.portal-lead {
    color: var(--gray);
    font-size: 14px;
    line-height: 1.7;
}

.portal-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-top: 24px;
}

.portal-field {
    display: flex;
    flex-direction: column;
    gap: 7px;
}

.portal-field label {
    color: var(--gray);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1.2px;
    text-transform: uppercase;
}

.portal-field input {
    width: 100%;
    padding: 13px 14px;
    background: #0A120D;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 8px;
    color: var(--white);
    font-family: inherit;
    font-size: 14px;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.portal-field input::placeholder {
    color: #5F6D64;
}

.portal-field input:focus {
    outline: none;
    border-color: var(--gold);
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.18);
}

.portal-submit {
    width: 100%;
    border: 0;
    font-family: inherit;
    cursor: pointer;
}

.portal-text-link {
    align-self: flex-start;
    padding: 0;
    background: none;
    border: 0;
    color: var(--gold-light);
    font-family: inherit;
    font-size: 13px;
    cursor: pointer;
}

.portal-text-link:hover {
    text-decoration: underline;
}

.portal-status {
    margin: 0;
    color: #F3D58A;
    font-size: 13px;
    line-height: 1.6;
}

.portal-status:empty {
    display: none;
}

.portal-divider {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 24px 0 18px;
    color: #7D8A82;
    font-size: 11px;
    letter-spacing: 1.2px;
    text-transform: uppercase;
}

.portal-divider::before,
.portal-divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--border);
}

.portal-demo-btn {
    width: 100%;
    text-align: center;
    font-family: inherit;
    cursor: pointer;
}

.portal-hint {
    margin-top: 12px;
    color: #7D8A82;
    font-size: 12px;
    text-align: center;
}

/* DASHBOARD */
.portal-dashboard {
    margin-top: 34px;
}

.portal-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 18px;
}

.portal-head h1 {
    margin: 10px 0 6px;
    font-size: clamp(30px, 4.4vw, 46px);
    font-weight: 800;
    letter-spacing: -1px;
    line-height: 1.08;
}

.portal-head h1 span {
    color: var(--gold);
}

.portal-ghost-btn {
    padding: 11px 20px;
    background: transparent;
    border: 1px solid rgba(16, 185, 129, 0.5);
    border-radius: 6px;
    color: var(--gold);
    font-family: inherit;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.3s ease;
}

.portal-ghost-btn:hover,
.portal-ghost-btn:focus-visible {
    background: rgba(16, 185, 129, 0.14);
    border-color: var(--gold-light);
    color: var(--gold-light);
    transform: translateY(-2px);
}

.portal-summary {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-top: 28px;
}

.portal-stat {
    padding: 18px 16px;
    background: #060B08;
    border: 1px solid var(--border);
    border-radius: 10px;
}

.portal-stat span {
    display: block;
    color: var(--gray);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
}

.portal-stat strong {
    display: block;
    margin: 6px 0 2px;
    color: var(--gold-light);
    font-size: 24px;
    font-weight: 800;
    line-height: 1.15;
    letter-spacing: -0.5px;
}

.portal-stat em {
    color: #7D8A82;
    font-style: normal;
    font-size: 12px;
}

.portal-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 30px;
    border-bottom: 1px solid var(--border);
}

.portal-tab {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: -1px;
    padding: 12px 18px;
    background: transparent;
    border: 0;
    border-bottom: 2px solid transparent;
    color: var(--gray);
    font-family: inherit;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.4px;
    cursor: pointer;
    transition: color 0.3s ease, border-color 0.3s ease;
}

.portal-tab:hover {
    color: var(--white);
}

.portal-tab.is-active {
    color: var(--gold-light);
    border-bottom-color: var(--gold);
}

.portal-tab:focus-visible {
    outline: 2px solid var(--gold-light);
    outline-offset: 2px;
}

.portal-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.14);
    color: var(--gold-light);
    font-size: 11px;
}

.portal-panel {
    padding-top: 24px;
}

.portal-panel-note {
    margin-top: 16px;
    color: #7D8A82;
    font-size: 12px;
}

/* INVOICES */
.portal-invoices {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.portal-invoice {
    display: grid;
    grid-template-columns: minmax(0, 1.7fr) 120px 110px 86px;
    align-items: center;
    gap: 14px;
    padding: 16px 18px;
    background: #060B08;
    border: 1px solid var(--border);
    border-radius: 10px;
}

.portal-invoice-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.portal-invoice-main strong {
    color: var(--white);
    font-size: 14px;
}

.portal-invoice-main span {
    color: var(--gray);
    font-size: 13px;
}

.portal-invoice-date {
    color: var(--gray);
    font-size: 13px;
}

.portal-invoice-amount {
    color: var(--white);
    font-size: 14px;
    font-weight: 700;
    text-align: right;
}

.portal-chip {
    display: inline-flex;
    justify-content: center;
    padding: 5px 11px;
    border-radius: 999px;
    border: 1px solid transparent;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    white-space: nowrap;
}

.portal-invoice .portal-chip {
    justify-self: end;
}

.portal-chip.is-open {
    background: rgba(251, 191, 36, 0.14);
    border-color: rgba(251, 191, 36, 0.45);
    color: #F3D58A;
}

.portal-chip.is-paid,
.portal-chip.is-live {
    background: rgba(16, 185, 129, 0.12);
    border-color: rgba(16, 185, 129, 0.5);
    color: var(--gold-light);
}

.portal-chip.is-progress {
    background: rgba(142, 154, 255, 0.12);
    border-color: rgba(142, 154, 255, 0.45);
    color: #C7CEFF;
}

/* PROGRESS */
.portal-project {
    padding: 24px 22px;
    background: #060B08;
    border: 1px solid var(--border);
    border-radius: 12px;
}

.portal-project-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 14px;
}

.portal-project-head strong {
    display: block;
    color: var(--white);
    font-size: 15px;
}

.portal-project-head div span {
    display: block;
    margin-top: 3px;
    color: var(--gray);
    font-size: 12px;
}

.portal-bar {
    height: 8px;
    margin: 18px 0 22px;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 999px;
    overflow: hidden;
}

.portal-bar span {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #10B981, #34D399);
    border-radius: 999px;
}

.portal-steps {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.portal-steps li {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    opacity: 0.6;
}

.portal-steps li.is-done,
.portal-steps li.is-active {
    opacity: 1;
}

.portal-step-dot {
    flex: 0 0 30px;
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: var(--gray);
    font-size: 12px;
    font-weight: 700;
}

.portal-steps li.is-done .portal-step-dot {
    background: var(--gold);
    border-color: var(--gold);
    color: #04120C;
}

.portal-steps li.is-active .portal-step-dot {
    border-color: var(--gold);
    color: var(--gold-light);
    box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.15);
}

.portal-steps h3 {
    margin-bottom: 2px;
    color: var(--white);
    font-size: 14px;
}

.portal-steps p {
    color: var(--gray);
    font-size: 13px;
    line-height: 1.6;
}

.portal-steps div > span {
    display: block;
    margin-top: 4px;
    color: #7D8A82;
    font-size: 12px;
}

.portal-steps li.is-active div > span {
    color: var(--gold-light);
}

/* WEBSITES */
.portal-sites {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
}

.portal-site {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 24px 22px;
    background: #060B08;
    border: 1px solid var(--border);
    border-radius: 12px;
}

.portal-site h3 {
    color: var(--white);
    font-size: 18px;
}

.portal-site p {
    flex: 1;
    color: var(--gray);
    font-size: 13px;
    line-height: 1.7;
}

.portal-foot-note {
    margin-top: 28px;
    color: #7D8A82;
    font-size: 12px;
}

@media (max-width: 900px) {
    .portal-summary {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .portal-invoice {
        grid-template-columns: minmax(0, 1.6fr) 96px 88px 74px;
        gap: 10px;
        padding: 14px;
    }
}

@media (max-width: 650px) {
    .portal-main {
        padding: 30px 6% 64px;
    }

    .portal-card {
        margin-top: 24px;
        padding: 26px 20px;
    }

    .portal-head {
        align-items: flex-start;
    }

    .portal-sites {
        grid-template-columns: 1fr;
    }

    .portal-invoice {
        grid-template-columns: minmax(0, 1fr) auto;
        row-gap: 8px;
    }

    .portal-invoice-main {
        grid-column: 1 / -1;
    }

    .portal-invoice .portal-chip {
        grid-column: 1 / -1;
        justify-self: start;
    }

    .portal-tabs {
        gap: 4px;
    }

    .portal-tab {
        padding: 10px 12px;
        font-size: 12px;
    }
}
`;

function patchIndex(html) {
  html = replaceCount(
    html,
    '            <a href="#pricing">Pricing</a>\n            <a href="#contact" class="nav-contact">Let\'s Talk</a>',
    '            <a href="#pricing">Pricing</a>\n            <a href="portal.html">Client Login</a>\n            <a href="#contact" class="nav-contact">Let\'s Talk</a>',
    1,
    'index nav'
  );
  html = replaceCount(
    html,
    '                <a href="#faq">FAQ</a>\n                <a href="#contact">Contact</a>',
    '                <a href="#faq">FAQ</a>\n                <a href="portal.html">Client Login</a>\n                <a href="#contact">Contact</a>',
    1,
    'index footer'
  );
  return html;
}

function patchCase(html, name) {
  html = replaceCount(
    html,
    '            <a href="index.html#work">← All Projects</a>\n            <a href="index.html#contact" class="nav-contact">Let\'s Talk</a>',
    '            <a href="index.html#work">← All Projects</a>\n            <a href="portal.html">Client Login</a>\n            <a href="index.html#contact" class="nav-contact">Let\'s Talk</a>',
    1,
    name + ' nav'
  );
  html = replaceCount(
    html,
    '                    <a href="index.html#faq">FAQ</a>\n                    <a href="index.html#contact">Contact</a>',
    '                    <a href="index.html#faq">FAQ</a>\n                    <a href="portal.html">Client Login</a>\n                    <a href="index.html#contact">Contact</a>',
    1,
    name + ' footer'
  );
  return html;
}

function main() {
  const indexPath = path.join(repo, 'index.html');
  let index = fs.readFileSync(indexPath, 'utf8');
  if (!index.includes('portal.html')) {
    index = patchIndex(index);
  }
  index = replaceCount(index, 'style-update.css?v=7', 'style-update.css?v=8', 1, 'index css version');
  const links = (index.match(/href="portal\.html"/g) || []).length;
  if (links !== 2) throw new Error('index portal links: ' + links);
  fs.writeFileSync(indexPath, index);
  console.log('index.html patched, portal links:', links);

  for (const name of ['case-touchline.html', 'case-voltix.html']) {
    const p = path.join(repo, name);
    let html = fs.readFileSync(p, 'utf8');
    if (!html.includes('portal.html')) {
      html = patchCase(html, name);
    }
    html = replaceCount(html, 'style-update.css?v=7', 'style-update.css?v=8', 1, name + ' css version');
    const n = (html.match(/href="portal\.html"/g) || []).length;
    if (n !== 2) throw new Error(name + ' portal links: ' + n);
    fs.writeFileSync(p, html);
    console.log(name + ' patched, portal links:', n);
  }

  const cssPath = path.join(repo, 'style-update.css');
  let css = fs.readFileSync(cssPath, 'utf8');
  const marker = 'CLIENT PORTAL (DEMO) + NAV FIT FOR EXTRA LINK';
  if (!css.includes(marker)) {
    fs.writeFileSync(cssPath, css.replace(/\s+$/, '') + CSS_BLOCK);
    console.log('style-update.css patched');
  } else {
    console.log('CSS already present');
  }

  const portal = path.join(repo, 'portal.html');
  const pjs = path.join(repo, 'portal.js');
  if (!fs.existsSync(portal) || !fs.existsSync(pjs)) {
    throw new Error('portal.html or portal.js missing from repo');
  }

  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  run('git add index.html case-touchline.html case-voltix.html style-update.css');
  run('git commit -m "Add Client Login links to every page and portal styles" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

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
