const fs = require('fs');
const path = require('path');
const root = process.cwd();

function edit(file, from, to, count) {
  const p = path.join(root, file);
  let s = fs.readFileSync(p, 'utf8');
  const parts = s.split(from);
  const got = parts.length - 1;
  if (got !== count) {
    throw new Error(file + ': expected ' + count + ' match(es), got ' + got + ' for ' + JSON.stringify(from));
  }
  s = parts.join(to);
  fs.writeFileSync(p, s);
  console.log('updated', file);
}

const oldLink = '<a href="portal.html">Client Login</a>';
const newLink = '<a href="portal.html">Sign In</a>';

edit('index.html', oldLink, newLink, 1);
edit('case-touchline.html', oldLink, newLink, 1);
edit('case-voltix.html', oldLink, newLink, 1);
console.log('footer patch complete');
