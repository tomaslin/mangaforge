# Local MangaForge on this Mac

Hardware detected: Apple M2, 10-core GPU, 16 GB unified memory.

## Recommended stack

| Job | Default | Why |
|---|---|---|
| Story breakdown, page beats, dialogue, JSON plans | Ollama + `qwen3:4b` | Small enough to leave memory for the app; strong structured reasoning and tool use. |
| Local image understanding / vision gate | Ollama + `gemma3:4b` | Gemma 3 4B is multimodal and has a 128K context window. |
| Bitmap manga generation | MFLUX + Z-Image Turbo 4-bit | Native MLX on Apple Silicon, keyless, scriptable, and sized for this Mac; the app now invokes it first. |
| Advanced image workflows | ComfyUI Desktop on Apple Silicon | Useful when you need graph-based references, LoRAs, ControlNet, or inpainting. |
| Native low-friction image experiments | Draw Things | Good for manual prompt/style exploration before turning a workflow into a repeatable ComfyUI graph. |

The 4B tier is the practical default for 16 GB unified memory. A 12B text/vision model can fit on paper, but it competes with the browser, Vite, ComfyUI, and diffusion memory. Keep the planner and image worker separate so the text model can be unloaded while an image is rendered.

## Install locally

```sh
brew install ollama
ollama serve
ollama pull qwen3:4b
ollama pull gemma3:4b
brew services start ollama
```

MFLUX is installed for this project with `uv tool install --upgrade 'mflux[hf_transfer]' --python 3.13`. The app uses the pre-quantized `filipstrand/Z-Image-Turbo-mflux-4bit` checkpoint by default, writes only PNG outputs, and exposes its readiness at `/api/local/status`. The first generation downloads the checkpoint into the Hugging Face cache; later generations reuse it. You can override `MFLUX_BIN`, `MFLUX_MODEL`, `MFLUX_STEPS`, or `MFLUX_QUANTIZE` in `.env` without adding a key.

For advanced image workflows, install ComfyUI Desktop for Apple Silicon and keep its API available at `http://127.0.0.1:8188`. The project does not require ComfyUI when MFLUX is available.

## Manga production loop

1. Send the story or chapter to `/api/local/story-breakdown`.
2. Store the returned structured outline as the story bible and page seeds.
3. Build each page prompt from the story's own bible and reference sheets.
4. Submit the page prompt to the local MFLUX worker (or a ComfyUI workflow when you explicitly need reference-image control).
5. Run deterministic gates, then the local `gemma3:4b` vision pass when Ollama is available.
6. Keep only bitmap outputs (`png`, `jpg`, or `webp`) in the story's asset directory.

## Why not one giant local model?

On a 16 GB M2, a compact planner plus a dedicated diffusion workflow is more reliable than keeping a large multimodal model resident during image generation. It also makes failures legible: story logic, prompt construction, image rendering, and visual review each have their own artifact and gate.

References: [MLX-LM](https://github.com/ml-explore/mlx-lm), [Ollama model library](https://ollama.com/library), [Gemma 3](https://registry.ollama.com/library/gemma3), [ComfyUI](https://github.com/Comfy-Org/ComfyUI), [Apple MLX Stable Diffusion example](https://github.com/ml-explore/mlx-swift-examples/tree/main/Applications/StableDiffusionExample), and [MLX-VLM](https://github.com/Neywa-Labs/mlx-vlm).

