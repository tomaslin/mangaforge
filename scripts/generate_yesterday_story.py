#!/usr/bin/env python3
"""Generate the Spanish La mujer que vendía ayer pilot with one local MFLUX model load."""

import argparse
import gc
from pathlib import Path

import mlx.core as mx

from mflux.models.common.compute_precision import ComputePrecision
from mflux.models.common.config import ModelConfig
from mflux.models.z_image.variants import ZImageTurbo


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "stories/la-mujer-que-vendia-ayer/assets/images"
MODEL = "filipstrand/Z-Image-Turbo-mflux-4bit"

STYLE = (
    "abstract futuristic neo-Andean manga illustration, flashy experimental composition, "
    "terrace cities over geometric Andes, luminous quipu cords, textile interface patterns, "
    "solar ceramic, copper, obsidian, electric turquoise, solar magenta, Andean gold, "
    "impossible perspective, bold ink contours, hard graphic shadows, atmospheric grain, "
    "one finished portrait bitmap page, no readable text, no watermark, no logo, no SVG, "
    "leave one or two clean white speech-balloon areas for later Spanish lettering"
)

PROMPTS = [
    "vertical establishing view of Qhapaq-9's suspended quipu market at dawn, Amaru opening a copper street stall of glowing temporal glass bottles, monumental mountains folded into the skyline",
    "Amaru weighing a turquoise bottle of an ordinary peaceful afternoon for a customer, copper table, ceramic interfaces, a portal opening into a quiet terrace home, abstract temporal geometry",
    "Micaela in a white ceramic-textile coat holding the same magenta sunset bottle every Tuesday, the sun sinking behind stepped Andean terraces, her mother's kitchen visible inside the light",
    "a mysterious buyer in black obsidian gloves entering the Passage of Five Minutes, narrow obsidian corridor, doors made of woven light, a stranger repairing a solar paper kite inside a time fragment",
    "close-up of Amaru's burned fingers sorting a luminous quipu ledger, every magenta knot is one happy yesterday, her reflection sees a child holding a paper condor",
    "Amaru descending impossible floating terraces following a river of magenta transactions, quipu arrows and temporal doors spiraling into a dark obsidian passage, an old silhouette waiting below",
    "Amaru confronts a small old man in a worn copper-and-turquoise poncho inside the time market, their textile patterns mirror each other, five-minute bells vibrating in the air",
    "the Andean First-Sun terrace inside an opened yesterday, child Amaru and a boy fold a solar paper condor above a golden geometric mountain range, joyful magenta light",
    "old Tadeo and child Tadeo reflected together in a glass-solar lake while adult Amaru cries turquoise tears, a constellation of purchased happy yesterdays behind them",
    "Amaru places the final magenta bottle on a copper balance, her hand and old Tadeo's hand meet over the glass, braided timelines form a luminous textile knot",
    "Amaru's market stall is empty except for a ceramic condor and copper cup, Micaela and Tadeo watch a real sunset over Qhapaq-9, quipu lights going dark",
    "final wide view: Amaru and Tadeo walk together beneath a turquoise sun over impossible Andean terraces, a solar paper condor flies ahead, the last bottle hangs as a lamp behind them",
]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--start", type=int, default=1)
    parser.add_argument("--end", type=int, default=len(PROMPTS))
    parser.add_argument("--width", type=int, default=512)
    parser.add_argument("--height", type=int, default=768)
    args = parser.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    model = ZImageTurbo(
        model_config=ModelConfig.z_image_turbo(),
        model_path=MODEL,
        compute_precision=ComputePrecision.dtype_for("float16"),
    )
    for index, scene in enumerate(PROMPTS, start=1):
        if index < args.start or index > args.end:
            continue
        output = OUT / f"ayer_vol01_p{index:02d}.png"
        if output.exists():
            print(f"skip {index:02d}: {output.name}", flush=True)
            continue
        prompt = f"{STYLE}. Scene: {scene}. Keep Amaru consistent: copper braids, dark mantle with turquoise edge, ceramic boots."
        print(f"generate {index:02d}/{len(PROMPTS)}: {scene}", flush=True)
        image = model.generate_image(
            seed=7400 + index,
            prompt=prompt,
            num_inference_steps=9,
            width=args.width,
            height=args.height,
        )
        image.save(str(output), export_json_metadata=True)
        print(f"saved {output}", flush=True)
        gc.collect()
        mx.clear_cache()


if __name__ == "__main__":
    main()
