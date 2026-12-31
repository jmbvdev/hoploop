---
name: Hoploop
description: A bilingual illustrated travel planner and personal journal
colors:
  sky: "#bce9ff"
  horizon: "#eff8ff"
  track: "#b3d4e5"
  stroke: "#cfdbde"
  lime: "#ffda50"
  ink: "#172944"
  paper: "#fffef7"
  gold: "#ffcf42"
  jade: "#086552"
  muted: "#495f72"
  focus: "#5739c3"
  cream: "#fff1c6"
  mint: "#e2f7ec"
typography:
  title:
    fontFamily: Fredoka
    fontSize: 1.55rem
    fontWeight: 600
    lineHeight: 1.1
  caption:
    fontFamily: Nunito
    fontSize: 0.92rem
  compact:
    fontFamily: Nunito
    fontSize: 0.9rem
  display:
    fontFamily: Fredoka
    fontWeight: 600
    lineHeight: 1.1
  body:
    fontFamily: Nunito
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.45
  action:
    fontFamily: Fredoka
    fontSize: 1.15rem
    fontWeight: 600
    lineHeight: 1.1
rounded:
  thumbnail: 8px
  field: 10px
  control: 14px
  primary: 16px
  compact-panel: 18px
  excursion: 22px
  panel: 24px
spacing:
  tight: 8px
  group: 16px
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.primary}"
    padding: 14px 22px
  button-choice:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  button-selected:
    backgroundColor: "{colors.jade}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
  panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
  route-link:
    backgroundColor: "{colors.jade}"
    rounded: "{rounded.control}"
  journal-link:
    backgroundColor: "{colors.mint}"
---
# Design System: Hoploop

## Overview

**Creative North Star: The illustrated travel journal**

A traveler chooses a companion, plans a real walk and keeps a record of what happened. Pixel art brings the destination to life. A steady reading order keeps directions, time and costs easy to check on a street corner.

- Four companions share one landscape.
- Every chapter is available from the start.
- Optional expeditions carry their own route and clues.

## Colors

Ink defines silhouettes and text on paper. Use muted ink for travel estimates and secondary details. Gold marks the primary action, jade marks the selected route or day, and mint leads to the diary. Cream separates optional plans from the daily itinerary. Pair color with a number, a label, a check or a pressed state. Use the violet focus outline on keyboard navigation. The sky fades into the horizon behind the planner. Lime marks the current map pin, while gold marks the primary action. The shipped theme is light.

## Typography

Fredoka gives headings, traveler names and primary actions a rounded silhouette. Use Nunito for instructions, times, places, forms and notes. Keep the 16px reading size and allow long place names to wrap. The main question uses a fluid size between 1.8rem and 2.5rem on wide screens and 1.6rem on phones. Progress uses tabular figures.

## Layout

Use the 1120px reading area at 94% of the viewport. Keep small groups 8px apart and use 16px between related controls. On wide screens pair the scene with the question, the timeline with the active chapter, and the map with the expedition. At 760px and below these pairs stack in reading order. At 400px and below split seven duration buttons across two lines. At 375px and below keep the current step, its number and the back action visible.

Place progress above day selection. Keep the primary walking link inside the map panel. Keep links for additional routes inside their own expedition. Long lists of optional places start collapsed.

## Elevation & Depth

Use the ink edge and the short downward shadow to evoke the existing pixel-art controls. The primary button and companion dialogue use inset highlights to suggest physical depth. Saved notes and ordinary links stay visually quiet. The treasure dialog uses a dark translucent backdrop. Its lid lifts, then the gem and glint appear. This gesture runs once per opening. The companion pointer settles on selection. With reduced motion all final states appear immediately.

## Shapes

Use 14px corners for choices, 16px on the primary action and 24px for large illustrated panels. Circular map controls use a 44px diameter independent of their geographic spread. Keep the dashed line behind them. Allow extra vertical space for small screens and translated labels.

## Components

- **Primary action** advances one decision. Its gold face lightens on hover and presses inward on activation. Disabled controls remain legible.
- **Selectable choices** keep their labels in place and use a jade selected state. Step navigation identifies the current step programmatically. Forms keep labels visible and explain invalid combinations near the relevant controls.
- **TravelLink** provides the external destination, a decorative arrow and a consistent touch target. Keep the accessible name descriptive. Photo searches, maps and sources open only on request.
- **Scene and ChapterArt** reuse local panoramas and sprites. The text identifies the destination. Preserve the avatar proportions.
- **RouteMap** numbers stops in schedule order. Selecting a pin opens the corresponding chapter. The map is schematic and distance estimates are approximate.
- **Journal** shares notes with the trip. Only visited stops can receive a rating. Keep the clear action distinct from the five scores.
- **Chest** opens a source-backed discovery. Returning to the map restores focus. Opening a chest never marks a place as visited.

## Do's and Don'ts

### Do

- **Do** test English and Spanish at 320px and 1366px.
- **Do** keep map pins and rating buttons at least 44px across.
- **Do** preserve keyboard focus and the final discovery state with reduced motion.

### Don't

- **Don't** require an achievement to see the next stop.
- **Don't** present extra walks as part of the planned time or budget.
- **Don't** load third-party photos or maps before the traveler follows a link.
