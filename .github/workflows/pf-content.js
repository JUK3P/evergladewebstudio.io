const fs = require('fs');
const path = require('path');
const root = process.cwd();

function edit(file, from, to, count) {
  const p = path.join(root, file);
  let s = fs.readFileSync(p, 'utf8');
  const parts = s.split(from);
  const got = parts.length - 1;
  if (got !== count) {
    throw new Error(file + ': expected ' + count + ' match(es), got ' + got + ' for ' + JSON.stringify(from.slice(0, 80)));
  }
  fs.writeFileSync(p, parts.join(to));
  console.log('updated', file);
}

/* 1. process section id */
edit('index.html',
  '<section class="process section">',
  '<section class="process section" id="process">',
  1);

/* 2. process intro text */
edit('index.html',
  '                <h2>\n                    Simple from <span>start to finish.</span>\n                </h2>\n\n            </div>',
  '                <h2>\n                    Simple from <span>start to finish.</span>\n                </h2>\n\n                <p>\n                    Four simple steps from our first talk to launch day.\n                </p>\n\n            </div>',
  1);

/* 3. deliver step mentions the client login */
edit('index.html',
  '                    <p>I review and prepare your website for launch.</p>',
  '                    <p>I test your website, launch it, and give you a private client login.</p>',
  1);

/* 4. footer Process link */
edit('index.html',
  '                <a href="#services">Services</a>\n                <a href="#pricing">Pricing</a>',
  '                <a href="#services">Services</a>\n                <a href="#process">Process</a>\n                <a href="#pricing">Pricing</a>',
  1);

/* 5. FAQ item about the client portal */
edit('index.html',
  '                </details>\n\n            </div>\n\n        </section>\n\n\n        <!-- CONTACT SECTION -->',
  '                </details>\n\n                <details class="faq-item">\n                    <summary>Can I see my project progress and invoices?</summary>\n                    <p>\n                        Yes. Every client gets a private sign-in area. Click\n                        Sign In at the top of any page and enter the email and\n                        password I send you. There you can see your invoices,\n                        your project progress, and the websites I built for\n                        you. Your login only shows your own data.\n                    </p>\n                </details>\n\n            </div>\n\n        </section>\n\n\n        <!-- CONTACT SECTION -->',
  1);

/* 6. hide the demo note when the login screen shows */
edit('portal.js',
  'function showLogin() {\n    dashView.hidden = true;\n    loginView.hidden = false;\n    window.scrollTo(0, 0);\n}',
  'function showLogin() {\n    dashView.hidden = true;\n    loginView.hidden = false;\n    const demoNote = $("demo-note");\n    if (demoNote) demoNote.hidden = true;\n    window.scrollTo(0, 0);\n}',
  1);

/* 7. bump portal.js version */
edit('portal.html',
  'src="portal.js?v=2"',
  'src="portal.js?v=3"',
  1);

console.log('content patch complete');
