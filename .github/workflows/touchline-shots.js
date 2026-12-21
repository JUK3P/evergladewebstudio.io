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

  await page.goto(base + 'index.html?nocache=' + stamp, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);
  await page.locator('.product-container .add-to-cart').first().click();
  await page.waitForTimeout(300);
  await page.locator('#shop-container .add-to-cart').nth(2).click();
  await page.waitForTimeout(1200);
  await page.locator('#cart-toggle').click();
  await page.waitForTimeout(800);
  await page.locator('#cart-panel').screenshot({ path: 'Images/touchline-cart.png' });
  console.log('Captured touchline-cart.png');

  await browser.close();

  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  run('git add Images/touchline-home.png Images/touchline-home-featuredproducts.png Images/touchline-home-shopbycategory.png Images/touchline-home-trustedbrands.png Images/touchline-cart.png');
  run('git commit -m "Refresh TOUCHLINE portfolio screenshots after makeover" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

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
