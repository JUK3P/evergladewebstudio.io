# Client testimonials

The home page has a testimonials section. It stays hidden until you add at least one real client quote.

## Add a quote

1. Open `site/script.js`.
2. Find `const TESTIMONIALS = [];` near the bottom of the file.
3. Add entries in this form:

```js
const TESTIMONIALS = [
    {
        quote: "My new site brought in more orders in the first week.",
        name: "Maya R.",
        business: "Fern & Fox, flower shop"
    }
];
```

4. Save the file.
5. Update `script.js?v=9` to a new number in `site/index.html` so browsers load the change.
6. Commit and push. Use your normal way, or ask Freebuff to push.

## Rules for quotes

- Ask each client for permission before you publish a quote.
- Use a first name and last initial only. Do not publish full names.
- Keep the quote short: 1 to 3 sentences.
- Use the client's real words. Small spelling fixes are fine.
- Do not add a quote to the list if the work is not done yet.

## What changes on the page

- The section shows between the examples and About sections.
- It shows up to 3 cards in a row on desktop, and 1 card per row on phones.
- A "Reviews" link appears in the footer that jumps to the section.
- Leave the list empty and the whole section stays hidden.

## Remove all quotes

Set the list back to `const TESTIMONIALS = [];`, update the version number, and push.
