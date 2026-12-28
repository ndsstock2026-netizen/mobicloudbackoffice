# Mobix POS

Point of sale for a mobile phone shop, with Firebase sign-in and Firestore sync.

## Folders
- `public/index.html`: back office (no sales screen)
- `public/backoffice.html`, `index.html`: copies of the back office
- `desktop/`: Windows app source, with WhatsApp sending
- `firestore.rules`, `firebase.json`, `.firebaserc`: Firebase settings

## Firebase setup (once)
1. Authentication > Sign-in method: enable Email/Password.
2. Create the Firestore database.

## Deploy the web files
    npm install -g firebase-tools
    firebase login
    firebase deploy

The back office is then at your site address.

## Build the Windows app (needs Node.js and Git)
    cd desktop
    npm install
    npm run dist

The .exe is written to `desktop/dist/`.

## Notes
- Sell from one till at a time.
- Staff levels are enforced by the app, not by Firestore rules.
- WhatsApp QR sending is unofficial and the number can be banned.
