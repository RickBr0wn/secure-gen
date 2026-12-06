import { ImageResponse } from 'next/og'

// The preview shown when a link to the site is shared on social networks and
// in messaging apps. Rendered once at build time and served as a static PNG.

export const alt = 'SecureGen: passwords and passphrases, generated on your device'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Dark theme colours from app/globals.css, as hex because the renderer
// (Satori) does not read CSS variables.
const colors = {
  background: '#0a0c0f',
  card: '#12161c',
  border: '#232a33',
  foreground: '#e8ecf1',
  muted: '#949fad',
  primary: '#3ddb97',
  digit: '#7bc1ff',
  symbol: '#ffb852',
}

// An illustrative example, not a real credential.
const SAMPLE = 'vQ7#mK2$pL9!xR4&'

function charColor(char: string) {
  if (/[0-9]/.test(char)) return colors.digit
  if (/[^A-Za-z0-9]/.test(char)) return colors.symbol
  return colors.foreground
}

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 96px',
          background: colors.background,
          color: colors.foreground,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          {/* Same paths as the header logo (lucide ShieldCheck). */}
          <svg
            width="104"
            height="104"
            viewBox="0 0 24 24"
            fill="none"
            stroke={colors.primary}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -2 }}>SecureGen</div>
        </div>

        <div style={{ display: 'flex', marginTop: 28, fontSize: 38, color: colors.muted, lineHeight: 1.3 }}>
          Passwords and passphrases, generated on your device.
        </div>

        <div
          style={{
            display: 'flex',
            alignSelf: 'flex-start',
            marginTop: 56,
            padding: '22px 36px',
            borderRadius: 20,
            border: `2px solid ${colors.border}`,
            background: colors.card,
            fontSize: 52,
            letterSpacing: 4,
            fontFamily: 'monospace',
          }}
        >
          {SAMPLE.split('').map((char, i) => (
            <span key={i} style={{ color: charColor(char) }}>
              {char}
            </span>
          ))}
        </div>
      </div>
    ),
    size,
  )
}
