/* Checks the new process/FAQ/portal content on the live site. */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const SITE = 'https://juk3p.github.io/evergladewebstudio.io/';
const OUT = path.join(process.cwd(), 'check-results');
const results = [];
function check(name, pass, detail) {
    results.push({ name, pass: !!pass, detail: detail === undefined ? '' : String(detail) });
    console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? ' :: ' + detail : ''));
}
async function txt(page, sel) {
    return (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ').trim();
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await chromium.launch({ args: ['--no-sandbox'] });
    try {
        /* ---- index desktop ---- */
        let ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        let page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
        page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
        await page.goto(SITE + 'index.html', { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(1500);

        check('process: section has id process', (await page.locator('#process').count()) === 1);
        check('process: intro text shows', (await txt(page, '#process .section-heading p')) === 'Four simple steps from our first talk to launch day.', await txt(page, '#process .section-heading p'));
        check('process: 4 steps still listed', (await page.locator('#process .process-item').count()) === 4, await page.locator('#process .process-item').count());
        const deliver = await txt(page, '#process .process-item:nth-child(4)');
        check('process: Deliver step mentions the client login', /private client login/.test(deliver), deliver);

        const footerProc = page.locator('footer a[href="#process"]');
        check('footer: Process link exists', (await footerProc.count()) === 1);
        if (await footerProc.count()) {
            check('footer: Process link text', (await footerProc.innerText()).trim() === 'Process', await footerProc.innerText());
            await footerProc.click();
            await page.waitForTimeout(1800);
            const top = await page.evaluate(() => Math.round(document.getElementById('process').getBoundingClientRect().top));
            check('footer: Process link scrolls to the section', top > -100 && top < 350, 'top=' + top);
        }

        const faqItems = await page.locator('#faq details.faq-item').count();
        check('faq: now has 7 questions', faqItems === 7, 'count=' + faqItems);
        const newFaq = page.locator('#faq details.faq-item', { hasText: 'Can I see my project progress and invoices?' });
        check('faq: portal question exists', (await newFaq.count()) === 1);
        if (await newFaq.count()) {
            await newFaq.locator('summary').click();
            await page.waitForTimeout(300);
            const open = await newFaq.evaluate((d) => d.hasAttribute('open'));
            check('faq: portal answer opens', open);
            const answer = (await newFaq.locator('p').innerText()).replace(/\s+/g, ' ').trim();
            check('faq: answer explains private login and Sign In', /private sign-in area/.test(answer) && /Sign In at the top/.test(answer) && /only shows your own data/.test(answer), answer);
            await newFaq.screenshot({ path: path.join(OUT, 'content-faq.png') });
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        check('index desktop: no horizontal overflow', overflow <= 1, 'overflow=' + overflow);
        await page.locator('#process').scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        await page.locator('#process').screenshot({ path: path.join(OUT, 'content-process.png') });
        check('index desktop: no page or console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
        await ctx.close();

        /* ---- index mobile ---- */
        ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
        page = await ctx.newPage();
        await page.goto(SITE + 'index.html', { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(1500);
        const mOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        check('index mobile: no horizontal overflow', mOverflow <= 1, 'overflow=' + mOverflow);
        await page.locator('#process').scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(OUT, 'content-process-mobile.png') });
        await page.locator('#faq').scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(OUT, 'content-faq-mobile.png') });
        await ctx.close();

        /* ---- portal demo note fix ---- */
        ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        page = await ctx.newPage();
        const pErrors = [];
        page.on('pageerror', (e) => pErrors.push('pageerror: ' + e.message));
        page.on('console', (m) => { if (m.type() === 'error') pErrors.push('console: ' + m.text()); });
        await page.goto(SITE + 'portal.html', { waitUntil: 'load', timeout: 60000 });
        await page.waitForSelector('#login-form', { state: 'visible', timeout: 20000 });
        await page.waitForTimeout(1500);
        const src = await page.evaluate(() => { const s = document.querySelector('script[src*="portal.js"]'); return s ? s.getAttribute('src') : ''; });
        check('portal: loads portal.js version 3', src === 'portal.js?v=3', src);

        await page.click('#demo-enter');
        await page.waitForSelector('#dashboard-view', { state: 'visible', timeout: 10000 });
        await page.waitForTimeout(300);
        check('portal: demo note shows in demo', await page.locator('#demo-note').isVisible());
        await page.click('#sign-out');
        await page.waitForSelector('#login-view', { state: 'visible', timeout: 5000 });
        await page.waitForTimeout(400);
        const noteVis = await page.locator('#demo-note').isVisible();
        check('portal: demo note hidden after leaving demo', !noteVis);
        await page.screenshot({ path: path.join(OUT, 'content-portal-login.png') });

        await page.fill('#portal-email', 'test@everglade-client-test.com');
        await page.fill('#portal-password', 'test123');
        await page.click('#login-form button[type="submit"]');
        await page.waitForSelector('#dashboard-view', { state: 'visible', timeout: 30000 });
        await page.waitForTimeout(1500);
        check('portal: real login still works', (await txt(page, '#dash-title')) === 'Welcome, Alex.', await txt(page, '#dash-title'));
        check('portal: demo note hidden for client', !(await page.locator('#demo-note').isVisible()));
        await page.click('#sign-out');
        await page.waitForSelector('#login-view', { state: 'visible', timeout: 5000 });
        await page.waitForTimeout(400);
        check('portal: demo note stays hidden after client sign out', !(await page.locator('#demo-note').isVisible()));
        check('portal: no page or console errors', pErrors.length === 0, pErrors.slice(0, 3).join(' | '));
        await ctx.close();
    } catch (err) {
        check('content check crashed', false, err.message);
    }
    await browser.close();

    const failed = results.filter((r) => !r.pass);
    const lines = [];
    lines.push('TOTAL ' + results.length + ' PASSED ' + (results.length - failed.length) + ' FAILED ' + failed.length);
    lines.push('');
    results.forEach((r) => lines.push((r.pass ? 'PASS ' : 'FAIL ') + r.name + (r.detail ? ' :: ' + r.detail : '')));
    fs.writeFileSync(path.join(OUT, 'content.txt'), lines.join('\n') + '\n');
    console.log(lines.join('\n'));
})();
