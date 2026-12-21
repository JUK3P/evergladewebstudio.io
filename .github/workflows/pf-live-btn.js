const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repo = process.env.GITHUB_WORKSPACE || process.cwd();
process.chdir(repo);

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

function replaceCount(html, from, to, expected) {
  const parts = html.split(from);
  const count = parts.length - 1;
  if (count !== expected) {
    throw new Error('Expected ' + expected + ' of [' + from + '], found ' + count);
  }
  return parts.join(to);
}

function main() {
  const indexPath = path.join(repo, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');

  const changes = [
    ['Visit Live Website ↗', 'Visit Live Site ↗', 2],
    ['Visit TOUCHLINE Live Site ↗', 'Visit Live Site ↗', 1],
    ['Visit VOLTIX Live Site ↗', 'Visit Live Site ↗', 1]
  ];
  for (const [from, to, expected] of changes) {
    if (html.includes(from)) {
      html = replaceCount(html, from, to, expected);
      console.log('Replaced', expected + 'x', from);
    } else {
      console.log('Already replaced:', from);
    }
  }

  if (html.includes('style-update.css?v=5')) {
    html = html.replace('style-update.css?v=5', 'style-update.css?v=6');
    console.log('Bumped style-update.css to v=6');
  } else {
    console.log('Version bump already done or unexpected');
  }
  fs.writeFileSync(indexPath, html);

  const cssPath = path.join(repo, 'style-update.css');
  let css = fs.readFileSync(cssPath, 'utf8');
  const marker = 'CLEAR VISIT LIVE SITE BUTTONS';
  if (!css.includes(marker)) {
    const block = `

/* ${marker} */
.project-card.touchline-project .project-info .project-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 22px;
    border-radius: 6px;
    background: var(--gold);
    border: 1px solid var(--gold);
    color: #04120C;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    white-space: nowrap;
    box-shadow: 0 6px 18px rgba(16, 185, 129, 0.22);
    transition: all 0.3s ease;
}

.project-card.touchline-project .project-info .project-link:hover,
.project-card.touchline-project .project-info .project-link:focus-visible {
    background: var(--gold-light);
    border-color: var(--gold-light);
    color: #04120C;
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(16, 185, 129, 0.32);
}

.project-card.voltix-project .project-info .project-link {
    background: #8E9AFF;
    border-color: #8E9AFF;
    color: #070B1C;
    box-shadow: 0 6px 18px rgba(142, 154, 255, 0.25);
}

.project-card.voltix-project .project-info .project-link:hover,
.project-card.voltix-project .project-info .project-link:focus-visible {
    background: #C7CEFF;
    border-color: #C7CEFF;
    color: #070B1C;
    box-shadow: 0 10px 24px rgba(142, 154, 255, 0.32);
}

.project-card.touchline-project .project-live-link a {
    background: var(--gold);
    border-color: var(--gold);
    color: #04120C;
    font-weight: 800;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    padding: 14px 32px;
    border-radius: 6px;
    box-shadow: 0 8px 22px rgba(16, 185, 129, 0.22);
}

.project-card.touchline-project .project-live-link a:hover,
.project-card.touchline-project .project-live-link a:focus-visible {
    background: var(--gold-light);
    border-color: var(--gold-light);
    color: #04120C;
}

.project-card.voltix-project .project-live-link a {
    background: #8E9AFF;
    border-color: #8E9AFF;
    color: #070B1C;
    box-shadow: 0 8px 22px rgba(142, 154, 255, 0.25);
}

.project-card.voltix-project .project-live-link a:hover,
.project-card.voltix-project .project-live-link a:focus-visible {
    background: #C7CEFF;
    border-color: #C7CEFF;
    color: #070B1C;
}
`;
    fs.writeFileSync(cssPath, css.replace(/\s+$/, '') + block);
    console.log('Appended button CSS to style-update.css');
  } else {
    console.log('Button CSS already present');
  }

  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  run('git add index.html style-update.css');
  run('git commit -m "Make Visit Live Site buttons clear on TOUCHLINE and VOLTIX cards" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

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
