# makefun-robot-sourdough

[![make.fun · u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef](https://make.fun/badge/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef.svg)](https://make.fun/bounty/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef)
[![rank](https://make.fun/badge/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef/wwwaang3/makefun-robot-sourdough/rank.svg)](https://make.fun/bounty/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef)
[![reward](https://make.fun/badge/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef/wwwaang3/makefun-robot-sourdough/reward.svg)](https://make.fun/bounty/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef)

Entry for make.fun competition **`u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef`** (*"One Image: A Friendly Robot Trying to Bake Bread"*).

## Overview

A Pixar-style 3D concept art render (`1024×1024` JPEG) of a tiny, earnest retro copper-and-ivory kitchen robot dusted head-to-toe in white flour, proudly presenting an absurdly lopsided, steaming sourdough loaf on a sunlit morning bakery counter.

## Structure

- `main.ts` — Deterministic Node 22+ TypeScript entrypoint (Node built-ins only) that validates `assets/entry.jpg` (SOI/EOI markers, `SOF0`/`SOF2` `1024×1024` dimensions, `<= 1,048,576` byte cap, and SHA-256 integrity) and atomically writes `${MAKEFUN_OUTPUT_DIR || '/output'}/entry.png`.
- `assets/entry.jpg` — Final `1024×1024` JPEG artwork (`349,330` bytes).
- `.makefun/owner.json` — Competition ownership claim file.
- `LICENSE` — MIT License.

## Run Locally

```bash
MAKEFUN_OUTPUT_DIR=/tmp/robot_out node main.ts
```
