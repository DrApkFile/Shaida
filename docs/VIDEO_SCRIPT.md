# Demo video script (2:20)

The builder's script for the 2:20 video, as given on 2026-12-09. What is on screen, and what is said. The video is
built in `video/` (HyperFrames); its sources, captures and scene table are in [video/README.md](../video/README.md).
[VIDEO.md](VIDEO.md) and [RECORDING_RUNSHEET.md](RECORDING_RUNSHEET.md) are the earlier kit for a hand recording.

| # | Time | On screen | Voiceover |
|---|---|---|---|
| S1 | 0:00–0:10 | Landing page + title "Shaida — private, vouched income proofs on Aevum" | "To prove your income today, you hand over bank statements: every payer, every amount, every date. Shaida lets you prove only what's needed." |
| S2 | 0:10–0:22 | Landing scroll → app overview | "Shaida runs on Aevum testnet. Payers pay in tUSD8 through the Gloam shielded pool, and every payment is vouched by a registered payer." |
| S3 | 0:22–0:42 | Payer pays Ada (run 2) → explorer tx, zoom on payer | "Here, a registered payer pays Ada. The deposit is gasless, and the payment becomes a private note. On the explorer you can see which payer paid. That's public by design. Who got paid, and how much, stays private." |
| S4 | 0:42–0:57 | Ada's vault: run 2's three payments from 23 Nov → Sweep | "Ada opens her vault, sees three payments and sweeps them. Only swept payments count, so a payer can't pay and quietly claw it back." |
| S5 | 0:57–1:22 | Build proof link: From/To 23 Nov, threshold, reader Bola, expiry → "Step 3 of 3: Proving" (sped up) → Link ready | "Now she proves at least [X] tUSD8, from three vouched payments, on the twenty-third of November. The proof is built in her browser, about twenty seconds, sped up here. Her payment notes never leave her device. She names who can read it, Bola, and when it expires." |
| S6 | 1:22–1:40 | Bola's /v: code entered (masked) → VALID → Check on-chain | "Bola opens the link and enters his reader code. The proof checks against the verifier contract on Aevum. Valid. He learns that Ada cleared the bar, and nothing more. Anyone else who opens this link is refused." |
| S7 | 1:40–1:52 | Ada clicks Revoke → Bola's page shows REVOKED | "If Ada changes her mind, she revokes the link in one transaction. Bola's page now says revoked." |
| S8 | 1:52–2:05 | Bot: rent-check APPROVE → revenue-credit DECLINE with reasons | "Lenders can automate this. Our underwriting bot reads a proof link and applies a fixed policy, with no AI guessing. This one approves. This one declines, and lists why." |
| S9 | 2:05–2:12 | npm i shaida-sdk + the 13-line verify example → VALID | "Developers get the same checks from one npm package, shaida-sdk." |
| S10 | 2:12–2:20 | End card: repo URL, live site, "Limits: LIMITS.md" | "At today's testnet volume, timing can narrow things further. Our limits doc says exactly how. Shaida: prove enough, show nothing else." |

## Facts for the blanks (read on the live site, 2026-12-09)
- **[X] = 1.** The link in S5 shows "At least 1 tUSD8" from 3 payments on 23 Nov 2026 (run 2: 0.5 + 0.3 + 0.2).
- The page's progress line now reads "Step 3 of **4**: Proving 1 of 1" (a fourth step checks the link), not "3 of 3".
  Proving took 20.5 s in the recorded take.
- The bot's DECLINE lists four reasons on 9 Dec and five from 10 Dec 23:00 UTC; the voiceover states no number.

## Lines to check against LIMITS.md before recording the voice
These three lines say more than LIMITS.md and VIDEO.md ("What not to say") back up. The captions avoid them; the
voiceover is the builder's call.
- S6 "He learns that Ada cleared the bar, and nothing more." A reader also learns the payer of each payment and its
  timing, and on today's chain often the exact total (LIMITS.md, "What a reader who holds a proof link also learns").
  Suggested: "He learns she cleared the bar, from three vouched payments, and when they came."
- S6 "Anyone else who opens this link is refused." A reader code is a shared secret, not a login: anyone holding the
  link, the name and the code sees VALID. Suggested: "Without his code, the link is refused."
- S10 "show nothing else." Same reason as the first. Suggested: "prove enough, show less."
