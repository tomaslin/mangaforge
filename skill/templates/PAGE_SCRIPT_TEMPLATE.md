---
name: page-script-template
description: Per-page script (YAML) with layout archetype, reading mode, per-panel telling moment, shot, props with hand and screen side, lettering, and render mode; maps directly to layout.json and lines.json for comic_compose.py.
---

# Page Script Template

Every field is optional except `page`, `archetype`, `mode` and each panel's `moment`, `shot`, `action`. Missing fields inherit from the ledgers (Stage 7). Left/right are SCREEN directions in the active reading mode unless marked "(char R)".

```yaml
page: <n>
archetype: <A1|B2|C1|...>        # references/LAYOUT_ARCHETYPES.md
reading: <LTR|RTL|scroll>
render_mode: <native|composite>
job: <establish|talk|action|reveal|splash|quiet>
act_palette: <act id from color script>
location: <location id>
axis: "A screen-left, B screen-right; travel: <direction>"
page_turn: "<what the last panel leaves unresolved>"   # right-hand pages only
specifics: ["<rung-3+ detail 1>", "<detail 2>", "<detail 3>"]   # required, >=3
panels:
  - n: 1
    rect: [x, y, w, h]            # from archetype (percent)
    ratio_to_render: "<w:h nearest supported>"
    moment: <anticipation|apex|aftermath|held-look|detail|establishing|silence>
    shot: "<scale> / <angle> / <why>"
    characters:
      - "<anchor string verbatim> (screen-left, facing right)"
    action: "<drawable verb + eyeline>"
    props:
      - "<prop id: signature> - <who> <hand> (screen-<side>), state: <state>"
      - "<other prop: out of frame>"
    foreground: "<specific occluder from location bible>"
    light: "<source, color> -> shadow hue <hue>"
    balloon_zone: "<calm area, e.g. upper-left 20%>"
    imperfection: "<one deliberate flaw/detail>"
    lines:                         # lines.json source of truth
      - {speaker: "<name>", text: "<<=14 words>", type: speech|thought|whisper|shout}
      - {text: "<caption <=20 words, adds info>", type: caption}
    sfx: "<1-3 words or none>"
    graphic_mode: <normal|impact-frame|color-swap>
```

## Checks before rendering a page

- [ ] Panels use different moment types (max 3 in a row of one type)
- [ ] At least one panel is detail/establishing/silence
- [ ] At most 2 balloons per panel; no line repeated anywhere on the page
- [ ] Props in every panel have hand + screen side or "out of frame"
- [ ] Axis restated; reversal explained
- [ ] `specifics` has 3 items; one is a recurring motif
- [ ] Render mode chosen by the rule in Stage 5

## `layout.json` (for the compose script)

```json
{
  "page": 3, "archetype": "B2", "reading": "LTR",
  "panels": [
    {"img": "p03_1.png", "rect": [0,0,100,55], "bleed": false},
    {"img": "p03_2.png", "rect": [0,57,49,43]},
    {"img": "p03_3.png", "rect": [51,57,49,43]}
  ],
  "lines": [
    {"panel": 1, "type": "caption", "text": "...", "anchor": [6, 4]},
    {"panel": 2, "type": "speech", "text": "...", "anchor": [30, 20], "tail": [50, 70]}
  ]
}
```
Anchor and tail coordinates are percentages within the panel (origin top-left).
