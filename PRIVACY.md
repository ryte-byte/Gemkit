# GemKit privacy notice

GemKit is local-first.

- **Stored on your device** (`chrome.storage`): your settings, folders, prompts, chains, queue and usage counts. Nothing is sent to RyteByte or the author (qaziabdullah). There is no analytics or telemetry.
- **Network access** is limited to:
  - `gemini.google.com`, the page GemKit runs on. GemKit uses Gemini's own page requests to read your chat list and chat contents for folders and export.
  - Google Drive (`www.googleapis.com`, `oauth2.googleapis.com`, `accounts.google.com`), **only if you turn on Drive backup**. GemKit uses the `drive.appdata` scope, a hidden app-only folder that GemKit cannot see beyond. Disconnecting revokes the token.
- **Exports** are generated in your browser and saved only where you choose.
- **Diagnostics** contain extension version, permissions, storage sizes and page-element status only. They contain no prompts, conversations, account details or tokens.
- **Permissions**: `storage`/`unlimitedStorage` (your data), `tabs` (find and refresh Gemini tabs), `scripting` (load export libraries on demand), `alarms` (scheduled sync), and host access to `gemini.google.com`.

To delete everything, use Dashboard → Data → **Erase all GemKit data** (export a backup first if needed), or remove the extension. Drive backups are removed by disconnecting Drive and deleting GemKit from your Google Account's connected apps.

Project website: https://rytebyte.dev
