const { chromium } = require(process.env.PW_PATH);
const fs = require('fs');
const OUT = process.env.OUT_DIR || 'pf-work';
fs.mkdirSync(OUT, { recursive: true });

const BASE = 'https://juk3p.github.io/evergladewebstudio.io/';
const nc = '?nc=' + Date.now();

async function open(browser, url, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  return { ctx, page, errs };
}

(async () => {
  const browser = await chromium.launch({ headless: true });

  // ---- Index nav fit + links at several widths ----
  for (const w of [1440, 1200, 1024, 900, 800, 760, 700, 660, 390]) {
    const { ctx, page, errs } = await open(browser, BASE + 'index.html' + nc, { width: w, height: 900 });
    const info = await page.evaluate(() => {
      const nav = document.querySelector('.nav-links');
      const visible = nav && getComputedStyle(nav).display !== 'none';
      const items = Array.from(document.querySelectorAll('.nav-links a')).map((a) => {
        const r = a.getBoundingClientRect();
        return { t: a.textContent.trim(), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top) };
      });
      const login = document.querySelector('.nav-links a[href="portal.html"]');
      const foot = document.querySelector('.footer-links a[href="portal.html"]');
      const multiRow = new Set(items.filter((i) => i.right > 0).map((i) => i.top)).size > 1;
      return {
        visible,
        links: items.length,
        rightMost: Math.max(0, ...items.map((i) => i.right)),
        vw: window.innerWidth,
        multiRow,
        loginNav: login ? login.textContent.trim() : 'missing',
        loginFoot: foot ? foot.textContent.trim() : 'missing',
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });
    console.log('INDEX ' + w, JSON.stringify(info), 'ERRORS', JSON.stringify(errs));
    if (w === 1440 || w === 1024 || w === 700) {
      await page.locator('.navbar').screenshot({ path: OUT + '/index-nav-' + w + '.png' });
    }
    await ctx.close();
  }

  // ---- Case page nav fit ----
  for (const [name, w] of [['touchline', 1440], ['touchline', 390], ['voltix', 390]]) {
    const { ctx, page, errs } = await open(browser, BASE + 'case-' + name + '.html' + nc, { width: w, height: 844 });
    const info = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      links: Array.from(document.querySelectorAll('.case-nav-links a')).map((a) => a.textContent.trim() + (getComputedStyle(a).display === 'none' ? ' (hidden)' : ''))
    }));
    console.log('CASE ' + name + ' ' + w, JSON.stringify(info), 'ERRORS', JSON.stringify(errs));
    if (w === 390) await page.locator('.navbar').screenshot({ path: OUT + '/case-' + name + '-nav-mobile.png' });
    await ctx.close();
  }

  // ---- Portal desktop ----
  {
    const { ctx, page, errs } = await open(browser, BASE + 'portal.html' + nc, { width: 1440, height: 950 });
    await page.screenshot({ path: OUT + '/portal-login.png' });

    await page.fill('#portal-email', 'alex@example.com');
    await page.fill('#portal-password', 'test1234');
    await page.click('#login-form button[type="submit"]');
    const msg1 = await page.textContent('#login-status');
    await page.click('#forgot-link');
    const msg2 = await page.textContent('#login-status');

    await page.click('#demo-enter');
    await page.waitForTimeout(300);
    const dashVisible = await page.isVisible('#dashboard-view');
    const loginHidden = await page.isHidden('#login-view');
    await page.screenshot({ path: OUT + '/portal-invoices.png' });

    await page.click('#tab-progress');
    await page.waitForTimeout(150);
    const progressVisible = await page.isVisible('#panel-progress');
    const invoicesHidden = await page.isHidden('#panel-invoices');
    await page.screenshot({ path: OUT + '/portal-progress.png' });

    await page.click('#tab-websites');
    await page.waitForTimeout(150);
    const sitesVisible = await page.isVisible('#panel-websites');
    await page.screenshot({ path: OUT + '/portal-websites.png' });

    await page.focus('#tab-websites');
    await page.keyboard.press('ArrowRight');
    const wrapToInvoices = await page.isVisible('#panel-invoices');

    const links = await page.evaluate(() => Array.from(document.querySelectorAll('#panel-websites a')).map((a) => ({ t: a.textContent.trim(), href: a.getAttribute('href') })));

    await page.click('#sign-out');
    await page.waitForTimeout(200);
    const backToLogin = await page.isVisible('#login-view');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log('PORTAL_DESKTOP', JSON.stringify({ msg1, msg2, dashVisible, loginHidden, progressVisible, invoicesHidden, sitesVisible, wrapToInvoices, links, backToLogin, overflow }));
    console.log('PORTAL_DESKTOP_ERRORS', JSON.stringify(errs));
    await ctx.close();
  }

  // ---- Portal mobile ----
  {
    const { ctx, page, errs } = await open(browser, BASE + 'portal.html' + nc, { width: 390, height: 844 });
    await page.screenshot({ path: OUT + '/portal-login-mobile.png' });
    await page.click('#demo-enter');
    await page.waitForTimeout(300);
    await page.screenshot({ path: OUT + '/portal-invoices-mobile.png' });
    await page.click('#tab-progress');
    await page.waitForTimeout(150);
    await page.screenshot({ path: OUT + '/portal-progress-mobile.png' });
    await page.click('#tab-websites');
    await page.waitForTimeout(150);
    await page.screenshot({ path: OUT + '/portal-websites-mobile.png' });
    const info = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      tabOverflow: Math.max(0, ...Array.from(document.querySelectorAll('.portal-tab')).map((t) => Math.round(t.getBoundingClientRect().right - window.innerWidth)))
    }));
    console.log('PORTAL_MOBILE', JSON.stringify(info));
    console.log('PORTAL_MOBILE_ERRORS', JSON.stringify(errs));
    await ctx.close();
  }

  await browser.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
