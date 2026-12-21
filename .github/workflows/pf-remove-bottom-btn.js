const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repo = process.env.GITHUB_WORKSPACE || process.cwd();
process.chdir(repo);

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

const indexPath = path.join(repo, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

const regex = /\n*[ \t]*<div class="project-live-link">[\s\S]*?<\/div>\n*/g;
const found = html.match(regex);
console.log('Found project-live-link blocks:', found ? found.length : 0);
if (!found || found.length !== 2) {
  throw new Error('Expected 2 bottom live-site button blocks, found ' + (found ? found.length : 0));
}
html = html.replace(regex, '\n');

const left = (html.match(/project-live-link/g) || []).length;
const actions = (html.match(/class="project-actions"/g) || []).length;
const cardButtons = (html.match(/class="project-link">Visit Live Site/g) || []).length;
const caseLinks = (html.match(/class="project-case-link"/g) || []).length;
console.log('Remaining bottom blocks:', left, '| action rows:', actions, '| card live buttons:', cardButtons, '| case links:', caseLinks);
if (left !== 0) throw new Error('Bottom live-site block still present');
if (actions !== 2) throw new Error('Expected 2 project-actions rows, found ' + actions);
if (cardButtons !== 2) throw new Error('Expected 2 card live buttons, found ' + cardButtons);
if (caseLinks !== 2) throw new Error('Expected 2 case study links, found ' + caseLinks);

fs.writeFileSync(indexPath, html);

run('git config user.name "github-actions[bot]"');
run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
run('git add index.html');
run('git commit -m "Remove bottom Visit Live Site buttons from project cards" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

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
