# Vast CMS Platform

Vast Connect (`com.vast.connect`) and standalone Vast CMS (`com.vast.cms`) share the authentication demo, role dashboards, cash workflow and theme tokens from `@vast/cms-sdk`.

## Android setup

Use Yarn Classic 1.22.22, JDK 17, and Node supported by React Native 0.88.1. Node 24.11.1 works. Set `ANDROID_HOME` and `JAVA_HOME`. Install the Android SDK Platform, Build-Tools and NDK versions in the app Android root `build.gradle` files, plus CMake 3.22.1.

From the workspace root in PowerShell:

```powershell
yarn --version
yarn install --frozen-lockfile
yarn typecheck
.\apps\vast-connect\android\gradlew.bat -p apps/vast-connect/android :app:assembleDebug
.\apps\vast-cms\android\gradlew.bat -p apps/vast-cms/android :app:assembleDebug
```

Install or update dependencies through workspace manifests and Yarn at the root. Commit the root `yarn.lock`. Each host declares React Native Screens, safe-area context, SVG, Keychain, and MMKV with its Nitro Modules native peer for Android autolinking.

### Run on Pixel 7

Start one Metro at a time. Run the matching Android command in a separate terminal.

```powershell
yarn start:connect
yarn android:connect --device emulator-5554 --active-arch-only
```

Stop Connect Metro with Ctrl+C before switching.

```powershell
yarn start:cms
yarn android:cms --device emulator-5554 --active-arch-only
```

Use the emulator serial from `adb devices` if it differs. To inspect native module discovery, run `yarn workspace @vast/connect react-native config` or `yarn workspace @vast/cms-app react-native config`.

## Debug demo

| Role | Mobile after +91 | Password |
| --- | --- | --- |
| Distributor | `9000000101` | `VastDemo@101` |
| RCE | `9000000102` | `VastDemo@102` |

Choose **Sign in**, prefill a demo account, then submit. **Request access** is an independent demo form that returns a reference and keeps the user signed out. The mock adapter runs in the app process, so the demo works without a backend connection. Metro supplies the debug JavaScript bundle while developing.

For the cash workflow, sign in as RCE, open **Record collection**, select a pending merchant and confirm the collection. Return to Home, enter **Submit handover**, review the selected collections and confirm. Log out from Profile. Sign in as Distributor, open **Reconciliation**, select the pending handover and reconcile it. Review the updated Activity and Wallet ledger. The adapter rejects stale and duplicate cash actions and enforces role restrictions.

In **Profile → Demo data**, select **Standard**, **Empty**, or **Error once**. Loading appears during the simulated adapter delay. Empty returns a blank snapshot without deleting transactions. Error once fails the next snapshot request and **Retry** reloads standard data. The selected fixture preference persists per app. Choosing Error once again or restarting that app rearms it. Cash records, requests, and demo sessions use memory. Cash records survive logout and role switches in the same process and reset when that process restarts.

The five palettes are defined in `packages/cms-sdk/src/theme/colors.ts`. Profile theme changes persist in independent MMKV namespaces for each host. MMKV stores theme and fixture preferences. Session credentials stay in memory and logout clears role-specific Redux state.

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
