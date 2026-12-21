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

const indexPath = path.join(repo, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

const changes = [
  ['Delivery in 1\u20133 weeks', 'Delivery in 1\u20135 weeks', 1],
  ['<strong>1\u20133 weeks</strong>', '<strong>1\u20135 weeks</strong>', 1],
  ['Most websites take 1 to 3 weeks from the day you send', 'Most websites take 1 to 5 weeks from the day you send', 1]
];

for (const [from, to, expected] of changes) {
  if (html.includes(from)) {
    html = replaceCount(html, from, to, expected);
    console.log('Updated', expected + 'x:', from);
  } else {
    console.log('Already updated or not found:', from);
  }
}

if (html.includes('1\u20133 weeks') || html.includes('1 to 3 weeks')) {
  throw new Error('Old 1-3 weeks text still present');
}
if (!html.includes('Delivery in 1\u20135 weeks') || !html.includes('<strong>1\u20135 weeks</strong>')) {
  throw new Error('New 1-5 weeks text missing');
}

fs.writeFileSync(indexPath, html);

run('git config user.name "github-actions[bot]"');
run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
run('git add index.html');
run('git commit -m "Update delivery time to 1-5 weeks in pricing, trust strip and FAQ" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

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
