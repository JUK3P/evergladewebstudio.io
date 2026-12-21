const fs = require('fs');
const path = require('path');

const root = process.cwd();

function edit(file, pairs) {
  const p = path.join(root, file);
  let s = fs.readFileSync(p, 'utf8');
  for (const [from, to, count] of pairs) {
    const parts = s.split(from);
    const got = parts.length - 1;
    if (got !== count) {
      throw new Error(file + ': expected ' + count + ' match(es), got ' + got + ' for ' + JSON.stringify(from.slice(0, 80)));
    }
    s = parts.join(to);
  }
  fs.writeFileSync(p, s);
  console.log('updated', file);
}

const navIndexOld =
  '            <a href="portal.html">Client Login</a>\n' +
  '            <a href="#contact" class="nav-contact">Let\'s Talk</a>';
const navIndexNew =
  '            <a href="portal.html" class="nav-signin">Sign In</a>\n' +
  '            <a href="#contact" class="nav-contact">Let\'s Talk</a>';

const navCaseOld =
  '            <a href="portal.html">Client Login</a>\n' +
  '            <a href="index.html#contact" class="nav-contact">Let\'s Talk</a>';
const navCaseNew =
  '            <a href="portal.html" class="nav-signin">Sign In</a>\n' +
  '            <a href="index.html#contact" class="nav-contact">Let\'s Talk</a>';

const cssVersion = ['href="style-update.css?v=8"', 'href="style-update.css?v=9"', 1];

edit('index.html', [[navIndexOld, navIndexNew, 1], cssVersion]);
edit('case-touchline.html', [[navCaseOld, navCaseNew, 1], cssVersion]);
edit('case-voltix.html', [[navCaseOld, navCaseNew, 1], cssVersion]);
edit('portal.html', [cssVersion]);

const cssPath = path.join(root, 'style-update.css');
let css = fs.readFileSync(cssPath, 'utf8');
if (css.includes('.nav-signin')) {
  console.log('css already has nav-signin');
} else {
  const block = `
/* SIGN IN BUTTON IN NAV */
.nav-links .nav-signin,
.case-nav-links .nav-signin {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 10px 20px;
    border: 1px solid var(--gold);
    border-radius: 4px;
    background: var(--gold);
    color: #06120C;
    font-size: 13px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    transition: background 0.3s ease, border-color 0.3s ease, color 0.3s ease;
}

.nav-links .nav-signin:hover,
.nav-links .nav-signin:focus-visible {
    background: var(--gold-light);
    border-color: var(--gold-light);
    color: #06120C;
}

.case-nav-links .nav-signin {
    border-color: var(--case-accent);
    background: var(--case-accent);
    color: var(--case-accent-ink);
}

.case-nav-links .nav-signin:hover,
.case-nav-links .nav-signin:focus-visible {
    background: var(--case-accent-light);
    border-color: var(--case-accent-light);
    color: var(--case-accent-ink);
}

@media (max-width: 650px) {
    .case-nav-links .nav-signin {
        padding: 8px 12px;
        font-size: 11px;
    }
}
`;
  css = css.replace(/\s*$/, '\n') + block;
  fs.writeFileSync(cssPath, css);
  console.log('updated style-update.css');
}
console.log('patch complete');
