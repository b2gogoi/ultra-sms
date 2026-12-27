# Ultra SMS

A personal Android SMS client for the Samsung Galaxy S24 Ultra. The intended distribution is a locally installed APK; this project is not being prepared for Play Store publication.

## Technology

- Expo + React Native + TypeScript for the application UI.
- Kotlin / Android native code for SMS, MMS, telephony and default-SMS-app integration.
- Expo prebuild / development build (Expo Go is not sufficient for SMS APIs).

## Current status

This is the initial application scaffold. It contains the Expo Router entry point and an inbox UI shell. It does **not** yet read, receive or send real messages, and it is not yet eligible to become the system's default SMS app.

## Development

Requirements: Node.js LTS, Android Studio, Android SDK, and a JDK version supported by the installed Android Gradle Plugin.

```bash
npm install
npx expo prebuild --platform android
npx expo run:android
```

Connect the S24 Ultra with USB debugging enabled, or use an Android emulator.

## Implementation roadmap

1. Add a Kotlin native module for querying the SMS provider and sending SMS.
2. Implement the Android SMS role requirements: SMS_DELIVER and WAP_PUSH_DELIVER receivers, respond-via-message service, SENDTO handling, and required provider/manifest declarations.
3. Request the Android SMS role using RoleManager and request runtime permissions at the correct point in the onboarding flow.
4. Build conversation threads, compose/reply, contacts, delivery state, notifications, search and unread state.
5. Add MMS support and validate behavior on the S24 Ultra / One UI.
6. Produce and install a signed release APK.

## Important Android constraint

A complete default SMS handler is more than an app that can call `SmsManager`. Android expects the app to declare and correctly implement the required SMS/MMS components before the user can assign the SMS role. Do not set this app as the default handler until those components are implemented and tested.

## Privacy

SMS and contact access are highly sensitive. Keep message content on-device, avoid analytics and cloud sync by default, and do not log message bodies or phone numbers.
