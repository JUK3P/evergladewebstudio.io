const { chromium } = require(process.env.PW_PATH);
const fs = require('fs');
const OUT = process.env.OUT_DIR || 'check-results';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'https://juk3p.github.io/evergladewebstudio.io/';
const EMAIL = 'test@everglade-client-test.com';
const PASS = 'test123';

const snap = (page) => page.evaluate(() => {
  const g = (id) => { const n = document.getElementById(id); return n ? n.textContent.replace(/\s+/g, ' ').trim() : null; };
  return {
    loginVisible: !document.getElementById('login-view').hidden,
    dashVisible: !document.getElementById('dashboard-view').hidden,
    status: g('login-status'),
    demoNoteHidden: document.getElementById('demo-note').hidden,
    eyebrow: g('dash-eyebrow'),
    title: g('dash-title'),
    lead: g('dash-lead'),
    open: g('stat-open-value'),
    openNote: g('stat-open-note'),
    paid: g('stat-paid-value'),
    paidNote: g('stat-paid-note'),
    stage: g('stat-stage-value'),
    stageNote: g('stat-stage-note'),
    sites: g('stat-sites-value'),
    counts: [g('count-invoices'), g('count-progress'), g('count-websites')],
    invListHidden: document.getElementById('invoice-list').hidden,
    invNote: g('invoices-note'),
    invNoteHidden: document.getElementById('invoices-note').hidden,
    projTitle: g('project-title'),
    projDates: g('project-dates'),
    projChip: g('project-chip'),
    bar: document.getElementById('project-bar').getAttribute('aria-valuenow'),
    steps: Array.from(document.querySelectorAll('#project-steps li')).map((li) => li.className + '|' + li.querySelector('h3').textContent + '|' + li.querySelector('span:last-child').textContent),
    sitesHidden: document.getElementById('sites-list').hidden,
    sitesNote: g('websites-note'),
    sitesNoteHidden: document.getElementById('websites-note').hidden,
    footHidden: document.getElementById('portal-foot-note').hidden,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  };
});

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 950 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));

  await page.goto(BASE + 'portal.html', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3500);
  console.log('START', JSON.stringify(await snap(page)));

  // wrong password first
  await page.fill('#portal-email', EMAIL);
  await page.fill('#portal-password', 'definitely-wrong-999');
  await page.click('#login-form button[type="submit"]');
  await page.waitForTimeout(4500);
  console.log('WRONG_PASS', JSON.stringify({ status: (await snap(page)).status, btn: await page.textContent('#login-form button[type="submit"]'), disabled: await page.isDisabled('#login-form button[type="submit"]') }));
  errs.length = 0; // expected network 400 for wrong pass

  // real sign in
  await page.fill('#portal-email', EMAIL);
  await page.fill('#portal-password', PASS);
  await page.click('#login-form button[type="submit"]');
  let ok = false;
  for (let i = 0; i < 30; i++) {
    await page.waitForTimeout(500);
    const s = await snap(page);
    if (s.dashVisible) { ok = true; break; }
    if (s.status && !/Signing in|Loading/i.test(s.status)) { console.log('SIGNIN_MSG', JSON.stringify(s.status)); }
  }
  console.log('SIGNIN_DONE', ok);
  await page.waitForTimeout(600);
  const signed = await snap(page);
  console.log('SIGNED_IN', JSON.stringify(signed));
  console.log('ERRORS_AFTER_SIGNIN', JSON.stringify(errs));
  await page.screenshot({ path: OUT + '/client-invoices.png' });

  await page.click('#tab-progress');
  await page.waitForTimeout(250);
  await page.screenshot({ path: OUT + '/client-progress.png' });
  await page.click('#tab-websites');
  await page.waitForTimeout(250);
  await page.screenshot({ path: OUT + '/client-websites.png' });
  await page.click('#tab-invoices');

  // reload keeps session
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(4000);
  console.log('AFTER_RELOAD', JSON.stringify({ dash: (await snap(page)).dashVisible, title: (await snap(page)).title }));

  // sign out
  if ((await snap(page)).dashVisible) {
    await page.click('#sign-out');
    await page.waitForTimeout(600);
    console.log('AFTER_SIGNOUT', JSON.stringify({ login: (await snap(page)).loginVisible, dash: (await snap(page)).dashVisible, status: (await snap(page)).status }));
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(2500);
    console.log('AFTER_SIGNOUT_RELOAD', JSON.stringify({ login: (await snap(page)).loginVisible, dash: (await snap(page)).dashVisible }));
  }

  // forgot password (test email only)
  await page.fill('#portal-email', EMAIL);
  await page.click('#forgot-link');
  await page.waitForTimeout(3500);
  console.log('FORGOT', JSON.stringify((await snap(page)).status));
  errs.length = 0;

  // mobile signed-in view
  await page.setViewportSize({ width: 390, height: 844 });
  await page.fill('#portal-email', EMAIL);
  await page.fill('#portal-password', PASS);
  await page.click('#login-form button[type="submit"]');
  for (let i = 0; i < 30; i++) { await page.waitForTimeout(500); if ((await snap(page)).dashVisible) break; }
  await page.waitForTimeout(500);
  console.log('MOBILE_SIGNED_IN', JSON.stringify(await snap(page)));
  await page.screenshot({ path: OUT + '/client-mobile.png' });
  console.log('FINAL_ERRORS', JSON.stringify(errs));

  await browser.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
