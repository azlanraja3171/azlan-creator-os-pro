# Store Compliance Checklist (December 2026)

- **Google Play (Android):** Capacitor 8 natively targets Android 16 (API 36), AGP 8.13.0, Gradle 8.14.3, JDK 21, and Node 22+. Personal developer accounts require 12 opted-in testers for 14 continuous days before production.
- **Apple App Store (iOS/iPadOS):** Build via Xcode 26 / iOS 26 SDK (mandatory since 28 April 2026). Includes `PrivacyInfo.xcprivacy`, in-app full data wipe, and rich offline native utility (Guideline 4.2).
- **Desktop PC (Windows/macOS):** Electron wrapper with `contextIsolation: true` and `sandbox: true`.