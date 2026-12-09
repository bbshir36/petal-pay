# Customize Petal Pay

Open the project folder in VS Code. Edit src/config/appConfig.js for wording, behaviour, paths and theme colours. Edit src/styles/variables.css for dimensions and typography. Values in config.theme and the named scanner, receiver, simulation and offer settings are mapped to CSS by src/main.jsx, so change those colours or dimensions in the configuration first.

| Editable property | File path | Configuration variable | Example value |
|---|---|---|---|
| App and installed name | src/config/appConfig.js | brand.name, brand.shortName | Petal Pay, Petal |
| Header logo | src/config/appConfig.js | brand.logo | /assets/branding/petal.svg |
| Button, secondary, header and page palette | src/config/appConfig.js | theme.accent, secondary, header, page, ink, muted | #ffda64 |
| Services, transfers, popular and navigation labels/icons | src/config/appConfig.js | home.services, transfers, popular, nav | ['Scan QR','scan'] |
| Search labels | src/config/appConfig.js | home.search, scanner.search | Pay to contact |
| Camera buttons | src/config/appConfig.js | scanner.photos, scanner.torch | /assets/scanner/photos.svg |
| Camera instructions and frame | src/config/appConfig.js | scanner.instruction, frame, bracket, thickness, radius, darkness | min(82vw, 43dvh, 355px), #ffda64, 5px, 18px, 0.62 |
| Receiver defaults | src/config/appConfig.js | receiver.name, id, size, color | Mira Lane, mira@demo, 48px, #f5c3a6 |
| Fictional bank and wallet | src/config/appConfig.js | accounts.bank, ending, bankIcon, wallet, walletIcon, balance, selected | Petal Demo Bank, '4824', 500, 'bank' |
| Delay range in milliseconds | src/config/appConfig.js | simulation.min, simulation.max | 2000, 5000 |
| Processing and success panel | src/config/appConfig.js | simulation.processing, spinner, check, panel, text | .8s, .35s, #ccebd2, #194331 |
| Offer source, width, spacing and fallback | src/config/appConfig.js | offers.url, width, gap, radius, fallback | /data/offers.json, 86%, 12px, 18px |
| Offer content | public/data/offers.json | id, title, description, discount, image, button, active | active true |
| Lock switch and fixed PIN length | src/config/appConfig.js | lock.enabled, lock.pinLength | true, 4 |
| Background and absolute session timeouts (ms) | src/config/appConfig.js | lock.backgroundMs, lock.sessionMs | 30000, 900000 |
| Consecutive attempts and lockout (ms) | src/config/appConfig.js | lock.maxAttempts, lock.lockoutMs | 5, 60000 |
| Lock wording and logo | src/config/appConfig.js | lock.heading, subtitle, logo | Enter your passcode, /assets/branding/petal.svg |
| PIN colours, sizes and spacing | src/styles/variables.css | --lock-bg, --lock-key-bg, --lock-key-size, --lock-key-radius, --lock-key-font, --pin-size, --pin-gap, --error-color, --lock-icon | 65px key, 12px dot |
| Text and recipient typography | src/styles/variables.css | --ui-font, --body-size, --heading, --label, --caption, --bold, --receiver-name, --receiver-id, --amount-font | 16px body |
| Spacing and images | src/styles/variables.css | --unit, --icon, --feature-icon, --popular-icon, --radius | 16px, 31px, 46px, 58px |
| Bars and controls | src/styles/variables.css | --header-height, --nav-height, --search-height, --key-height, --key-bg, --key-gap, --button-height, --sheet-radius, --slide, --offer-height | 54px header |
| Installed home-screen icons | public/icons/ | icon-180.png, icon-192.png, icon-512.png | square PNG matching each filename |
| Private passcode verifier | private server environment | PIN_VERIFIER | generated salt:hash |
| Public website origin | private server environment | APP_ORIGIN | https://petal.example |
| Persistent rate-limit file | private server environment | RATE_FILE | /var/data/petal-attempts.json |

## Passcode and automatic locking

Run npm run pin before the first launch. The script reads four hidden digits twice and writes only a salt and scrypt verifier into .env. For deployment copy that verifier to the host's secret settings. Use the app passcode only. Do not enter a banking PIN. To rotate, securely move your existing .env aside, run the generator again, update the host's verifier and restart the server. The restart invalidates active sessions. Never prefix a secret with VITE_.

Keep pinLength at 4. Server validation and the setup tool enforce four digits. Keep enabled true for private access. Setting it false explicitly allows anyone to obtain a demo session. A frontend-only keypad can be bypassed by modifying client code. Genuine privacy depends on the Node service or separately enforced hosting protection. See the private deployment steps in README.md.

Set backgroundMs to 60000 for one minute, or lockoutMs to 120000 for a two-minute cooldown. The UI uses timestamps on resume in addition to a timer. A manual lock, refresh, expired session or qualifying background interval discards the transaction and releases any live camera. The session timeout is measured from successful unlock. Restart the server after changing policy and rebuild the frontend so both use the same settings.

## Artwork and text

Replace an existing SVG in public/assets under its current filename, or change the associated path. Paths in configuration start at the public root and omit the word public. In the four home arrays, each icon name is a filename without its .svg extension. Preserve item order since the first transfer item and central navigation button open the scanner. Wallet balance is shared between the home and payment sheet.

To add an offer, duplicate an object in public/data/offers.json, give it a unique id, put the image in public/assets/offers, and change the text and path. Set active to false to hide that sample offer. The demo designation and no-funds disclosure are built into the interface.

Replace all three PNG icons at their indicated sizes. The manifest reads brand.name, brand.shortName and theme.header at build time. In development most visual changes appear on save. Rebuild and redeploy for every production change to code, styles, JSON, icons or manifest settings so offline revisions stay in sync.
