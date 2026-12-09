# The 2:20 demo video

Made with [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache 2.0): `index.html` mounts one
composition per scene from `compositions/`, plus one captions layer. Script: [docs/VIDEO_SCRIPT.md](../docs/VIDEO_SCRIPT.md).

**Every app frame is the real app**: the live site (https://shaida.onrender.com, Aevum testnet 44005) captured in
headless Chromium on 9 Dec 2026, or a screenshot from a live run in `evidence/`. Nothing in the app is rebuilt in
HTML; the cursor, click ripples, zooms, captions and labels are drawn on top. Each shot carries a small label with
its source and date. No transaction was sent to make the video. Personas are demo.

## Scenes

| # | Time | Source | What it is |
|---|---|---|---|
| S1 | 0:00–0:10 | `assets/live/landing-top.png` | live landing page, 9 Dec 2026, + title |
| S2 | 0:10–0:22 | `assets/live/landing-full.png` | live landing page, whole length, scrolled |
| S3 | 0:22–0:30 | `evidence/ui-44005/390-07-pay1.png` → `assets/stills/` | Acme (demo) pays Ada, live run 2, 23 Nov 2026 |
| S3 | 0:30–0:42 | `assets/live/explorer-vouchedpay-logs.png` | explorer, run 2's vouched pay `0x98c64110…`, Logs tab, live 9 Dec: `Vouched(payerId 1, …)` |
| S4 | 0:42–0:47 | `evidence/ui-44005/390-10-inbox-seen.png` | Ada's inbox before "Sweep all 3", run 2, 23 Nov |
| S4 | 0:47–0:57 | `assets/live/ada-inbox-full.png` | the same three payments, swept, read live from Ada's vault, 9 Dec |
| S5 | 0:57–1:22 | `assets/live/s5-prove.mp4` | live recording, 9 Dec: the form at 1×, the build (proving 20.5 s) at 5× labelled "sped up 5×", Link ready at 1× |
| S6 | 1:22–1:40 | `assets/live/s6-verify.mp4` | live recording, 9 Dec, at 1×: Bola's name and code (dots), VALID, Check on-chain passed at block 5296961 |
| S7 | 1:40–1:43.6 | `assets/live/ada-shared.png` | live Shared proofs, 9 Dec: the new link's Revoke button (hovered, **not pressed**) |
| S7 | 1:43.6–1:52 | `evidence/revoke-live-44005/05`, `06`, `07` | the live revoke of 26 Nov 2026 (tx `0x920fd1f6…`, block 4139250), labelled as such |
| S8 | 1:52–2:05 | `assets/live/s8-bot.mp4` | live recording, 9 Dec, at 1.3× (labelled): README sample, rent-check APPROVE, revenue-credit DECLINE |
| S9 | 2:05–2:12 | `examples/verify-node.mjs`, `capture/sdk-run-2026-12-09.txt` | the real 13-line file and the real output of `npm i shaida-sdk` + the example on run 1's link, typeset as a terminal (the 12 s install wait is cut) |
| S10 | 2:12–2:20 | `assets/stills/shaida-wordmark.svg` | end card |

S9 is the one shot that is not a capture of a screen: the text is the run's output, character for character, drawn in
a terminal panel. It is labelled "Real output · 9 Dec 2026".

## How it was made
1. `node video/capture/capture-live.mjs <frames-dir>` drives the live site in headless Chromium at 2× and writes the
   stills to `assets/live/` and screencast frames to `<frames-dir>`; the log is `capture/CAPTURES.md`. It never
   presses Sweep, Revoke, Record, Pay or Withdraw. Ada's vault (`~/.config/shaida/ada-after-run-2.vault.json`) is
   unlocked over CDP; Bola's reader code is made with nothing recording and every code field is drawn as dots by CSS
   injected before the page loads.
2. `video/capture/encode.sh <frames-dir>` turns the frames into the MP4 clips (each frame held until the next; Chromium
   sends about 2 frames a second here, so typing is steppy) and copies the click marks used for the cursor.
3. `npx hyperframes render --output out/screen-nomusic.mp4 --quality delivery --workers 2`: picture and clicks.
4. Music, low under the voice (0.12 ≈ −18 dB, 2 s fade-in, 3 s fade-out), mixed with FFmpeg into `out/screen.mp4`
   (`capture/mix-music.sh`). The music file is not in git (licence not recorded).
5. `node video/capture/check-code-frames.mjs out/screen.mp4 <frames-dir>`: OCR over every frame of the render that
   differs from the one before it (1,594 of 4,200; ffmpeg `mpdecimate` keeps any frame where text appears) and every
   source image and screencast frame. Result in `capture/CODE-CHECK.md`.

Renders go to `out/` (gitignored).
