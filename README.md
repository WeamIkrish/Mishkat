# مشكاة (Mishkat): Quran app, Qalun from Nafi'

Expo SDK 58, React Native, TypeScript, Expo Router, SQLite. Android and iOS.

## Status

| Area | State |
|---|---|
| Tabs, home, light/dark, RTL | Written; not yet run on a device |
| Quran text and official font | Imported from KFGQPC Qalun V3.0 (6214 verses, 604 pages) |
| Reader, navigation, search, bookmarks, copy/share | Written; not yet run on a device |
| "Official page view" (mushaf page images) | Page view uses the official text, lines and font (15 per page); no page images |
| Hizb navigation | **Unavailable**, as is juz navigation: the official document does not mark their starts |
| Basmala headings | Taken from the official document |
| Ahmad Al-Majidi | **Locked** until verified (below) |
| Additional Qalun reciters | **None yet** |
| Player, downloads, lock screen | Written; untested on a device |
| Verse repeat | **Not built** (no verse timing data) |
| Lock screen next/previous surah | **Not built** (seek controls only) |
| Automatic streaming cache | **Not built**; offline listening is by download |
| Khatmah, daily reminder, tasbih | Written; database logic smoke-tested |
| Adhkar text | **Empty** until a reviewed file is imported |
| Store screenshots | **Not made** |

## 1. Quran source

Already imported; see `docs/VALIDATION_REPORT.md`. To import again:
`npm run import:quran -- "quran-source/KFGQPC Qalun V30.docx" "quran-source/KFGQPC Qalun V30.ttf"`

The font's embedded licence allows free use, copying and distribution, and forbids selling or modifying it
(another field in the same font says "All rights reserved"). Keep the app free, or ask the Complex in writing.
The Word document came with no licence text of its own.

## 2. Unlock the reciter

Source: https://archive.org/details/cccc28_202406c (listing shows 114 files, 128 kbps; uploaded by a private
account; **no licence stated**). 

- Have someone who knows Qalun listen to several surahs.
- Get permission from the rights holder for streaming, downloading and store distribution.
- Then set `approved: true` in `src/data/reciters.ts`.

The app reads file names from the archive's metadata at run time and reports missing surahs.

## 3. Adhkar

`npm run import:adhkar -- file.json`, items shaped as
`{"category":"morning","text":"…","repeat":3,"reference":"…"}`. Categories: morning, evening, prayer, sleep, waking.

## Run and build

```
npm install
npm test && npm run typecheck
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --profile development --platform android   # then: npx expo start
npx eas-cli@latest build --profile preview --platform android       # test APK
npx eas-cli@latest build --profile production-apk --platform android
npx eas-cli@latest build --profile production --platform all        # AAB and IPA
npx eas-cli@latest submit --platform ios                            # TestFlight
```

iOS builds need a paid Apple Developer account; Play publishing needs a Google Play developer account.
Check that `com.mishkat.qalun` and the name are yours to use before the first submission.

## Device test checklist

RTL on every screen; Qalun font and marks on small and large sizes; dark mode; background and lock-screen
audio; phone-call interruption; download, then play in airplane mode; resume after restart; daily reminder;
tablet layout.
