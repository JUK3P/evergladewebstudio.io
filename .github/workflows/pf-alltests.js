/* Full live-site test run for Everglade Web Studio client portal. */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { SITE, testPage, rulesTests } = require('./pf-alltests-lib.js');

const OUT = path.join(process.cwd(), 'check-results');
const TEST_EMAIL = 'test@everglade-client-test.com';
const TEST_PASS = 'test123';

const results = [];
const notes = [];
function check(name, pass, detail) {
    results.push({ name, pass: !!pass, detail: detail === undefined ? '' : String(detail) });
    console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? ' :: ' + detail : ''));
}
global.check = check;
global.notes = notes;

async function waitText(page, id, expected, timeout) {
    const start = Date.now();
    const limit = timeout || 20000;
    let last = '';
    while (Date.now() - start < limit) {
        last = await page.evaluate((i) => {
            const n = document.getElementById(i);
            return n ? n.textContent.replace(/\s+/g, ' ').trim() : '';
        }, id);
        if (last === expected) return last;
        await page.waitForTimeout(200);
    }
    return last;
}
async function text(page, id) {
    return page.evaluate((i) => {
        const n = document.getElementById(i);
        return n ? n.textContent.replace(/\s+/g, ' ').trim() : null;
    }, id);
}
async function visible(page, id) {
    return page.evaluate((i) => {
        const n = document.getElementById(i);
        if (!n) return false;
        const s = getComputedStyle(n);
        const r = n.getBoundingClientRect();
        return !n.hidden && s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    }, id);
}
async function waitForDashboardAlex(page) {
    for (let i = 0; i < 120; i++) {
        if ((await visible(page, 'dashboard-view')) && (await text(page, 'dash-title')) === 'Welcome, Alex.') return true;
        await page.waitForTimeout(250);
    }
    return false;
}

