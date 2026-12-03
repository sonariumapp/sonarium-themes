# mobile-tuning audit, 2026-12-03

audit of every theme in sonariumapp/theme-registry `v2/themes/` (30 files) against
what the sonarium android shell actually reads. the shell was grepped for
`var(--*)` across `packages/player/src`, `packages/ui/src` and
`packages/tailwind-config`; the required variable set comes from
`tailwind-config/global.css` (stock values), `theme.css` (tokens) and
`utilities.css` (surface fallbacks).

method for contrast: WCAG 2.x relative luminance computed on sRGB after
oklch-to-linear-sRGB conversion (Ottoson matrices), channels clamped to gamut.
approximate for out-of-gamut oklch, exact for hex. text pairs need 4.5:1
(WCAG AA); non-text pairs (seekbar fill, borders) need 3:1 (WCAG 1.4.11).

the audit script lives outside the repo for now; ask the maintainer for it.

## the three sonarium themes (fixed in this repo)

coverage of the shell variable set is full in `vars` and `dark` for all three
after the fixes below. no theme sets blur or backdrop-filter; `overlay` alpha
(dialog scrim) is the only transparency and it stays.

### sonarium-void

- fix: added `border-width: 1px` to `dark`. reason: the dark palette now defines
  the complete shell set itself instead of leaning on the app's stock dark block
- fix: added `seekbar-track: #0a0e18` to both palettes. reason: the mobile
  seekbar fill (primary #c0122f) sat on the muted track at 2.73:1, below the 3:1
  non-text bar; the darker track gives 3.09:1 without touching the identity red
- kept: border #24314d on background measures 1.49:1. these are decorative
  hairlines, not state indicators; interactive states carry ring + elevation, so
  the 3:1 non-text rule does not apply
- text pairs: all pass AA (body 13.6:1, muted 6.2:1, primary label 6.2:1)

### sonarium-blood

- fix: `accent-purple` #9b5cc7 to #a466d0 in both palettes. reason: badge text on
  purple measured 4.40:1, under AA; #a466d0 gives 5.00:1 in the same hue and role
- fix: added `border-width: 1px` to `dark` (same reason as void)
- kept: border #3a2029 on background 1.31:1, same reasoning as void
- text pairs: all pass AA (body 13.5:1, muted 6.1:1, primary label 4.58:1)

### sonarium-dawn

- fix: `accent-red-foreground` #ffffff to #170a0e in `vars`. reason: white on the
  destructive red #f03e3e measured 3.84:1; dark ink gives 5.03:1 and follows the
  theme's own rule of near-black ink on punchy accents (every other accent
  foreground already is #170a0e)
- fix: `accent-red-foreground` #ffffff to #1c0e13 in `dark` (4.87:1, same reason)
- fix: dark `accent-purple` #ae51d8 to #b45cdd. reason: badge text on purple in
  the dark palette measured 4.43:1; #b45cdd gives 4.92:1, hue and role unchanged
- text pairs: all pass AA in both palettes (body 13.7:1 light, 12.4:1 dark)

## the 27 community themes (reported, not modified)

these live in the upstream mirror. none of the findings below were pushed there;
they are the reason community themes get reviewed before entering this registry.

structural gaps (variables the shell reads that are missing, most importantly in
`dark`, where the app's stock dark block fills in whatever is undefined):

- no dark palette at all: butterwork (falls back to stock everywhere except its
  light vars; unset dark mode renders stock pink)
- dark palette thinner than vars: blacktheme (33/43), claude (35/43), daydream
  (33/43), deep-black (33/43), neon-violet-pink (34/43), ocean-glow (34/43),
  pixel (33/42), purple-void (33/43), raspberry-pop-rocks (29/41), ruby-glow
  (34/43), yorha (35/44)
- `border-width` missing in dark: blacktheme, cotton-candy, daydream, deep-black,
  green-machine, onedarkblue, pixel, purple-void, raspberry-pop-rocks (app stock
  dark block substitutes its own 1px)
- overlay missing: raspberry-pop-rocks (dialog scrim falls back to stock black)

text pairs below AA 4.5:1 (worst offenders per theme, ratios against the palette
the shell renders):

- 2:1 or worse somewhere: cotton-candy (primary label 2.70), deep-black (blue
  badge 2.19), green-machine (purple badge 1.66), neon-violet-pink (blue badge
  1.94), onedarkblue (primary label 2.19), purple-void (green badge 1.69),
  ruby-glow (blue badge 1.88), yorha (purple badge 1.70)
- 3:1 to 4.5:1 somewhere: bauhaus (green badge 2.16 is the exception below),
  blacktheme, claude, daydream, frankenstein, gruvbox, jack-o-lantern,
  ocean-glow, oceanbubble, one-dark, rose-pine, solarized, witching-hour
- clean on text but soft elsewhere: dracula, everforest (placeholder contrast
  2.29 in light), nord (primary label 3.50), pixel (muted text 3.28 in dark)
- no text failures: dracula (light placeholder 4.09 is the only sub-AA note)

non-text pairs below 3:1 (seekbar fill on its track, using each theme's real
seekbar vars or the primary-on-muted fallback):

- below 3:1: bauhaus (dark 2.73), deep-black, neon-violet-pink, ocean-glow,
  onedarkblue, pixel (dark), purple-void, raspberry-pop-rocks, ruby-glow,
  nord (2.98), witching-hour (light 2.33)

blur and wallpaper:

- no theme in the set carries blur or backdrop-filter values; blur lives in the
  app (wallpaper mode), which already drops backdrop-filter on android. nothing
  to fix in themes here
- wallpapers: butterwork, frankenstein, jack-o-lantern, witching-hour, yorha set
  `wallpaper`. the app's wallpaper layer handles them blur-free on android;
  butterwork's photo is a 500px unsplash source, soft on modern phone screens
- heavy transparency: none; overlay alphas run 0.4 to 0.7 across the set, all
  scrim-scale

## what this means for curation

the mobile bar in the README (full coverage, AA text, no blur) filters out or
demands rework for most of the current upstream set: 10 themes have sub-AA text
somewhere, 12 have thin dark palettes, and only dracula, everforest, nord,
rose-pine, solarized, gruvbox and jack-o-lantern come close on both coverage and
text contrast. sonarium-branded themes are the reference implementation.
