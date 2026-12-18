# Product Image Studio — Newcastle Electronics

Turns manufacturer / catalogue product images into 2048 × 2048 studio-style ecommerce
photos on pure white, each in two versions:

| Version | File | What it is |
|---|---|---|
| A — Clean | `output/clean/NC-860-Clean.png` | Product only. No logo, no text. |
| B — Newcastle | `output/newcastle/NC-860-Newcastle.png` | Same photo + official Newcastle logo, bottom-left. |

Plus WebP copies for the website (`output/web/` 1200px, `output/web/thumbs/` 600px), a
side-by-side comparison per product (`output/compare/`) and a QC report
(`output/reports/<batch>/report.md` and `report.html`).

## Submitting new images (the simple way, Windows)
1. Copy the manufacturer images into `tools/product-image-studio/inbox/`.
   Name each after the product: `NC 860.png`, `NC 905G.jpg`. Start a name with `URGENT`
   to put it first (`URGENT NC 406G.png`).
2. Double-click `run-studio.bat`. The first run installs Python packages and downloads two
   free models (~215 MB). Each image then takes about 30–60 seconds.
3. The `output` folder opens. Approved images are in `clean/`, `newcastle/` and `web/`;
   anything that needs a human look is in `review/`.

You can also point it at any folder: `run-studio.bat --input "C:\Users\elvis\Desktop\Old Laptop\Newcastle\From Catalogue"`,
or set `paths.input_dir` in `config.yaml`. Originals are never changed.

With Claude Code: ask *"use the product-image-studio agent to process the inbox"*. The agent
(`.claude/agents/product-image-studio.md`) runs the tool, then opens every comparison image
and checks burners, knobs and shape against the original before reporting.

## What it does to each image
1. Finds the product on the catalogue page and leaves the spec table, model label and
   highlights behind.
2. Removes the background (ISNet model, local) and fills reflections so glass/steel stay solid.
3. Upscales with **EDSR** super-resolution — a faithful model that sharpens real detail and
   does not invent parts (unlike generative "AI enhance" tools).
4. Gentle studio finish: local contrast on steel and glass (reduced automatically on black
   glass so it stays black), sharpening, consistent framing (82% width, same position for every
   product), and a soft natural shadow.
5. Adds the official logo for version B.
6. Runs QC, retries more conservatively if the product changed, otherwise sends it to review.

## Logo
`config.yaml → logo` points to `public/logo.png` — the website's own logo file, the same mark
used in the site header and on the existing product photos — locked by SHA-256 checksum.
If that file is missing or changed, the studio stops branding, still makes Clean images, and
sends a `logo_missing` alert to the PA. Default placement: bottom-left, 12% of image width
(246 × 45 px at 2048), 3% margin, 100% opacity. All configurable.

## Quality control (automatic)
| Check | Pass level |
|---|---|
| Structural similarity to original | ≥ 0.80 |
| Original edges still present | ≥ 70% |
| Colour shift inside the product | mean ΔE ≤ 6 |
| Aspect ratio change | ≤ 1% |
| Sharper than a plain upscale | yes |
| Canvas border and everything outside product + shadow | exactly #FFFFFF |
| Logo: approved file, position, size, aspect, clear of product, nothing else changed | all |

Automatic checks cannot count burners. The agent, or a person, must look at each
`compare/*.jpg` before images go live.

## PA / Chief of Staff
Every run writes `pa-outbox/events.jsonl` and `pa-outbox/latest-batch.md`:
`batch_enhanced`, `branded_generated`, `logo_missing`, `qc_failed`, `manual_review`, with
urgent items flagged. Set the environment variable `PA_WEBHOOK_URL` to also POST each event
to a PA endpoint. `python studio.py status` lists approved / review / waiting (incomplete).

## Costs and limits
- Free: everything runs on your PC; no API keys, no paid services.
- Output can only be as detailed as the source. Catalogue cut-outs are ~400 px wide, so the
  2048 px result is clean and sharp at website sizes but will not match a real studio shoot
  when zoomed to 100%.
- Optional paid upgrade (not enabled): generative image-to-image editors (e.g. Photoroom,
  Claid.ai, Adobe Firefly) can give a more "photographed" look for a per-image or monthly fee
  (check current pricing before signing up), but they can alter product details, so every result would still need the
  same QC. Ask before enabling.
- Nothing here uploads to the website. Publishing new photos is a separate, approved step.
