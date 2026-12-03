---
name: layout-archetypes
description: Named page layouts with panel rectangles in percent coordinates (x,y,w,h from top-left of the live area), pacing roles and use notes, consumed directly by comic_compose.py.
---

# Layout Archetypes

Coordinates are percentages of the live (trim minus margin) area, origin top-left, in **LTR** order. For RTL, `comic_compose.py --rtl` mirrors the panel order and x positions (panels only; never mirror art). Gutter is applied by the script (default 2.2% of width; use `--gutter` to change). Panels are listed in reading order.

| ID | Name | Panels (x,y,w,h) | Role / when to use |
|---|---|---|---|
| **A1** | Three-tier | (0,0,100,30) (0,32,100,36) (0,70,100,30) | calm, establishing, steady rhythm |
| **A2** | 2x3 grid | six equal cells, 2 columns | dialogue, quiet pacing, comedy timing |
| **A3** | Nine-grid | 3x3 equal | tension build, time dilation, aspect-to-aspect |
| **B1** | Wide-top, two-below | (0,0,100,42) (0,44,49,56) (51,44,49,56) | establish then two reactions |
| **B2** | Big-top two-small | (0,0,100,55) (0,57,49,43) (51,57,49,43) | reveal with consequence |
| **B3** | Tall-left stack | (0,0,45,100) (47,0,53,32) (47,34,53,32) (47,68,53,32) | vertical drama, falling, climbing |
| **C1** | Splash + inset | (0,0,100,100) + inset (62,6,32,24) | poster page; inset = reaction or detail |
| **C2** | Half-splash | (0,0,100,62) (0,64,32,36) (34,64,32,36) (68,64,32,36) | arrival + three beats |
| **D1** | Widescreen stack | (0,0,100,23) (0,25,100,23) (0,50,100,23) (0,75,100,25) | long vistas, travel, silence, slow motion |
| **D2** | Staircase | (0,0,60,30) (40,32,60,30) (0,64,60,36) | descending action or stepping reveal |
| **D3** | Dialogue ladder | (0,0,100,22) (0,24,60,26) (40,52,60,26) (0,80,100,20) | alternating speakers with bookends |
| **E1** | Diagonal cut (2 panels) | polygon A (0,0)-(100,0)-(100,48)-(0,62); polygon B (0,64)-(100,50)-(100,100)-(0,100) | clash, collision, speed |
| **E2** | Diagonal cut (3 panels) | three slanted bands; slant 8% | chase, escalation |
| **F1** | Six-small + one tall | (0,0,30,45) (32,0,30,45) (64,0,36,45) (0,47,30,53) (32,47,30,53) (64,47,36,53) | multi-beat montage |
| **G1** | Vertical scroll slice | single-column rectangles with variable heights, 3-5% gap | webtoon |
| **H1** | Four-panel (yonkoma) | four equal vertical cells (0,0,100,24)(0,25.3,100,24)(0,50.6,100,24)(0,75.9,100,24) | ki-sho-ten-ketsu gag/vignette |
| **I1** | Inset circle | base panel (0,0,100,100) + circle center (75,25) r 14 | macro detail on a wide image |

## Using archetypes

1. Choose by the page's job (establish, talk, action, reveal, splash, quiet).
2. Don't repeat the same archetype on adjacent pages unless intentionally (a rhythmic hammer).
3. Mix at least 4 different archetypes in a 12+ page story.
4. For each panel, compute the target aspect ratio from the rectangle (`w*live_w / h*live_h`); render at the nearest supported ratio; crop.
5. Panels may bleed: set `bleed: true` on the panel to extend it to the page edge (script handles trim/bleed).
6. Write the archetype ID into the page script; the layout JSON for the script can be generated from it.
