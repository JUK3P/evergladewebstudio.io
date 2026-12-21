const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');

const repo = process.env.GITHUB_WORKSPACE || process.cwd();
process.chdir(repo);

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1119, height: 900 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce'
  });
  const page = await context.newPage();
  const stamp = Date.now();
  const base = 'https://juk3p.github.io/TOUCHLINE/';

  // Shop section: hide the sticky navbar and crop to the first two product rows
  await page.setViewportSize({ width: 1119, height: 3200 });
  await page.goto(base + 'index.html?nocache=' + stamp, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: '.navbar { display: none !important; }' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const clip = await page.evaluate(() => {
    const shop = document.querySelector('.shop').getBoundingClientRect();
    const cards = document.querySelectorAll('.shop-container .product-card');
    const sixth = cards[5].getBoundingClientRect();
    const top = Math.round(shop.top + window.scrollY);
    const bottom = Math.round(sixth.bottom + window.scrollY + 80);
    return { x: 0, y: top, width: 1119, height: bottom - top };
  });
  console.log('Shop clip', JSON.stringify(clip));
  await page.screenshot({ path: 'Images/touchline-shop-all-products.png', clip });
  console.log('Captured touchline-shop-all-products.png');

  // Product page: goalkeeper gloves
  await page.setViewportSize({ width: 1119, height: 900 });
  await page.goto(base + 'goalkeeper-gloves.html?nocache=' + stamp, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'Images/touchline-product-page.png' });
  console.log('Captured touchline-product-page.png');

  await browser.close();

  const indexPath = path.join(repo, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  if (!html.includes('touchline-product-page.png')) {
    const anchor = '<p>Shop All Products</p>\n\n                    </div>\n\n                </div>';
    const newItem = '<p>Shop All Products</p>\n\n                    </div>\n\n\n                    <div class="gallery-item">\n\n                        <img\n                            src="Images/touchline-product-page.png"\n                            alt="TOUCHLINE product page"\n                            data-lightbox\n                            data-caption="TOUCHLINE — product page"\n                            tabindex="0"\n                            role="button"\n                            aria-label="Open larger image: TOUCHLINE product page">\n\n                        <p>Product Page</p>\n\n                    </div>\n\n                </div>';
    const count = html.split(anchor).length - 1;
    if (count !== 1) {
      throw new Error('Gallery anchor: expected 1 match, found ' + count);
    }
    html = html.replace(anchor, newItem);
    fs.writeFileSync(indexPath, html);
    console.log('Added Product Page gallery item to index.html');
  } else {
    console.log('Product Page gallery item already present');
  }

  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  run('git add index.html Images/touchline-shop-all-products.png Images/touchline-product-page.png');
  run('git commit -m "Recapture TOUCHLINE shop shot and add product page shot to portfolio" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      run('git push origin HEAD:main');
      console.log('Pushed on attempt', attempt);
      return;
    } catch (error) {
      console.log('Push attempt', attempt, 'failed, rebasing and retrying');
      run('git pull --rebase origin main');
    }
  }

  throw new Error('Could not push after 5 attempts');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
