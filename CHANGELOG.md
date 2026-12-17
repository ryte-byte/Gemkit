# Changelog

## Unreleased
- Re-attributed to RyteByte (qaziabdullah) and published as an open-source project at https://rytebyte.dev.
- Renamed the legacy storage-key prefix to `gemkit*`; existing data is migrated automatically on update. Reload Gemini once after updating.
- Renamed the Google Drive backup file to `gemkit_backup.json` and the local export prefix to `gemkit-backup-`.

## 1.7.16 (GemKit)
- Renamed to **GemKit**. Storage keys, element ids and the Drive backup file name are unchanged, so existing data carries over.
- New glass UI: composer pills, floating HUD dock, all modals, menus, toasts, popup and dashboard, in light and dark.
- New icon.
- Queue: pause/resume, reorder, send-now, retry badge; HUD anchored above the composer.
- Chains: `{{prev}}`/`{{input}}` no longer counted as user variables.
- Folders: unlimited depth; fixed hover handlers blocked by Gemini's CSP.
- Security: background messages are now accepted only from GemKit's own pages and Gemini content scripts, with validated message types.
- Diagnostics: per-tab selector health in the dashboard self-test.
- Tooling: `npm run check`, reproducible `npm run package` with size and manifest-reference budgets, GitHub Actions CI.
