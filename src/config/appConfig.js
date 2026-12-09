// Each row defines a label, replaceable SVG filename, and optional caption.
const rows = (folder, entries) =>
  entries.map(([label, file, caption]) => ({
    label,
    icon: '/assets/' + folder + '/' + file + '.svg',
    caption,
  }))
export const config = {
  // Branding shown throughout the app and in the install manifest.
  brand: {
    name: 'Amazon Pay',
    shortName: 'Amazon',
    logo: '/assets/branding/amazon.png',
  },
  // Keys map directly to CSS custom properties and override variables.css defaults.
  theme: {
    accent: '#ffda64',
    secondary: '#365e51',
    header: '#ffda64',
    page: '#fffcf6',
    ink: '#202e28',
    muted: '#617168',
  },
  // All balances are fictional. Account row two uses accounts.balance.
  home: {
    search: 'Search for billers or contacts',
    services: rows('account-services', [
      ['UPI', 'upi', 'Check balance'],
      ['Wallet', 'wallet'],
      ['Cards', 'cards', 'Add / Pay'],
      ['Pay Later', 'later', 'Get started'],
    ]),
    transfers: rows('money-transfer', [
      ['Scan QR', 'scan'],
      ['Send Money', 'send'],
      ['Self Transfer', 'self'],
      ['Add to Wallet', 'add'],
    ]),
    popular: rows('popular', [
      ['Recharges & Pay Bills', 'recharge'],
      ['Movies', 'movies'],
      ['Travel', 'travel'],
      ['Gift Cards', 'gift'],
    ]),
    nav: rows('navigation', [
      ['Home', 'home'],
      ['Account', 'account'],
      ['Scan QR', 'scan'],
      ['Transactions', 'transactions'],
      ['Rewards', 'rewards'],
    ]),
  },
  // Visual frame is also used to crop frames for QR decoding.
  scanner: {
    instruction: 'Scan any UPI QR code',
    search: 'Pay to contact',
    frame: 'min(82vw, 43dvh, 355px)',
    bracket: '#ffda64',
    thickness: '5px',
    radius: '18px',
    darkness: 0.62,
    photos: '/assets/scanner/photos.svg',
    torch: '/assets/scanner/torch.svg',
  },
  // Fictional display fields are independent of scanned UPI data.
  receiver: {
    name: 'Mira Lane',
    id: 'mira@demo',
    color: '#f5c3a6',
    size: '48px',
  },
  // Display-only payment methods and initial radio selection.
  accounts: {
    bank: 'Petal Demo Bank',
    ending: '4824',
    bankIcon: '/assets/accounts/bank.svg',
    wallet: 'Petal Demo Wallet',
    walletIcon: '/assets/accounts/wallet.svg',
    balance: 500,
    selected: 'bank',
  },
  // Milliseconds, button label, animation durations and success panel colours.
  simulation: {
    min: 2000,
    max: 5000,
    processing: 'Simulating payment…',
    spinner: '.8s',
    check: '.35s',
    panel: '#ccebd2',
    text: '#194331',
  },
  // Local JSON feed and image sizing.
  offers: {
    url: '/data/offers.json',
    fallback: '/assets/offers/travel.svg',
    width: '86%',
    radius: '18px',
    gap: '12px',
  },
  // Non-secret policy. Server reads this same module. Disable only for a public demo.
  lock: {
    enabled: true,
    pinLength: 4,
    backgroundMs: 30000,
    sessionMs: 900000,
    maxAttempts: 5,
    lockoutMs: 60000,
    heading: 'Enter your passcode',
    subtitle: 'Unlock your private payment sandbox.',
    logo: '/assets/branding/amazon.png',
  },
}
