# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

This codebase carries no code comments, by decision — engineering rationale,
rejected alternatives and measured numbers live here and in `DESIGN.md`
instead. If you learn something about the code worth remembering, write it
into one of these two files rather than back into a comment.

## Commands

```bash
npm run dev      # Start dev server with Turbopack
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

No test suite is configured.

## Architecture

**Next.js 15 App Router** portfolio site using React 19, TypeScript, and Tailwind CSS 4.

### Pages & Routes

| Route                             | Page file                                                 | Purpose                                                                                    |
| --------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `/`                               | `app/page.tsx`                                            | Home — hero, index strip, experience                                                       |
| `/builds`                         | `app/builds/page.tsx`                                     | Featured project, project rows, stack                                                      |
| `/music`                          | `app/music/page.tsx`                                      | Eleven-beat catalog as a filing-drawer stack of folders; the open folder is the player     |
| `/lens`                           | `app/lens/page.tsx`                                       | Photography contact sheet + lightbox                                                       |
| `/reach`                          | `app/reach/page.tsx`                                      | Contact                                                                                    |
| `/meta-image`, `/linkedin-banner` | `app/meta-image/page.tsx`, `app/linkedin-banner/page.tsx` | `noindex` render surfaces, exported by hand to the OG/Twitter PNGs and the LinkedIn banner |

Each route except `/` has a server `layout.tsx` beside it carrying that
route's `metadata`; the page components are `"use client"` and so cannot
export it themselves. Shared metadata values live in `app/lib/metadata.ts`.

### Data Layer

All content lives in TypeScript files under `app/lib/data/`. To add or edit portfolio content, edit these files — **no CMS, no API, no markdown**:

- `projects.ts` — `Project[]` with title, subtitle (date range), description, image, skills, and optional `link` / `github` / `privateRepo`
- `experience.ts` — `Experience[]` with title, company, period, `logo` (`/logos/*` + aspect), and optional location, summary, details, impact, skills
- `beats.ts` — `Beat[]` with audio file path, category, tempo, description; `catalog` is the eleven shown on `/music`, picked by name in `CATALOG` and in that running order
- `beat-durations.ts` — track lengths in seconds, generated from the MP3s with `ffprobe`; regenerate when the beats change
- `skills.ts` — skill objects with icon (from `@icons-pack/react-simple-icons`), label, colorClass, and `type` (`"frontend"` | `"backend"` | `"AI"` | `"other"`), rendered as a grouped icon grid. It is an inventory of tools used, not a ranking — deliberately no proficiency levels, tiers or ratings, which are unfalsifiable and read as padding
- `photos.ts` — photo metadata with EXIF-style fields (aperture, ISO, etc.)
- `photo-dims.generated.ts` — intrinsic image dimensions, generated; do not hand-edit
- `app/lib/nav.ts` — navigation items (note: at `app/lib/`, not `app/lib/data/`)

### Component Patterns

- **`"use client"`** on all interactive components
- **`useInView`** from `motion/react` for scroll-triggered entrance animations, paired with `viewport={{ once: true }}` on `whileInView`. (Not `react-intersection-observer` — that dependency is gone.)
- Navbar expands on hover after a 120ms intent delay (desktop: vertical sidebar `52px` → `176px`; mobile: top bar)

### Styling

Tailwind CSS 4. The palette is defined once in `app/globals.css` as `:root`
custom properties and exposed to Tailwind through `@theme inline`, so
`--bg` becomes `bg-bg`, `--dim2` becomes `text-dim2`, and so on.

```
--bg          #080808          page, and the only background there is
--card        #0e0e0e          the one step off the page, for the few surfaces that need it
--fg          #efefef          17.42:1 — anything read as primary text
--dim         #a8a8a8           8.42:1 — secondary prose, metadata
--dim2        #868686           5.50:1 — captions, dividers, recessive readouts
--accent      #2563eb           3.87:1 — SHAPES ONLY: rules, fills, icons, focus rings
--accent-text #4478ee           4.93:1 — REQUIRED for anything read as words
--accent-rgb  37 99 235        the same blue unpacked, for `rgb(var(--accent-rgb) / <alpha>)`
--border      rgba(255,255,255,0.07)   card edges, inputs, nav — stays quiet
--rule        rgba(255,255,255,0.15)   `DrawnRule` only — the lines you are meant to watch arrive
--scrim       rgba(4,4,4,0.86)         the lightbox backdrop, darker than the page but leaves the sheet sharp
```

Three greys and one blue. The `--accent` / `--accent-text` split is the load-
bearing rule in that table: the brand blue is _under_ the 4.5:1 floor on this
background, so it may never carry a word. Reach for `--accent-text` the moment
the blue thing is read rather than seen.

`DESIGN.md` is the design-system document (tokens, components, named rules,
do's and don'ts); `.impeccable/design.json` is its generated sidecar. When a
token, shadow, component or rule changes here, change it there in the same
commit.

Smaller tokens outside the table: `--ease-press` (`cubic-bezier(0.23, 1, 0.32,
1)`, the 120ms press curve every control uses), and three poster-only sizes
(`--size-meta-poster`, `--text-meta-ribbon`, `--text-meta-stack`) that belong
to the two render surfaces and nothing else. `.instrument-chassis` draws the
app's inset 1px `rgb(255 255 255 / 0.025)` frame.

**Fonts** — both are **self-hosted variable** fonts from the Indian Type
Foundry, loaded with `next/font/local` in `app/layout.tsx` from `app/fonts/`
with their licences beside them (`*-FFL-LICENSE.txt`). They are deliberately
not CDN webfonts: the free Google catalogue is where every generated portfolio
shops, and its most-reached-for grotesques are why so many read alike.

- **Clash Display** (`--font-clash-display`, the `font-display` token) — every
  display line. Its axis is **200–700**. There is no 800, so the tiers top out
  at `font-bold`; an `font-extrabold` class on a display element would be
  browser-synthesized, not rendered. Do not reintroduce one.
- **Switzer** (`--font-switzer`, the `font-sans` token and the document
  default) — body copy and all UI text. Axis **100–900**, so every weight the
  design uses is real.

There is deliberately **no mono**. Numeric readouts (BPM, track durations, EXIF
triplets, viewfinder captions) use `tabular-nums` on the sans, which aligns the
figures without introducing a third voice.

**The type scale lives in `globals.css`, not at callsites.** Every size,
leading, measure, and tracking value is a token; a component references the
role it needs. A hand-picked `text-[0.93rem]` at a callsite is the defect this
replaced — nine near-identical prose sizes across five surfaces, and four
sibling page titles that each scaled differently.

Display tiers — one size token paired with the tracking token of the same
suffix:

| Tier | Used for                                         | Classes                                                                                 |
| ---- | ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| XL   | Hero name lockup                                 | `text-[length:var(--size-display-xl)] font-bold tracking-[var(--track-display-xl)]`     |
| LG   | Full-page titles (all four routes)               | `text-[length:var(--size-display-lg)] font-bold tracking-[var(--track-display-lg)]`     |
| MD   | Card + section headings                          | `text-[length:var(--size-display-md)] font-semibold tracking-[var(--track-display-md)]` |
| SM   | Small display labels (index labels, role cycler) | `text-[length:var(--size-display-sm)] font-semibold tracking-[var(--track-display-sm)]` |

Every tier is a `clamp()`, so a heading is the same size on every route at every
width. Never add a `sm:`/`lg:` size step to a display element — the token
already scales.

Text roles — four sizes, no others:

| Token          | Value     | Used for                                                |
| -------------- | --------- | ------------------------------------------------------- |
| `--text-lead`  | 1.0625rem | the one intro paragraph per page                        |
| `--text-body`  | 1rem      | prose: descriptions, bullets, running copy              |
| `--text-meta`  | 0.875rem  | metadata, labels, captions, nav, buttons, EXIF readouts |
| `--text-micro` | 0.8125rem | dense readouts: transport clock, notices                |

Prose pairs with `--leading-lead`/`--leading-body` and a measure cap
(`--measure-lead` 56ch, `--measure-body` 66ch). Prose without a cap is a bug:
three blocks used to run unbounded across their columns.

**Small dim text on this near-black surface gets `--track-text-sm` (+0.01em).**
Any element at `--text-meta` or `--text-micro` coloured `text-dim`/`text-dim2`
takes it. Uppercase micro-labels keep their own positive `0.08em` instead, and
`text-fg` text takes neither.

`Sidebar`'s Home links render the transparent `public/brand-mark.svg` directly
at 32×32 through `next/image` with the optimizer bypassed (`unoptimized`), so
the white 152 ligature sits on the nav material without its own background
plate. The source keeps
the actual Clash Display Bold numeral outlines intact, then rotates and
overlaps them: the `1` enters the `5` at full stroke weight, and the `2` is
painted last so its shoulder absorbs the lower junction into one clean
silhouette rather than three colliding glyphs. The assembly is scaled to 66%
of its construction square for the breathing room the old thirds mark had.
`app/icon.png`, `app/apple-icon.png`, and the public 192/512 PNGs are the
raster browser/PWA icon family generated from that same SVG, each mounting
the master on an opaque `--bg` square so the white forms survive light
browser chrome. `app/favicon.ico` packages a direct 32px render of the
master plus a palette-snapped, pixel-hinted 16px entry derived from the same
source; both retain the `1` cap, `5` counter, and `2` baseline. The mark is
a brand composition rather than a text scale role.

Tracking belongs to a **typeface**, not to a layout. The current values are
retuned for Clash Display, which is narrower and drawn tighter than the Epilogue
they were originally set for. Changing the display face means retuning them.

### Static Assets

Public assets are organized by section under `public/`:

- `public/beats/` — MP3 audio files
- `public/photos/` — Photography portfolio images
- `public/projects/` — Project screenshot/cover images
- `public/resume.pdf` — Resume download

Project and skill images use static imports (`StaticImageData`) rather than public paths.

### Path Alias

`@/*` maps to the repo root (configured in `tsconfig.json`).

### Design Conventions

Everything from here to the Animations heading below used to describe a
different site: a `#2b2b2b` page with an `#fbfbfb` surface, Domine and IBM
Plex, gradient pill tags, `rounded-xl` cards with `shadow-lg`. None of those
values, fonts or classes exist anywhere in `app/` — they were checked, and
every one of them appeared only in this file. A conventions doc that mandates a
design the code does not have is worse than no doc: it is a defect generator,
and it demonstrably generated defects (see the `OrbitStage` note under
Animations). What follows is what the code actually does.

**Surfaces are defined by a hairline, not by a fill.** There is no card
component and no elevation system. A region is separated from the page by a 1px
`border-border` edge, a `DrawnRule`, or nothing at all — never by a drop shadow
standing in for depth, and never by a corner radius above `rounded-sm` (circles exist only as marks:
bullet dots, the `SignalRule` endpoint, the scroll-rail fill).
`--card` (`#0e0e0e`) exists for the few surfaces that need to sit a shade off
the page; it is 3 steps of lightness away from `--bg`, and that is the whole
range the design uses.

Four shadow values exist and all four are doing a job no hairline can, so the
earlier flat claim that "`shadow-*` appears nowhere" was simply false — it was
written from the convention rather than from the code. What is banned is a
shadow used as _elevation on a card_. What exists: `Sidebar`'s expanded rail
casts a real directional shadow so it reads as a panel over the page rather
than a wider strip of it; `ScrollProgressRail`'s fill carries an accent bloom;
`OrbitStage`'s node carries a 1px accent ring; `SignalRule` casts a restrained
downward accent bloom from the drawn rule. Depth in this design is expressed
by DEFOCUS, not by drop shadow — see the Light section below.

**Skill tags are text, not chips.** `ProjectSkills` sets each skill as a list
item prefixed by a `/` divider drawn with `before:content-['/']` in `--dim2`,
at `--text-body` with `--track-text-sm`. No background, no border, no radius,
no hover scale. The gradient-pill string this file used to mandate "everywhere
for consistency" also carried `transition-all` and `hover:scale-105`, neither
of which the design permits.

**Typography goes through the scale in `globals.css`, never through a class
recipe.** The display tiers and the four text roles are tabulated under
Styling above; a component references the role it needs. Colour is
`text-fg` / `text-dim` / `text-dim2` — three deliberate steps, all of which
clear 4.5:1 on `--bg`. Never dim text with an opacity modifier: `text-dim` is
a colour chosen for contrast, `text-fg/70` is a guess at one.

**Bullet points** (in lists)

```
<span aria-hidden="true" className="mt-[0.65rem] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-fg/40" />
```

Parent `<li>` uses `flex items-start gap-2.5` — never `items-center` or
`self-center` on the dot, which misaligns it on wrapped lines. The dot is
decorative, so it is `aria-hidden`. This used to read `bg-primary/50`, and
`--color-primary` was kept in `@theme` purely as an alias so that this line
stayed technically true; the alias is gone. The colour has since moved again
— `ExperienceList` (the one caller) now renders the dot at `bg-fg/40`, not
`bg-accent/50` — so this line is corrected to match the code rather than the
other way around.

**Animations** — standard entrance pattern, applied directly on a
`motion.*` element:

```tsx
initial={reduceMotion ? false : { opacity: 0, y: 20 }}
whileInView={{ opacity: 1, y: 0 }}
viewport={{ once: true, amount: 0.3 }}
transition={{ duration: beats(0.75), ease: EASE_OUT }}
```

`EASE_OUT` and `beats()` come from `app/lib/motion.ts` and `app/lib/tempo.ts` — a
single BPM-92 timing grid (`app/lib/tempo.ts`) every entrance duration derives
from, instead of components picking their own numbers in isolation. The shared
`fadeUp`/`staggerContainer` variants in `app/lib/motion.ts` carry the same
values for anything driven by named `variants` (page headers, staggered lists)
rather than inline targets. Always respect `useMotionPreference()` (from
`app/lib/components/shared/MotionPreference.tsx`) for reduced-motion users.
Note that some components delegate this upstream rather than branching
themselves — `CursorGlow` renders nothing because `CursorField` clears
`active`, and `BeatField` sits still because `useAudioAnalyser` never starts its
frame loop. Check the provider before adding a branch.

`LoadingScreen` is the exception that reads the preference directly, via
motion's own `useReducedMotion` rather than `useMotionPreference()`: it gates
first paint, so it runs before the provider it would otherwise consume. It
mounts `OrbitStage` at `scale={2.1}` and shares `RELEASE_MS` with it so the
backdrop and the orbit dissolve on the same frame. This paragraph previously
claimed `OrbitStage` was never mounted and that the loader substituted a plain
backdrop; that was false, and two separate reviewers went on to file its live
`boxShadow` as dead code on the strength of it. A wrong comment costs more than
a missing one.

A `Reveal` wrapper component used to be documented here as the standard. It
was deleted — nothing ever imported it, and every component had gone on
writing the pattern above inline. Reintroducing a wrapper is fine, but it
would have to actually be adopted.

**Durations vs. springs** — the pattern above is for _choreography_: entrances
nobody interrupts, which is why a fixed duration on the BPM-92 grid is the
right tool. Anything a hand can touch takes a spring instead, because a
duration cannot answer new input — a grabbed or reversed drag has to animate
from wherever the value currently is. `app/lib/motion.ts` exports two, in
Apple's two-parameter form (`bounce` is the damping ratio inverted, `duration`
is the response — how fast it reaches the target, not how long it may take):

| Spring            | Values              | For                                               |
| ----------------- | ------------------- | ------------------------------------------------- |
| `SPRING_UI`       | `bounce 0`, `0.4`   | chrome that repositions: the sidebar rail, panels |
| `SPRING_MOMENTUM` | `bounce 0.2`, `0.4` | **only** a release that carried velocity          |

Overshoot is earned. `bounce > 0` belongs solely where the gesture itself had
momentum — a flick or a throw. A panel that merely appeared has no momentum to
express and gets `bounce: 0`.

Two helpers back the gesture work, and both name a formula whose inlined form
would explain nothing:

- `project(velocity)` — where a flick comes to rest, by exponential decay (the
  scroll-deceleration form, **not** `v²/2a`). Commit on the _projected_ rest and
  the velocity _sign_, never on raw distance dragged: that is what makes a short
  fast flick read as a throw instead of an ignored gesture.
- `rubberband(overshoot, dimension)` — progressive resistance, and only ever
  past a real boundary. Applying it from the first pixel makes the element lag
  the finger, which is the one thing direct manipulation must not do. See
  `Lightbox`: downward drag dismisses so it tracks 1:1, upward has nothing
  behind it so that is where the resistance goes.

Reduced motion means gentler, not dead. A drag must keep tracking — dragging is
not vestibular motion, and removing it breaks the control. What changes is the
settle: swap the spring for `{ duration: 0 }` and drop any overshoot. The
`Lightbox` gesture follows this pattern.

**The background belongs to `WaveField`, and nothing else may compete for it.**
The site has exactly one continuous ambient motion: the wave canvas behind every
route. It is the piece that carries the site's character, and it works because
it is alone back there — a second animated layer in the same visual plane reads
as clutter over it, no matter how quiet that layer is on its own.

This is not a preference, it is a settled decision with a cost attached. An
earlier version added a whole drawn-line system behind the content: full-height
vertical construction lines (`DraftingGrid`) and a layer of self-tracing SVG
draughtsman's figures (`SchematicLayer` — compass arcs, axonometric boxes,
hatching, dimension lines) whose `stroke-dashoffset` was bound to scroll. Every
piece of it measured correctly and it was still wrong: two independent line
systems in one background fight each other, and figures with no relationship to
the content read exactly as what they were — random shapes. It was deleted, along
with GSAP. Do not rebuild it. If a surface needs more presence, get it from
typography, spacing, or the content itself, never from a second ambient layer.

**One ambient system only.** `WaveField` is the site's volumetric, flowing
background and its sole continuous animation. It carries the depth — curves
recede by going soft, not dark — without becoming a second set of interface
rules. Make the field perceptible by raising its filament opacity; the bloom
must remain broad and low-alpha so it blends into the page background without an
expensive canvas filter. Never add a new moving layer above it.

`CursorGlow` is not ambience. It is precise-pointer feedback: it mounts only
after `CursorField` reports an active cursor, tracks that cursor, and disappears
for touch and reduced-motion visitors. Keep it local and input-driven; do not
give it an idle position, autonomous drift, or audio-reactive scale.

**Depth is expressed by defocus, never by a drop shadow.** `WaveField` recedes
by going soft, not dark. `Lightbox` is the deliberate exception: its `--scrim`
at `0.86` dims the contact sheet but leaves it sharp, because blurred photographs
read as a loading failure rather than as receding context. The scrim carries
`data-material`, so `prefers-reduced-transparency` still swaps it for opaque
`--bg` through the existing override rather than a second code path.

What remains, and is enough:

1. **Entrances come off one BPM-92 grid.** `beats()` from `app/lib/tempo.ts`,
   `EASE_OUT` / the springs from `app/lib/motion.ts`. No component invents its
   own duration.
2. **Rules draw, they never fade, and the draw is meant to be seen.**
   `DrawnRule` scales a 1px line from an origin, on its own `--rule` token at
   0.15 alpha — brighter than `--border` (0.07), which stays quiet for card
   edges, inputs and the nav. Three values have been tried: 0.07 was invisible,
   0.2 read as loud, but only while a second drawn-line system was competing
   with it. With the rules alone, 0.15 is where the draw is legible and the
   dividers still don't take over.
3. **Rules draw where the reader can watch them.** `DrawnRule` observes with a
   negative bottom margin (`-240px`), starting its 0.8s draw at roughly
   three-quarters of a laptop viewport rather than at the bottom edge where it
   would complete unseen. Rows and cards keep their established, independent
   observer margins: structural rules and content do not need to land in
   lockstep, and those values must not be “tidied” into one shared constant.
   The `240px` lead is deliberately `px`, not `%`: percentage root margins
   resolve against the root's width, which is meaningless for a vertical lead.
   A rule within that lead distance of the end of the document cannot ever
   enter the observer band at maximum scroll. `DrawnRule` detects that rare
   case on mount and resize, then renders it immediately rather than leaving a
   missing separator. Do not add a `ResizeObserver` per rule; static image
   imports reserve their aspect ratios, and the window resize pass is enough.
   On `/builds`, the opening rule and per-project rules alone break out through
   the page padding to match the full-bleed experience dividers; never put
   those negative margins on `ProjectCard` itself because its grid's image edge
   is aligned to the page centre stop.
4. **Intricate, not flashy.** `WaveField` is the benchmark: a great deal of
   coordination underneath, deliberately quiet on the surface. The spectacle
   comes from how many parts move in agreement, never from brightness.

**No pinned scroll sequences.** There were two — a `WorkCycle` "Selected work"
section and an `ExperienceCycle` that held the history on screen while the roles
cycled. Both are gone. Pinning fights the wave canvas for the same scroll and,
more simply, it made the page feel like it was jumping around: the reader scrolls
and the section refuses to move, which reads as a broken page rather than as an
effect, and no amount of correct measurement fixes that impression. `/`'s
Experience section is an ordinary scrolling section (`ExperienceList`), and
that is the right answer. Scroll may _affect_ motion — `GridIndex` and the hero
accent lines already do — but it must never take the wheel.

Each surface expresses its own reveal according to what its content actually is,
rather than repeating one entrance: on `/builds` the rule LEADS and the row's
content follows in its wake (`beats(0.15)` behind); on `/lens` the contact sheet
DEVELOPS via a `clip-path` wipe travelling in reading order with a slight scale
settle, because a contact sheet develops; on `/music` the accent moves from a
playing row's rule down into the transport's hairline, which is visually the
same line; on `/reach` a focused field's underline draws from the caret side and
retracts the same way; on `/` the history builds as a spine, the date column
leading its prose. Adding a generic fade-and-rise to a new section is the one
thing that would cheapen all of it.

`DrawnRule` takes `className` for layout and **`ruleClassName` for anything that
paints the line** (a state colour like `!bg-accent`). They are separate because
with `accent` the wrapper is not the line, so a `bg-*` in `className` would tint
the box behind the rule and silently do nothing.

Two traps worth keeping in mind, both measured and fixed rather than theorised:
a scroll-triggered reveal needs `viewport={{ once: true, margin: "100000px 0px
-6% 0px" }}` — the huge top margin makes "the reader already scrolled past this"
count as seen, without which skipped rows stay at `opacity: 0` permanently, and
a bottom band larger than about `-6%` leaves rules at the document's end that
can never fire. And a transform that travels outside its container still creates
scrollable overflow: the accent segment needed `overflow-hidden` on its wrapper
or every struck page gained ~250px of horizontal scroll.

**Experience data ordering** — most recent first in `experience.ts`. Stripe
(incoming, Jun-Aug 2027, South San Francisco) leads with no summary or bullets, since
none exist yet; the row is date, location, logo, company and title. The hero
card's "Incoming" field names it. The root
metadata and JSON-LD still name Lindy, the current role, not `experiences[0]`.

`LogoSpin` fills the date column's blank space (`lg` and up only) with the
company mark as a small halftone canvas, a third place halftone is allowed
alongside `WaveField`/`CursorGlow`/the loader, by explicit request. It samples a
coverage mask (image alpha)
on a 4px cell (`HALFTONE_CELL / 2`) and spins it on Y at a constant
`SPIN_RAD_PER_MS`, one revolution in ~15s. Extrusion is 12 layers over 14px,
nearest layer to the viewer wins each cell (order flips past 90deg), face dots
in `fg` and sides in accent. Brightness falls off to the lower right so the Bayer
gate dithers. The back is deliberately NOT mirrored (`|cos|`): a mirrored
"stripe" reads as a bug. It runs only while in view and draws one static frame
under reduced motion. Scroll-driven rotation was tried and rejected. Logos:
Stripe wordmark SVG (wikimedia, because simple-icons' Stripe is only the S
glyph), Hack4Impact's `logomark.svg`, Lindy's own face-and-wordmark lockup SVG (the avatar tile, the face alone and a cropped wordmark all read worse), CodeBox's favicon PNG.

`ExperienceList` renders every entry in full, in the `ProjectBlurb` shape from
`/builds`: a `summary` line in `text-fg`, `details` bullets in `text-dim`, and
an optional `impact` line in `text-accent-text` with a `TrendingUp` icon. The
impact line must be a real outcome from the résumé, never invented; omit it
when there is none (Hack4Impact). Lynbrook DevX and the freelance entry were
cut, which is why the old compact accordion is gone. An entry with a promotion
at one employer (CodeBox) sets `previously`; the role line reads "Title,
previously X" and the date column carries the whole span, so no date repeats.
Per-role dates were tried (stacked in the date column, then inline) and read
as misaligned or duplicated.
Keep the résumé (`public/resume.pdf`) and this file in step.

## Implementation Notes

This section is where the reasoning that used to live in code comments went
when the comments were deleted. Same rule as everywhere else in this file:
every number here was read from the source, not estimated.

### Shell, routing, and the music transport

- The music player is owned by each music page (`MusicPlayerProvider` takes the page's `tracks` queue), not
  `AppShell` — `MusicPlayerProvider` mounts only on `/music`, so audio state,
  the `<audio>` element, and the transport UI do not exist on any other
  route. `AppShell` and `Footer` carry no transport-clearance logic; `Footer`
  takes no props. This replaced an earlier design where the transport was a
  global, `document.body`-portaled, `position: fixed` bar that survived
  navigation — that required routing around `template.tsx`'s per-route
  `clip-path` transition (which clips fixed descendants) and a
  `TRANSPORT_CLEARANCE`-driven `Footer` prop to reserve its footprint on
  every page. Scoping the provider to `/music` removed the need for both:
  leaving the route unmounts the provider, which synchronously pauses,
  clears, and unloads the `<audio>` element and tears down the Web Audio
  graph (`useAudioAnalyser`'s own unmount effect closes the `AudioContext`)
  before any other route can render.
- `AppShell`'s nav `direction` (`1` forward / `-1` back / `0` initial or
  same-route, through `navItems`) is computed synchronously during render,
  not in an effect, so it is already in context by the time the incoming
  route's `template.tsx` reads its `initial` clip position. The tracking ref
  advances in a _following_ `useEffect` — this render reads the OLD ref
  value, and the effect sets it for the NEXT navigation.

### The intro gate

- `loader-gate.ts` + `app/layout.tsx` + `globals.css`: the skip decision runs
  as a synchronous `<script>` in `<head>`, not a `useEffect`, because every
  route is statically prerendered and `LoadingScreen` ships inside that HTML
  as an opaque `fixed inset-0 z-[9999]` layer — the browser paints it before
  any JS runs, so an effect-based decision leaves a returning visitor
  watching the loader until hydration finishes. `LOADER_GATE_SCRIPT` reads
  the `lastVisitTimestamp` key from `localStorage` (wrapped in `try/catch`:
  Safari private mode throws on access rather than returning `null`) and, if
  within `LOADER_INTERVAL_MS` (24h), sets `data-loader-seen="1"` on `<html>`.
  `globals.css` keys `html[data-loader-seen="1"] [data-loader] { display:
none; }` off that attribute — `display`, not `opacity`, because the layer
  must also stop swallowing the first click during hydration. The visit is
  stamped seen by `stampLoaderSeen()` when the intro actually _finishes_, not
  when it starts, so closing the tab mid-animation does not suppress it for
  a day.
- `suppressHydrationWarning` on `<html>` in `app/layout.tsx` is required, and
  scoped to exactly that element: the gate script sets `data-loader-seen`
  before React hydrates, so server and client legitimately disagree about
  that one attribute. Moving the flag to `<body>` or a wrapper stops it
  covering the attribute that actually differs.

### Audio

- `useAudioAnalyser`'s `ensureAnalyser()` must be called synchronously
  inside the real click handler that starts playback, before `audio.play()`
  — never from an effect reacting to state, which runs several hops (state
  update, re-render, commit) removed from the gesture and can leave the
  `AudioContext` suspended, silently muting playback once output is routed
  through it. It is safe to call on every play attempt because
  `createMediaElementSource` can only be called once ever per `<audio>`
  element; the context and node are created once and reused.
- `bars` — the five-band levels driving `BeatField` in `MusicFinder` — rest at a visible `0.12` per bar while idle, so the
  meter reads as a shape rather than a gap, and collapses back to that rest
  value the instant playback stops or reduced motion is active.
- The seek bar commits one seek on pointer release; during a drag it only moves
  the thumb and clock (`scrub` state in `QuickLook`). Seeking on every `input`
  event fired a seek per pixel of mouse jitter, and each one was audible as a
  stutter ("dun dun") before the track settled.
- `toggleTrack` branches on `playbackState`, not `audio.paused`: while a
  track is `loading`, `play()` has already fired but `audio.paused` can
  still read `true` until the browser actually produces frames. Branching on
  it made a button showing "Pause" fall into the play branch and restart the
  same load instead of cancelling it.
- `formatTime` (`format.ts`) returns `--:--` for any value `<= 0`, correct
  for an unknown duration and wrong for a playhead at rest. `FolderStack`
  special-cases `currentTime > 0 ? formatTime(currentTime) : "0:00"` for the
  elapsed label so a track sitting at the start reads `0:00`, not `--:--`.

- `useMediaSession` (`MusicPlayerProvider` calls it) publishes the active beat to the OS: title, "Snehil Kakani", the 192/512 site icons as artwork, a position scrubber, and play/pause/previous/next/seek handlers that reuse `toggleTrack`/`skip`. Closing the card clears metadata and handlers so the lock-screen widget disappears. Verified in Chromium by capturing the registered handlers and calling them; not tested on a real iPhone, where routing the element through the `AudioContext` may let iOS suspend playback on lock.

### Terrain

- `TerrainField` (`app/lib/components/lab/`) is one canvas of dots on the
  shared `HALFTONE_CELL` grid acting as a heightfield: three warped sines,
  ridged and squared, drive dot size, alpha and a small upward offset (the
  depth read). A rumble (radial ripple, canvas shake, per-dot jitter) pulls the
  heights to a rasterised mask, drawn in accent, then dissolves back. Dots are
  batched into 6 size/alpha levels per colour, one `Path2D` each, so a frame is
  12 fills. 20k dots at 1440x900 held 60fps in headless Chromium. It sizes
  from its own `clientWidth/Height` and does nothing at zero size (the
  `data-loader-seen` gate hides the loader with `display: none`).
- Three mask sources: the default cycles terminal, sliders, binary, aperture;
  `text` rasterises a string in Clash Display Bold (read from the
  `--font-clash-display` custom property); `slots` places all four icons at
  offsets from the centre in units of canvas height and renders one still
  frame (meta image).
  `offset` skips into the cycle and `introS` sets the radial reveal time.
- The loader is its own component, `loader/TerrainStage`, not `TerrainField`
  (which stays as the `/terrain` screensaver). It is a halftone shading of a
  perspective landscape on the fixed 8px `HALFTONE_CELL` grid: each cell below
  the horizon (10% down) inverse-projects its own screen position to a world
  point, samples the ridged heightfield there (travelling toward the camera by
  offsetting `z` with time), and draws a dot whose size and alpha come from
  height and fog, lifted by height so the ridges read as relief. It fills the
  whole viewport; the earlier world-spaced-row version left most of it empty
  and read as flat. The icons are not separate particles: lit cells of the
  four icon masks are cells of the same grid. They resolve through the 4x4
  Bayer matrix as a radial ring crosses the screen from the centre (ring
  brightens the terrain, the 3x3-max halo of the masks clears 30% of it
  behind them), neutral to accent. Heights are five sines (a high-frequency octave and a slow broad swell that gives the far ridges depth), and each dot is lit by the slope toward a side
  light so crests catch brightness. Once formed, the icon dots shimmer: a diagonal sine sweep (`t * 2.4`) gated by the Bayer matrix shrinks and dims a changing subset of cells by up to 30%, so the icons breathe like the wave field instead of standing still. Exit (`EXIT_MS` 1100, the overlay fades from 25% on so the page rises through the melt) drops dots out in a
  per-cell noise order as the heights flatten and the overlay fades; a radial
  exit read as a film wipe and was rejected.
  `COMPLETE_MS` is 2600. Rejected: a rumbling single icon, a flat field with
  icons fading in, and flying particles borrowed from sparse perspective rows
  (disconnected from the terrain, a thud on form).
  `OrbitStage`, `DitherReveal` (still imported by `OrbitStage`) and
  `LoaderMatrix` are not mounted by the loader but kept for the render pages
  and in case the old loader is wanted back.
- `/terrain/meta` and `/terrain/linkedin` (`TerrainPoster`, `TerrainBanner`) keep the
  site's `WaveField` (`intensity` 1.7) as the background and draw only the four
  icons from `TerrainField` (`slots` skips non-icon cells), left of where the
  loader matrix sits and smaller than the first poster.
- It is the 404 (`app/not-found.tsx`): `text="404"` in a bounded canvas beside
  the copy, not a background, because a full-bleed terrain would be a second
  ambient layer over `WaveField`.
- `/terrain` (all icons, full viewport) and `/terrain/meta` (1200x630 poster:
  name left, 2x2 icon slots where `LoaderMatrix` sits) are unlinked, `noindex`,
  `robots.ts`-disallowed and bypass `AppShell` (`startsWith("/terrain")`).

### Gallery and lightbox

- `Lightbox` preloads neighbours by rendering them hidden through the same
  `next/image` props the visible image uses (`loading="eager"` — the default
  is lazy, and a zero-opacity offscreen image is never fetched), not by
  warming the raw file URL. `next/image` actually requests
  `/_next/image?url=%2Fphotos%2Ffoo.jpg&w=...&q=75`; warming
  `/photos/foo.jpg` downloads the untouched original — up to 4.6MB in this
  gallery — competing for bandwidth with the image actually being displayed,
  and warms a URL the lightbox never requests.
- `Lightbox` uses a manual dual-layer crossfade (old frame stays opaque
  underneath, new frame mounts and fades in over it, old layer is dropped)
  instead of a nested `AnimatePresence`, because a nested `AnimatePresence`
  previously stalled the _outer_ dialog's own exit — its `onExitComplete`
  never fired.
- `Lightbox` sizes its drag frame with `lightboxSizesFor()` plus the active
  photo's intrinsic aspect ratio. Do not independently pin its height: when
  `88vw` bound the width on mobile while the height stayed at `76vh`, the
  resulting letterbox area sat above the backdrop and swallowed outside-image
  taps. Every retained crossfade layer fills that same frame with
  `object-contain`, so a prior photo with a different aspect ratio cannot
  overflow the active frame and recreate the dead zone during navigation.
- `Lightbox` implements its own Tab focus trap because it is a portal-less
  overlay stacked on top of the page; without it, Tab walks straight into
  the page content behind the dialog.
- `getPhotoDims` (`photo-dims.ts`) throws at render on a missing entry
  rather than handing `next/image` a fallback size, which would reintroduce
  layout shift or a distorted aspect ratio for that cell. Regenerate
  `photo-dims.generated.ts` with `npm run gen:dims` after adding or removing
  photos.
- `JustifiedGrid` seeds its width synchronously via
  `el.getBoundingClientRect().width` before installing its
  `ResizeObserver`, because the observer only guarantees a callback when it
  has an observation to report — mounted inside a route already at final
  size (as `template.tsx`'s transition layer does), the first callback never
  arrives, width stays `0`, and the grid packs zero rows.
- `GalleryCell` has no viewfinder corner ticks: they were previously driven
  from React state, and the browser restoring focus to the cell's button
  when the lightbox closed fired `onFocus` and left the corner marks stuck
  on with the pointer nowhere near it. The EXIF readout stays independent of
  interaction state, so there is no hover/focus UI left to get stuck.
- `Lightbox` drag commit reads velocity from a short rolling history of the
  last few pointer samples, not total distance over total gesture time —
  that is what lets a slow long drag fail to commit while a fast short flick
  commits. Release velocity feeds `project(velocity)` (see Durations vs.
  springs above) to decide the projected rest position.

### Forms

- `ContactForm` posts JSON (`name`, `email`, `message`) directly to Formspree at
  `https://formspree.io/f/xyylnqbg` using `mode: "no-cors"`. That makes a
  successful delivery resolve as an opaque response whose status cannot be read,
  so any fulfilled `fetch` is the success criterion; only a rejected request
  leaves the form open with a retry error. On success, the form clears its
  fields and replaces itself with the confirmation state; `Send another`
  restores the empty form and returns focus to the name field.
- Field validation runs on submit, and on blur of a field the visitor
  actually filled in — never per keystroke, which is nagging, and never on
  blur of a field left empty (that is the submit gate's job, not a reason to
  nag someone who hasn't reached it yet). Any edit clears that field's error
  immediately via `clearError`.

### Accessibility mechanics

- Two hit-slop extenders use an absolutely-positioned, contentful
  `::before` to grow the tap target without resizing the visible element or
  shifting the row: `Footer`'s icon+label links use `before:-inset-2` (8px a
  side) on a `gap-5` (20px) floor, leaving 4px of clearance between adjacent
  hit areas; `ProjectMeta`'s `ICON_LINK_CLASS` uses `before:-inset-x-1.5`
  (6px a side, lifting a 19px-wide icon to a 31px target; 4px sides measured
  23px wide, under the WCAG 2.5.8 24×24 floor) on a `gap-3.5` (14px) floor,
  leaving 2px of clearance. Both
  use opacity, not a transform, as the press signal — a transform would
  scale the `::before` extender along with the element and shrink the
  target at the exact moment a thumb is pressing it.
- `RoleCycle` exposes the full, comma-joined role list once, statically, in
  an `sr-only` span, and never `aria-live` (which would re-announce it every
  `HOLD_MS`). Two earlier approaches failed: a single `aria-live="off"` node
  holding the churning glyphs stopped the churn being _announced_ but still
  left mid-decode glyphs as the text a reader landed on; exposing only
  `ROLES[index]` fixed that but lost the cycle itself — the site's central
  "range" claim.
- `ManifestoHeading` keeps the heading's real text in the DOM as an
  `sr-only` span rather than an `aria-label` over `&nbsp;`, because
  assistive tech takes an `h1`'s accessible name from its content, not an
  attribute alone.
- `useScrambleText`'s glyph set (`0123456789#%&*+=~<>/|`) is deliberately
  letter-free. An earlier 65%-alphabetic set (`A-Z0-9#%&*`) made a
  mid-decode word read as the same word MISSPELLED rather than assembling —
  caught in the wild as `Full-Stack Developer` rendering mid-decode as
  "Full-Stack Develoler" and the Experience heading as "V488rMC56L" — which
  reads as a typo on a page whose whole job is credibility. Its
  `decodedRef` is keyed to the decoded TEXT, not a boolean: a caller that
  holds `active` true while swapping `text` (a cycling label, not a
  one-shot reveal) got its first decode and then silently displayed the
  stale string forever against a bare "has started" flag.

### Motion details beyond the general rule

- `FolderStack` entrances are the standard fade-up on each row's own `whileInView`; the old capped stagger is gone with the long list.
- `ExperienceList` rows keep their own `-6%` bottom `viewport` margin and
  deliberately do NOT match `DrawnRule`'s `240px` `DRAW_LEAD` — matching
  them would couple a structural rule to a content reveal just to force
  lockstep. The huge top margin (`100000px 0px -6% 0px`) fixes a measured
  bug: 10 skill chips invisible on desktop and 15 on mobile after jumping to
  the foot of the page.
- `ExperienceList` rows stagger in exactly two steps — the date column,
  then the company-plus-bullets column as one unit `beats(0.1)` behind it —
  not three; a third step (splitting heading from bullets) reads as a
  cascade rather than "when, then what".
- `DrawnRule`'s `DRAW_LEAD` is `240` (px, deliberately not `%`: a percentage
  root margin resolves against the root's _width_, meaningless for a
  vertical lead), tuned from two rejected values: `-6%` (~54px, too low to
  be watched) and a positive `72px` (started the draw below the fold, so it
  finished before the rule ever appeared). A rule within `DRAW_LEAD` of the
  end of the document is detected on mount and resize and rendered simply
  present rather than stuck at `scaleX: 0` forever — measured as six
  permanently undrawn separators at the foot of `/music` before the
  fallback existed. Deliberately not a `ResizeObserver` per rule: static
  image imports already reserve their aspect ratio, so a window resize pass
  is enough.
- `OrbitStage` shares one fixed `RELEASE_MS` (`1000`ms) window across every
  staggered release element: each gets a start delay and a correspondingly
  shorter duration so all reach full dissolve on the same frame. Its
  spin-in-place release dropped an old `x: -110, y: 160` translation that
  used to ride along with the spin — the assembly travelled to an offset
  with nothing at it, ending a centred composition by sliding into open
  page; it now turns and closes in place.
- `Sidebar`'s mobile nav right-aligns its five labels in the header's remaining
  space with a fixed 12px gap. Keeping the group compact preserves its rhythm
  without allowing it to collide with the Home mark at narrow widths.
- `Footer`'s icon+label row measures 341px and cannot fit inside the
  footer's 24px side padding until ~420px (45px past the document edge at
  320px). Below 420px the icons drop and the labels stay: the label names
  the destination, the icon is decoration, and decoration is what gives
  way. Label-only, the row is 193px.
- `fadeUp`'s entrance blur is the one non-compositor CSS property used
  anywhere outside the wave canvas, deliberately scoped to bounded,
  one-shot entrances and never to anything continuous or gesture-driven.
- `WaveField` and `CursorGlow` are halftone, not strokes. Both quantise to
  one shared 8px grid (`app/lib/halftone.ts`, `HALFTONE_CELL`), so their
  dots line up where they overlap, and both gate dot presence with the
  same 4x4 Bayer matrix (`bayer()`), which turns soft falloff into
  ordered dither rather than a smooth gradient. In `WaveField` the
  ambient field renders three passes (bloom, halo, core) into a 1/8-scale
  offscreen canvas and reads it back with `getImageData`; each cell
  becomes a dot sized by brightness. The crisp 1px filament
  stroke is deliberately gone from ambient (halo and core are drawn as dots): a solid line through the
  middle of the page read as a rule and competed with content. The
  `intensity` prop (meta images) only scales width and alpha. If the readback
  costs frames on weak hardware, raise
  `HALFTONE_CELL` before touching anything else.
- Halftone stops at the two canvases and the loader exit. A wider pass was
  tried and rejected: dotted `RouteSignal` traces, a dot-textured loader,
  dotted hero grid lines, a dotted scroll rail and dot-column `BeatBars` all
  read worse than the original solid strokes. Decoration that merely swaps
  lines for dots is the failure; use dithering where it does a job.
- `DitherReveal` is the loader's intro and exit, and the stage is part of the
  exit, not a separate fade. Exit: `LoadingScreen` owns a `front` motion value
  (sweep progress); `DitherReveal` writes it each frame and `OrbitStage` reads
  it into a CSS `mask-image` radial gradient whose inner/outer radii are the
  dither's own fully-cleared and not-yet-touched radii (`(p - 0.2)/0.8` and
  `p/0.8` of the half-diagonal, from `SWEEP_RADIAL`). So the tiles, lines and
  frame are eaten by the same front that reveals the page, from the diamond
  outward, with no collapse, no separate fade and no handoff. Collapsing into
  the diamond (dead beat on an empty frame) and hold-then-fade both read as
  awkward. The stage group spins on exit (-140deg, scale 0.8). Intro: no screen-level dither (a full-screen one, then a stage-sized
  one above the stage, both read as an effect pasted over the loader) and no
  per-tile dither (it read as bubbling into the boxes), and a stepped ease on
  tile travel read as lag. The intro instead treats the geometry the way
  `WaveField` treats its curves: `HalftoneHalo` (one canvas inside the
  rotating stage group) measures each cell's distance to the lines, frame and
  tile outlines, turns it into a falloff, Bayer-thresholds it and draws
  accent dots of proportional radius, rippling outward and revealed from the
  centre at 0.36px/ms. Crisp strokes stay; the halo is their bloom.
  `DitherReveal` returns early when its canvas has zero size (the
  `data-loader-seen` gate hides the loader with `display: none`, and
  `createImageData(0, 0)` throws).
  Exit tuning: `SWEEP_RADIAL` 0.8, `ACCENT` alpha 0.25, `BAND` 0.03,
  `RELEASE_MS` 800. Quieting it to 0.9 / 0.1 / 0.02 made the hand-off from
  the spin to the page read as a film cutaway, so it was reverted. The halo
  is kept quiet: dots at 0.22 of a cell, 0.6 alpha, 11px falloff. Canvas
  is an opaque bg layer, one pixel per half `HALFTONE_CELL` (4px: 8px read as
  chunky blue confetti). It replaces the overlay's opacity fade, so the
  overlay's `exit` holds at opacity 1 for `EXIT_MS` and `bg-bg` is dropped on
  completion.
- Hero card corners (`ViewfinderFrame`) are 22px halftone clusters, not L
  ticks: a 4x4 grid of accent dots whose radius falls off diagonally from the
  corner, mirrored per corner.
- `WaveField` stays fully halftone (a solid-core hybrid and hero-line fades
  were tried and rejected). Prominence comes from dot size, not from lines:
  `DOT_MAX` 0.34 of a cell, `CORE_DOT_GAIN` 2.5, `DITHER_DEPTH` 0.44, fills
  0.38 / 0.21 alpha.

### Metadata and data ordering

- `routeMetadata()` (`app/lib/metadata.ts`) exists because a child
  segment's `metadata.openGraph` / `metadata.twitter` _replace_ the
  parent's object outright rather than merging field by field — a route
  setting only `openGraph: { title, description }` silently drops
  `og:site_name` / `og:locale` / `og:type`, and one setting only
  `twitter: { title }` downgrades `twitter:card` from
  `summary_large_image` to `summary`. Verified against the running dev
  server, not assumed.
- **That replacement also kills the image**, and this one is invisible
  until you check a real unfurl: the root `app/opengraph-image.png` /
  `app/twitter-image.png` file convention only auto-injects into the
  segment that has no descendant declaring `openGraph`. Once a child
  layout calls `routeMetadata()`, its own `openGraph` object wins and the
  inherited image is gone — `/builds`, `/music`, `/lens` and `/reach` each
  emitted zero `og:image` and zero `twitter:image` tags, so every shared
  link except the homepage unfurled with no preview. `routeMetadata()`
  therefore carries `images` explicitly (`OPENGRAPH_IMAGE` /
  `TWITTER_IMAGE`), pointing at the unhashed `/opengraph-image.png` and
  `/twitter-image.png` public URLs, which `metadataBase` resolves to
  absolute. Never add a route layout that sets `openGraph` by hand instead
  of going through the helper.
- Image `alt` cannot be attached to a file-convention image through the
  `metadata` export — declaring `openGraph.images` in `app/layout.tsx` is
  silently overridden by the co-located PNG. The alt text lives in
  `app/opengraph-image.alt.txt` and `app/twitter-image.alt.txt`, which is
  the only mechanism that emits `og:image:alt` for the root segment.
- Every route description is grounded in a data module and must be kept in
  step with it: `/builds` names the projects and the Innovation Quest 2nd
  place from `projects.ts`; `/lens` names the real shoot locations from
  `photos.ts`; `/music` deliberately carries no beat count, because the
  library grows and a hardcoded number goes stale; `/reach`'s "freelance
  web work" line is grounded in the live Freelance Website Developer entry
  (Jun 2021–Present) in `experience.ts`; the root title/description are
  grounded in the Lindy entry in `experience.ts` (the current role).
- Route descriptions are capped at ~160 characters, because that is where
  Google truncates the SERP snippet. `/builds` was 203 and `/music` 168;
  both were trimmed. `/music` also claimed the catalog was "filterable by
  category" — there is no filter control anywhere in
  `app/lib/components/music/`, so that was a description advertising a
  feature the page does not have. Check the component before describing
  behavior in metadata.
- `app/robots.ts` and `app/sitemap.ts` are the crawl layer; both were
  absent (`/robots.txt` and `/sitemap.xml` returned 404). The sitemap is
  derived from `navItems`, so it lists exactly the five real routes and
  cannot silently gain `/meta-image` or `/linkedin-banner` — those two are
  internal render surfaces, `noindex, nofollow`, and additionally
  `Disallow`ed in `robots.ts`.
  The two pages render the same halftone `WaveField` as the site, with
  `intensity={1.7}` (width and alpha multiplier, default 1) so the dots hold up
  as a still image. The old solid-stroke `poster` variant was removed: it
  rendered the pre-halftone look. They keep the static icon grid, not the
  current loader stage.
  Loader tiles (`OrbitStage`, `LoaderMatrix`) share `.glass-tile` in `globals.css`:
  hairline border, flat 4.5% fill, 8px blur. A gradient sheen with inset
  top/bottom highlights was tried and read as slick; it stays flat and matte. It carries `data-material`, so reduced-transparency and
  high-contrast fall back to opaque through the existing override.
- The JSON-LD `Person`/`WebSite` graph in `app/layout.tsx` is constrained
  to facts already in the repo: title and employer from `experience.ts`'s
  most recent entry, links from `nav.ts`'s `socialLinks`. It says
  `affiliation`, not `alumniOf`, for Cal Poly — he is enrolled, not
  graduated — and `jobTitle: "Software Engineer Intern"`, matching the
  real entry rather than the shorter role label the hero cycles.
- `/music` shows `catalog` (eleven beats, picked by name; any beat left out of `CATALOG` stays in the file unshown). `CATALOG`'s name order is the running order: no two adjacent categories, all five in the first five, `Ascension` first. The page mimics a Finder window (`MusicFinder`), full width with no side borders: 72px rows of index, glyph, body-size title, a real-audio peak waveform (`Waveform`, peaks from `npm run gen:peaks` into `beat-peaks.ts`; regenerate when beats change) that fills as the track plays, and meta-size length. Style, tempo and the other facts live only on the Quick Look card. `BeatGlyph` is a static halftone icon: an abstract field: a domain-warped blend of a linear and a radial sine wave inside a soft, seeded squircle envelope (every parameter comes from the seed; `catalog` seeds by index unless the beat sets one), Bayer-gated, fg where bright and accent where dim, drawn once. Spinning solids, flat stock-style silhouettes and hard geometric patterns (rings, checkers, rays) were tried and rejected. Beat names are `UPPER_SNAKE.WAV`, kept as `.WAV` on purpose though the files are MP3s. `/music?beat=looking_forward` (`beatSlug`: the name minus `.WAV`, lowercased) opens that beat's card paused and scrolls its row to a quarter of the viewport; it cannot autoplay, because browsers block audio without a gesture and `playTrack(index, false)` is the load-without-play path. `MusicFinder` keeps the URL in step with the selection through `history.replaceState`, and the card's link button copies that URL. Below `sm` the row index is hidden so the longest name fits down to 360px. Selecting a row plays it, turns it accent blue and opens `QuickLook`, a 46rem card that springs out of the row with a header row (close, name, copy link), a big clock, and one control row under it: prev, a solid `bg-fg` play block and next on the left, `134 BPM` right-aligned (number in `fg`, unit in `dim`). Play and pause are filled glyphs; the other icons are 2.25 stroke. There is no transport bar; the seek bar is a 6px accent line flush along the card's bottom edge (its hit area is the whole 40-48px strip under the buttons, and the line thickens on hover). A track that ends pauses at its end; it never advances to the next beat. Style and length are not repeated on the card: the length sits in the transport and style is in the row's aria-label. Its clock is frozen during the exit so closing never flashes 0:00. The old tiny `BeatBars` meter is deleted. Tried and replaced: index cards, category dividers, tabbed folders, a column header and status bar.
- `RoleCycle`'s `ROLES` order is load-bearing: index 0 is what
  reduced-motion visitors see permanently and what a recruiter reads first,
  so an engineering title leads (`"Software Engineer"`); the rest are
  interleaved so no two non-engineering roles sit adjacent.
- Regenerate `photo-dims.generated.ts` with `npm run gen:dims`
  (`scripts/gen-photo-dims.mjs`) after adding or removing photos.
- `app/lib/nav.ts`'s `NavItem.end` marks the one route (`/`) that needs
  exact-match active state; every other route matches by prefix.

NEVER run npm run build unless explicitly asked for.
