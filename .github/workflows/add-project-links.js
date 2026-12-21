const fs = require('fs');

function patch(file, pairs) {
    let s = fs.readFileSync(file, 'utf8');
    const eol = s.includes('\r\n') ? '\r\n' : '\n';
    for (const [oldS, newS] of pairs) {
        const o = oldS.replace(/\n/g, eol);
        const n = newS.replace(/\n/g, eol);
        const parts = s.split(o);
        if (parts.length !== 2) throw new Error(file + ': expected 1 match, got ' + (parts.length - 1) + ' for ' + oldS.slice(0, 60));
        s = parts.join(n);
    }
    fs.writeFileSync(file, s);
}

const touchlineLink = `                        <p>Shopping Cart</p>

                    </div>

                </div>


                <div class="project-live-link">

                    <a href="https://juk3p.github.io/TOUCHLINE/"
                       target="_blank"
                       rel="noopener noreferrer"
                       aria-label="Open the live TOUCHLINE website in a new tab">

                        Visit TOUCHLINE Live Site ↗

                    </a>

                </div>

            </article>`;

const voltixLink = `                        <p>Demo Cart</p>

                    </div>

                </div>


                <div class="project-live-link">

                    <a href="https://juk3p.github.io/VOLTIX/"
                       target="_blank"
                       rel="noopener noreferrer"
                       aria-label="Open the live VOLTIX website in a new tab">

                        Visit VOLTIX Live Site ↗

                    </a>

                </div>

            </article>`;

const linkCss = `/* LIVE SITE LINK UNDER SCREENSHOTS */

.project-live-link {
    margin-top: 28px;
    display: flex;
    justify-content: center;
}

.project-live-link a {
    display: inline-block;
    padding: 13px 28px;
    border: 1px solid rgba(16, 185, 129, 0.55);
    border-radius: 4px;
    color: var(--gold);
    font-size: 13px;
    font-weight: bold;
    letter-spacing: 1px;
    text-align: center;
    transition: all 0.3s ease;
}

.project-live-link a:hover,
.project-live-link a:focus-visible {
    background: var(--gold);
    color: #111;
    border-color: var(--gold);
    transform: translateY(-3px);
    box-shadow: 0 5px 18px rgba(16, 185, 129, 0.18);
}

.voltix-project .project-live-link a {
    border-color: rgba(142, 154, 255, 0.55);
    color: #8E9AFF;
}

.voltix-project .project-live-link a:hover,
.voltix-project .project-live-link a:focus-visible {
    background: #8E9AFF;
    color: #070B1C;
    border-color: #8E9AFF;
    box-shadow: 0 5px 18px rgba(142, 154, 255, 0.22);
}
`;

patch('index.html', [
    [
`                        <p>Shopping Cart</p>

                    </div>

                </div>

            </article>`,
        touchlineLink
    ],
    [
`                        <p>Demo Cart</p>

                    </div>

                </div>

            </article>`,
        voltixLink
    ],
    [
`<link rel="stylesheet" href="style-update.css?v=3">`,
`<link rel="stylesheet" href="style-update.css?v=4">`
    ]
]);

patch('style-update.css', [
    [
`@media (max-width: 700px) {
    .voltix-project {
        margin-top: 72px;
    }
}
`,
`@media (max-width: 700px) {
    .voltix-project {
        margin-top: 72px;
    }
}

` + linkCss
    ]
]);

console.log('portfolio files patched');
