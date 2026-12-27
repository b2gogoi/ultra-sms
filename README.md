# Ultra SMS

A personal Android SMS client for the Samsung Galaxy S24 Ultra. The target is a locally installed APK, not Play Store distribution.

## Stack

- Expo SDK 54, React Native and TypeScript for the UI.
- A local Expo module with Kotlin for Android telephony APIs.
- A config plugin adds the manifest components required for the Android SMS role.

## Current implementation

- Inbox UI backed by recent SMS Provider rows.
- Conversation view and text compose/reply.
- Default SMS role status and role-request launcher.
- Kotlin SMS provider query, multipart send, and SMS_DELIVER persistence receiver.
- Manifest declarations for SMS_DELIVER, WAP_PUSH_DELIVER, SENDTO and RESPOND_VIA_MESSAGE.

MMS handling is **not implemented** yet. The WAP push receiver is currently only a role-manifest endpoint. Delivery callbacks, multi-SIM selection, contacts, notifications and a complete external respond-via-message flow remain future work. The code has not yet been compiled or tested on a physical S24 Ultra.

## Build locally

Requirements: Node.js LTS, Android Studio, Android SDK and a compatible JDK.

```bash
npm install
npx expo prebuild --clean --platform android
npx expo run:android
```

Connect the Galaxy S24 Ultra with USB debugging enabled. This is a native Android project: Expo Go cannot load the Kotlin SMS module.

After installation, open Ultra SMS and request the Android default SMS role. Select Ultra SMS in the system dialog, return to the app, and grant the requested runtime permissions. Android may restrict SMS permissions depending on the installation path and role state.

## Release APK

Once the debug build is verified on the device, configure Android release signing and build:

```bash
cd android
./gradlew assembleRelease
```

The APK is produced under `android/app/build/outputs/apk/release/`.

## Privacy

SMS and contacts are highly sensitive. Message content stays on-device. Do not add analytics, cloud sync or message-body logging without an explicit product decision.
