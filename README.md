# SecureGen

Cryptographically secure password and passphrase generator. Built with Next.js, React 19, and shadcn/ui.

**Live:** [secure-gen-three.vercel.app](https://secure-gen-three.vercel.app)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/screenshots/desktop-dark.png">
  <img alt="SecureGen on desktop: the settings panel beside the main password and four alternatives" src="public/screenshots/desktop-light.png">
</picture>

<p align="center">
  <img alt="SecureGen on a phone in password mode" src="public/screenshots/mobile-password.png" width="260">
  &nbsp;&nbsp;
  <img alt="SecureGen on a phone in passphrase mode" src="public/screenshots/mobile-passphrase.png" width="260">
</p>

---

## Features

### Password generation

- Configurable length (8–64 characters), by slider or by typing the number
- Toggle capitals, numbers and symbols independently with one-tap pills
- Avoid look-alike characters (0/O, 1/l/I)
- Uses `crypto.getRandomValues`, never `Math.random()`, with rejection sampling so every character is exactly equally likely

### Passphrase generation

- 3–10 words from the [EFF large wordlist](https://www.eff.org/dice) (7,772 words, about 12.9 bits each)
- Separator options: hyphen, dot, underscore, space, or none
- Capitalize first letter of each word
- Optionally append a random number
- The wordlist downloads only the first time you open passphrase mode

### Results

- **One main password** with a large Copy button, plus four alternatives
- **Colour-coded characters**: digits in blue, symbols in amber, so passwords are easier to read and type
- **Pin alternatives**: pinned rows survive Regenerate
- **Strength of your settings**: a 5-segment meter, entropy in bits and an average crack time, updated as you change the settings. Crack times assume an offline attack at 10 billion guesses a second, so they are deliberately pessimistic

### Security tools

- **HaveIBeenPwned check**: on every password, using a k-anonymity lookup; only the first 5 hex chars of the SHA-1 hash are sent, the full password never leaves your device
- **Opt-in history**: copies saved to `localStorage`, max 10 entries, disabled by default; masked by default with reveal toggle. Stored unencrypted, and the app says so
- **Clipboard auto-clear**: opt-in, empties the clipboard 30 seconds after copying
- **Strict Content-Security-Policy**: only this request's scripts can run, and the page can only talk to itself and the HaveIBeenPwned API

### UX

- **Quick presets**: Simple / Strong / Max for passwords; 5 words / 6 words / 5 + number for passphrases (all rated Strong or better)
- **Keyboard shortcut**: press `R` to regenerate (ignored while typing in a field)
- Settings beside the results on desktop; on phones the main password and Copy button come first
- Dark / light / system theme
- Copy to clipboard with inline confirmation

---

## Stack

| Layer            | Choice                    |
| ---------------- | ------------------------- |
| Framework        | Next.js 16 (App Router)   |
| UI               | shadcn/ui + Tailwind CSS  |
| Strength         | Entropy from the settings |
| Icons            | Lucide React              |
| Testing          | Vitest + Testing Library  |
| Hosting          | Vercel                    |

---

## Getting started

```bash
git clone https://github.com/RickBr0wn/secure-gen.git
cd secure-gen
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Run tests

```bash
npm test            # single run
npm run test:watch  # watch mode
```

---

## Project structure

```text
app/                  # Next.js app router
components/
  site-header.tsx, site-footer.tsx
  password-generator/
    generator.tsx         # owns settings + results state, R shortcut
    settings-panel.tsx    # mode, presets, length/words, pills, strength
    result-card.tsx       # main password with Copy / Regenerate / breach check
    alternatives-list.tsx # four alternatives with breach, pin and copy
    breach-button.tsx     # HIBP check button (icon and labelled versions)
    colored-password.tsx  # monospace password with coloured digits/symbols
    history-panel.tsx     # opt-in, collapsible history with masked reveal
    clipboard-setting.tsx # opt-in clipboard auto-clear switch
    __tests__/            # component tests for the generator
  ui/                     # shadcn/ui primitives
lib/
  password-options.ts     # option types, defaults, presets
  random.ts               # unbiased secure random integers (rejection sampling)
  generate-password.ts    # crypto-secure password + charset builder
  generate-passphrase.ts  # wordlist-based passphrase
  wordlist.ts             # loads the wordlist on first use; WORDLIST_SIZE
  settings-strength.ts    # entropy, strength score and crack time for settings
  char-class.ts           # splits a password into letter/digit/symbol runs
  check-pwned.ts          # k-anonymity HaveIBeenPwned API client
  use-password-history.ts # localStorage-backed history hook
  clipboard.ts            # copy with optional auto-clear
  csp.ts                  # Content-Security-Policy and security headers
  __tests__/              # Vitest unit tests
proxy.ts              # per-request CSP nonce
public/
  words.json          # EFF large wordlist (7,772 words)
```

---

## Privacy

- Entirely client-side: no passwords are transmitted to any server
- History is opt-in and stored only in your browser's `localStorage`
- HaveIBeenPwned checks use [k-anonymity](https://haveibeenpwned.com/API/v3#SearchingPwnedPasswordsByRange): only the first 5 characters of a SHA-1 hash are sent

---

## Contributing

Contributions are welcome. Please read [CONTRIBUTIONS.md](CONTRIBUTIONS.md) before opening a pull request.

---

## Licence

MIT. See [LICENCE.md](LICENCE.md)

The passphrase wordlist is the [EFF large wordlist](https://www.eff.org/dice) by the Electronic Frontier Foundation, used under [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/). The four hyphenated entries were removed.
