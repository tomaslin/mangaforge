---
name: stage-6-dialogue-lettering-sfx
stage: 6
description: Audited comic lettering & anti-duplicate dialogue engine—eliminating echoed bubbles, speaker-prefix leaks, crossed tails, and wordy balloons while forging crisp Z-path rhythm and 3D perspective giongo/gitaigo SFX.
---

# Stage 6: Dialogue Economy, Anti-Duplicate Hygiene & 3D SFX

In AI-assisted comics, lettering failures account for over half of broken pages: **duplicated speech bubbles**, **echoed phrases repeated across gutters**, **`"Speaker:"` name tags printed inside balloons**, **crossed pointer tails**, and **25-word walls of text obscuring eyes and action**. Enforce hard structural hygiene upfront.

---

## 1. Anti-Duplicate Dialogue & Balloon Hygiene Guards
1. **One-Occurrence Strictness:** Never echo the same sentence, punchline, or narration summary across two panels on a page, and never repeat `narration` inside a spoken speech balloon.
2. **Balloon Density Ceiling:** Cap every panel strictly at **≤ 2 speech bubbles** (prefer **1 crisp bubble + 1 silent *Ma* panel** per 3–4 panel page!).
3. **Word Economy:** Target **4–14 words per bubble** (hard max **18 words** in primary bubbles; **≤ 12 words** for `CHATGPT` / **≤ 4 words or silent** for quantized `LOCAL MFLUX`).
4. **Zero Speaker Prefixes:** Never print `"Mara:"` or `"Jude:"` inside quotes. Point clean curved tails toward open mouth/chin silhouettes.
5. **Anti-Hallucination Quote Fencing:** Wrap every spoken line in strict unambiguous phrasing:
   `Speech bubble appearing ONCE in this panel pointing cleanly to <speaker> (NEVER duplicate bubble or echo words elsewhere): "<exact quote>"`

---

## 2. Reserved Balloon Sky & Uncrossed Z-Path Sightlines
- **Reserve Negative Space (`balloonReserve`):** Explicitly carve calm dark shadow, rain mist, or sky at the top third of every speaking panel so white editorial balloons never overlap eyes, weapons, or keyframe hands.
- **Unbroken Top-to-Bottom Z-Path:** Order speaker positions Left → Right matching top-to-bottom bubble stack so tails never cross like tangled spaghetti. Split hesitant beats cleanly across two linked bubbles (`"Wait—"` → *[eye flick]* → `"This isn't fair."`).

---

## 3. Kinetic Sound Design as Integrated Lighting (*Giongo / Gitaigo*)
- Treat SFX (`CLACK`, `SKID!`, `THUD`, `DING.`, `KRAKK`) as physical architectural shapes catching scene light and perspective—slanted along wet stair rails, glowing in neon steam, or fractured cleanly out of Breccia ink splatters. Never slap flat clipart fonts over characters.
