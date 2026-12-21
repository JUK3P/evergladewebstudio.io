const { chromium } = require('playwright');

const URL = 'https://juk3p.github.io/TOUCHLINE/index.html?nocache=' + Date.now();

(async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext({
        viewport: { width: 1119, height: 900 },
        deviceScaleFactor: 2,
        reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(async () => {
        document.documentElement.style.scrollBehavior = 'auto';
        await document.fonts.ready;
        for (const img of [...document.images]) {
            img.scrollIntoView({ block: 'center' });
            await new Promise((r) => setTimeout(r, 250));
        }
        window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => {
        const imgs = [...document.images].filter((i) => i.getAttribute('src'));
        return imgs.length >= 6 && imgs.every((i) => i.complete && i.naturalWidth > 0);
    }, null, { timeout: 60000 });
    await page.waitForTimeout(900);
    await page.locator('.categories').screenshot({ path: 'Images/touchline-home-shopbycategory.png' });
    await browser.close();
    console.log('done');
})().catch((e) => { console.error(e); process.exit(1); });
