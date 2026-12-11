---
name: Warforged5e
description: A painted fantasy roster for running fifth edition encounters.
colors:
  bg: "#101114"
  panel: "#1a1b20"
  raised: "#222329"
  well: "#141519"
  ink: "#f4efe7"
  muted: "#b9b5b1"
  subtle: "#a6a4a5"
  edge: "#39383b"
  faint: "#303034"
  metal: "#51473a"
  gold: "#e7bc76"
  "on": "#342a20"
  ring: "#b3874a"
  emerald: "#6dbc93"
  crimson: "#e86c64"
  saffron: "#eba954"
  violet: "#c6a5f8"
  blue: "#8bbdec"
  day-bg: "#e9e4d9"
  day-panel: "#fcf9f1"
  day-raised: "#fffdf8"
  day-well: "#f1ede3"
  day-ink: "#292320"
  day-muted: "#655d58"
  day-subtle: "#6a635d"
  day-edge: "#cec6b7"
  day-faint: "#e1dbce"
  day-metal: "#c1ab8b"
  day-gold: "#81500e"
  day-on: "#f7e6bd"
  day-ring: "#986529"
  day-emerald: "#267455"
  day-crimson: "#b43432"
  day-saffron: "#995309"
  day-violet: "#7844ad"
  day-blue: "#245f98"
  turn-ink: "#291c0e"
  harm: "#99342f"
  heal: "#206144"
  heal-ink: "#f5fff7"
  harm-ink: "#fff8f6"
typography:
  display:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: "3.45rem"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: "1.8rem"
    fontWeight: 600
    lineHeight: 1.15
  brand:
    fontFamily: "Cinzel, Georgia, serif"
    fontSize: "1.58rem"
    fontWeight: 700
    letterSpacing: "0.015em"
    lineHeight: 1
  title:
    fontFamily: "Source, system-ui, sans-serif"
    fontSize: "1.12rem"
    fontWeight: 620
    letterSpacing: "-0.01em"
    lineHeight: 1.15
  body:
    fontFamily: "Source, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Source, system-ui, sans-serif"
    fontSize: "0.76rem"
    fontWeight: 650
    letterSpacing: "0.095em"
rounded:
  tag: "6px"
  control: "7px"
  panel: "13px"
  dialog: "14px"
spacing:
  inline: "5px"
  action: "9px"
  fields: "12px"
  stack: "16px"
  inset: "22px"
  columns: "24px"
components:
  button-turn:
    textColor: "{colors.turn-ink}"
    rounded: "{rounded.control}"
    padding: "0 22px"
  button-outline:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 15px"
  button-accent:
    textColor: "{colors.gold}"
    rounded: "{rounded.control}"
    padding: "0 15px"
  button-harm:
    backgroundColor: "{colors.harm}"
    textColor: "{colors.harm-ink}"
    rounded: "{rounded.control}"
    padding: "0 15px"
  button-heal:
    backgroundColor: "{colors.heal}"
    textColor: "{colors.heal-ink}"
    rounded: "{rounded.control}"
    padding: "0 15px"
  field:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "9px 11px"
  tabs:
    textColor: "{colors.muted}"
    padding: "14px 1px"
  tabs-current:
    textColor: "{colors.gold}"
  condition:
    rounded: "{rounded.tag}"
    padding: "5px 8px"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
  health:
    textColor: "{colors.ink}"
    padding: "9px 6px"
---

# Design System: Warforged5e

## Overview

**Creative North Star: "The Painted Party Roster"**

A painted landscape sets the scene. Each face appears in a small circular frame so the DM can pick out a creature quickly as the order changes.

The roster keeps numbers in stable columns. The player display gives the current character room for a large portrait and name, with a shorter list alongside.

**Key Characteristics:**

- Painted scenes and ringed portraits
- Aligned values and editable rows
- Bronze borders and gold turn indicators

## Colors

### Primary

Gold marks current controls and focus. Day mode deepens it to ochre against warm paper. The filled turn button keeps its pale gold gradient and dark lettering in both themes.

**The Active Turn Rule.** Give the current turn a tinted row, a bronze border and a chevron. Inspecting another creature highlights its name and portrait while the turn stays put.

### Secondary

Emerald, saffron and crimson show remaining health. Conditions also use violet and blue. Pair each condition with its name and a line icon.

### Neutral

Charcoal surrounds dark panels, recessed fields and raised controls. Day mode switches the same roles to parchment, cream and dark ink. Keep the dark wash behind lettering over landscape art.

## Typography

Alegreya sets the encounter title and section headings. Cinzel distinguishes the wordmark and public order heading. Source Sans 3 (loaded as Source) carries roster names, controls and rules text.

**The Aligned Numbers Rule.** Keep tabular numerals in editable values so a change of initiative or hit points preserves column alignment.

## Layout

Center the work area (91.4% wide, up to 1580px). The roster and sheet share a grid (1.83fr and 1fr, sheet minimum 380px) with a 24px gap. Stack panels 16px apart. Tighten columns at 1300px and 1120px.

At 960px and below, move navigation to its own row and open creature details in a dialog. At 670px, move conditions under names and keep the numeric columns visible. The player display stacks at 730px.

## Elevation & Depth

Separate panels with thin rules and tonal changes. Text shadows help titles survive varied artwork. A dark backdrop dims the table behind an open dialog.

## Shapes

Round the corners of panels (13px), controls (7px) and tags (6px). Keep roster rows square and portraits circular with a fine outline set off by 2px.

## Components

- **Buttons** use a gold gradient for advancing play, raised outlines for secondary actions and tinted outlines for adding a combatant. Damage and healing have distinct solid fills. Hover brightens the gold button and pressing it darkens the fill.
- **Fields** sit in recessed wells with a thin border. Keyboard focus adds a 2px outline with a 2px gap.
- **Navigation and sheet tabs** pair gold text with a 2px line under the current choice. Inactive labels brighten on hover.
- **Health** pairs the current and maximum values with a bar. Change from emerald to saffron at half health and to crimson at a quarter. At zero, desaturate the portrait.
- **Turn changes** briefly brighten the portrait ring. Reduced motion keeps the settled ring and skips the animation.

## Do's and Don'ts

- **Do** keep the numeric health display visible alongside the bar.
- **Do** keep the active turn visible when inspecting someone else.
- **Don't** use color alone to identify a condition.
- **Don't** expose private creature details on the player display.
