const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const root = process.cwd();
  const browser = await chromium.launch();
  const pages = ['index.html', 'case-touchline.html', 'case-voltix.html'];
  let failed = false;
  for (const name of pages) {
    for (const [label, w, h] of [['desktop', 1280, 900], ['mobile', 390, 844]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto('file://' + path.join(root, name), { waitUntil: 'load' });
      await page.waitForTimeout(900);
      if (name === 'index.html' && label === 'mobile') {
        await page.click('#menu-toggle');
        await page.waitForTimeout(300);
      }
      const info = await page.evaluate(() => {
        const a = document.querySelector('.nav-signin');
        if (!a) return null;
        const r = a.getBoundingClientRect();
        const cs = getComputedStyle(a);
        return {
          text: a.textContent.trim(),
          href: a.getAttribute('href'),
          w: Math.round(r.width),
          h: Math.round(r.height),
          bg: cs.backgroundColor,
          color: cs.color,
          visible: r.width > 0 && r.height > 0
        };
      });
      const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      await page.screenshot({
        path: 'check-results/' + name.replace('.html', '') + '-' + label + '.png',
        clip: { x: 0, y: 0, width: w, height: label === 'mobile' ? 380 : 100 }
      });
      console.log(name, label, JSON.stringify(info), 'errors:', errors.length, 'overflowX:', overflowX);
      if (!info || !info.visible || info.text !== 'Sign In' || info.href !== 'portal.html' || errors.length || overflowX > 0) failed = true;
      await ctx.close();
    }
  }
  await browser.close();
  if (failed) {
    console.error('CHECK FAILED');
    process.exit(1);
  }
  console.log('CHECK PASSED');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
