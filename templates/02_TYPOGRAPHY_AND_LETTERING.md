# 02. Typography, Lettering & Scroll Reader Specification

Standardized typography, caption box anatomy, dialogue lettering, and single-scroll reader layout rules for graphic novels and manga.

---

## 1. Font Stack (Web Reader & Print Export)

| Role | Recommended Families | Weight & Tracking | Purpose |
| :--- | :--- | :--- | :--- |
| **Display & Volume Titles** | `Cormorant Garamond`, `Cinzel`, `Playfair Display` | `600`–`700`, tight `-0.02em` | Volume covers, chapter headers, literary epigraphs |
| **Narration Captions** | `Cormorant Garamond`, `Lora`, `Source Serif 4` | `500`–`600`, `1.45` line height | Aged parchment rectangular narration boxes |
| **Speech Bubbles & UI** | `Plus Jakarta Sans`, `DM Sans`, `Manrope` | `500`–`600`, crisp legibility | Clean dialogue lettering & reader controls |
| **Index & Continuity Codes** | `JetBrains Mono`, `IBM Plex Mono` | `400`–`500`, `tabular-nums` | Page IDs (`V01·P01`), heart-rate/tail telemetry, gate reports |

> **Anti-Defaulting Rule**: Avoid generic system defaults (`Arial`, `Inter`, `Roboto`) for display or comic lettering.

---

## 2. In-Image Comic Lettering Anatomy

### A. Narration Caption Boxes
- **Shape**: Crisp rectangle with sharp or subtly weathered corners (never rounded chat pills).
- **Fill**: Aged warm parchment `#EFE6D1` (lightness ~88%).
- **Border**: `1.5px` solid dark ink `#1E1A16` with `3px` hard offset ink drop shadow.
- **Text**: Dark charcoal `#171412`, concise 1–2 short lines maximum per box.
- **Placement**: Anchored cleanly to top-left or bottom-right corners of establishing panels, never covering character faces.

### B. Speech Bubbles
- **Shape**: Clean organic oval or softly rounded comic balloon with crisp tapered pointer tail aimed directly at the speaker's mouth.
- **Fill**: Warm paper white `#FBF9F5` (avoid harsh `#FFFFFF` glare against ink-wash art).
- **Border**: `1.5px` solid ink `#161412`.
- **Pacing Rule**: Maximum 12–18 words per bubble. Break long exchanges across two connected smaller bubbles rather than one wall of text.

### C. Hand-Brushed Sound Effects (SFX)
- Use bold, dry-brush calligraphy characters (e.g., Chinese/Kanji onomatopoeia like `啪!` for sharp impacts or `轟!` for heavy strikes) integrated into the action flow.
- Avoid cartoonish bright rainbow comic-book pop-art word explosions (`POW!`, `ZAP!`) unless stylistically required.

---

## 3. Single Scroll-Down Image Pane Reader Layout

1. **Reading Canvas**: Deep archival ink background (`#0B0B0D`) so illuminated comic panels and parchment captions pop without eye strain.
2. **Column Width**: Centered single vertical image column (`max-width: 900px–960px`) with `16px–24px` mobile gutters and generous `48px` vertical breathing room between pages.
3. **Top Navigation Bar**: Strict single-row 3-zone bar (`Brand` — `Jump Links` — `Primary Action`), height $\le 56\text{px}$, auto-subtle translucency on scroll so artwork dominates $> 90\%$ of the viewport.
4. **Virtualization**: Apply `content-visibility: auto` and lazy image decoding (`decoding="async"`) so a full 280-page single-scroll graphic novel maintains 60fps scroll performance.
5. **Accessibility**: Every page image must include descriptive `alt` text containing Volume, Page, Scene Title, and key visual action; interactive controls must support keyboard navigation and `prefers-reduced-motion`.
