const { chromium } = require('playwright');

const URL = 'https://juk3p.github.io/VOLTIX/?nocache=' + Date.now();

(async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
        reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => console.error('pageerror:', e.message));

    await page.goto(URL, { waitUntil: 'load', timeout: 60000 });

    // Scroll each image into view so lazy images load, then go back to the top.
    await page.evaluate(async () => {
        document.documentElement.style.scrollBehavior = 'auto';
        for (const img of [...document.images]) {
            img.scrollIntoView({ block: 'center' });
            await new Promise((r) => setTimeout(r, 250));
        }
        window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => {
        const imgs = [...document.images].filter((i) => i.getAttribute('src'));
        return imgs.length >= 14 && imgs.every((i) => i.complete && i.naturalWidth > 0);
    }, null, { timeout: 60000 });
    await page.waitForTimeout(900);

    const shot = (name) => page.screenshot({ path: 'Images/voltix-' + name + '.jpg', type: 'jpeg', quality: 86 });

    // 1. Home hero
    await shot('home');

    // 2. Build details modal for the ABS Cyclone Aqua
    await page.click('.hero-chip');
    await page.waitForSelector('#product-modal:not([hidden])', { timeout: 8000 });
    await page.waitForTimeout(900);
    await shot('details');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);

    // 3. Cart drawer with the ABS Cyclone Aqua
    await page.evaluate(() => {
        const btn = document.querySelector('[data-add="abs-cyclone-aqua"]');
        if (!btn) throw new Error('add button not found');
        btn.click();
    });
    await page.waitForTimeout(400);
    await page.click('#cart-open');
    await page.waitForSelector('#cart-drawer.open', { timeout: 8000 });
    await page.waitForTimeout(900);
    await shot('cart');

    await browser.close();
    console.log('done');
})().catch((e) => { console.error(e); process.exit(1); });
