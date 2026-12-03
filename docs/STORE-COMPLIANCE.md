# Store compliance (drafts)

These are drafts for the demo app, not legal advice. Review them against your final app, your backend and your jurisdiction before submitting. Apple and Google change their forms; verify the current wording.

## Demo app as shipped

No backend, no analytics, no ads, no network calls to your servers. Data is fixtures plus local preferences (AsyncStorage) and a demo PIN (`expo-secure-store`). Nothing leaves the device.

### Apple privacy manifest and App Privacy answers (draft)

| Question | Draft answer |
| --- | --- |
| Data collected | None |
| Tracking | No |
| Third-party SDKs that collect data | None |
| Required-reason APIs | Declare those used by dependencies (for example UserDefaults through AsyncStorage). Check the manifests bundled with Expo and React Native |
| Encryption | Standard HTTPS only; answer the export-compliance question accordingly |

### Google Play Data Safety (draft)

| Question | Draft answer |
| --- | --- |
| Collects or shares user data | No |
| Data encrypted in transit | Not applicable (no transmission) |
| Deletion request | Not applicable; in-app account deletion is a demo screen |

## When you add real features

The demo screens simulate these. Add the packages with `npx expo install` and declare the permissions through config plugins in `app.json`.

| Feature | Package | Permission and declaration |
| --- | --- | --- |
| Camera, scan | `expo-camera` | iOS camera usage string, Android `CAMERA` |
| Location | `expo-location` | iOS when-in-use string, Android fine/coarse location. Declare location data |
| Notifications | `expo-notifications` | Android 13+ `POST_NOTIFICATIONS`; declare push tokens if collected |
| Contacts | `expo-contacts` | iOS contacts string, Android `READ_CONTACTS`. Declare contacts data |
| Biometrics | `expo-local-authentication` | iOS Face ID usage string, Android biometric permission |

Each real feature changes your Apple and Google answers: declare the data, its purpose, whether it is linked to the user, and whether it is shared. Provide a privacy policy URL and an account-deletion path if you create accounts.
