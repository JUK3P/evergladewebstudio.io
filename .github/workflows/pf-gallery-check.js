const { execSync } = require('child_process');
const { chromium } = require('playwright');

const repo = process.env.GITHUB_WORKSPACE || process.cwd();
process.chdir(repo);

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

const GALLERY = '.touchline-project:not(.voltix-project) .touchline-gallery';

async function main() {
  const browser = await chromium.launch();
  const stamp = Date.now();
  const url = 'https://juk3p.github.io/evergladewebstudio.io/index.html?nc=' + stamp;

  // Desktop
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce'
  });
  const dpage = await desktop.newPage();
  const errs = [];
  dpage.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  dpage.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await dpage.goto(url, { waitUntil: 'networkidle' });
  await dpage.evaluate(() => document.fonts.ready);
  await dpage.waitForTimeout(1200);
  const g = dpage.locator(GALLERY);
  await g.scrollIntoViewIfNeeded();
  await dpage.waitForTimeout(600);
  const info = await dpage.evaluate((sel) => {
    const gal = document.querySelector(sel);
    const gr = gal.getBoundingClientRect();
    const items = Array.from(gal.querySelectorAll('.gallery-item')).map((it) => {
      const r = it.getBoundingClientRect();
      return { cap: it.querySelector('p').textContent.trim(), x: Math.round(r.left - gr.left), y: Math.round(r.top - gr.top), w: Math.round(r.width), h: Math.round(r.height) };
    });
    const voltix = document.querySelector('.voltix-project .touchline-gallery');
    const vs = getComputedStyle(voltix);
    return {
      viewport: window.innerWidth,
      display: getComputedStyle(gal).display,
      columns: getComputedStyle(gal).columns,
      galleryH: Math.round(gr.height),
      galleryW: Math.round(gr.width),
      items,
      voltixDisplay: vs.display,
      voltixCols: vs.gridTemplateColumns,
      ox: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  }, GALLERY);
  await g.screenshot({ path: '.github/workflows/check-desktop.png' });
  console.log('DESKTOP', JSON.stringify(info));
  console.log('DESKTOP_ERRORS', JSON.stringify(errs));
  await desktop.close();

  // Mobile
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce'
  });
  const mpage = await mobile.newPage();
  await mpage.goto(url, { waitUntil: 'networkidle' });
  await mpage.evaluate(() => document.fonts.ready);
  await mpage.waitForTimeout(1000);
  const mg = mpage.locator(GALLERY);
  await mg.scrollIntoViewIfNeeded();
  await mpage.waitForTimeout(500);
  const minfo = await mpage.evaluate((sel) => {
    const gal = document.querySelector(sel);
    const gr = gal.getBoundingClientRect();
    const items = Array.from(gal.querySelectorAll('.gallery-item')).map((it) => {
      const r = it.getBoundingClientRect();
      return { cap: it.querySelector('p').textContent.trim(), x: Math.round(r.left - gr.left), y: Math.round(r.top - gr.top), w: Math.round(r.width), h: Math.round(r.height) };
    });
    return { viewport: window.innerWidth, columns: getComputedStyle(gal).columns, galleryH: Math.round(gr.height), galleryW: Math.round(gr.width), items, ox: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  }, GALLERY);
  await mg.screenshot({ path: '.github/workflows/check-mobile.png' });
  console.log('MOBILE', JSON.stringify(minfo));
  await mobile.close();

  await browser.close();

  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  run('git add .github/workflows/check-desktop.png .github/workflows/check-mobile.png');
  run('git commit -m "Add temporary gallery check screenshots" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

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

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
