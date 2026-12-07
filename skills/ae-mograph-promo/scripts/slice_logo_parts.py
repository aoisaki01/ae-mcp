"""
Decompose a transparent PNG logo (upper emblem + lower wordmark) into pixel-exact
mograph RGBA layers + logo_layout.json for After Effects Trim-Paths & per-letter animation.

Usage:
  python slice_logo_parts.py <input_logo.png> <output_dir> [--split-y 298] [--letters W,i,s,p]
"""
import argparse
import json
import os
import numpy as np
from PIL import Image, ImageDraw


def find_runs(mask_1d):
    runs = []
    in_run = False
    s0 = 0
    for idx, val in enumerate(mask_1d):
        if val and not in_run:
            in_run = True
            s0 = idx
        elif not val and in_run:
            in_run = False
            runs.append((s0, idx - 1))
    if in_run:
        runs.append((s0, len(mask_1d) - 1))
    return runs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input_png", help="Path to transparent RGBA brand logo PNG")
    ap.add_argument("out_dir", help="Directory to write sliced RGBA parts and logo_layout.json")
    ap.add_argument("--split-y", type=int, default=None, help="Row splitting upper emblem from lower wordmark (auto-detected if omitted)")
    ap.add_argument("--letters", type=str, default=None, help="Comma-separated letter labels matching wordmark runs (e.g. W,i,s,p)")
    ap.add_argument("--alpha-thresh", type=int, default=160, help="Solid alpha threshold to ignore soft drop shadows when finding letter gaps")
    args = ap.parse_args()

    im = Image.open(args.input_png).convert("RGBA")
    arr = np.array(im)
    H, W, _ = arr.shape
    os.makedirs(args.out_dir, exist_ok=True)

    # Auto-detect clean horizontal empty gap separating emblem (top) and wordmark (bottom)
    split_y = args.split_y
    if split_y is None:
        row_has = (arr[:, :, 3] > 20).any(axis=1)
        row_runs = find_runs(row_has)
        if len(row_runs) >= 2:
            split_y = (row_runs[0][1] + row_runs[1][0]) // 2
        else:
            split_y = int(H * 0.62)

    parts = {"canvas_w": W, "canvas_h": H, "split_y": int(split_y)}

    # 1. Save full-canvas aligned upper emblem + optional dark-pill vs colored-ribbon split
    top = arr[:split_y, :, :].copy()
    R, G, B, A = top[:, :, 0].astype(int), top[:, :, 1].astype(int), top[:, :, 2].astype(int), top[:, :, 3]
    is_colored = (A > 10) & ((R > 45) | (G > 45) | (B > 45))
    is_dark = (A > 20) & (~is_colored)

    emblem_full = np.zeros_like(arr)
    emblem_full[:split_y] = top
    Image.fromarray(emblem_full).save(os.path.join(args.out_dir, "logo_emblem_full.png"))

    if is_colored.any():
        ribbon = np.zeros_like(arr)
        ribbon[:split_y][is_colored] = top[is_colored]
        Image.fromarray(ribbon).save(os.path.join(args.out_dir, "logo_colored_mark.png"))

    if is_dark.any():
        by, bx = np.where(is_dark)
        parts["dark_bar_bbox"] = {
            "x0": int(bx.min()),
            "y0": int(by.min()),
            "w": int(bx.max() - bx.min() + 1),
            "h": int(by.max() - by.min() + 1),
        }
        pill_img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(pill_img)
        b = parts["dark_bar_bbox"]
        d.rounded_rectangle([b["x0"], b["y0"], b["x0"] + b["w"] - 1, b["y0"] + b["h"] - 1], radius=b["h"] // 2, fill=(8, 8, 12, 255))
        pill_img.save(os.path.join(args.out_dir, "logo_dark_bar.png"))

    # 2. Slice lower wordmark into individual letters (splitting 'i'/'j' dots automatically!)
    solid = arr[split_y:, :, 3] > args.alpha_thresh
    x_runs = find_runs(solid.any(axis=0))
    names = args.letters.split(",") if args.letters else [f"char_{k}" for k in range(len(x_runs))]
    if len(names) != len(x_runs):
        names = [f"char_{k}" for k in range(len(x_runs))]

    if x_runs:
        mids = [max(0, x_runs[0][0] - 8)]
        for k in range(len(x_runs) - 1):
            mids.append((x_runs[k][1] + x_runs[k + 1][0]) // 2)
        mids.append(min(W, x_runs[-1][1] + 9))

        for k, name in enumerate(names):
            cx0, cx1 = mids[k], mids[k + 1]
            y_runs = find_runs(solid[:, x_runs[k][0]:x_runs[k][1] + 1].any(axis=1))
            y_runs = [(split_y + y0, split_y + y1) for y0, y1 in y_runs]
            if len(y_runs) == 2:
                ymid = (y_runs[0][1] + y_runs[1][0]) // 2
                dy0, dy1 = max(split_y, y_runs[0][0] - 6), ymid
                Image.fromarray(arr[dy0:dy1, cx0:cx1]).save(os.path.join(args.out_dir, f"logo_{name}_dot.png"))
                parts[f"{name}_dot"] = {"x0": int(cx0), "y0": int(dy0), "w": int(cx1 - cx0), "h": int(dy1 - dy0)}
                sy0, sy1 = ymid, min(H, y_runs[1][1] + 10)
                Image.fromarray(arr[sy0:sy1, cx0:cx1]).save(os.path.join(args.out_dir, f"logo_{name}_stem.png"))
                parts[f"{name}_stem"] = {"x0": int(cx0), "y0": int(sy0), "w": int(cx1 - cx0), "h": int(sy1 - sy0)}
            elif y_runs:
                y0 = max(split_y, y_runs[0][0] - 6)
                y1 = min(H, y_runs[-1][1] + 10)
                Image.fromarray(arr[y0:y1, cx0:cx1]).save(os.path.join(args.out_dir, f"logo_{name}.png"))
                parts[name] = {"x0": int(cx0), "y0": int(y0), "w": int(cx1 - cx0), "h": int(y1 - y0)}

    layout_path = os.path.join(args.out_dir, "logo_layout.json")
    with open(layout_path, "w", encoding="utf-8") as f:
        json.dump(parts, f, indent=2)
    print(f"Sliced logo into {len(parts)} metadata entries -> {layout_path}")


if __name__ == "__main__":
    main()