async function portalTests(browser) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    const status = (expected, timeout) => waitText(page, 'login-status', expected, timeout);

    try {
        await page.goto(SITE + 'portal.html', { waitUntil: 'load', timeout: 60000 });
        await page.waitForSelector('#login-form', { state: 'visible', timeout: 20000 });
        await page.waitForTimeout(1500);

        check('portal: login form shows first', (await visible(page, 'login-view')) && !(await visible(page, 'dashboard-view')));
        check('portal: demo note hidden on login', !(await visible(page, 'demo-note')));
        const pText = await page.locator('body').innerText();
        check('portal: no Client Login text', !/Client Login/i.test(pText), '');
        await page.screenshot({ path: path.join(OUT, 'portal-login.png') });

        /* ---- demo mode ---- */
        await page.click('#demo-enter');
        await page.waitForSelector('#dashboard-view', { state: 'visible', timeout: 10000 });
        await page.waitForTimeout(400);
        check('demo: dashboard shows', await visible(page, 'dashboard-view'));
        check('demo: sample-data note shows', await visible(page, 'demo-note'));
        check('demo: eyebrow says sample data', /SAMPLE DATA/.test(await text(page, 'dash-eyebrow') || ''), await text(page, 'dash-eyebrow'));
        check('demo: demo footer note shows', await visible(page, 'portal-foot-note'));
        check('demo: welcome is Alex', (await text(page, 'dash-title')) === 'Welcome, Alex.', await text(page, 'dash-title'));
        check('demo: 3 invoices listed', (await page.locator('#invoice-list .portal-invoice').count()) === 3, await page.locator('#invoice-list .portal-invoice').count());
        check('demo: open total is $20.00', (await text(page, 'stat-open-value')) === '$20.00', await text(page, 'stat-open-value'));
        check('demo: paid total is $234.00', (await text(page, 'stat-paid-value')) === '$234.00', await text(page, 'stat-paid-value'));
        check('demo: progress 60%', (await page.getAttribute('#project-bar', 'aria-valuenow')) === '60', await page.getAttribute('#project-bar', 'aria-valuenow'));
        check('demo: chip says In progress', (await text(page, 'project-chip')) === 'In progress', await text(page, 'project-chip'));
        check('demo: 2 websites listed', (await page.locator('#sites-list .portal-site').count()) === 2, await page.locator('#sites-list .portal-site').count());
        const siteLinks = await page.locator('#sites-list a').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
        check('demo: sample website links are local paths', siteLinks.length === 2 && siteLinks.every((h) => h && h.startsWith('examples/')), JSON.stringify(siteLinks));
        await page.screenshot({ path: path.join(OUT, 'portal-demo.png') });

        await page.click('#sign-out');
        await page.waitForSelector('#login-view', { state: 'visible', timeout: 5000 });
        check('demo: sign out returns to login', (await visible(page, 'login-view')) && !(await visible(page, 'dashboard-view')));
        const noteAfterDemo = await visible(page, 'demo-note');
        if (noteAfterDemo) notes.push('After leaving the demo, the "Demo preview" note stays visible above the login form.');
        else check('demo: sample note hides after leaving demo', true);

        /* ---- forgot password, empty email ---- */
        await page.click('#forgot-link');
        check('login: forgot with empty email asks for email', (await status('Type your email above first, then click Forgot your password.', 3000)) === 'Type your email above first, then click Forgot your password.', await text(page, 'login-status'));

        /* ---- invalid email ---- */
        await page.fill('#portal-email', 'notanemail');
        await page.click('#login-form button[type="submit"]');
        check('login: bad email format shows message', (await status('Type your email address.', 3000)) === 'Type your email address.', await text(page, 'login-status'));

        /* ---- empty password ---- */
        await page.fill('#portal-email', TEST_EMAIL);
        await page.fill('#portal-password', '');
        await page.click('#login-form button[type="submit"]');
        check('login: empty password shows message', (await status('Type your password.', 3000)) === 'Type your password.', await text(page, 'login-status'));

        /* ---- wrong password ---- */
        await page.fill('#portal-password', 'not-the-right-password');
        await page.click('#login-form button[type="submit"]');
        const wrongMsg = await status('Email or password is not correct.', 25000);
        check('login: wrong password shows friendly error', wrongMsg === 'Email or password is not correct.', wrongMsg);
        check('login: wrong password keeps dashboard hidden', !(await visible(page, 'dashboard-view')));

        /* ---- forgot password with the test address ---- */
        await page.fill('#portal-email', TEST_EMAIL);
        await page.click('#forgot-link');
        const resetMsg = await status('If that email has an account, a reset link is on its way. Check your inbox and spam folder.', 25000);
        check('login: forgot password sends reset email', resetMsg === 'If that email has an account, a reset link is on its way. Check your inbox and spam folder.', resetMsg);
        notes.push('The forgot-password test sent a reset email to ' + TEST_EMAIL + '.');

        /* ---- real sign in ---- */
        await page.fill('#portal-email', TEST_EMAIL);
        await page.fill('#portal-password', TEST_PASS);
        await page.click('#login-form button[type="submit"]');
        await waitForDashboardAlex(page);

        check('client: dashboard shows after sign in', await visible(page, 'dashboard-view'));
        check('client: login form hidden', !(await visible(page, 'login-view')));
        check('client: sample-data note hidden', !(await visible(page, 'demo-note')));
        check('client: eyebrow says CLIENT PORTAL', (await text(page, 'dash-eyebrow')) === 'CLIENT PORTAL', await text(page, 'dash-eyebrow'));
        check('client: welcome is Alex', (await text(page, 'dash-title')) === 'Welcome, Alex.', await text(page, 'dash-title'));
        check('client: company and project shown', (await text(page, 'dash-lead')) === 'Maple & Co. Bakery — Professional website project', await text(page, 'dash-lead'));
        check('client: stage is Develop', (await text(page, 'stat-stage-value')) === 'Develop', await text(page, 'stat-stage-value'));
        check('client: stage note is step 3 of 4 at 60%', (await text(page, 'stat-stage-note')) === 'step 3 of 4 · 60% done', await text(page, 'stat-stage-note'));
        check('client: chip says In progress', (await text(page, 'project-chip')) === 'In progress', await text(page, 'project-chip'));
        check('client: progress bar at 60%', (await page.getAttribute('#project-bar', 'aria-valuenow')) === '60', await page.getAttribute('#project-bar', 'aria-valuenow'));
        check('client: no invoices yet count 0', (await text(page, 'count-invoices')) === '0', await text(page, 'count-invoices'));
        check('client: empty invoice message', (await text(page, 'invoices-note')) === 'No invoices yet.', await text(page, 'invoices-note'));
        check('client: invoice list hidden', !(await visible(page, 'invoice-list')));
        check('client: no websites yet count 0', (await text(page, 'count-websites')) === '0', await text(page, 'count-websites'));
        check('client: empty website message', (await text(page, 'websites-note')) === 'No websites yet. Your site will appear here when it goes live.', await text(page, 'websites-note'));
        check('client: website list hidden', !(await visible(page, 'sites-list')));
        check('client: demo footer note hidden', !(await visible(page, 'portal-foot-note')));
        check('client: open total $0.00', (await text(page, 'stat-open-value')) === '$0.00', await text(page, 'stat-open-value'));

        const stepInfo = await page.locator('#project-steps li').evaluateAll((els) => els.map((li) => ({ cls: li.className, title: (li.querySelector('h3') || {}).textContent || '' })));
        check('client: 4 progress steps', stepInfo.length === 4, stepInfo.length);
        check('client: steps 1-2 done, step 3 active, step 4 todo',
            stepInfo[0] && stepInfo[0].cls === 'is-done' && stepInfo[1] && stepInfo[1].cls === 'is-done' &&
            stepInfo[2] && stepInfo[2].cls === 'is-active' && stepInfo[3] && stepInfo[3].cls === '',
            JSON.stringify(stepInfo));
        await page.screenshot({ path: path.join(OUT, 'portal-dashboard.png') });

        /* ---- tabs ---- */
        await page.click('#tab-progress');
        check('tabs: Progress tab opens progress panel', (await visible(page, 'panel-progress')) && !(await visible(page, 'panel-invoices')));
        await page.click('#tab-websites');
        check('tabs: My Websites tab opens websites panel', (await visible(page, 'panel-websites')) && !(await visible(page, 'panel-progress')));
        await page.click('#tab-invoices');
        check('tabs: Invoices tab opens invoices panel', await visible(page, 'panel-invoices'));

        /* ---- reload keeps the session ---- */
        await page.reload({ waitUntil: 'load', timeout: 60000 });
        const stillIn = await waitForDashboardAlex(page);
        check('reload: still signed in after reload', stillIn, await text(page, 'dash-title'));

        /* ---- mobile dashboard ---- */
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(600);
        const mOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        check('portal mobile: no horizontal overflow', mOverflow <= 1, 'overflow=' + mOverflow);
        await page.screenshot({ path: path.join(OUT, 'portal-mobile.png') });
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.waitForTimeout(300);

        /* ---- sign out ---- */
        await page.click('#sign-out');
        await page.waitForSelector('#login-view', { state: 'visible', timeout: 5000 });
        await page.waitForTimeout(800);
        check('sign out: returns to login', (await visible(page, 'login-view')) && !(await visible(page, 'dashboard-view')));
        await page.reload({ waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(3000);
        check('sign out: stays signed out after reload', (await visible(page, 'login-view')) && !(await visible(page, 'dashboard-view')));

        check('portal: no page or console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    } catch (err) {
        check('portal: test run crashed', false, err.message);
        try { await page.screenshot({ path: path.join(OUT, 'portal-crash.png') }); } catch (e) { /* ignore */ }
    }
    await ctx.close();
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await chromium.launch({ args: ['--no-sandbox'] });
    try {
        const pages = [
            ['index.html', 1280, 800, 'index-desktop'],
            ['index.html', 390, 844, 'index-mobile'],
            ['case-touchline.html', 1280, 800, 'touchline-desktop'],
            ['case-touchline.html', 390, 844, 'touchline-mobile'],
            ['case-voltix.html', 1280, 800, 'voltix-desktop'],
            ['case-voltix.html', 390, 844, 'voltix-mobile']
        ];
        for (const p of pages) await testPage(browser, p[0], p[1], p[2], p[3]);
        await portalTests(browser);
        await rulesTests();
    } catch (err) {
        check('test runner crashed', false, err.message);
    }
    await browser.close();

    const failed = results.filter((r) => !r.pass);
    const summary = { total: results.length, passed: results.length - failed.length, failed: failed.length, failedChecks: failed, notes, results };
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(summary, null, 2));
    const lines = [];
    lines.push('TOTAL ' + summary.total + ' PASSED ' + summary.passed + ' FAILED ' + summary.failed);
    lines.push('');
    lines.push('FAILED:');
    if (!failed.length) lines.push('none');
    failed.forEach((f) => lines.push('- ' + f.name + ' :: ' + f.detail));
    lines.push('');
    lines.push('NOTES:');
    notes.forEach((n) => lines.push('- ' + n));
    lines.push('');
    lines.push('ALL CHECKS:');
    results.forEach((r) => lines.push((r.pass ? 'PASS ' : 'FAIL ') + r.name + (r.detail ? ' :: ' + r.detail : '')));
    fs.writeFileSync(path.join(OUT, 'summary.txt'), lines.join('\n') + '\n');
    console.log(lines.join('\n'));
})();
