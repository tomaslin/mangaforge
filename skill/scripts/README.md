# comic_compose.py

Needs Pillow: `pip install pillow --break-system-packages`. All sizes default to US comic trim (6.625 x 10.25 in), 0.125 in bleed, 0.25 in safe area, 300 dpi.

```bash
# page: panels + balloons/captions/SFX (use --rtl for manga order; --no-letters for art only)
python3 comic_compose.py page layout.json --out p03.png

# cover set (front, back, title page): art + type + trade dress; --guides draws trim/safe boxes
python3 comic_compose.py cover cover_front.json --out cover_front.png
python3 comic_compose.py cover cover_back.json  --out cover_back.png
python3 comic_compose.py cover title_page.json  --out title_page.png

# preflight: size/dpi, value contrast, busy-edge heuristic, thumbnail test, text contrast
python3 comic_compose.py check cover_front.png --boxes cover_front.boxes.json --spec-json cover_front.json

# package: book.pdf, book.cbz (+ComicInfo.xml), contact_sheet.png, alt_text.txt
python3 comic_compose.py package ./out --title "Title" --writer "Name" --summary "..." [--rtl]
```

Files in the package folder: `cover_front.png`, `title_page.png`, `p01.png`, `p02.png`, ..., `cover_back.png` (pages must be named `pNN.png`).
`examples/` holds sample layout and cover JSON (reference your own images by relative path). Fonts: the script looks for common bold system fonts; pass `--font /path/to/font.ttf` for a comic lettering font. `check` is advisory: the edge and contrast numbers are heuristics, not a printer's preflight.
