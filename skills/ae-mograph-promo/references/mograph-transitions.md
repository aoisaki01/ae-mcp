# Full-Mograph Transitions Playbook (Zero Slide/Opacity Slop)

Use hard frame-exact cuts between Act precomps in `Main_<Name>`, bridged physically by matching velocity, geometry, and optics across the cut boundary.

## 1. Spiral Inward Match-Cut (Act 1 → Act 2)
- **Outgoing (`tEnd - 0.65s → tEnd`)**: Corner accent shapes sweep inward along opposing curved arcs (`+Math.sin(u*PI)*205` vs `-Math.sin(u*PI)*205`) toward center `[540, 475]` while spinning `±320°`. Simultaneously `Cam_Rig` whip-zooms IN (`+650`), `RotZ` kicks `+11.5°`, `ZoomBlur` spikes `0 → 40`, and `OpticsWarp FOV` spikes `0 → 66`.
- **Incoming (`0.00s → 0.45s`)**: Two hero cards start tightly stacked at `[510, 465]` / `[570, 472]` with `Cam_Rig` zoomed IN (`+500`) and `ZoomBlur 34 → 0` / `OpticsWarp 52 → 0`, then elastically pull OUT (`-115`) as outer cards 3D-flip (`RotateY: ±84° → 0°`) and fan out radially from behind the stack.

## 2. Element Swallow Whip-Zoom + Liquid Shockwave Ring (Act 2 → Act 3)
- **Outgoing (`tEnd - 0.36s → tEnd`)**: A dark foreground container/notch moves to center `[540, 540]` and scales `84% → 350%` while `Cam_Rig` rockets IN (`+680`), wrapped by an expanding cyan/violet `fx_shockwave_ring.png` (`scale 12% → 252%`, bell opacity) + `OpticsWarp FOV 0 → 88` + `ZoomBlur 0 → 46`.
- **Incoming (`0.00s → 0.36s`)**: Next Act's dark pill starts oversized (`scale [155, 240]`) at `Cam_Rig Z = +540`, then snaps down elastically to `[100, 100]` as camera whip-zooms back out (`ZoomBlur 38 → 0`, `OpticsWarp 62 → 0`).

## 3. Dynamic Island Stretch-Morph (Compact Pill → Full Panel)
- Outgoing compact pill stretches `scaleX +18%`, `scaleY +85%` over `0.12s` right before hard handoff (`time < tSwitch ? 100 : 0`).
- Incoming full panel springs from `[72, 28]` → `[96, 96]` simultaneously with camera elastic zoom-out (`-275`), `ZoomBlur` bell `26`, and `OpticsWarp` bell `38`.

## 4. Physical 3D Card Flip (`±90°` Edge-On Handoff)
- Outgoing panel flips `RotateY: 0° → -90°` (`easeInCubic`, `0.14s`) and turns `Opacity: 0` at exact `tFlip`.
- Incoming panel turns `Opacity: 100` at exact `tFlip` and completes `RotateY: +90° → 0°` with damped `spring(time - tFlip, 12.0, 7.6)`.
- Sync `Cam_Rig.RotateY` with a `-20°` bell whip + `ZoomBlur` bell `34` + `OpticsWarp` bell `50`.

## 5. White Circle Iris Wipe + Shockwave Ring (Dark UI → Clean Minimal Pause)
- Native 3D AE Circle Shape (`[100, 100]`, roundness `50`, filled with next Act's light background hex `#f8f9fc`, `Z = -170`) scales `0% → 2600%` (`easeInCubic`, `0.28s`) inside an expanding `fx_shockwave_ring.png` (`Z = -190`) + camera whip-zoom OUT (`-460`) + `OpticsWarp 84`.
- Incoming Act opens with a gentle echoing `fx_shockwave_ring.png` (`scale 45% → 240%`, fading out) while camera pulls out from `+480 → -55`.

## 6. Black Orb Implosion Match-Cut (CTA → Dynamic Island Logo Reveal)
- Outgoing CTA text & icon collapse smoothly (`scale 100% → 0%`) into dead center while a native AE jet-black vector circle (`74×74`, `#09090d`, `Z = -35`) springs into `[540, 455]` as camera whip-zooms IN (`+580`, `ZoomBlur 48`, `OpticsWarp 74`).
- Incoming Logo Act opens with that exact `[74, 74]` jet-black vector pill at `[540, 455, -35]` shooting up and stretching horizontally into the brand's crown pill.

## 7. Micro-Element Reveals (Replacing Fade-Ins Everywhere)
- **Headlines & Taglines**: Clip through a tight invisible 3D `TrackMatteType.ALPHA` rectangle at identical `Z`; slide up with `spring` + subtle squash-stretch (`[100 - sq*18, 100 + sq*26]`).
- **Pills & Theme Bars**: Reveal through an animated rounded-rectangle `TrackMatteType.ALPHA` whose `ADBE Vector Rect Size` springs from `[0, 0]` → `[fullW, fullH]` like an unfolding Dynamic Island.
- **Mograph Accent Sparks**: 4–8 radial native AE strokes (`Round Cap`) driven by `ADBE Vector Filter - Trim` (`End: 0→100%`, `Start: 0→100%` lagging `0.08–0.10s`).
