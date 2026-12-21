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

  await page.goto(base + 'index.html?nocache=' + stamp, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);

  await page.screenshot({ path: 'Images/touchline-home.png' });
  console.log('Captured touchline-home.png');

  await page.locator('.products').screenshot({ path: 'Images/touchline-home-featuredproducts.png' });
  console.log('Captured touchline-home-featuredproducts.png');

  await page.locator('.categories').screenshot({ path: 'Images/touchline-home-shopbycategory.png' });
  console.log('Captured touchline-home-shopbycategory.png');

  await page.locator('.brands').screenshot({ path: 'Images/touchline-home-trustedbrands.png' });
  console.log('Captured touchline-home-trustedbrands.png');

  await page.locator('.shop').screenshot({ path: 'Images/touchline-shop-all-products.png' });
  console.log('Captured touchline-shop-all-products.png');

  await page.goto(base + 'index.html?nocache=' + stamp, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);
  await page.locator('.product-container .add-to-cart').nth(1).click();
  await page.waitForTimeout(300);
  await page.locator('#shop-container .product-card', { hasText: 'Nike Flight Soccer Ball' }).locator('.add-to-cart').click();
  await page.waitForTimeout(1200);
  await page.locator('#cart-toggle').click();
  await page.waitForTimeout(800);
  await page.locator('#cart-panel').screenshot({ path: 'Images/touchline-cart.png' });
  console.log('Captured touchline-cart.png');

  await browser.close();

  const indexPath = path.join(repo, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  const anchor = '<p>Shopping Cart</p>\n\n                    </div>\n\n                </div>';
  const newItem = '<p>Shopping Cart</p>\n\n                    </div>\n\n\n                    <div class="gallery-item">\n\n                        <img\n                            src="Images/touchline-shop-all-products.png"\n                            alt="TOUCHLINE shop all products"\n                            data-lightbox\n                            data-caption="TOUCHLINE — shop all products"\n                            tabindex="0"\n                            role="button"\n                            aria-label="Open larger image: TOUCHLINE shop all products">\n\n                        <p>Shop All Products</p>\n\n                    </div>\n\n                </div>';

  if (html.includes('touchline-shop-all-products.png')) {
    console.log('Gallery item already present');
  } else {
    const count = html.split(anchor).length - 1;
    if (count !== 1) {
      throw new Error('Gallery anchor: expected 1 match, found ' + count);
    }
    html = html.replace(anchor, newItem);
    fs.writeFileSync(indexPath, html);
    console.log('Added Shop All Products gallery item to index.html');
  }

  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  run('git add index.html Images/touchline-home.png Images/touchline-home-featuredproducts.png Images/touchline-home-shopbycategory.png Images/touchline-home-trustedbrands.png Images/touchline-cart.png Images/touchline-shop-all-products.png');
  run('git commit -m "Refresh TOUCHLINE portfolio screenshots and add shop all products shot" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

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
