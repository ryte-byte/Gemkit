<div align="center">

<img src="icons/gemkit.svg" alt="GemKit logo" width="120" height="120">

# GemKit for Gemini

### Your Gemini, organized.

Folders, a prompt library, prompt chains, a message queue and one-click export for [Google Gemini](https://gemini.google.com). Local-first, no telemetry, no dependencies.

[![CI](https://github.com/ryte-byte/Gemkit/actions/workflows/ci.yml/badge.svg)](https://github.com/ryte-byte/Gemkit/actions/workflows/ci.yml)
[![Version](https://img.shields.io/badge/version-1.7.16-7c5cff?style=flat-square)](CHANGELOG.md)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-2f7bff?style=flat-square&logo=googlechrome&logoColor=white)](manifest.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](LICENSE.txt)
[![Dependencies](https://img.shields.io/badge/npm%20dependencies-0-22c55e?style=flat-square)](package.json)
[![Telemetry](https://img.shields.io/badge/telemetry-none-0ea5e9?style=flat-square)](PRIVACY.md)

[**Features**](#-features) · [**Screenshots**](#-screenshots) · [**Install**](#-install) · [**Usage**](#-usage) · [**Develop**](#-develop) · [**Privacy**](#-privacy) · [**Contributing**](#-contributing)

<br>

<img src="docs/screenshots/hud.png" alt="GemKit composer toolbar: Optimize, word counter, usage, theme and quick actions above the Gemini prompt box" width="760">

<sub>The GemKit toolbar above the Gemini composer: prompt optimizer, live word and character count, usage counter, quick actions and scroll buttons.</sub>

</div>

<br>

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>📁 Folders</h3>
      Unlimited nesting, drag and drop, trash, and an option to hide foldered chats from the sidebar. Optional Google Drive backup.
    </td>
    <td width="50%" valign="top">
      <h3>📚 Prompt library</h3>
      Type <code>//</code> to search your prompts. Supports <code>{{variables}}</code>, <code>[[Prompt Title]]</code> references, import and export.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>🔗 Chains</h3>
      Multi-step prompts with <code>{{prev}}</code> and <code>{{input}}</code>, per-step waits and conditions, dry run, pause, resume and stop.
    </td>
    <td valign="top">
      <h3>⏳ Message queue</h3>
      Stack messages while Gemini is still answering. Pause, reorder, send now, with automatic retry.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>📤 Export</h3>
      Save any chat as JSON, Markdown, text, PDF or DOCX. Everything is generated in your browser.
    </td>
    <td valign="top">
      <h3>🛠 Composer tools</h3>
      Prompt optimizer, word and character counter, Gemini usage counter, quick actions and scroll buttons.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>🪟 Glass UI</h3>
      A floating dock, modals, menus and toasts in light and dark themes.
    </td>
    <td valign="top">
      <h3>🩺 Diagnostics</h3>
      A built-in self-test reports whether every page element GemKit depends on is still found. No chat content is included.
    </td>
  </tr>
</table>

## 📸 Screenshots

<div align="center">

| Folder manager | GemKit sidebar menu |
| :---: | :---: |
| <img src="docs/screenshots/folders.png" alt="GemKit folder manager with Folders, Chats and Trash tabs" width="440"> | <img src="docs/screenshots/sidebar.png" alt="GemKit entry in the Gemini sidebar with Folders, Prompts and Settings" width="260"> |
| Organize chats into nested folders, with a trash and a search box. | A GemKit section in Gemini's own sidebar gives quick access to Folders, Prompts and Settings. |

| Toolbar popup | Settings dashboard |
| :---: | :---: |
| <img src="docs/screenshots/popup.png" alt="GemKit toolbar popup with feature switches" width="260"> | <img src="docs/screenshots/dashboard.png" alt="GemKit dashboard with feature toggles for every module" width="440"> |
| Flip features on and off without leaving Gemini. | Presets, shortcuts, data tools and diagnostics, with a toggle for every feature. |

</div>

## 📦 Install

GemKit is not on the Chrome Web Store yet, so load it from source:

1. **Clone and build**
   ```sh
   git clone https://github.com/ryte-byte/Gemkit.git
   cd Gemkit
   npm run build
   ```
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the generated `dist/` folder.
4. Open [gemini.google.com](https://gemini.google.com). GemKit loads automatically.

> [!TIP]
> After changing code, rebuild, click **Reload** on the extension card, then hard-refresh Gemini.

## 🚀 Usage

| Action | How |
| --- | --- |
| Open folders, prompts or settings | Use the **GemKit** section in Gemini's sidebar |
| Insert a saved prompt | Type `//` in the composer |
| Run a chain | Type `,,` in the composer |
| Open Gemini in a new tab | <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>G</kbd> |
| Toggle features | Click the GemKit toolbar icon |
| Backup, presets, shortcuts | Dashboard (from the popup or sidebar Settings) |

## 🧑‍💻 Develop

Requires **Node 20+**. There are no npm dependencies.

```sh
npm run check      # typecheck + lint + unit tests + package
npm test           # node --test unit suite
npm run build      # writes dist/ (load it via Load unpacked)
npm run package    # dist/ → release/gemkit-<version>.zip, reproducible, with size and manifest checks
```

<details>
<summary><b>Project layout</b></summary>

<br>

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

</details>

<details>
<summary><b>Diagnostics</b></summary>

<br>

Dashboard → Diagnostics → **Run self-test** reports storage usage, permissions and, for each open Gemini tab, whether every page element GemKit depends on is still found (`ok`, `fallback` or `missing`). It contains no conversation content.

</details>

## 🔒 Privacy

GemKit is local-first. Your data stays in `chrome.storage` on your device, and there is no analytics or telemetry. Google Drive backup is optional and uses only the hidden `drive.appdata` scope. Read the full notice in [PRIVACY.md](PRIVACY.md).

## 🤝 Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and keep `npm run check` green. Release history is in [CHANGELOG.md](CHANGELOG.md).

## ⚖️ Disclaimer

GemKit is an independent project and is not affiliated with, endorsed by or sponsored by Google. Gemini™ is a trademark of Google LLC.

## 📄 License

[MIT](LICENSE.txt) © 2026 RyteByte.

<div align="center">
<br>

Made by [qaziabdullah](https://rytebyte.dev) · an open-source project by [RyteByte](https://rytebyte.dev)

</div>
