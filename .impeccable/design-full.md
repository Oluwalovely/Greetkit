---
name: GreetKit
description: Good wishes. Great impressions.
colors: {primary: "#6546DB", primary-dark: "#5134BC", ink: "#191825", muted: "#65616F", surface: "#F8F7F4", panel: "#FDFCFA", line: "#E5E1E8", lavender: "#EEE8FB", accent: "#F2B866", white: "#FFFFFF"}
typography:
  display: {fontFamily: "Georgia, serif", fontSize: "clamp(44px, 4.5vw, 69px)"}
  body: {fontFamily: "Inter, Arial, sans-serif", fontSize: "14px"}
  title: {fontFamily: "'Plus Jakarta Sans', Arial, sans-serif", fontSize: "15px"}
  label: {fontFamily: "Inter, Arial, sans-serif", fontSize: "12px"}
rounded: {control: "6px", button: "8px", preview: "10px", dialog: "13px"}
components:
  button-primary: {backgroundColor: "{colors.primary}", textColor: "{colors.white}", rounded: "{rounded.button}"}
  button-secondary: {backgroundColor: "{colors.white}", textColor: "{colors.ink}"}
  input: {backgroundColor: "{colors.white}", rounded: "{rounded.control}"}
  category-selected: {backgroundColor: "{colors.lavender}", textColor: "{colors.primary}"}
---

# GreetKit

## Overview
Original artwork leads; warm surfaces and purple actions follow references/. Source: src/app/globals.css; details/previews: .impeccable/design.json.

## Colors
Purple actions/selection; deep purple hover; lavender status; neutral surfaces and dark text. Errors explain recovery.

## Typography
Serif display, sans-serif controls. Fonts registered in src/app/layout.tsx. Mobile inputs: 16px. Cards honor JSON fonts/newlines and size fitting.

## Layout
Fluid 1380px cap. Responsive gallery columns; editor templates become a row below 1000px, controls stack below 760px. Exports stay 1080 × 1080.

## Elevation & Depth
Borders for controls; shadows for cards/canvas/dialogs.

## Shapes
Shared curved radii; square artwork.

## Components
Labeled fields, visible focus, real thumbnails, keyboard tabs, mobile save feedback; native export dialogs. Fit/overflow issues block export.

## Do's and Don'ts
Preserve editable branding, original assets, reduced motion, and local drafts. No placeholder art, raster recoloring, or unavailable/account/payment controls.
