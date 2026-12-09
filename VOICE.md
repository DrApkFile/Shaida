# VOICE: the 2:20 voiceover, for the teleprompter

Read at a calm pace (about 2.3 words a second). Each block fits its time on screen with a breath to spare.
One file per scene (voice/s01.wav … s10.wav), or one take with a clap at the start.

---

## S1 · 0:00–0:10

To prove your income today, you hand over bank statements:
every payer, every amount, every date.

Shaida lets you prove only what's needed.

---

## S2 · 0:10–0:22

Shaida runs on Aevum testnet.

Payers pay in tUSD8 through the Gloam shielded pool,
and every payment is vouched by a registered payer.

---

## S3 · 0:22–0:42

Here, a registered payer pays Ada.

The deposit is gasless,
and the payment becomes a private note.

On the explorer you can see which payer paid.
That's public by design.

Who got paid, and how much, stays private.

---

## S4 · 0:42–0:57

Ada opens her vault, sees three payments, and sweeps them.

Only swept payments count,
so a payer can't pay and quietly claw it back.

---

## S5 · 0:57–1:22

Now she proves at least one tUSD8,
from three vouched payments,
on the twenty-third of November.

The proof is built in her browser,
about twenty seconds, sped up here.

Her payment notes never leave her device.

She names who can read it, Bola,
and when it expires.

---

## S6 · 1:22–1:40

Bola opens the link and enters his reader code.

The proof checks against the verifier contract on Aevum.

Valid.

He learns she cleared the bar,
from three vouched payments, and when they came.

Without his code, the link is refused.

---

## S7 · 1:40–1:52

If Ada changes her mind,
she revokes the link in one transaction.

Bola's page now says revoked.

---

## S8 · 1:52–2:05

Lenders can automate this.

Our underwriting bot reads a proof link
and applies a fixed policy, with no AI guessing.

This one approves.

This one declines, and lists why.

---

## S9 · 2:05–2:12

Developers get the same checks
from one npm package, shaida-sdk.

---

## S10 · 2:12–2:20

At today's testnet volume, timing can narrow things further.
Our limits doc says exactly how.

Shaida: prove enough, show less.

---

### Cues (what is on screen when)
- S5: the proving part plays sped up from about 1:09 to 1:16; "Link ready" appears at about 1:18.
- S6: VALID fills the screen at about 1:32. Say "Valid." there.
- S8: APPROVE at about 1:55, DECLINE at about 2:02.

### Three lines changed from docs/VIDEO_SCRIPT.md
Changed so the voice says only what LIMITS.md backs up (a reader also learns who paid and when; a reader code is a
shared secret, not a login). The originals, if you choose them anyway:
- S6 "He learns that Ada cleared the bar, and nothing more."
- S6 "Anyone else who opens this link is refused."
- S10 "Shaida: prove enough, show nothing else."
