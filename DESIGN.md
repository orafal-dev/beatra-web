---
name: "Beatra — Dark Achromatic Media Shell"
description: "Dark-mode-first achromatic media and community platform pairing crisp off-white pill CTAs with layered graphite surfaces, frosted-glass floating navigation, and vibrant user-supplied album art."
source: "https://stitch.google.com/projects/6573553797480246004"
---

## Overview

Beatra's design system embodies a **Dark Achromatic Media Shell** — a focused, low-glare dark interface inspired by modern streaming players (Spotify, Apple Music) and native macOS/iOS translucent chrome. Rather than competing with album artwork through loud brand gradients, the UI chrome stays strictly monochrome. Color enters the experience exclusively through user-supplied media thumbnails and subtle status indicators.

## Colors

```yaml
colors:
  primary: "#F5F5F7"
  on-primary: "#000000"
  secondary: "#2C2C2E"
  on-secondary: "#F5F5F7"
  background: "#000000"
  on-background: "#F5F5F7"
  surface: "#121212"
  on-surface: "#F5F5F7"
  surface-container: "#1C1C1E"
  surface-container-high: "#2C2C2E"
  surface-container-highest: "#3A3A3C"
  on-surface-variant: "#AEAEB2"
  outline: "#8E8E93"
  outline-variant: "#38383A"
  error: "#FF453A"
  success: "#30D158"
```

## Typography

- **Inter** for UI, display, and body
- **JetBrains Mono** for Discord slash commands (`/play`, `/queue`)

## Layout

- Desktop (≥1024px): fixed `260px` sidebar + `64px` top bar + `#121212` canvas
- Mobile: frosted-glass bottom pill tab bar + detached circular search button

Tokens are implemented in `src/app/globals.css`.
