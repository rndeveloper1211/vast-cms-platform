# Vast CMS Platform

Vast Connect (com.vast.connect) uses @vast/connect-sdk for Customer and Customer Point. Vast CMS (com.vast.cms) uses @vast/cms-sdk for CE and Distributor. Both reuse the authentication, language and theme components from the CMS SDK.

## Android setup

Use Yarn 3.6.4, JDK 17, and Node supported by React Native 0.88.1. Node 24.11.1 works. Set `ANDROID_HOME` and `JAVA_HOME`. Install the Android SDK Platform, Build-Tools and NDK versions in the app Android root `build.gradle` files, plus CMake 3.22.1.

From the workspace root in PowerShell:

```powershell
yarn --version
yarn install --immutable
yarn typecheck
.\apps\vast-connect\android\gradlew.bat -p apps/vast-connect/android :app:assembleDebug
.\apps\vast-cms\android\gradlew.bat -p apps/vast-cms/android :app:assembleDebug
```

Install or update dependencies through workspace manifests and Yarn at the root. Commit the root `yarn.lock`. Each host declares React Native Screens, safe-area context, SVG, Keychain, and MMKV with its Nitro Modules native peer for Android autolinking.

### Run on Pixel 7

Each Android command starts or reuses its own Metro server. Connect uses port 8081 and CMS uses port 8082.

```powershell
yarn android:connect --device emulator-5554
```

```powershell
yarn android:cms --device emulator-5554
```

Use the emulator serial from `adb devices` if it differs. To inspect native module discovery, run `yarn workspace @vast/connect react-native config` or `yarn workspace @vast/cms-app react-native config`.

## Account routing

The login API supplies Role or Roles. Connect accepts Customer and CustomerPoint (displayed as Customer Point). CMS accepts CE and Distributor. The app checks the role before saving or restoring a session. Each Android app has separate secure storage and preferences.

CE profile creation, approval status and document review are available in CMS. Connect currently shows the signed-in account, language settings and logout. The backend must enforce access to each API.

## Android release security

- Both release apps use the shared Android network policy in `android/security`. It blocks cleartext and trusts Android system CAs with platform hostname validation. Debug builds allow HTTP for Metro.
- Secure-window protection, Android backup exclusions, R8 and resource shrinking are enabled in release. Use the approved signer when distributing an APK or bundle.
- Release displays the existing sign-in requirement. The development UI and mock transport are loaded only by the debug bundle.
- Signed staging setup and an approved reporting email are prerequisites for freeRASP monitoring. Set up SSL pinning after confirming the CMS API domain, primary and backup pins, and a certificate rotation and recovery plan.

## Vast Connect Android OTA updates

Vast Connect uses Hot Updater to check in the background once per app launch. It stages a compatible signed update for the next cold launch. Release builds use the embedded bundle when the OTA server URL is blank. Debug builds continue to use Metro.

To enable the first OTA build, connect a Hot Updater v1 server and set its HTTPS client URL and, when required, its public client API key in `apps/vast-connect/ota.config.json`. Embed the OTA signing public key in the Android manifest as `com.hotupdater.PUBLIC_KEY`. Keep the signing private key and server admin credentials in the deployment environment.

Configure deployment from `apps/vast-connect` with the Hot Updater Bare adapter, Hermes enabled and the `appVersion` strategy. Build and install a signed Android release first. Publish the first test update to `ota-test` for that build's Android `versionName`, then close and reopen the app after it downloads. See [Hot Updater app setup](https://hot-updater.dev/docs/get-started/app-setup) and [bundle signing](https://hot-updater.dev/docs/guides/bundle-signing).

Each update bundle includes Vast Connect and the shared CMS SDK JavaScript and assets used in its release build. Changes to native dependencies, Hermes, Android code or the signing trust anchor require a new binary. Set a new Android `versionName` for each incompatible native runtime so OTA releases target the correct build. The standalone Vast CMS app would need its own host integration and channel.

## Backend integration

The online entry point is the SDK export `createCmsApi` in `packages/cms-sdk/src/api/client.ts`. It accepts an HTTPS `baseURL` and a host `getAccessToken` callback. Wire a real host sign-in and session lifecycle before replacing the release sign-in requirement. Match the Axios endpoint and response contracts to the backend and keep the debug adapter out of the real client.

Each host will keep refresh tokens in its own Keychain service and short-lived access tokens in memory. Clear both on logout. The backend will check identity, organization, role and record permissions on each request, enforce idempotency for cash submissions atomically, and write audit events with sensitive values redacted. Evaluate Play Integrity and server-side request binding for the chosen distribution channel.
