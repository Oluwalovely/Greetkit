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

<!-- impeccable:design-map -->
Name: GreetKit
Components (5): Primary button, Secondary button, Text field, Selected category, Occasion link
Full: .impeccable/design-full.md (read a section when you need its detail)
