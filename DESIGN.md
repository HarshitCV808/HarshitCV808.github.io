---
name: Room 404
description: Every missing page is the same dream, a hotel corridor at night in 1-bit dither, and the real site is the bone-paper morning you wake into.
colors:
  ink: "#12090c"
  bone: "#f1e6d6"
  bone-dim: "#cbbda9"
  umber: "#4d3a33"
  recording-red: "#ff5c61"
  oxide-red: "#b3262b"
  phosphor: "#9dff7a"
  eyelid: "#000000"
  phosphor-lit: "#c4ffad"
  plaque-lit: "#fff7ea"
  room-405: "#2f6b1f"
  rule-night: "rgb(241 230 214 / 0.22)"
  rule-day: "rgb(18 9 12 / 0.18)"
typography:
  display:
    fontFamily: "IM Fell English, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.4rem, 4.4vw, 4.2rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  display-day:
    fontFamily: "IM Fell English, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.6rem, 6vw, 4.6rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "IM Fell English, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.6rem, 3vw, 2.2rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  title:
    fontFamily: "IM Fell English, Iowan Old Style, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  numeral:
    fontFamily: "IM Fell English, Iowan Old Style, Georgia, serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "lnum"
  mark:
    fontFamily: "IM Fell English, Iowan Old Style, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  lead:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.1rem, 1.4vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.55
  small:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.2
  plaque-label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.1
  sign:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.06em"
rounded:
  plaque: "2px"
  control: "3px"
  panel: "4px"
spacing:
  gap: "12px"
  edge: "clamp(16px, 5vw, 72px)"
  hud-inset: "clamp(12px, 3vw, 48px)"
  panel: "clamp(18px, 2.2vw, 28px)"
  section: "clamp(56px, 10vh, 112px)"
  measure: "64ch"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.7em 1.15em"
    height: "46px"
  button-hover:
    backgroundColor: "rgb(241 230 214 / 0.1)"
  button-solid:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.7em 1.15em"
    height: "46px"
  button-solid-hover:
    backgroundColor: "{colors.bone-dim}"
  button-go:
    backgroundColor: "{colors.phosphor}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.7em 1.15em"
    height: "46px"
  button-go-hover:
    backgroundColor: "#c4ffad"
  button-day:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.7em 1.15em"
    height: "46px"
  button-day-hover:
    backgroundColor: "rgb(18 9 12 / 0.07)"
  button-solid-day:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bone}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.7em 1.15em"
    height: "46px"
  button-solid-day-hover:
    backgroundColor: "{colors.umber}"
  plaque:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.ink}"
    typography: "{typography.plaque-label}"
    rounded: "{rounded.plaque}"
    padding: "6px 12px"
    size: "46px"
  plaque-hover:
    backgroundColor: "#fff7ea"
  plaque-real:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bone-dim}"
    rounded: "{rounded.plaque}"
    padding: "6px 12px"
  exit-sign:
    backgroundColor: "{colors.phosphor}"
    textColor: "{colors.ink}"
    typography: "{typography.sign}"
    rounded: "{rounded.plaque}"
    padding: "4px 14px"
    height: "46px"
    width: "52px"
  panel:
    backgroundColor: "rgb(18 9 12 / 0.94)"
    textColor: "{colors.bone}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel}"
  select:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 0.75rem"
    height: "46px"
  address-chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 0.9rem"
    height: "44px"
  cord-label:
    backgroundColor: "rgb(18 9 12 / 0.92)"
    textColor: "{colors.phosphor}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.35em 0.6em"
---

# Design System: Room 404

## Overview

**Creative North Star: "The Hotel You Are Dreaming"**

Two worlds share one system. The night is the 404: a real photograph of a hotel corridor rendered as a 1-bit dither in blackout ink and bone, with corridor objects pinned to its real doors: bone door plaques turned toward the vanishing point, a phosphor exit sign, a light cord that drops from the ceiling when you turn lucid. The day is every real page: bone paper, ink type, hairline rules, a full-colour morning photograph. You only reach the day by waking up, so the day is the night's palette inverted, with its two warning colours put away.

