# Eternity Events for Android

An offline-first Java app for customers. Android 8 or newer, compile and target SDK 36, JDK 17, Gradle 8.13, Android Gradle Plugin 8.13.2. No third-party app runtime libraries, sign-in or network permissions. Android opens the system dialler, web browser or WhatsApp when the user selects an external action.

## Build

From this project directory run `gradle :app:assemblePreview :app:bundleRelease`. Use a Gradle 8.13 installation, or create the standard wrapper once with `gradle wrapper --gradle-version 8.13`. The isolated GitHub Actions workflow in the repository root runs on the android/customer-app branch and checks the APK signature before an emulator smoke test. The website main branch is independent.

## Release

The preview application ID is `in.eternityevents.booths.preview`. The disposable runner key signs this test APK only. A new runner can produce a different certificate, so remove an older preview before installing a differently signed preview. This clears that preview’s saved choices. Do not submit a preview APK to Google Play.

The production bundle uses `in.eternityevents.booths`, version code 1. It is unsigned. Confirm the permanent application ID and upload key with the account owner before signing. Keep all keystores and passwords out of source control. Review the in-app information, prices, public privacy policy and Play declarations before distribution. Test a signed release in the owner’s Play Console testing track before requesting publication.

## Catalogue and privacy

The offline snapshot in app/src/main/assets/catalogue.json contains public records only. Keep the first four in order 142, 211, 274, 001. Refresh the bundled data, translations, city list, prices, charges and contact information if the service catalogue changes. Test the shortlisting, back navigation, both languages and draft on a phone. Do not use real contact actions in automation. Saved services, city and language use private local preferences. The app does not automatically transmit draft information. Review the disclosure on the Enquiry screen before opening a WhatsApp link.
