#!/usr/bin/env python3
"""Add deterministic Spanish lettering to the locally generated bitmap pages."""

import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
IMAGE_DIR = ROOT / "stories/la-mujer-que-vendia-ayer/assets/images"
FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"

CAPTIONS = [
    ("En Qhapaq-9, el pasado no se recuerda. Se compra.", "AMARU: Ayer fresco. Una tarde completa. Sin devoluciones."),
    ("La mayoría no compraba milagros. Compraba una hora que no doliera.", "CLIENTA: ¿Qué pasó en esta tarde?   AMARU: Nada especial. Por eso vale tanto."),
    ("Los martes, Micaela compraba el mismo atardecer.", "MICAELA: El de siempre, Amaru.   MADRE: Mañana también será nuestro."),
    ("Un hombre compraba cinco minutos. Nunca decía de quién.", "TADEO: Los mismos cinco.   TADEO: Todavía no. Pero falta menos."),
    ("La felicidad de Amaru tenía un comprador.", "AMARU: Esto no es una coincidencia.   AMARU: ¿Quién está comprando mis martes?"),
    ("Siguió las compras hacia abajo, donde la ciudad guardaba lo que no quería mirar.", "AMARU: Usted compró mis ayeres.   TADEO: Compré los que no quería perder."),
    ("Era viejo. No tenía el rostro de un ladrón, sino de alguien que había esperado demasiado.", "AMARU: ¿Me conoce?   TADEO: Desde antes de que pudieras recordarme."),
    ("El primer sol no estaba perdido. Estaba guardado.", "NIÑO: Si lo sueltas, ¿volverá?   AMARU: Solo si alguien lo espera."),
    ("Tadeo no había comprado su felicidad. Había pagado para conservar la de ella.", "TADEO: Cada vez que eras feliz, yo podía encontrarte.   AMARU: Me convertiste en una colección."),
    ("Todo viaje temporal tiene un precio. El suyo era dejar de venderlo.", "AMARU: Este ayer no tiene comprador.   AMARU: Lo vivimos."),
    ("El martes siguiente, el puesto no tenía frascos.", "MICAELA: ¿Y mi atardecer?   AMARU: Hoy podemos mirar uno nuevo."),
    ("Amaru no destruyó los ayeres. Solo dejó de venderlos.", "TADEO: ¿Y si mañana se nos olvida?   AMARU: Entonces nos volveremos a encontrar."),
]

# A few MFLUX generations added extra white balloons despite the no-text
# instruction. Cover only those exact regions with a deliberate temporal UI
# plate; no model-generated glyphs are allowed to survive into the final page.
CLEANUP_BOXES = {
    4: (304, 294, 502, 452),
    12: (360, 318, 505, 446),
}


def wrap(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_width: int) -> str:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if draw.textbbox((0, 0), candidate, font=font)[2] <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return "\n".join(lines)


def fit_font(draw: ImageDraw.ImageDraw, text: str, font_path: str, max_width: int, max_height: int) -> tuple[ImageFont.FreeTypeFont, str]:
    for size in range(20, 9, -1):
        font = ImageFont.truetype(font_path, size)
        wrapped = wrap(draw, text, font, max_width)
        box = draw.multiline_textbbox((0, 0), wrapped, font=font, spacing=2, align="center")
        if box[2] - box[0] <= max_width and box[3] - box[1] <= max_height:
            return font, wrapped
    font = ImageFont.truetype(font_path, 10)
    return font, wrap(draw, text, font, max_width)


def draw_bubble(draw: ImageDraw.ImageDraw, bounds: tuple[int, int, int, int], text: str, tail: list[tuple[int, int]]) -> None:
    left, top, right, bottom = bounds
    draw.rounded_rectangle(bounds, radius=24, fill=(255, 255, 252, 255), outline=(8, 10, 16, 255), width=3)
    draw.polygon(tail, fill=(255, 255, 252, 255), outline=(8, 10, 16, 255))
    font, wrapped = fit_font(draw, text, FONT, right - left - 26, bottom - top - 20)
    box = draw.multiline_textbbox((0, 0), wrapped, font=font, spacing=2, align="center")
    x = left + ((right - left) - (box[2] - box[0])) // 2
    y = top + ((bottom - top) - (box[3] - box[1])) // 2 - 2
    draw.multiline_text((x, y), wrapped, font=font, fill=(8, 10, 16, 255), spacing=2, align="center")


def main() -> None:
    narration_font = ImageFont.truetype(FONT, 15)
    dialogue_font = ImageFont.truetype(FONT, 14)
    label_font = ImageFont.truetype(FONT, 12)
    for index, (narration, dialogue) in enumerate(CAPTIONS, start=1):
        path = IMAGE_DIR / f"ayer_vol01_p{index:02d}.png"
        if not path.exists():
            print(f"skip missing {path.name}")
            continue
        image = Image.open(path).convert("RGB")
        draw = ImageDraw.Draw(image, "RGBA")
        width, height = image.size

        if index in CLEANUP_BOXES:
            cleanup = CLEANUP_BOXES[index]
            draw.rounded_rectangle(cleanup, radius=16, fill=(8, 10, 16, 255), outline=(77, 184, 255, 255), width=2)
            draw.text((cleanup[0] + 12, cleanup[1] + 12), "FRAGMENTO", font=label_font, fill=(184, 232, 232, 255))

        # The image model only supplies composition. These balloons and their
        # lettering are deterministic raster geometry, so Spanish never drifts
        # into invented glyphs or gets clipped by model-generated bubbles.
        dialogue_lines = [line.strip() for line in dialogue.split("   ") if line.strip()]
        if len(dialogue_lines) == 1:
            draw_bubble(draw, (78, 28, width - 78, 154), dialogue_lines[0], [(width // 2 - 18, 154), (width // 2 + 10, 154), (width // 2 - 2, 178)])
        else:
            draw_bubble(draw, (26, 28, width // 2 - 12, 154), dialogue_lines[0], [(width // 2 - 88, 154), (width // 2 - 60, 154), (width // 2 - 78, 178)])
            draw_bubble(draw, (width // 2 + 12, 28, width - 26, 154), dialogue_lines[1], [(width // 2 + 60, 154), (width // 2 + 88, 154), (width // 2 + 76, 178)])

        box = (18, height - 170, width - 18, height - 18)
        draw.rounded_rectangle(box, radius=12, fill=(8, 10, 16, 255), outline=(77, 184, 255, 230), width=2)
        draw.text((32, height - 158), f"LA MUJER QUE VENDÍA AYER  ·  PÁG. {index:02d}", font=label_font, fill=(184, 232, 232, 255))
        draw.multiline_text((32, height - 136), wrap(draw, narration, narration_font, width - 64), font=narration_font, fill=(255, 249, 235, 255), spacing=2)
        image.save(path, "PNG")
        print(f"typeset {path.name}")


if __name__ == "__main__":
    main()
