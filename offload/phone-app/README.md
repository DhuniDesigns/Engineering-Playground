# Offload for phones

Go through exact copies, screen recordings, videos, screenshots, shots taken in the same moment, every other photo, and files in any folder you choose. Swipe left or down to bag it, right to keep it, or use the grid to pick a whole month at once. The bag can be poked, turned and tapped open. Nothing is deleted until you zip the bag and say yes to your phone's own question. Photos never leave the phone.

**Play with pretend photos:** https://dhunidesigns.github.io/Engineering-Playground/offload/phone/

## Try it on your own phone (free)

1. Install **Expo Go** from the App Store or Google Play and sign in with a free Expo account.
2. On the Mac, in this folder: `bash start.sh`. It sets up, asks you to sign in (the same account), then shows a code.
3. iPhone: scan the code with the Camera. The Mac and phone must be on the same Wi-Fi.

## Send it to friends

- **Android, free:** `npx eas-cli@latest build -p android --profile friends` gives a link they can install from.
- **iPhone, needs an Apple developer account (about $99 a year):** `npx eas-cli@latest build -p ios --profile store --submit`, then invite people in TestFlight.

## How it keeps photos safe

- One of every set of copies always stays, even if you bag the one that was meant to stay (`src/rules.ts`, `npm test`).
- Copies are matched by their full contents. Photos that live only in iCloud are never downloaded just to be compared.
- Favourites are never offered.
- Files have no bin on a phone, so the app asks about them separately before the zip deletes any. They are never remembered between launches.
- iPhone: things go to Recently Deleted for about 30 days. Android: they are deleted for good, and the app says so first.

The bag is the Mac app's own bag: `node scripts/make-bag.mjs` copies it in.
