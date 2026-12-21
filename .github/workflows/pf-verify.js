const { chromium } = require(process.env.PW_PATH);
const fs = require('fs');
const OUT = process.env.OUT_DIR || 'check-results';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'https://juk3p.github.io/evergladewebstudio.io/';
const EMAIL = 'test@everglade-client-test.com';
const PASS = 'test123';
const banner = (page) => page.evaluate(() => {
  const n = document.getElementById('demo-note');
  return { hiddenAttr: n.hidden, display: getComputedStyle(n).display, visible: n.getBoundingClientRect().height > 0 };
});
const dash = (page) => page.evaluate(() => !document.getElementById('dashboard-view').hidden);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 950 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await page.goto(BASE + 'portal.html', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3500);
  console.log('LOGIN_BANNER', JSON.stringify(await banner(page)));

  await page.click('#demo-enter');
  await page.waitForTimeout(400);
  console.log('DEMO_BANNER', JSON.stringify(await banner(page)));
  await page.screenshot({ path: OUT + '/demo-banner.png', clip: { x: 0, y: 100, width: 1280, height: 400 } });
  await page.click('#sign-out');
  await page.waitForTimeout(300);

  await page.fill('#portal-email', EMAIL);
  await page.fill('#portal-password', PASS);
  await page.click('#login-form button[type="submit"]');
  for (let i = 0; i < 30; i++) { await page.waitForTimeout(500); if (await dash(page)) break; }
  await page.waitForTimeout(500);
  console.log('CLIENT_DASH', await dash(page));
  console.log('CLIENT_BANNER', JSON.stringify(await banner(page)));
  console.log('CLIENT_TITLE', JSON.stringify(await page.textContent('#dash-title')));
  console.log('CLIENT_LEAD', JSON.stringify(await page.textContent('#dash-lead')));
  await page.screenshot({ path: OUT + '/client-dashboard-fixed.png' });
  await page.click('#sign-out');
  await page.waitForTimeout(400);
  console.log('ERRORS', JSON.stringify(errs));
  await browser.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
