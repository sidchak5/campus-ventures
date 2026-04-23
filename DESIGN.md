# Design Brief — Campus Ventures

## Tone
Playful, energetic, collaborative — social platform for college students balancing vibrant personality with refined clarity.

## Color Palette

| Name | Light L | Light C | Light H | Dark L | Dark C | Dark H | Usage |
|------|---------|---------|---------|--------|--------|--------|-------|
| Primary | 0.52 | 0.21 | 269 | 0.65 | 0.21 | 269 | CTAs, navigation active, key interactions |
| Secondary | 0.63 | 0.14 | 279 | 0.70 | 0.14 | 279 | Social features, secondary actions |
| Accent | 0.72 | 0.21 | 79 | 0.72 | 0.21 | 79 | ADG Coins badges, gamification rewards |
| Success | 0.65 | 0.19 | 140 | 0.75 | 0.19 | 140 | Event RSVP, positive feedback |
| Destructive | 0.55 | 0.22 | 25 | 0.65 | 0.19 | 22 | Cancel, delete, negative actions |

## Typography
Display: Space Grotesk (geometric, modern, energetic) | Body: Plus Jakarta Sans (warm, readable) | Mono: JetBrains Mono (technical, timestamps)

## Shape Language
12px default border-radius with 8px and 4px variants. No sharp corners. Friendly, approachable aesthetic. Elevation via shadow-card and shadow-elevated.

## Structural Zones

| Zone | Light BG | Dark BG | Border | Usage |
|------|----------|---------|--------|-------|
| Header/Nav | primary (blue) | primary (blue) | None | Always visible, contains ADG Coins badge top-right |
| Content | background (white) | background (near-black) | border-subtle | Main feed, marketplace grid, dashboard widgets |
| Section Divider | muted/20 | muted/30 | border-subtle | Alternating rows for visual rhythm |
| Card | card (white) | card (dark grey) | border-subtle | Marketplace products, events, matches, books, messages |
| Footer | muted/10 | muted/20 | border-t | Bottom tab navigation (Home, Marketplace, Dashboard, Community, Events, Profile) |

## Component Patterns
Cards: shadow-card, rounded-lg, hover:shadow-elevated hover:scale-105. Badges: coin-badge utility (accent bg, small semibold text). Buttons: Primary (bg-primary text-primary-foreground), Secondary (bg-secondary text-secondary-foreground), Tertiary (bg-transparent border-border). Input: bg-input border-border rounded-lg focus:ring-ring.

## Motion & Animation
Transition-smooth (0.3s cubic-bezier) on all interactive elements. Slide-in for modals/overlays (0.3s). Fade-in for content load (0.4s). Pulse-coin (2s) for gamification rewards.

## Dark Mode (Default)
Background: 0.12 L (near-black), Primary: 0.65 L (bright blue), Text: 0.96 L (near-white). Elevated card at 0.16 L. Border at 0.26 L. Maintains full contrast AA+ on all text and interactive elements.

## Differentiation
ADG Coins gamification is always visible — top-right header badge updates in real-time. Marketplace and events use card grids with consistent hover feedback. Ping-Me team finder uses swipe interaction with smooth transitions. Events show RSVP status with visual feedback. Leaderboard displays rank prominently on dashboard.
