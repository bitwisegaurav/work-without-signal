This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Mobile design brief

For a UI redesign, implement both screens in the React Native app and review them on the Android emulator. Design for a field agent holding a phone in one hand who needs to log a visit quickly outdoors. Use a light neutral canvas, dark legible type, one primary accent, and restrained status colors. Make shop names and primary actions the strongest elements. Use shared typography, spacing, colors, and button treatments from `src/ui/theme.ts` and `src/ui/components.tsx`.

- **Today’s Visits** — Keep the date secondary to the screen title. Give each row a clear reading order: shop name, outcome and time, then sync status. Use light separators and one clear disclosure for saved details. Keep row retry beside the failure it applies to and keep bulk retry distinguishable. Use a compact offline message and keep the demo control visually secondary. Keep Log visit within thumb reach.
- **Log a Visit** — Give the shop field, outcome picker, note, and optional photo distinct spacing. Replace four oversized outlined choices with a compact, readable selection group that keeps every option easy to tap. Keep Save prominent and reachable with the keyboard open. Show validation beside the field and make the first error discoverable when saving. Keep the photo preview, retake, and remove controls easy to find once a photo exists.
- **Shared layout** — Use consistent gutters and a restrained type scale. Reserve heavy borders and saturated fills for focus, selection, and actionable problems. Use text and icons for sync status. Keep tap targets at least 48 dp, respect safe areas, and allow long shop names and larger text to wrap. Keep the existing offline, persistence, retry, date, and photo behavior intact.

### Emulator design review

Capture both screens before the redesign and compare against the finished build. Review the empty and populated list, an offline save, a failed sync with both retry actions, expanded details with a photo, and the form with the keyboard, validation, and photo preview. Try a narrow layout around 360 dp and a long shop name. Fix visible clipping, covered controls, and unclear tap targets before calling the design complete. Report which states were visually verified.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
