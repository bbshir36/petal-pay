# Petal Pay

## Run in VS Code

Extract the ZIP, open the petal folder in VS Code, and run these commands in its terminal. Use Node 22.12+ or Node 24 LTS.

```sh
npm ci
npm run pin
npm run dev
```

Choose and confirm your own four digits at the hidden prompts. Open http://localhost:5173 using that exact hostname. The lock checks the server on every unlock. The local HTTP cookie exception applies only to this localhost origin. No database or payment service is required.

For a production-mode test, stop the development server first.

```sh
npm run build
npm start
```

The same URL now serves the installable PWA. The service worker runs in production builds. A new build changes the precache revision. Close all app windows and reopen to pick up updates.

## Try the flow

1. Unlock and tap either Scan QR control. Allow camera access or tap Photos and pick a QR image. Use the included tests/demo-qr.png photo, or encode the following fictional text in a QR image. The app reads the text locally.
   `upi://pay?pa=sample@demo&pn=Sample%20Shop&am=12.50&cu=INR`
2. Review the original values, then enter the name and ID you want to display. Continue to the amount keypad. Add a message if desired.
3. Tap Continue, choose a fictional account, and tap Simulate Pay. The result shows the local completion time. Home or Scan QR starts the next flow. The lock icon on Home locks immediately.
4. Refresh on any route to test the lock. Transaction drafts exist only in memory. After unlocking a direct link that needs a missing draft, the app returns home.

## Deploy privately

The server is part of the app. Serve the production build using **one long-running Node process**, a writable persistent disk for its small rate-limit file, and HTTPS at the public hostname. Keep the origin's source directory, .env and rate file outside the web root. Build with npm ci and npm run build. Supply PIN_VERIFIER, APP_ORIGIN and RATE_FILE as private environment variables on the host. APP_ORIGIN must exactly match the browser's public HTTPS origin, with no path. RATE_FILE can point to an existing mounted directory such as /var/data/petal-attempts.json. Start with `node server/start.js` when the host injects variables directly. PORT defaults to 5173. The host or its reverse proxy terminates TLS.

The production server checks the session before serving the private JavaScript module. Each authenticated API request also needs the ephemeral proof held in the current page's memory. The public shell includes the lock, icons, sample offer assets and non-secret configuration. Private modules and API responses use no-store and are excluded from offline storage. Unlocking and completing a simulation require connectivity. Sessions expire on server restart. The global failed-attempt counter survives restart on persistent disk. A global limit prevents switching IP addresses to reset attempts, but someone can temporarily lock out the owner by guessing repeatedly. Four digits have only 10,000 combinations. Use hosting access protection as an additional layer for sensitive deployments.

### Use a Vercel URL

1. Deploy the single Node origin above first. Use a host that supports a persistent volume. This implementation keeps rate limits in a file and sessions in memory, so running a copy per serverless instance would break its guarantees.
2. In deploy/vercel/vercel.json replace the example destination hostname with that HTTPS origin. Keep the /:path* suffix.
3. Import the repository in Vercel and set the **Root Directory** to **deploy/vercel**. Use the Other preset with no build command and the root as the output. This small project only forwards requests. Do not publish the app's dist directory as a static site, since that would expose its private module.
4. Use one stable Vercel domain as APP_ORIGIN on the Node host. Redeploy or restart that host. Open the Vercel URL and test login and a protected route. Vercel forwards the page, private bundle and API to the same origin service. Keep CDN caching off for /api and /private. If deployment protection is available for your Vercel project, you can enable it as an additional hosting gate.
5. Check in a fresh browser that a GET of the built /private/Pages-*.js filename returns 401 before authentication. Inspect Set-Cookie after login for Secure, HttpOnly and SameSite=Strict. Do not publish .env, the rate file, or your verifier.

Reference: https://vercel.com/docs/routing/rewrites

## Install on an iPhone

Visit the HTTPS deployment in Safari. Open Share, choose Add to Home Screen, enable Open as Web App if offered, then Add. Launch from the new icon. Grant camera permission when opening Scan QR. iOS supplies the status area and home indicator. The public shell can open offline after the first online visit. Protected screens require a fresh online unlock on launch.

## Troubleshooting

| Symptom | What to check |
|---|---|
| Missing .env or invalid verifier | Run npm run pin in a real terminal from the project root. On a hosted server inject the verifier and run node server/start.js. |
| All attempts give connection errors | Match APP_ORIGIN to the visible URL. Check that /api/unlock reaches the Node process and that RATE_FILE's directory exists and is writable. |
| Lockout continues after refresh | The server owns the counter. Wait for the configured duration. |
| Camera unavailable | Use Safari on HTTPS or desktop localhost. Grant site camera access, close other camera apps, or select Photos. |
| QR rejected | Use a readable UPI pay QR with a pa address. INR or an omitted currency is supported. Crop clutter from a photo. |
| Flashlight disabled | The active camera track must advertise torch capability. |
| Device shows an older icon or design | Rebuild, redeploy, close all windows and reopen. Remove and reinstall the home-screen icon to refresh install metadata. |
| Session ends on refresh or reopen | Enter the application passcode again. Start a new scan to create a new draft. |
| Blank screen after release | Deploy dist and the server from the same build. Retain the previous hashed chunks until current sessions finish, or reload and unlock. |
| App opens but unlock fails offline | Reconnect before unlocking. A cached shell contains no authenticated session. |

## Automated checks

Run npm test to check the server lockout, session proof, secure cookies, expiry, origin checks and private module authorization. Tests generate their own ephemeral PIN and verifier.

## Device acceptance

On a physical iPhone check installed safe areas, background for 29 and 31 seconds, force-close and reopen, rear camera framing, permission denial, Photos after app switching, torch capability and VoiceOver keypad labels. Check small-screen and landscape scrolling. These are device acceptance checks, not claims of hardware testing.

## Verification record

The production build passed a mobile-sized Chromium flow with a real QR photo, both scanner entry points, simulated camera denial, receiver editing, decimal entry, message editing, sheet dismissal, wallet selection and completion. A synthetic camera stream exercised live decoding and track cleanup. Browser checks covered refresh, offline lock, short and long background intervals, blocked Back during processing and cancellation on lock. Server tests covered five-attempt lockout, origin checks, cookie flags, session proof, expiry and manual revocation. Physical iPhone installation, actual camera/torch behaviour and a hosted Vercel deployment still need device or deployment testing.
