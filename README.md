# The Secret Santa Clubhouse

A cozy, hand-drawn storybook Secret Santa hosting web app built with **Next.js App Router (TypeScript)**, **Firebase Google Auth + Firebase Admin SDK**, **MongoDB Atlas (Mongoose)**, **Framer Motion**, and **Web Audio SFX**—ready for one-click **Vercel** deployment.

## Features

- **Hand-Drawn Storybook & Indie-Game UI**: Candy-cane framing, interactive twinkling fairy lights (hover for chimes!), hanging wooden signboards, pinned-Polaroid corkboard, kawaii winter critter avatars, and gentle falling snow.
- **Blind-Leader Constrained Auto-Matching**: Leaders participate blindly (the server strictly strips other members' assignments until Gift Day), configure couple/roommate exclusions with live feasibility checks, and can safely unlock/re-spin.
- **Interactive Name-Drawing Machine Reveal**: Hold or tap to wind the brass crank (spinning gears, rising ratchet SFX, golden sparkles) → prints a wax-sealed ticket → pop the wax seal with confetti to unveil your giftee + a shoulder-surf Peek/Hide privacy shield.
- **Wishlist Machine**: Specific gift ideas with links, price hints, Dream/Love/Nice priorities, likes/dislikes/allergies, sizes, and holiday icebreaker prompts.
- **Anonymous Santa ↔ Giftee Mail**: Two strictly isolated mailboxes (*Write to My Giftee* and *From My Secret Santa*) with server-side identity redaction.
- **Corkboard Sticky Notes & Persistent Snowball Fights**: Pin pastel notes and pelt friends' Polaroids with snowballs (splat animation, poof SFX, and hit counters!).
- **Gift Tracker & Hall of Secret Santas**: Update gift progress (`Thinking → Picked → Wrapped → Delivered`) with anonymous hints for your giftee, then unveil the entire chain on Gift Day!

## Quick Setup (Firebase + MongoDB Atlas)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure `.env.local`** (copy from `.env.example`):
   - **MongoDB Atlas**: Paste your `MONGODB_URI`.
   - **Firebase Web App**: Enable **Google Sign-In** in Firebase Console → Authentication → Sign-in method, then copy `NEXT_PUBLIC_FIREBASE_*` from Project Settings → General.
   - **Firebase Admin SDK**: In Firebase Console → Project Settings → Service Accounts, click **Generate new private key**, and paste the JSON on one line (or base64-encoded) into `FIREBASE_SERVICE_ACCOUNT_JSON`.
   - Set `NEXT_PUBLIC_DEMO_MODE="false"` (or remove it) to use live Firebase + MongoDB Atlas.

3. **Run locally**
   ```bash
   npm run dev
   ```

4. **Run tests & production build**
   ```bash
   npm test
   npm run lint
   npm run build
   ```

## Deploying to Vercel

1. Push this repo to GitHub and import into **Vercel**.
2. Add the variables from `.env.example` in **Vercel → Project Settings → Environment Variables** (ensure `NEXT_PUBLIC_DEMO_MODE` is NOT set to `"true"`).
3. In **Firebase Console → Authentication → Settings → Authorized domains**, add your Vercel domain (`your-app.vercel.app`).
4. In **MongoDB Atlas → Network Access**, allow Vercel serverless connections (`0.0.0.0/0` or Atlas Vercel integration).
