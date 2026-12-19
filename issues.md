# Android emulator QA

Latest regression pass on December 19, 2026 using Expo Go on the Android emulator. Both issues from the prior pass are closed. No new issues were found in these retested scenarios.

## Closed in the latest retest

### P2 · Bulk retry skipped other visits during a row retry

**Passed.** I reproduced two failed visits on the emulator, turned simulated failure off, and tapped a row’s Retry immediately followed by Retry failed syncs. Both visits displayed Synced, with one list row per visit. A controlled sync-service test paused the first post, started a bulk retry while the row retry was running, and then released the post. Each visit posted once, and the queue emptied.

### P3 · Note-length validation stayed visible after the note was corrected

**Passed.** A 501-character note was rejected and showed the validation banner. I corrected it to exactly 500 characters. The banner and red field border cleared before the next Save tap, and the visit then saved and appeared on Today’s Visits.

## Previous issues retested

| Original finding | Emulator result |
| --- | --- |
| P1 · Offline saves reported synced | **Passed.** New visits stayed “Saved on phone – waiting to sync” with airplane mode on and Wi-Fi off, including after a force-stop and relaunch. Retry left previously failed visits failed while offline. The new visit synced automatically after connectivity returned. |
| P2 · Yesterday’s visits remained on Today’s list | **Passed.** After setting the emulator just before local midnight, I watched the open list update its date and show the new day’s empty state without tapping or pulling to refresh. Bringing the app back to the foreground also refreshed the list after the clock was restored. |
| P2 · A row’s Retry retried every failed visit | **Passed for sequential use.** With two failed visits, the row action synced only the tapped visit. The bulk action subsequently synced the remaining visit. The overlapping case passed in the latest retest. |
| P2 · Saved notes and photos could not be opened | **Passed.** I expanded a visit after an offline force-stop and relaunch and verified that the saved note and photo both rendered. |
| P3 · Over-limit note error appeared below the form | **Passed.** A 501-character note was rejected and the error appeared immediately above Save without scrolling. The error also clears after correction in the latest retest. |

## Verification

- All 34 Jest tests passed. Typecheck passed. ESLint reported zero errors and two existing warnings in the UI test file.
- The earlier pass confirmed offline restart persistence, local midnight rollover, and saved note and photo readability after an offline relaunch. QA visits remain in the emulator.
- TalkBack and a standalone release build remain unverified. The Expo Go cold launch used the emulator’s ADB connection.
- The README still says the two latest fixes had not been rerun on the emulator. This file records the completed retest.
