# Skyrio Quest design system

## Direction

Skyrio Quest is an Experience surface: the portfolio behaves like a small pixel RPG world. The visitor does not scan a conventional resume page; they travel through a side-scrolling landscape where internship work is framed as missions, the weekly journal as a quest log, and contact as a save point.

The committed world is pixel UI, not generic neon gaming chrome: square panels, hard pixel shadows, low-resolution canvas terrain, chunky type, small status labels, and honest factual copy.

## Color

- `--void: #070a16` — page darkness and deepest shadow
- `--panel: rgba(15, 20, 39, .94)` — primary game panel
- `--panel-deep: rgba(9, 13, 27, .96)` — dense panels and HUD
- `--ink: #f6edd8` — warm main text
- `--ink-soft: #b8c1df` — secondary text
- `--line: #425078` — panel borders
- `--cyan: #4cc9f0` — system information, active magic, crystal
- `--gold: #f6c453` — primary action, reward, important facts
- `--green: #66d17a` — clear states and gained skill
- `--red: #e85d75` — retry/failure states
- `--blue: #5d7eea` — before-state skill meter

The sky palette is interpolated in JavaScript across dawn, morning, midday, golden hour, dusk, and night. UI panels remain dark at every stop so copy contrast does not depend on the sky.

## Typography

- Display: Press Start 2P, self-hosted latin subset. Used for the player name, section titles, HUD, buttons, statuses, stats, and short labels.
- Body: VT323, self-hosted latin subset. Used at a large size for readable retro text.
- Never use long passages in Press Start 2P; it is for short interface text only.

## Shape and depth

- Square corners, 2–3px borders, and hard offset shadows belong to the pixel world.
- Panels use full borders, not one-sided accent bars.
- Depth comes from layered pixel panels and the canvas world, not glass blur or soft SaaS shadows.
- Decorative icons and sprites use crisp-edged SVG or canvas pixels, not emoji.

## Layout

- Maximum content width: 1120px.
- Fixed HUD contains brand, navigation, level, and current zone; a thin XP rail at the very top tracks page progress.
- Hero: two columns on desktop — game dialogue panel first, player card second. Mobile stacks them with the copy first.
- Missions: full-width quest cards with two-column factual detail grids on desktop.
- Quest log: sticky route map beside the log on desktop, stacked on mobile.
- Contact: crystal visual beside a menu of working contact commands.

## Motion

- The main motion is the scroll-driven pixel world: low-res canvas sky, stars, sun/moon, clouds, mountains, trees, and ground move at different horizontal offsets.
- The hero entrance happens once on load.
- Sprite bobbing, the scroll cue, crystal idle, counters, and skill meters are small supporting motions.
- `prefers-reduced-motion` disables nonessential animation and staticizes the parallax travel; content remains visible.

## Accessibility and performance rules

- All important content stays semantic HTML; canvas and decorative sprites are `aria-hidden`.
- Images must carry `alt` attributes, decorative ones empty alt.
- Interactive targets outside running text should be at least 44px tall.
- Keep the page dependency-free and self-host fonts.
- Do not invent internship facts or metrics for visual effect.
