const { chromium } = require(process.env.PW_PATH);
const fs = require('fs');
const OUT = process.env.OUT_DIR || 'check-results';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'https://juk3p.github.io/evergladewebstudio.io/';
const nc = '?nc=' + Date.now();

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 950 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await page.goto(BASE + 'portal.html' + nc, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3500);

  const ids = await page.evaluate(() => ({
    demoNoteHiddenAtStart: document.getElementById('demo-note').hidden,
    loginVisible: !document.getElementById('login-view').hidden,
    scriptSrc: (document.querySelector('script[type="module"]') || {}).src || 'none'
  }));
  console.log('LOAD', JSON.stringify(ids));

  // empty submit
  await page.click('#login-form button[type="submit"]');
  await page.waitForTimeout(150);
  console.log('EMPTY', JSON.stringify(await page.textContent('#login-status')));

  // forgot with no email
  await page.click('#forgot-link');
  await page.waitForTimeout(150);
  console.log('FORGOT_EMPTY', JSON.stringify(await page.textContent('#login-status')));

  // bad sign-in
  await page.fill('#portal-email', 'nobody-test@example.com');
  await page.fill('#portal-password', 'wrongpass123');
  await page.click('#login-form button[type="submit"]');
  await page.waitForTimeout(5000);
  console.log('SIGNIN', JSON.stringify(await page.textContent('#login-status')));
  console.log('SIGNIN_BTN', JSON.stringify({ text: await page.textContent('#login-form button[type="submit"]'), disabled: await page.isDisabled('#login-form button[type="submit"]') }));

  // forgot with email
  await page.click('#forgot-link');
  await page.waitForTimeout(4000);
  console.log('FORGOT_EMAIL', JSON.stringify(await page.textContent('#login-status')));

  // demo flow
  await page.click('#demo-enter');
  await page.waitForTimeout(400);
  const demo = await page.evaluate(() => ({
    dash: !document.getElementById('dashboard-view').hidden,
    loginHidden: document.getElementById('login-view').hidden,
    demoNote: !document.getElementById('demo-note').hidden,
    eyebrow: document.getElementById('dash-eyebrow').textContent,
    title: document.getElementById('dash-title').textContent,
    lead: document.getElementById('dash-lead').textContent,
    open: document.getElementById('stat-open-value').textContent,
    paid: document.getElementById('stat-paid-value').textContent,
    stage: document.getElementById('stat-stage-value').textContent,
    stageNote: document.getElementById('stat-stage-note').textContent,
    sites: document.getElementById('stat-sites-value').textContent,
    invoices: document.querySelectorAll('#invoice-list li').length,
    invText: Array.from(document.querySelectorAll('#invoice-list li')).map((li) => li.textContent.replace(/\s+/g, ' ').trim()),
    sitesLinks: Array.from(document.querySelectorAll('#sites-list a')).map((a) => a.getAttribute('href')),
    siteCards: document.querySelectorAll('#sites-list .portal-site').length,
    footVisible: !document.getElementById('portal-foot-note').hidden,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  console.log('DEMO', JSON.stringify(demo));
  await page.screenshot({ path: OUT + '/portal-demo.png' });

  await page.click('#tab-progress');
  await page.waitForTimeout(200);
  const prog = await page.evaluate(() => ({
    visible: !document.getElementById('panel-progress').hidden,
    steps: Array.from(document.querySelectorAll('#project-steps li')).map((li) => li.className + ':' + li.querySelector('h3').textContent + ':' + li.querySelector('span:last-child').textContent),
    bar: document.getElementById('project-bar').getAttribute('aria-valuenow'),
    dates: document.getElementById('project-dates').textContent,
    chip: document.getElementById('project-chip').textContent
  }));
  console.log('PROGRESS', JSON.stringify(prog));
  await page.screenshot({ path: OUT + '/portal-demo-progress.png' });

  await page.click('#tab-websites');
  await page.waitForTimeout(200);
  await page.screenshot({ path: OUT + '/portal-demo-sites.png' });
  await page.click('#sign-out');
  await page.waitForTimeout(300);
  console.log('SIGNOUT', JSON.stringify(await page.evaluate(() => ({ login: !document.getElementById('login-view').hidden, dashHidden: document.getElementById('dashboard-view').hidden, status: document.getElementById('login-status').textContent }))));

  // mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#demo-enter');
  await page.waitForTimeout(300);
  await page.screenshot({ path: OUT + '/portal-demo-mobile.png' });
  console.log('MOBILE', JSON.stringify(await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }))));

  console.log('ERRORS', JSON.stringify(errs));
  await browser.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
