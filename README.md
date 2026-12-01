# Nightshift Paws

> **GitHub Game Off 2026** — Theme: **SHIFT**
>
> Slide a rooftop floor lamp along nocturnal Istanbul terraces to shift cast shadows from hanging laundry into solid bridges for a stray tabby cat walking home.

---

## Gameplay

Your cat walks steadily across moonlit stone rooftops toward a warm glowing apartment window. Gaps between roofs are impassable unless **cast shadows** from hanging sheets, towels, striped awnings, and terracotta cloths fully cover the cat's paws.

- **7 Hand-Tuned Stages (`B1–B7`):**
  1. **B1 · Warm Window (`Sıcak Pencere`)** — Straight terrace rail, single shadow bridge.
  2. **B2 · Between Two Roofs (`İki Çatı Arası`)** — Two disjoint shadow bridges (cream sheet + blue towel).
  3. **B3 · Narrow Shade (`İnce Gölge`)** — Vertical wall rail & live-tracking narrow diagonal shadow.
  4. **B4 · Corner Turn (`Köşe Dönüşü`)** — L-shaped corner rail that stretches the terracotta cloth's shadow as you round the turn.
  5. **B5 · Courtyard Turn (`Avlu Dönemeci`)** — Four roofs, three cloths (striped awning, cream sheet, blue towel) on an L-corner rail.
  6. **B6 · Three Islands (`Üç Ada`)** — Curved 112° arc rail across staggered rooftop islands under a starry sky.
  7. **B7 · Homeward (`Eve Dönüş`)** — Five rooftops, four bridges along the arc rail leading to the wide-open home window with billowing lace curtains and cat bowls.
- **Tactile Atmosphere:** Smooth westward crescent moon progression from B1 to B7 over a unified hillside neighborhood, cycling neighbor room lights, chimney plumes, drifting night clouds, fireflies, swifts, shooting stars, and a 100% procedural Web Audio nocturnal soundscape (breeze, night pad, crickets, distant owl, acoustic paw taps, bridge harp chimes, and formant-synthesized cat meows).
- **Bilingual UI:** Full Turkish (`TR`) and English (`EN`) support with automatic browser language detection and one-click toggle.

---

## Controls

| Action | Keyboard | Mouse / Touch |
|---|---|---|
| Slide lamp left | `Left Shift` or `←` | Hold **Left** button |
| Slide lamp right | `Right Shift` or `→` | Hold **Right** button |
| Briefly pause cat (max 3 per stage) | `Both Shifts` or `Space` | Tap **Stop** button |
| Start / Next stage | `Enter` / `Space` / Arrow | Tap **Start** / **Next** |
| Restart stage | `R` | Tap **Restart** |
| Toggle sound | `M` | Tap **Sound** button |

---

## Technical Overview

Built with **zero frameworks and zero runtime dependencies** — pure HTML5 Canvas 2D, vanilla JavaScript, and Web Audio API:

- `index.html` (and `warm-window.html`) — Playable 2.5D game entry point.
- `src/physics.js` — 2.5D ray-cast cloth shadow projection, polyline/L-corner/arc rail kinematics, multi-segment route evaluation, and paw-support coverage.
- `src/warm-window-layout.js` — Calibrated perspective roof projections and 7-stage puzzle geometry (`B1–B7`).
- `src/warm-window-art.js` — Dynamic rooftop lighting, cast shadow masks, 2.5D painter's depth sorting, cloth breeze simulation, and per-level neighborhood liveness.
- `src/warm-window-cat.js` — Four-beat locked-paw procedural gait with analytical 2-bone IK limbs and steep-climb foreshortening.
- `src/warm-window-audio.js` — Procedural Web Audio synthesizer (pink-noise breeze, nocturnal pad, crickets, owl, footsteps, harp lock-in chords, dual-formant cat meows).
- `src/warm-window.js`, `src/warm-window-light.js`, `src/scenes-prototype.js`, `src/i18n.js` — Game loop, surface lighting, base scenes, and TR/EN localization.
- `test/*.test.cjs` — 62 automated Node tests verifying shadow physics, gait paw-locking, lamp & cloth visual clearances, and 3-star solvability across all 7 stages.

---

## Running Locally & Tests

Serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8123
# Open http://127.0.0.1:8123/
```

Run the full automated verification suite (Node.js 20+):

```bash
node --test test/*.test.cjs
```

---

## AI Usage Disclosure

In accordance with **GitHub Game Off 2026** guidelines, AI tools were used transparently during development:
- **Visual Assets:** The painterly nocturnal rooftop backdrops (`assets/**/catilar-*.jpg`), tabby cat sprite sheet (`kedi-v4.png`), and floor lamp sprite (`zemin-lambasi-v5.png`) were generated with AI image generation tools and refined/composited programmatically (e.g., consistent skyline alignment, sky color grading, and parabolic moon arc compositing).
- **Code & Design Assistance:** AI coding assistants (Antigravity / Gemini, OpenAI Codex CLI, and GitHub Copilot CLI) were used for iterative level geometry calibration, procedural Canvas/Web Audio engineering, debugging, and automated test authoring under human creative direction and live playtesting.

---

## License

MIT License — see [LICENSE](LICENSE).
