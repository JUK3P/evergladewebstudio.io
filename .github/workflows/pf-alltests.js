/* Focused re-check: home mobile menu, portal console errors. */
const { chromium } = require('playwright');
const fs = require('fs');

const SITE = 'https://juk3p.github.io/evergladewebstudio.io/';

(async () => {
    const out = [];
    const browser = await chromium.launch({ args: ['--no-sandbox'] });
    try {
        /* 1. home page mobile menu */
        let ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
        let page = await ctx.newPage();
        await page.goto(SITE + 'index.html', { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(1200);
        const before = await page.locator('.nav-signin').isVisible();
        await page.click('#menu-toggle');
        await page.waitForTimeout(500);
        const after = await page.locator('.nav-signin').isVisible();
        const info = await page.locator('.nav-signin').evaluate((n) => {
            const r = n.getBoundingClientRect();
            const s = getComputedStyle(n);
            return { text: n.textContent.trim(), href: n.getAttribute('href'), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bg: s.backgroundColor, color: s.color, vw: innerWidth };
        });
        const inView = info.x >= 0 && info.y >= 0 && info.x + info.w <= info.vw;
        out.push('menu button visible before open: ' + before);
        out.push('menu button visible after open: ' + after);
        out.push('button box: ' + JSON.stringify(info));
        out.push('button fully inside screen: ' + inView);
        out.push('CHECK home mobile menu: ' + ((!before) && after && info.text === 'Sign In' && info.href === 'portal.html' && info.w > 0 && inView ? 'PASS' : 'FAIL'));
        await page.screenshot({ path: 'check-results/index-mobile-menu.png' });
        await ctx.close();

        /* 2. portal console errors, separated from the deliberate wrong-password try */
        ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        page = await ctx.newPage();
        let errs = [];
        page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
        await page.goto(SITE + 'portal.html', { waitUntil: 'load', timeout: 60000 });
        await page.waitForSelector('#login-form', { state: 'visible', timeout: 20000 });
        await page.waitForTimeout(1500);
        out.push('portal errors on load: ' + JSON.stringify(errs));
        errs = [];

        await page.fill('#portal-email', 'test@everglade-client-test.com');
        await page.fill('#portal-password', 'wrong-password-here');
        await page.click('#login-form button[type="submit"]');
        await page.waitForFunction(() => document.getElementById('login-status').textContent === 'Email or password is not correct.', null, { timeout: 25000 });
        const wrongErrs = errs.slice();
        out.push('portal errors during wrong-password try: ' + JSON.stringify(wrongErrs));
        errs = [];

        await page.fill('#portal-password', 'test123');
        await page.click('#login-form button[type="submit"]');
        await page.waitForSelector('#dashboard-view', { state: 'visible', timeout: 30000 });
        for (let i = 0; i < 60 && (await page.evaluate(() => document.getElementById('dash-title').textContent)) !== 'Welcome, Alex.'; i++) await page.waitForTimeout(250);
        await page.click('#tab-progress');
        await page.click('#tab-websites');
        await page.click('#tab-invoices');
        await page.waitForTimeout(500);
        await page.click('#sign-out');
        await page.waitForSelector('#login-view', { state: 'visible', timeout: 5000 });
        await page.waitForTimeout(1000);
        out.push('portal errors during good login and sign out: ' + JSON.stringify(errs));
        out.push('CHECK portal clean during load, login, tabs, sign out: ' + (errs.length === 0 ? 'PASS' : 'FAIL'));
        out.push('CHECK wrong-password console error is only the expected 400: ' + (wrongErrs.length <= 1 && wrongErrs.every((e) => /400/.test(e)) ? 'PASS' : 'FAIL'));
        await ctx.close();
    } catch (err) {
        out.push('CRASH: ' + err.message);
    }
    await browser.close();
    fs.writeFileSync('check-results/focus.txt', out.join('\n') + '\n');
    console.log(out.join('\n'));
})();
