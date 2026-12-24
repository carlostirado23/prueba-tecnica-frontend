// Paleta construida en oklch: papel cálido + tinta verde-pino + un acento terracota.
const c = (l, ch, h) => `oklch(${l} ${ch} ${h} / <alpha-value>)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: c(0.968, 0.012, 85),
        sheet: c(0.992, 0.005, 85),
        ink: c(0.23, 0.025, 190),
        muted: c(0.46, 0.02, 190),
        line: c(0.87, 0.015, 85),
        pine: {
          50: c(0.955, 0.022, 170),
          100: c(0.91, 0.04, 170),
          300: c(0.78, 0.07, 172),
          500: c(0.5, 0.09, 172),
          600: c(0.42, 0.085, 172),
          700: c(0.34, 0.07, 175),
          800: c(0.27, 0.055, 178),
          900: c(0.2, 0.04, 180),
        },
        ember: {
          100: c(0.94, 0.045, 60),
          400: c(0.77, 0.15, 52),
          500: c(0.7, 0.17, 46),
          700: c(0.46, 0.13, 40),
        },
        danger: {
          50: c(0.95, 0.03, 25),
          600: c(0.5, 0.18, 27),
        },
      },
    },
  },
  plugins: [],
}
