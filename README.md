# StoreScout

StoreScout is a React Native app for field agents who visit shops with unreliable mobile coverage. Log a visit, check its sync status and browse past visits by day, week or month. The app uses JavaScript, Tamagui and SQLite.

**Saved** means the visit is on the phone. **Synced** means a local test receiver has acknowledged it. Both databases live on the same device. No backend, account or API key is required, and there is no off-device backup.

## Run on Android

After [first-time setup](#first-time-setup), run this command from the project root with one phone or emulator connected.

```sh
npx react-native run-android
```

This command starts Metro if needed, builds for the connected device, installs the debug app and opens StoreScout. If installation pauses, check the phone for a Google Play Protect prompt. Keep Metro running while using the debug build. Tap **Skip** on the photo tour to reach **Today’s visits**.

On a fresh checkout with the Android tools already set up, you can install dependencies and launch in one line in Bash, Command Prompt or PowerShell 7.

```sh
npm ci && npx react-native run-android
```

### First-time setup

1. Install Node.js 22.13 or later in the 22.x series and npm. This project was tested with Node 22.17 and npm 10.
2. Install JDK 17 and Android Studio. Set `JAVA_HOME` and `ANDROID_HOME`, and add the Android SDK’s `platform-tools` directory to your PATH.
3. In Android Studio’s SDK Manager, install Android SDK Platform 37, Build Tools 37.0.0, Platform Tools and NDK 28.2.13676358. The [Android build configuration](android/build.gradle) pins these versions. Use the included Gradle wrapper.
4. Start an emulator or connect an Android phone with USB debugging enabled. Run `adb devices` and check that one device is listed as `device`. Accept the debugging prompt on the phone if needed.
5. Run `npm ci` from the directory containing [package.json](package.json), then run the Android command above. The first build needs internet access to download dependencies.

### Windows troubleshooting

If Gradle reports `Unable to establish loopback connection`, give Java a short temporary directory. In PowerShell, run the following from the project root, then retry the Android command in the same terminal.

```powershell
New-Item -ItemType Directory -Force android/build | Out-Null
$env:JAVA_TOOL_OPTIONS = '-Djdk.net.unixdomain.tmpdir="' + $PWD.Path + '\android\build"'
```

This setting lasts for the current terminal session. If PowerShell blocks npm or npx scripts, use `npm.cmd` or `npx.cmd` instead.

### Run on iOS (macOS only)

Install Xcode, its command-line tools, an iOS simulator, Ruby and Bundler. This project uses [CocoaPods](ios/Podfile). From the project root, install dependencies once.

```sh
npm ci
bundle install
(cd ios && bundle exec pod install)
```

Run this command from the project root to launch the iOS app.

```sh
npx react-native run-ios
```

Use a physical phone to test camera capture.

## Try an offline visit

For a debug build, leave the Android phone connected by USB so it can still reach Metro. If needed, run `adb reverse tcp:8081 tcp:8081`, replacing both port numbers with Metro’s actual port.

1. Turn off Wi-Fi and mobile data. Wait for **Offline**, then tap **Log visit**.
2. Enter **Roy Stores**, choose **Follow-up** and add **Call Friday**. The note and shop-front photo are optional.
3. Tap **Save visit**. The new card should show **Pending**. Close and reopen the app while offline, skip the tour and confirm the card is still there.
4. Restore the connection and keep the app open. The same card should change to **Synced** without creating a second visit. Tap the connection badge to retry manually.
5. Open **Visit history**. Day, Week and Month include both pending and synced visits. Weeks run Monday through Sunday in the phone’s local time.

## Tests

After `npm ci`, run these commands from the project root. No phone, emulator or Metro server is needed.

```sh
npm test -- --runInBand
npm run lint
```

The seven Jest tests use Node’s SQLite module. To run just the offline recovery test, use `npm test -- --runInBand -t "offline restart"`.

| Test file | What it checks |
| --- | --- |
| [App.test.js](__tests__/App.test.js) | Validation, field limits, reopening a database, photo persistence, lost acknowledgements, duplicate prevention and migration of older visits |
| [history.test.js](__tests__/history.test.js) | Local midnight boundaries, weekly and monthly counts, and a week spanning two years |
| [profile.test.js](__tests__/profile.test.js) | Saving a profile and removing an avatar |

## Follow a visit through the code

1. [App.js](App.js) opens the tour, home page and visit form. [VisitForm.js](src/screens/VisitForm.js) checks the shop name and outcome using the shared [validation rules](src/data/visit.js).
2. [visitRepository.js](src/data/visitRepository.js) inserts the visit and optional photo into `visits.sqlite` with a unique ID and `synced = 0`. The form closes after the local write succeeds. The unsynced rows are the retry queue, so restarting the app does not erase it.
3. [useVisits.js](src/hooks/useVisits.js) watches connectivity and app state. While the app is active and internet access is confirmed, it sends pending visits oldest first. After a failure, the retry delay starts at 3 seconds and doubles up to 60 seconds.
4. [receiver.js](src/data/receiver.js) accepts each ID once in `receiver.sqlite`. If an acknowledgement is lost, repeating the same ID is safe. The repository marks the visit synced only after delivery succeeds.
5. [Today.js](src/screens/Today.js) and [VisitHistory.js](src/screens/VisitHistory.js) read local records and share the same [visit card](src/components/VisitCard.js). The list loads photos separately to keep date-range queries small.

For a real backend, replace `sendVisit` in [database.js](src/data/database.js). Reuse the visit ID on retries and acknowledge only after the server has stored the record. The [field guide](docs/plan.md) includes the original design decisions and a manual test checklist.
