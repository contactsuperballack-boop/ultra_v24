# ULTRA design tokens

`ultra.tokens.json` is the cross-platform reference for brand color, surfaces, shape and typography intent.

- Web: `apps/web/app/globals.css` and `apps/web/tailwind.config.ts` implement the tokens using CSS custom properties and OKLCH semantic colors.
- React Native: `apps/mobile/src/theme.ts` and `apps/mobile/src/themeContext/ThemeContext.tsx` map the same brand values into light and dark palettes.
- Web uses DM Sans for body text and Manrope for display text. The current Expo app uses native platform fonts because the supplied app does not bundle DM Sans/Manrope font files; do not claim native font parity until licensed font assets are added and bundled.

When changing a brand value, update the JSON reference and both platform mappings in the same change.