The system is quiet and legible before it is strange. Every strange thing sits on top of an ink panel or a bone plaque that says, in plain hyperlegible type, what broke and how to leave. Density is low: one card, five plaques, one sign, two tools. Motion is slow drift and physical transitions (walking through a door, eyelids closing and opening), never flicker. The direction contract refuses the category default of a glitching red 404 over static and the giant-number hero; door numbers stay plaque-sized.

The contract called the plaques brass and the door numbers recording red. The build made them bone enamel cards with oxide-red numerals, because #ff5c61 fails on bone; the build is the record.

**Key Characteristics:**
- A 1-bit Bayer dither of a real photo in exactly two tones (ink and bone) is the night's only ground.
- Colour lives only on objects pinned to that ground, and each colour has one meaning.
- IM Fell English for what would be printed in an old hotel (headings, door plates, guests' notes in italic); Special Elite for everything the night porter types or says; Atkinson Hyperlegible Next for every instruction. IM Fell has one weight: never fake-bold it.
- Squared corners everywhere (2-4px), thin 1.5px strokes, 44-46px targets.
- Shadows exist only on objects hanging in the night corridor; day paper is flat.

## Colors

A blackout cabinet and its station lettering, with one recording-red for trouble and one tuning-phosphor for the way back.

### Primary
- **Tuning Phosphor** (`phosphor`): the way out, and nothing else. The exit sign, the Wake up and I know I'm dreaming buttons, the real-page plaque's ring and title, the hint link, the pull cord's knob and label, the night focus ring, the secret-found line. 15.9:1 on ink. It never appears on bone, where it measures about 1:1.

### Secondary
- **Recording Red** (`recording-red`): trouble, on ink only. The missing address in the card (6.5:1), text selection on both worlds (ink text on red), the text caret, and one of the three star colours in the fall. 2.45:1 on bone, so it never sets text on paper.
- **Oxide Red** (`oxide-red`): red on bone (5.3:1). Door-plaque numerals, the home page's step numerals and recalled address, and the day focus ring.

### Neutral
- **Blackout Ink** (`ink`): the night ground, the dither's dark tone, panel fills (at 94%, 92% and 97% opacity), day body text, and the theme colour.
- **Station Bone** (`bone`): night text, the dither's light tone, plaque faces, the day page ground.
- **Dim Bone** (`bone-dim`): secondary text on ink (10.7:1): hints, tips, reality-check copy, the real-page plaque label; also the solid button's night hover.
- **Warm Umber** (`umber`): secondary text on bone (8.7:1): facts, footers, meta lines; also the solid button's day hover.
- **Night Rule / Day Rule** (`rule-night`, `rule-day`): 1px dividers and panel borders, 22% bone on ink and 18% ink on bone.
- **Eyelid Black** (`eyelid`): the two lid halves that close at the end of the dream and open on the morning. The only true black in the system.
- **Phosphor Lit** (`phosphor-lit`): the hover state of phosphor buttons only.
- **Plaque Lit** (`plaque-lit`): the hover state of a bone door plaque only.
- **Room 405 Green** (`room-405`): the numeral on the one secret door that appears from the fourth loop; it reads 6:1 on bone and is never used elsewhere.

### Named Rules
**The Trouble and the Way Out Rule.** Red marks what is wrong; phosphor marks the way out. Neither is ever decoration, and they never trade places. A secret door (Room 405) is the one numeral that is neither: deep green #2f6b1f on bone (5.25:1).

**The Two Reds Rule.** #ff5c61 is red on ink. Any red on bone paper is #b3262b. Check the ground before choosing the red.

**The One-Bit Rule.** The night ground is a real photograph dithered to two levels (Bayer pattern, 2px pixels) in exactly ink #12090c and bone #f1e6d6. No third tone, no colour in the texture, no gradient. Each loop through a door darkens it a step (contrast 1.15 down 0.03 per loop, brightness 0.24 down 0.03 per loop, capped at four loops).

## Typography

**Display Font:** IM Fell English (with Iowan Old Style, Georgia, serif), self-hosted woff2, 400 roman and italic. **Porter Font:** Special Elite (typewriter), 400.
**Body Font:** Atkinson Hyperlegible Next (with system-ui, -apple-system, Segoe UI, sans-serif), self-hosted variable woff2, weights 200-800
**Code:** ui-monospace, SF Mono, Menlo at 500, 0.92em, on a 7% ink wash; day prose only.

**Character:** A hotel's engraved signage against a typeface designed to be read by anyone, tired or half asleep. The serif names things; the sans tells you what to do.

### Hierarchy
- **Display** (600, clamp(2.4rem, 4.4vw, 4.2rem), 1.05): the night card's one line, "You're dreaming." / "Wake up." Drops to 2.3rem at 640px and 1.9rem when the reality check shares the screen. During the fall it crumbles into particles in the same face.
- **Display Day** (600, clamp(2.6rem, 6vw, 4.6rem), 1.05): day page titles. The home page's morning line runs larger (clamp(2.6rem, 5.2vw, 5rem), -0.03em, max 13ch).
- **Headline** (600, clamp(1.6rem, 3vw, 2.2rem), 1.05): day section heads; the home steps head runs to clamp(2rem, 4vw, 3.2rem); the reality-check head is 1.65rem.
- **Title** (600, 1.5rem, 1.05): step titles; 1.35rem for minor heads.
- **Numeral** (600, 30px scaled by the plaque's depth factor, 1, lining figures): door numbers. The home page's step counters use the same face at 3.4rem in oxide red. The reality-check plaque sets the address in it at clamp(1.4rem, 2.2vw, 1.9rem).
- **Mark** (700, 1.5rem, 1, -0.01em): the "Room 404" wordmark in the day header.
- **Body** (400, 1.0625rem, 1.55): everything else; day prose capped at 64ch.
- **Lead** (400, clamp(1.1rem, 1.4vw, 1.3rem)): the morning's opening sentence, max 40ch.
- **Small** (400, 0.95rem; 0.9rem for meta): tips, the status line, footers, note metadata.
- **Label** (700, 1rem, 1.2): buttons, day nav links, address chips, field labels (0.9rem).
- **Plaque Label** (700, 13px scaled, never below 12px, max 11ch): the word under a door number.
- **Sign** (800, 17px scaled, 0.06em, uppercase): the exit sign only.

Guest notes are set in Bodoni Moda 500 (1.5rem/1.25 preview, 1.35rem/1.3 in the list, smaller in the compact night drawer); they stay upright, because only the upright files ship and a synthesized italic would be fake.

### Named Rules
**The Engraved and the Spoken Rule.** Bodoni Moda only for things that would be engraved or printed: headings, door numbers, step numerals, the wordmark, a guest's own words. Every instruction, button, label, hint and status line is Atkinson Hyperlegible Next.

**The Exit Sign Shouts Alone Rule.** Uppercase with tracking belongs to the exit sign. Every other label is sentence case.

## Layout

**Night** is one fixed, unscrolling viewport (html and body overflow hidden). The dithered photo fills it with a cover fit, and the plaques and exit sign are positioned in the photo's own 0..1 coordinates, so they sit on the real doors at any size; each carries a depth factor (`--k`, from 0.62 up) that scales its padding, type and shadow, and side-wall plaques turn up to 32 degrees toward the vanishing point. The corridor mirrors on odd loops. The card and reality check live in a bottom-anchored HUD inset `hud-inset` from the edges with a 12px gap; empty HUD space passes pointer events through to the torch. Tools sit top-right at 12px. The notes drawer opens under them, max 25rem wide. At 640px and below the HUD becomes a full-width stack (10px inset, 8px gap, reality check above the card) capped at 64% of the height (76% with the check), and scrolls inside itself.

**Day** is a single left edge (`edge`) shared by header, content and footer, with text capped at the 64ch measure. Prose pages are one grid column with 1.1rem rhythm. The home page opens as a 5fr text / 6fr photo split filling the first screen; at 860px it stacks, photo first at 4:3. Sections are separated by a full-width 1px rule and `section` padding; the three steps run in three columns and stack at 860px.

**Targets** are 44px minimum (nav links, chips) and 46px for buttons, plaques, selects and the exit sign. Hover styling is gated behind `(hover: hover) and (pointer: fine)`.

## Elevation & Depth

Depth at night comes from the photograph's own one-point perspective, and from objects hung in it: plaques cast soft, wide drop shadows that scale with their distance, and the exit sign gives off a green glow. Panels do not float; they are near-opaque ink slabs with a hairline rule, so text never competes with the dither. The day is flat paper. It has no shadows at all; hairline rules and whitespace do the separating.

### Shadow Vocabulary
- **Hung plaque** (`box-shadow: 0 calc(6px * var(--k)) calc(18px * var(--k)) rgb(0 0 0 / 0.55)`): every door plaque, scaled by depth.
- **Real-page plaque** (`box-shadow: inset 0 0 0 1.5px #9dff7a, 0 8px 22px rgb(0 0 0 / 0.55)`): the one door that leads to a real page, ringed in phosphor.
- **Read-twice plaque** (`box-shadow: 0 8px 22px rgb(0 0 0 / 0.5)`): the address plaque inside the reality check.
- **Exit glow** (`box-shadow: 0 14px 40px rgb(157 255 122 / 0.28)`): the exit sign's light falling down the wall.

### Named Rules
**The Night Casts, the Day Lies Flat Rule.** Shadows belong to objects hanging in the dark corridor. Nothing on bone paper casts one.

## Shapes

Squared, hotel-hardware corners. Plaques, the exit sign, the read-twice plaque and the focus ring use a barely softened 2px corner (`plaque`); buttons, selects, chips, inline code and the cord label use 3px (`control`); panels and the notes drawer use 4px (`panel`). Strokes are 1.5px currentColor on buttons, 1.5px control-line colour on fields and chips (bone at 50% by night, 4.8:1; ink at 55% by day, 4.1:1), 1px rule colour on panels and dividers. There are no pills and no circles in the interface; the pull cord's knob is a 12 by 22 rounded rectangle.

## Components

### Buttons
Thin-ruled squared plates, quiet until they are the way out.
- **Shape:** 3px corners, 1.5px currentColor stroke, min 46px tall, padding 0.7em 1.15em, label type.
- **Outline (default):** transparent, text in the world's foreground. Hover lays a 10% bone wash at night, 7% ink wash by day.
- **Solid:** foreground-filled (bone at night, ink by day) for the safe primary action (Wake up at home, Get lost on purpose, Slip the note under the door). Hover drops to dim bone at night, umber by day.
- **Go:** phosphor fill, ink text, night only, for the action that ends the dream (Wake up, I know I'm dreaming). Hover lightens to #c4ffad.
- **Press:** scale 0.97 over 160ms on the ease-out curve. Disabled is 60% opacity with no press.
- **Focus:** 2px solid ring, 3px offset, 2px corner: phosphor at night, oxide red by day.
- **Tool variant:** the night's top-right toggles (Sound off/on with an inline speaker SVG, Notes under the door) sit on a 90% ink fill at 0.95rem. Pressed turns stroke and text phosphor; expanded flips to a bone fill with ink text.

### Door Plaque (signature)
A bone enamel card screwed to a corridor wall. Oxide-red numeral over a bold word taken from the visitor's own broken address, more scrambled each loop. Positioned in photo coordinates, scaled by depth, turned toward the vanishing point, with the hung-plaque shadow. Hover warms the face to #fff7ea; press scales to 0.96. The door that matches a real page inverts: ink face, phosphor ring and title, dim-bone "You were looking for" label. Room 405, the secret door, sets its numeral in deep green #2f6b1f. Plaques hide when the visitor turns lucid.

### Exit Sign (signature)
The photo's own exit sign made into the always-present home link: phosphor plate, ink uppercase "EXIT" at 800 with 0.06em tracking, 2px corners, exit glow. Pinned to the sign's position in the photo, min 52 by 46px. Its focus ring is bone, since a phosphor ring would vanish against it.

### Panels / Cards
- **Corner Style:** 4px.
- **Background:** ink at 94% (card and reality check), 97% (notes drawer).
- **Shadow Strategy:** none; see Elevation & Depth.
- **Border:** 1px night rule.
- **Internal Padding:** `panel` (18px at 640px and below), 0.95rem gap.
- The card is always present and always says the missing address (recording red, bold, breaks anywhere), the plain "(error 404)", and the way home. The reality check enters with a 12px rise and fade over 420ms and holds the read-twice plaque: a bone slab with the address in the display face that re-scrambles letter by letter (14 frames, 45ms apart) when read again.

### Inputs / Fields
- **Style:** the guest-note pickers are native selects, 46px tall, 1.5px rule-colour stroke, 3px corners, the world's ground as fill, body type at 1rem; bold 0.9rem labels above. Two columns, one below 420px.
- **Focus:** the global ring.
- **Disabled:** the submit button dims to 60%.
- The stroke is the control-line colour (`--control-line`), which clears 3:1 against its ground in both worlds; the lighter 18-22% rule colour is for dividers only.

### Navigation
Day header: Bodoni wordmark on the left, bold sans links on the right, both 44px tall, no underline at rest. Hover underlines; the current page keeps a 2px underline. Wraps under the wordmark on narrow screens. A skip link ("Skip to content" by day, "Skip to the way out" at night) appears at the top-left on focus in the inverse colours. Address chips on the home page are 44px outlined plates with the rule stroke, whose stroke darkens to the foreground on hover.

### Pull Cord (signature)
A KokonutUI pull cord recoloured for the corridor: 1.6px bone cord, phosphor knob, bone focus ring around the bead, and a phosphor-on-ink label plate with a phosphor stroke. The drawing is the picture; a visually hidden 56px button is the real keyboard and screen-reader control. It hangs 64px from the top, centred, scaled to 0.82 at 640px and below.

### Motion
- **Curves:** ease-out `cubic-bezier(0.23, 1, 0.32, 1)` for arrivals and presses; ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)` for departures and the closing lids.
- **Walking through a door:** the scene scales to 1.75 from the opened door with a 10px blur and 40% brightness over 520ms, then arrives from 0.92 scale, 6px blur, 50% brightness over 620ms. Plaques and the exit sign fade out in 150ms as you leave.
- **Torch:** the pointer burns a soft hole (150px radius, 260px when lucid, softness 0.7, 1.4s linger) through the corridor onto a dithered photo of an unmade bed.
- **Waking:** controls fade in 300ms, the veil burns away to 30% over 900ms, a star tunnel in bone, phosphor and red fades in over 700ms, the heading crumbles to particles, and black lids close over 380ms at 1.85s; home loads at 2.3s. On the morning, lids open over 650ms (1100ms after a real wake) and the photo pulls focus from a 14px blur and 1.04 scale over 1300ms.
- **Reduced motion:** every duration collapses to 0.01ms; no tunnel, particles or door zoom; lids shut instantly at night and are absent by day; the story and every message stay.

## Do's and Don'ts

### Do:
- **Do** render the night ground as a two-level Bayer dither (2px pixels) of a real photograph in ink #12090c and bone #f1e6d6 only.
- **Do** keep recording red (#ff5c61) for trouble on ink and oxide red (#b3262b) for any red on bone.
- **Do** keep phosphor (#9dff7a) for the way out: the exit sign, Wake up, the cord, the real-page plaque, the night focus ring.
- **Do** set every instruction, button and label in Atkinson Hyperlegible Next, and keep Bodoni Moda for headings, door numbers, numerals, the wordmark and guests' words.
- **Do** keep the plain explanation and the way home on an ink panel at 94% opacity over the night scene, at every stage.
- **Do** make every control at least 44px (46px for buttons, plaques and fields) and gate hover styles behind `(hover: hover) and (pointer: fine)`.
- **Do** press with scale 0.96-0.97 over 160ms on the ease-out curve.
- **Do** give reduced motion the same story with durations collapsed and no tunnel, particles or zoom.
- **Do** use sourced photographs with a provenance sidecar beside every shipping raster (`public/img/*.json`).

### Don't:
- **Don't** build the glitching red 404 over static, or a giant-number hero; door numbers stay plaque-sized.
- **Don't** use red for decoration or the way out, or phosphor for anything that is not a way out.
- **Don't** set #ff5c61 (2.45:1) or #9dff7a (1:1) on bone paper.
- **Don't** add a third tone, a colour or a gradient to the dither.
- **Don't** round controls into pills or soft cards; corners stay 2-4px.
- **Don't** cast shadows on day paper.
- **Don't** use pure black anywhere but the eyelids; every other dark is ink #12090c.
- **Don't** use uppercase tracking outside the exit sign.
