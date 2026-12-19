# Works Without Signal

Offline-first shop visit tracker for field agents. Expo SDK 58, React Native, TypeScript, expo-router, expo-sqlite.
Visits are saved on the phone first, then synced to a local mock API (no credentials needed).

## Setup

```bash
npm install          # .npmrc sets legacy-peer-deps (react-dom peer conflict)
npx expo start       # press i for iOS simulator, a for Android, or scan with Expo Go
```

Camera capture needs a real device (simulators have no camera).

## Checks

```bash
npm test             # Jest + React Native Testing Library (45 tests)
npm run typecheck
npm run lint
```

## Demo: offline and retry

Demo recording: [Watch on Google Drive](https://drive.google.com/file/d/17UWcoFKTCD26F7I_wSuBpQCfd49FkXoP/view)

1. On Today's Visits tap **Log visit**, fill shop name, outcome, note (photo optional), **Save visit**.
   The success message says "Saved on this phone". The row shows "Saved on phone – waiting to sync" until sync runs.
2. Turn on **Simulate sync failure** (demo switch on Today), then tap **Retry failed syncs**: rows show "Sync failed – use Retry". A row's own **Retry** only retries that visit. Tap a row's "View note and photo" to review what was saved.
3. Close and reopen the app: visits are still there (SQLite) and photos too (copied to the app document directory).
4. Turn the switch off and tap **Retry failed syncs**: rows become "Synced". The mock stores by visit id, so retries never create duplicates.

Sync also runs on launch, when the app returns to the foreground, and when the network comes back.

## List tools

- **Filters** (chips under the header, one bottom sheet): date (Today / Yesterday / Last 7 days / All time), type (outcome), sync status (waiting / failed / synced). Dates use the device's local day.
- **Delete**: long-press a visit to start selecting, tap to add or remove, then **Delete (n)** and confirm in the popup. The popup warns when selected visits haven't synced yet. Photos are removed from the phone too. Android back leaves selection mode.
- **Pull to refresh**, **pagination** (20 per page, loads on scroll), and skeleton / "Loading more…" states.
- Deleting only removes the local copy; the mock server keeps whatever it already received.

## Project structure

```
src/
  app/            routes only (thin files that re-export a screen)
  features/
    today/        Today's Visits: TodayScreen, styles.ts, summary.ts, components/, hooks/
    log/          Log a Visit:    LogVisitScreen, styles.ts, components/, hooks/
  components/     shared UI (Button, Banner, StatusChip, ConfirmDialog)
  hooks/          shared hooks (useOnline)
  theme/          design tokens (tokens.ts) and status/outcome icons+colours (visuals.ts)
  domain/         pure logic: types, dates, validation
  data/           SQLite, visit repository, photo storage
  sync/           sync service, mock API, optional HTTP API
```

Rule of thumb: logic lives in `hooks/`, `domain/`, `data/`, `sync/`; looks live in `styles.ts` and `theme/`; screens just wire them together.

## How it works

- `src/domain`: types, validation, local-day helpers.
- `src/data`: SQLite (`visits`, `mock_remote`, `settings`), visit repository, photo persistence.
- `src/sync`: mock API (default), optional HTTP API, `syncPending` with an in-flight lock, auto-sync triggers.
- `src/app`, `src/ui`: the two screens, theme, components.
- Stable UUID is created once at save time; the mock upserts by it. Notes and photos never leave the device with the mock.

## Optional real backend

Copy `.env.example` to `.env` and replace `[API_URL]` and `[API_KEY]`. The app posts `POST {API_URL}/visits` with
`Authorization: Bearer <key>` and `Idempotency-Key: <visit id>`. Without real values the mock is used. This path is untested against a server.

## What was and wasn't verified

Verified: Jest (45 tests incl. validation, local-date filter, reopen storage, offline save, sync success, fail then recover, no duplicates on concurrent and repeated retries, RNTL log-then-list), `tsc --noEmit`, `expo lint`, `expo-doctor`.

Android emulator QA (Pixel_10_Pro, Expo Go, 2026-12-19; findings in `issues.md`): both screens, validation, ordering, offline save and restart
persistence, simulated failure with manual and automatic recovery, camera capture/cancel/permission-denied, saved note and photo readable after a
force-stop and relaunch, day rollover refresh, and row-vs-bulk retry all passed on the emulator. Two later findings (overlapping row and bulk retries,
stale note-length error) were fixed and are covered by unit tests; they have not been re-run on the emulator.

**Not verified**: iOS simulator (disk was full), TalkBack, a standalone release build, and the demo recording was not re-checked against these notes.

## Improvement with more time

Per-visit retry with exponential backoff and a sync log, instead of one global retry. Also upload the photo and note to a real backend.
