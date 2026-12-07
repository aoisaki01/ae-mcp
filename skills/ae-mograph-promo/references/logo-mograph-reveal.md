# Real-Logo Native AE Vector Mograph Reveal

Animate a real brand logo PNG with studio-grade vector motion graphics **without** replacing the logo with a generic approximation.

## 1. Decompose the Real Logo PNG (`scripts/slice_logo_parts.py`)
1. Separate the upper mark into structural components (e.g., geometric bar/pill + glossy ribbon/icon PNG aligned on the original canvas size).
2. Threshold solid glyph pixels (`alpha > 160`) to find exact wordmark letter `x`-runs and vertical splits (such as `i`-dot vs `i`-stem), slicing each letter with `6–10px` soft-shadow padding clipped at midpoints between adjacent letters.
3. Export `logo_layout.json` storing `{ canvas_w, canvas_h, pill_bbox, <letterKey>: { x0, y0, w, h } }`.
4. Visually inspect the separated ribbon/icon PNG via `read_file` to verify clean boundaries.

## 2. Exact Comp-Space Coordinate Math
Given hero scale `LS` (e.g. `0.80`) centered at `[LOGO_CX, LOGO_CY, LOGO_Z]`:
- Logo top-left origin in comp space:
  `OX = LOGO_CX - (canvas_w / 2) * LS`
  `OY = LOGO_CY - (canvas_h / 2) * LS`
- Any sliced part `m` anchored at its **bottom-center `[m.w / 2, m.h, 0]`** (for baseline squash-and-stretch):
  `px = OX + (m.x0 + m.w / 2) * LS`
  `py = OY + (m.y0 + m.h) * LS`

## 3. Five-Beat Logo Choreography (1.75s)

1. **Dynamic Pill / Frame Morph (`0.00s → 0.28s`)**:
   - Build geometric bar/pill as a native 3D AE `ADBE Vector Shape - Rect` (`roundness = pillH / 2`) so corners stay mathematically circular while `ADBE Vector Rect Size` springs from `[74, 74]` → `[pillW, pillH]`.
2. **Trim-Paths Alpha Track Matte Unfurl (`0.16s → 0.60s`)**:
   - Place the real glossy ribbon/emblem PNG at `[LOGO_CX, LOGO_CY, LOGO_Z]`, `scale = LS * 100`.
   - Create a 3D Shape Layer (`enabled: false`, same `Z = LOGO_Z`) tracing the centerline cubic-Bezier spline of the emblem with Round Cap + Round Join (`ADBE Vector Stroke Line Cap: 2`, `Join: 2`) and `ADBE Vector Filter - Trim`.
   - Set `TrackMatteType.ALPHA` on the real PNG pointing to the Trim-Path shape layer.
   - Animate `Trim End`: `100 * easeOutExpo((time - 0.16) / 0.44)`.
   - **Critical zero-clip trick**: Ramp `ADBE Vector Stroke Width` from `150` → `290` across `0.46s → 0.64s` (`150 + 140 * easeOutCubic((time - 0.46) / 0.18)`) so the ribbon writes cleanly along its path AND 100% of inner folds/valleys uncover with zero jagged mask notches!
   - Optional leading energy streak: duplicate path at `LOGO_Z - 3` (`blendingMode: "ADD"`, narrow `22px` bright tint), `Trim Start` trailing `Trim End` by `0.06s`, and fade opacity cleanly to `0` by `0.58s` so no stray dot lingers at the endpoint.
3. **8 Radial Trim-Path Mograph Burst Sparks (`0.22s` & `0.48s`)**:
   - Place 8 radial stroke lines around the emblem (`r0=205 → r1=278`, alternating brand accent colors, `8px` Round Cap). Drive `Trim End` (`0.22s`) and `Trim Start` (`+0.09s` lag) for crisp shooting bursts.
4. **Per-Letter Squash-and-Stretch + Bouncing Accent Dot (`0.40s → 0.78s`)**:
   - Create one shared 3D `A5_Wordmark_ClipMatte` covering the exact wordmark vertical band (`enabled: false`, `Z = LOGO_Z`).
   - Attach each real letter slice (`W`, `i_stem`, `s`, `p`) with `TrackMatteType.ALPHA`, anchored at `[m.w/2, m.h, 0]`, staggered `0.05–0.06s` apart:
     - Position Y springs from `py + 150 → py`.
     - Scale squashes & stretches: `[base * (1 - sq*0.24), base * (1 + sq*0.34), base]` where `sq = Math.sin(dt*19) * Math.exp(-dt*9.5)`.
   - Drop accent pieces (like `i_dot`) from `dotY - 78` (off the upper emblem) with elastic `spring(dt, 16.5, 7.2)` and micro-squish on landing!
5. **Dynamic Island Expanding CTA Pill + Foreground Bokeh (`0.68s → 1.75s`)**:
   - Unfold the URL/GitHub pill via an expanding rounded-rect `TrackMatteType.ALPHA` (`ADBE Vector Rect Size` springing `[0,0] → [680,140]`), clip-reveal the tagline underneath, and float 2 blurred corner shapes (`Z = -220`, `Gaussian Blur 4.5px`) for foreground 3D parallax during the final velvety camera dolly-in.
