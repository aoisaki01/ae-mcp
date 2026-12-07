# 3D Cinema Camera Rig & Speed-Linked Optics Reference

## 1. Exact Camera & Rig Geometry (1080×1080 or 1920×1080, 60fps)

- Comp settings: `motionBlur: true`, `shutterAngle: 220`, `shutterPhase: -110`.
- `CAM_ZOOM = 1350` (~45mm cinema lens on 1080px canvas: rich 3D tilt depth without extreme corner stretching).
- Exact layer order at **top** of each Act comp (added *after* all 3D scene layers):
  1. `Cinema_Cam` (`ae_layer_add_camera`, `zoom: 1350`, `anchorPoint: [CX, CY, 0]`, `position: [CX, CY, -1350]`, parented to `Cam_Rig` via `ae_layer_set_parent_and_matte`).
  2. `Cam_Rig` (`ae_layer_add_null`, `threeDLayer: true`, `anchorPoint: [50, 50, 0]`, `position: [CX, CY, 0]`).
  3. `Cam_Optics_FX` (2D Adjustment Solid, `threeDLayer: false`, `adjustmentLayer: true` — flattens & applies optical warp/zoom-blur to the full 3D camera render!).
  4. All 3D scene layers (`Z = -220` foreground bokeh → `Z = 0` hero stage → `Z = +520` far backdrop scaled `215–220%`).
  5. Bottom 2D solid `BaseBG_2D` (`threeDLayer: false`) matching comp `bgColor`.

### Zoom Sign Law (Critical!)
- Camera sits at `Z = -1350` looking toward `Z = 0`.
- `Cam_Rig.Position[2] > 0` (**`+Z`**) → **ZOOM IN** (`+560` ≈ `1.7×` macro close-up; `+680` ≈ `2.0×` whip punch).
- `Cam_Rig.Position[2] < 0` (**`-Z`**) → **ZOOM OUT** (`-120` ≈ wide airy reveal; `-460` ≈ rapid pull-back exit).
- Safe limit: keep `Cam_Rig.Position[2] < 1350 + minLayerZ - 140` so foreground layers never clip behind the camera plane.

## 2. Verified AE 2024 Native Optics Effect MatchNames

Never query `ae_list_installed_effects` on live CEP. Use these exact matchNames and parameter IDs:

| Effect | MatchName | Key Parameters | Purpose |
|---|---|---|---|
| Optics Compensation | `ADBE Optics Compensation` | `-0001` Field of View (`0..90`)<br>`-0002` Reverse Lens Distortion (`1`) | Convex speed-warp during whip-zooms & shockwaves |
| Radial Blur | `ADBE Radial Blur` | `-0001` Amount (`0..48`)<br>`-0003` Type (`2` = Zoom)<br>`-0004` Antialiasing (`1` = Draft, fast streaks) | Radial speed lines on every fast zoom-in/out |
| Directional Blur | `ADBE Motion Blur` | `-0001` Direction (`0` = vertical, `90` = horizontal)<br>`-0002` Blur Length (`0..24`) | Whip-tilt / whip-pan directional streaks |
| Gaussian Blur | `ADBE Gaussian Blur 2` | `-0001` Blurriness (`0..45`)<br>`-0003` Repeat Edge Pixels (`1`) | Opening macro focus-pull & per-layer shallow-DOF rack focus |

## 3. Smooth C² Analytical Expression Library

Prefix every AE expression with these pure JS helpers (zero linear keyframes, zero mid-motion flat spots):

```js
function clamp01(v){ return Math.max(0, Math.min(1, v)); }
function easeOutExpo(u){ u = clamp01(u); return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u); }
function easeInExpo(u){ u = clamp01(u); return u <= 0 ? 0 : Math.pow(2, 10 * (u - 1)); }
function easeOutCubic(u){ u = clamp01(u); return 1 - Math.pow(1 - u, 3); }
function easeInCubic(u){ u = clamp01(u); return u * u * u; }
function easeInQuart(u){ u = clamp01(u); return u * u * u * u; }
function easeInOutCubic(u){ u = clamp01(u); return u < 0.5 ? 4*u*u*u : 1 - Math.pow(-2*u + 2, 3)/2; }
function spring(dt, freq, decay){
  if (dt <= 0) return 0;
  return 1 - Math.exp(-decay * dt) * Math.cos(freq * dt);
}
function bell(t, t0, dur, p){
  var u = (t - t0) / dur;
  if (u <= 0 || u >= 1) return 0;
  return Math.pow(Math.sin(u * Math.PI), p || 1.6);
}
```

## 4. Signature Camera Arcs

- **Opening Macro Focus-Pull Zoom-Out**: `z = 560 - 680 * easeOutExpo(time / 1.72)`, `FocusPull = 44 * (1 - easeOutExpo(time / 0.56))`, `ZoomBlur = 24 * (1 - easeOutExpo(time / 0.48))`.
- **Beat / Catch Camera Micro-Punch**: Sum damped sine kicks across event timestamps `catches[]`:
  `punchZ += Math.sin(dt * 24) * Math.exp(-dt * 12) * 46` + `punchY += imp * 16` + alternating `rotZ` shake `±1.8°`.
- **Shallow-DOF Rack Focus**: Push background panel back in Z (`0 → +125`), apply `ADBE Gaussian Blur 2` (`0 → 5.5px`), and drop foreground notification toast at `Z = -125` (`0px` blur) while tilting camera up (`Y: -42`, `RotX: +6.5°`).
- **Continuous Living Hold**: Never leave a hero hold frozen; add gentle drift (`z += easeOutCubic((time - tSettle)/dur) * 110`, `rotY += Math.sin(time * 1.6) * 4.5`).
