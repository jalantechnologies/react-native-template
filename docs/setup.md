# Setup

This guide is written for a brand-new machine so a new engineer can get the app running in minutes.

## 1) Clone the repo

```sh
git clone git@github.com:jalantechnologies/react-native-template.git
cd react-native-template
```

## 2) Install tooling (in this order)

This project uses [asdf](https://asdf-vm.com/) to pin toolchain versions defined in [`.tool-versions`](../.tool-versions) (CI reads [`.nvmrc`](../.nvmrc) for Node and [`.ruby-version`](../.ruby-version) for Ruby).
Version numbers in this guide are based on the current `main` branch of this repository and may change as `main` evolves.

1. Install **asdf**
   - macOS: `brew install asdf && echo '\n. /opt/homebrew/opt/asdf/libexec/asdf.sh' >> ~/.zshrc && source ~/.zshrc`
   - Linux (Debian/Ubuntu): `git clone https://github.com/asdf-vm/asdf.git ~/.asdf --branch v0.14.0 && echo '. "$HOME/.asdf/asdf.sh"' >> ~/.bashrc && source ~/.bashrc`
   - Windows: install via [asdf-win](https://github.com/asdf-vm/asdf-windows) or skip asdf and install Node/Ruby directly.
2. **Node.js** 26.15.1 with npm 11.21.3: `asdf plugin add nodejs && asdf install nodejs && npm -v` (reads version from [`.tool-versions`](../.tool-versions))
3. **Ruby** 3.4.13 with Bundler (installs `bundle` command): `asdf plugin add ruby && asdf install ruby && bundle -v`
4. **Watchman** (file watcher)
   - macOS: `brew install watchman`
   - Linux: optional; Metro runs without it but you can build from source or skip.
   - Windows: skip (Metro handles watching differently).
5. **JDK** 17
   - macOS: `brew install openjdk@17`
   - Linux: `sudo apt-get install openjdk-17-jdk`
   - Windows: install Temurin 17 or Oracle JDK 17 and set `JAVA_HOME`.
6. **iOS** (macOS only): Xcode 26.3, the version CI uses. React Native 0.76 doesn't build with Xcode 26.4 or later, and the App Store only offers the newest Xcode, so install 26.3 with `brew install xcodesorg/made/xcodes && xcodes install 26.3 && xcodes select 26.3` (it asks for your Apple ID) or from [Apple's downloads page](https://developer.apple.com/download/all/). Xcode 26.3 runs on macOS 15.6 to 26, so a Mac on macOS 27 can't build the iOS app yet: see [Xcode version](troubleshooting.md#xcode-version). CocoaPods comes from the [`Gemfile`](../Gemfile) (`bundle install`).
7. **Android**: Install [Android Studio](https://developer.android.com/studio) (SDK + Emulator). Add to your shell rc:
   - macOS:
     ```sh
     export ANDROID_HOME=$HOME/Library/Android/sdk
     export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools
     export JAVA_HOME=$(/usr/libexec/java_home -v 17)
     ```
   - Linux:
     ```sh
     export ANDROID_HOME=$HOME/Android/Sdk
     export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools
     export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
     ```
   - Windows (PowerShell):
     ```powershell
     $env:ANDROID_HOME="$HOME\\AppData\\Local\\Android\\Sdk"
     $env:Path += ";$env:ANDROID_HOME\\emulator;$env:ANDROID_HOME\\platform-tools"
     ```
     iOS build is not supported on Linux/Windows; use Android there.

## 3) Install project dependencies

```sh
npm ci
bundle install         # installs CocoaPods and fastlane from the root Gemfile
```

## 4) Configure environment

Create `.env` at repo root (see [`docs/environment.md`](./environment.md) for all keys):

```sh
cat > .env <<'EOF'
ENVIRONMENT=development
API_BASE_URL=https://your-api.com/api
DD_APPLICATION_ID=your-datadog-app-id
DD_CLIENT_TOKEN=your-datadog-client-token
DD_SITE=US5
LOGGER=console
EOF
```

## 5) Platform setup notes

- **iOS**: macOS only. Run `npm run pod-install` (requires Xcode) before `npm run ios`.
- **Android**: macOS/Linux/Windows. Ensure an emulator or device is available; `npm run android` will fail if none is running.

## 6) Run and verify

Start Metro (new terminal):

```sh
npm start
```

In another terminal, run one of:

```sh
npm run ios      # macOS only: expect the iOS simulator to launch the app
npm run android  # all platforms: expect the Android emulator to launch the app
```

You should see Metro logging requests and the app rendering without red screens.

## Emulators & local device setup

### Android

- Easiest: open Android Studio → **AVD Manager** → create a Pixel device with a Google APIs system image.
- CLI (after installing commandline-tools):
  ```sh
  avdmanager create avd -n myEmu -k "system-images;android-35;google_apis;x86_64" --device "pixel_8"  # Intel/Windows/Linux
  avdmanager create avd -n myEmu -k "system-images;android-35;google_apis;arm64-v8a" --device "pixel_8"  # Apple Silicon
  emulator -avd myEmu
  ```
- Start the emulator before running `npm run android`; otherwise React Native cannot auto-launch one.

### iOS (macOS only)

- Launch Simulator: `open -a Simulator` or let `npm run ios` start it.
- List devices: `xcrun simctl list devices`.
- Target a specific simulator: `npm run ios -- --simulator="iPhone 14"` (use any name from the list).

### Local release builds (optional)

- Android APK/AAB: `cd android && ./gradlew assemblePreviewRelease` (or `assembleProductionRelease`). Requires JDK 17 and an emulator/device is **not** needed.
- iOS (macOS): `cd ios && bundle exec fastlane production_deploy` uses the existing Fastlane lane; requires signing assets and Xcode.

## Available Scripts

| Command               | Description             |
| --------------------- | ----------------------- |
| `npm start`           | Start Metro bundler     |
| `npm run ios`         | Run on iOS simulator    |
| `npm run android`     | Run on Android emulator |
| `npm run lint`        | Run ESLint              |
| `npm run type-check`  | Run TypeScript compiler |
| `npm test`            | Run Jest tests          |
| `npm run test:report` | Run tests with coverage |
| `npm run pod-install` | Install iOS CocoaPods   |
