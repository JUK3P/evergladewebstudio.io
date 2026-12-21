const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const repo = process.env.GITHUB_WORKSPACE || process.cwd();
process.chdir(repo);

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

function main() {
  // 1. CSS: packed two-column layout for the TOUCHLINE gallery only
  const cssPath = path.join(repo, 'style-update.css');
  let css = fs.readFileSync(cssPath, 'utf8');
  const marker = 'TOUCHLINE GALLERY: PACKED COLUMNS';
  if (!css.includes(marker)) {
    const block = [
      '',
      '',
      '/* ' + marker + ' */',
      '.touchline-project:not(.voltix-project) .touchline-gallery {',
      '    display: block;',
      '    columns: 2;',
      '    column-gap: 22px;',
      '}',
      '',
      '.touchline-project:not(.voltix-project) .touchline-gallery .gallery-item {',
      '    break-inside: avoid;',
      '    margin-bottom: 22px;',
      '}',
      '',
      '@media (max-width: 650px) {',
      '    .touchline-project:not(.voltix-project) .touchline-gallery {',
      '        columns: 1;',
      '    }',
      '}',
      ''
    ].join('\n');
    const trimmed = css.replace(/\s+$/, '');
    fs.writeFileSync(cssPath, trimmed + block);
    console.log('Appended packed-columns CSS to style-update.css');
  } else {
    console.log('CSS already present');
  }

  // 2. HTML: move the Shopping Cart gallery item to the end of the TOUCHLINE gallery
  const indexPath = path.join(repo, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  const cartImg = 'src="Images/touchline-cart.png"';
  const cartMarkerEnd = '<p>Shopping Cart</p>\n\n                    </div>';
  const prodMarkerEnd = '<p>Product Page</p>\n\n                    </div>';
  const cartImgIdx = html.indexOf(cartImg);
  const cartEnd = html.indexOf(cartMarkerEnd, cartImgIdx) + cartMarkerEnd.length;
  const prodEnd = html.indexOf(prodMarkerEnd) + prodMarkerEnd.length;
  if (cartImgIdx === -1 || prodEnd < prodMarkerEnd.length) {
    throw new Error('Could not find cart or product page gallery markers');
  }
  if (cartEnd > prodEnd) {
    console.log('Cart item already after product page item');
  } else {
    const itemStart = html.lastIndexOf('                    <div class="gallery-item">', cartImgIdx);
    const cartBlock = html.slice(itemStart, cartEnd);
    const galleryBefore = (html.match(/<div class="gallery-item">/g) || []).length;
    html = html.slice(0, itemStart) + html.slice(cartEnd);
    const prodEnd2 = html.indexOf(prodMarkerEnd) + prodMarkerEnd.length;
    html = html.slice(0, prodEnd2) + '\n\n\n' + cartBlock + html.slice(prodEnd2);
    const galleryAfter = (html.match(/<div class="gallery-item">/g) || []).length;
    if (galleryBefore !== galleryAfter) {
      throw new Error('Gallery item count changed: ' + galleryBefore + ' -> ' + galleryAfter);
    }
    console.log('Moved Shopping Cart gallery item to the end; gallery items:', galleryAfter);
  }

  // 3. Bump stylesheet version
  if (html.includes('style-update.css?v=4')) {
    html = html.replace('style-update.css?v=4', 'style-update.css?v=5');
    console.log('Bumped style-update.css to v=5');
  } else {
    console.log('style-update.css version already bumped or unexpected');
  }
  fs.writeFileSync(indexPath, html);

  const order = ['Featured Products', 'Shop by Category', 'Trusted Brands', 'Shop All Products', 'Product Page', 'Shopping Cart'];
  let last = -1;
  for (const cap of order) {
    const idx = html.indexOf('<p>' + cap + '</p>');
    if (idx === -1 || idx < last) {
      throw new Error('Gallery order check failed at ' + cap);
    }
    last = idx;
  }
  console.log('Gallery order verified:', order.join(' | '));

  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  run('git add index.html style-update.css');
  run('git commit -m "Pack TOUCHLINE gallery into two columns and move cart shot to fill empty space" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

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

main();
