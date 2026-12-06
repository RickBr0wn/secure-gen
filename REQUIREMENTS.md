# SecureGen: Product Requirements

## Overview

SecureGen is a client-side password generator for people who take security seriously. It generates cryptographically secure passwords and passphrases in the browser: no accounts, no telemetry, and no storage unless the user opts in. The target user is anyone who wants a fast, trustworthy tool without signing up for anything.

Guiding principle: **honesty**. Strength ratings and crack times describe the settings truthfully, and the app says plainly what it stores and what it sends.

---

## What's built

| Feature | Notes |
|--------|-------|
| Secure generation | `crypto.getRandomValues` with rejection sampling, so every character, word and number is exactly equally likely |
| Password mode | Length 8 to 64 (default 20); uppercase, numbers and symbols toggles; option to skip look-alike characters (`0 O 1 l I`) |
| Passphrase mode | EFF large wordlist (7,772 words after removing 4 hyphenated ones); 3 to 10 words (default 5); hyphen, dot, underscore, space or no separator; optional capitals and trailing number. The wordlist loads on first use. |
| Presets | Password: Simple 12, Strong 20, Max 32. Passphrase: 5 words, 6 words, 5 + number |
| Strength meter | Entropy of the settings (length × log2 of the character set, or words × log2 of 7,772), rated on five levels, with the average crack time for an offline attack at 10 billion guesses a second |
| Batch | One main result plus four alternatives. Pin an alternative to keep it when regenerating. Switching mode starts a fresh batch. |
| Keyboard | `R` regenerates, except while typing in a field |
| Colour-coded characters | Digits and symbols are tinted so similar characters are easy to tell apart |
| Breach check | HaveIBeenPwned range API, on demand per password (see Security) |
| History | Opt-in, last 10 copied passwords, masked until revealed, stored unencrypted in `localStorage` and labelled as such |
| Clipboard auto-clear | Opt-in, empties the clipboard 30 seconds after copying while the tab is focused |
| Themes | Light, dark and system, via next-themes |
| Responsive layout | Settings beside results on desktop; stacked on phones |

---

## Open work

### P2: UX polish

#### FR-08 · Export / download
Let users save a batch of generated passwords to a file.

- Generate a configurable number of passwords (10, 25, 50)
- Download as plain `.txt`, one password per line
- No formatting, no metadata: just the passwords

### P3: Stretch goals

#### FR-10 · PWA / installable
Make SecureGen available offline and installable on desktop and mobile.

- Add a web app manifest with an icon set
- Add a service worker that caches the app shell and the wordlist
- Works fully offline (the breach check is the only feature that needs a network)
- The Content-Security-Policy must allow the service worker (`worker-src 'self'`)

### Dropped

- **zxcvbn scoring.** It rated each generated password by guessing patterns in it, which is the wrong question for random output: it could rate the same settings differently from one password to the next. Replaced by entropy of the settings.
- **Live composition stats** (`16 chars · 3 symbols ...`). Removed in the redesign; the colour-coded characters and strength meter cover it.

---

## Non-Functional Requirements

### Security
- All generation happens client-side. No generated password is ever sent to a server.
- The only outside network call is the HaveIBeenPwned range API, using k-anonymity: only the first 5 hex characters of the password's SHA-1 hash are sent, never the password or its full hash.
- A per-request Content-Security-Policy (set in `proxy.ts`) only runs scripts carrying that request's nonce, and only lets the page connect to itself and `api.pwnedpasswords.com`.
- Static security headers on every response: `nosniff`, `no-referrer`, `DENY` framing, `Cross-Origin-Opener-Policy`, and a restrictive `Permissions-Policy`.
- No third-party analytics or tracking scripts.

### Performance
- Lighthouse performance score ≥ 90 on mobile.
- Core JS bundle ≤ 150 kB gzipped. The wordlist is fetched separately, only when passphrase mode is used.
- No layout shift on initial load (CLS < 0.1).
- The page renders per request, because the CSP nonce must be fresh each time.

### Accessibility
- WCAG 2.1 Level AA, including colour contrast in both themes.
- All controls have accessible names; toggles expose `aria-pressed` or `role="switch"`.
- Everything is keyboard-navigable with a visible focus ring.
- Copy and breach results are announced through `aria-live` regions.
- The strength meter has a text equivalent, not colour alone.
- Touch targets are at least 44px.

### Privacy
- No cookies, no analytics, no tracking.
- `localStorage` holds only the opt-in history and the user's settings for history and clipboard auto-clear.
- No user accounts, no sign-up.

### Browser support
- Last 2 major versions of Chrome, Firefox, Safari and Edge.

---

## Technical Standards

### Testing
- **Framework**: Vitest + React Testing Library.
- Unit tests for every module in `lib/`.
- Component tests for the generator: presets, pills, pinning, keyboard shortcut, wordlist loading and failure, breach reset.

### CI / CD
- GitHub Actions (`.github/workflows/ci.yml`) runs lint, type-check, tests and build on every pull request and every push to `master`.
- No PR merged with a failing pipeline.
- Vercel deploys previews for PRs and production from `master`.

### Code style
- TypeScript strict mode, no `any`.
- ESLint flat config (`eslint.config.mjs`). An inline disable needs a comment explaining why.
- No commented-out code.
- Conventional commit format: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`, `perf:`.

### Dependency policy
- Prefer the Web Platform (Crypto API, localStorage, Fetch) over npm packages for security-critical paths.
- New dependencies need a reason (size, maintenance status, licence).
- Run `npm audit` before merging dependency changes.
