---
name: local-mflux-scope
scope: LOCAL (MFLUX / Z-Image-Turbo / FLUX)
description: Safeguards for local Apple-Silicon pipelines (MFLUX running FLUX.1, FLUX.2 variants, Z-Image-Turbo and similar distilled models): positive-only prompting, front-loaded style, per-panel budgets, panel-by-panel composite workflow, reference tools.
---

# Scope: LOCAL (MFLUX and similar local diffusion transformers)

Local distilled models behave differently from chat-guided image models: few steps, little or no classifier-free guidance, no real negative prompt, shorter effective attention to late prompt text, and weaker text and multi-panel handling. These are properties of the model class; **check your specific model's card** because variants differ.

## 1. Verified model-class facts (documentation, Dec 2026)

- **Z-Image-Turbo:** few-step distilled; guidance scale 0 in the official pipeline; the negative prompt is ignored; likes long, structured positive prompts; renders bilingual text.
- **FLUX.2:** no negative prompts; put the most important elements first (subject, action, key style, context); supports hex colors; multi-reference editing (limits depend on output resolution).
- **MFLUX:** supports several model families and Kontext-style editing commands; flags and defaults change by release (read the release notes for your version; some commands accept `--negative-prompt` but never read it).

## 2. Rules

1. **Positive-only phrasing for the art.** Don't write "no grey shadows". Write the positive: "deep blue-violet shadows under warm lamplight". A short plain exclusion such as "no text" may be tried but never relied on; if text appears, move to a text-free phrasing ("clean unlettered artwork") or inpaint.
2. **Order:** (1) medium + style rule (first 25-40 words), (2) palette + light, (3) character anchor, (4) action + prop with hand/screen side, (5) setting, (6) composition. Keep total length per render modest (about 150-300 words for most models; Z-Image-Turbo tolerates more but test).
3. **One panel per render (default).** Dense multi-panel pages produce border collapse, tiny faces and ghost text in small local models. Render each panel at its exact aspect ratio (multiples of 64 on each side when the model needs it), then assemble with `comic_compose.py`.
4. **Multi-panel page-native** only for 2-3 simple panels, with proportional prompt budget so every panel gets equal detail (never cut the end of the prompt to fit).
5. **Text:** for local models, plan composite lettering (Strategy A). Keep any in-image text to 1-3 words (SFX) and verify.
6. **Consistency tools:** fixed seed per scene; model sheet via an editing/Kontext or reference/IP-adapter-style command when available; a LoRA trained on the model sheet for long books. State which method was used.
7. **Parameters (starting points; verify per model):** Z-Image-Turbo about 8 steps, guidance 0; FLUX.1-dev about 20-28 steps, guidance about 3.5; FLUX.1-schnell 1-4 steps; resolution near 1 MP per panel (for example 896x1152 portrait, 1152x896 landscape), then upscale carefully for print.
8. **Hex palette:** if the model supports hex codes, use them for the act palette; otherwise use named colors.

## 3. Pre-dispatch check

- [ ] Style + light appear in the first ~40 words.
- [ ] Non-quoted prose contains no negated concepts that you need the model to avoid (rewrite affirmatively).
- [ ] Each panel prompt contains the character anchor verbatim and the prop with hand and screen side.
- [ ] Lettering strategy A (text-free art with calm balloon zone described positively: "dark calm sky area in the upper left").
- [ ] Aspect ratio matches the panel rectangle.

## 4. Known weak points and plans

| Weakness | Plan |
|---|---|
| hands, small faces | medium shots, props in hand, detail panels |
| text | composite |
| consistency | model sheet + seed + LoRA if long |
| layout | composite |
| color cast | restate light as source + shadow hue; use palette hex if supported |
