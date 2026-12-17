# Contributing to GemKit

Thanks for your interest in improving GemKit. GemKit is an open-source project by [RyteByte](https://rytebyte.dev), authored by [qaziabdullah](https://rytebyte.dev).

## Getting started

Requires Node 20+. There are no npm dependencies.

```sh
npm run check           # typecheck + lint + unit tests + build + package
npm run build           # writes dist/
```

To load the extension: open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select `dist/`. After changing code, rebuild, click **Reload** on the extension card, then hard-refresh Gemini.

## Tests

`npm test` runs the `node --test` unit suite. Add tests alongside any logic change and keep the suite green.

## Code rules

- No `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, or `new Function` for user- or page-controlled content. Use DOM APIs and `textContent`.
- No secrets, tokens, cookies, or personal/conversation data in code, fixtures, logs, or tests.
- The readable `sg-*.js` modules are the preferred place for new logic.
- Keep changes scoped; do not weaken existing tests.

## Reporting

Open issues at https://github.com/ryte-byte/Gemkit/issues. For security concerns, contact via https://rytebyte.dev.
