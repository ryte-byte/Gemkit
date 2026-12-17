<div align="center">

<img src="icons/gemkit.svg" alt="GemKit logo" width="112" height="112">

# GemKit for Gemini

**Folders, a prompt library, prompt chains, a message queue and one-click export for [Google Gemini](https://gemini.google.com).**

[![CI](https://github.com/ryte-byte/Gemkit/actions/workflows/ci.yml/badge.svg)](https://github.com/ryte-byte/Gemkit/actions/workflows/ci.yml)
[![Version](https://img.shields.io/badge/version-1.7.16-7c5cff)](CHANGELOG.md)
[![Manifest](https://img.shields.io/badge/Chrome-Manifest%20V3-2f7bff)](manifest.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE.txt)
[![Dependencies](https://img.shields.io/badge/npm%20dependencies-0-brightgreen)](package.json)
[![Privacy](https://img.shields.io/badge/telemetry-none-blue)](PRIVACY.md)

[Features](#features) · [Install](#install) · [Develop](#develop) · [Privacy](#privacy) · [Contributing](#contributing)

</div>

---

## Features

| | Feature | What it does |
| --- | --- | --- |
| 📁 | **Folders** | Unlimited nesting, drag and drop, trash, hide foldered chats from the sidebar, optional Google Drive backup. |
| 📚 | **Prompt library** | `//` slash trigger, `{{variables}}`, `[[Prompt Title]]` references, import and export. |
| 🔗 | **Chains** | Multi-step prompts with `{{prev}}` and `{{input}}`, per-step wait and conditions, dry run, pause, resume and stop. |
| ⏳ | **Queue** | Stack messages while Gemini is generating. Pause, reorder, send now, automatic retry. |
| 📤 | **Export** | JSON, Markdown, text, PDF and DOCX. |
| ✨ | **Composer tools** | Prompt optimizer, word counter, Gemini usage counter, quick actions, scroll buttons. |
| 🪟 | **Glass UI** | Light and dark themes, plus a dashboard with feature toggles, presets and diagnostics. |

## Install

GemKit is not on the Chrome Web Store yet. To run it from source:

1. Clone the repository and build it:
   ```sh
   git clone https://github.com/ryte-byte/Gemkit.git
   cd gemkit
   npm run build
   ```
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the generated `dist/` folder.
4. Open [gemini.google.com](https://gemini.google.com). GemKit loads automatically.

After changing code, rebuild, click **Reload** on the extension card, then hard-refresh Gemini.

## Develop

Requires **Node 20+**. There are no npm dependencies.

```sh
npm run check      # typecheck + lint + unit tests + package
npm test           # node --test unit suite
npm run build      # writes dist/ (load it via Load unpacked)
npm run package    # dist/ → release/gemkit-<version>.zip, reproducible, with size and manifest checks
```

### Project layout

| Path | Role |
| --- | --- |
| `content.js` · `content.css` | In-page UI and features (minified legacy source, edit carefully) |
| `spoof_injector.js` | MAIN-world helper for Gemini page integration |
| `background.js` | Service worker: messaging, Drive sync, export library loading |
| `popup.*` · `dashboard.*` | Toolbar popup and full settings dashboard |
| `sg-*.js` | Readable, unit-tested modules (queue state machine, selectors, message guard, data, i18n and more) |
| `lib/` | Bundled export libraries (jsPDF, docx, Lottie) |
| `_locales/` | Translations: en, de, es, ko, pt_BR, ru, zh_CN |
| `tests/` | `node --test` unit tests |
| `scripts/` | Build, lint and packaging scripts |

### Diagnostics

Dashboard → Diagnostics → **Run self-test** reports storage usage, permissions and, for each open Gemini tab, whether every page element GemKit depends on is still found (`ok`, `fallback` or `missing`). It contains no conversation content.

## Privacy

GemKit is local-first. Your data stays in `chrome.storage` on your device, and there is no analytics or telemetry. Google Drive backup is optional and uses only the hidden `drive.appdata` scope. Read the full notice in [PRIVACY.md](PRIVACY.md).

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and keep `npm run check` green. See [CHANGELOG.md](CHANGELOG.md) for release history.

## Disclaimer

GemKit is an independent project and is not affiliated with, endorsed by or sponsored by Google. Gemini™ is a trademark of Google LLC.

## License

[MIT](LICENSE.txt) © 2026 RyteByte. Made by [qaziabdullah](https://rytebyte.dev) · an open-source project by [RyteByte](https://rytebyte.dev).
