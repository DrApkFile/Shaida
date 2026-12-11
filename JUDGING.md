# JUDGING: where each criterion can be seen

Criteria and weights from [briefing/EVENT.md](briefing/EVENT.md) (qday.io, out of 100; ecosystem contribution is
DoraHacks' extra criterion and has no weight). Live site: https://shaida.onrender.com. Video:
https://youtu.be/_uHQsAv5W5k (times from the scene table in [video/README.md](video/README.md)). Explorer:
`https://explorer-test.qday.info/tx/<hash>`. All judge steps are read-only; their date limits are in README's
[60-second judge path](README.md#the-60-second-judge-path).

| Criterion | Weight | Files | Live | Tx / evidence | Video |
|---|---:|---|---|---|---|
| Innovation and originality | 20 | `packages/shaida-proofs/circuits/income.circom`, `contracts/src/ShaidaLedger.sol`, DECISIONS D3, D9, D30, D35, D36 | `/v` with run 1's link (landing: "See a live proof") | run 1 attest [`0xf8c1b89b…`](https://explorer-test.qday.info/tx/0xf8c1b89b50c79f2891b254f1ca3b297e1e5bb796af64f292b72a2a28f0645441); `evidence/live-44005-run1.md` | 0:42–1:40 (sweep, prove, verify) |
| User experience and presentation | 15 | `DESIGN.md`, `web/src/app/` | `/`, `/v`, `/app/prove`, `/underwrite` at 390 px | `evidence/live-44005-run2.md` (clicked by hand), `evidence/judge-ui/report-390.md` (11 Dec 2026) | 0:57–1:40 |
| Technical quality and platform integration | 15 | `contracts/src/IncomeVerifier.sol`, `packages/shaida-relay/`, `packages/shaida-index/`, `tools/gate.sh`, `tools/check-shanghai.mjs` | `/api/health` (commit, chain 44005, store) | run 1 gasless deposit [`0x3304a6f5…`](https://explorer-test.qday.info/tx/0x3304a6f52d75143f5c958fae450e62e4f422bc7bf755cf2c40d5d49156e4c9ea); `evidence/fork-gas.md`, `evidence/gate/9aec406.md`, `evidence/presubmit-audit.md` | 0:22–0:42 (gasless deposit, explorer) |
| Real-world utility | 15 | `config/underwrite-policies.json`, `web/src/lib/templates.ts`, `packages/sdk/README.md`, SUBMISSION.md "How it scales" | `/underwrite`, `/v?for=merchant`, `/llms.txt`, `/.well-known/agent.json` | bot attest [`0xc2caccd4…`](https://explorer-test.qday.info/tx/0xc2caccd4db89f8b0dccc0d67e7cf7df0491fec304248b2bc58c8fe137075a415); `evidence/underwrite-live-44005.md` | 0:00–0:22, 1:52–2:05 (bot) |
| Safety, trust and controls | 15 | `THREAT_MODEL.md`, `LIMITS.md`, `contracts/src/Revocations.sol`, `ceremony/TRANSCRIPT.md` | `/v` code button; run 1's link with another name → WrongReader | revoke [`0x920fd1f6…`](https://explorer-test.qday.info/tx/0x920fd1f6ad1b529440a1500e3215e411ea94c80e21bdc14545c36d9d222ef8b2) (block 4139250); `evidence/revoke-live-44005.md`, `evidence/privacy-audit.md` | 1:22–1:52 (code, revoke), 2:12–2:20 (limits) |
| Demo | 10 | `PROOF_PLAN.md`, README "Verify it yourself" and "60-second judge path" | the judge path, steps 1–6 | run 2 vouched pay [`0x98c64110…`](https://explorer-test.qday.info/tx/0x98c64110aec9049f1745dd8564c7c5418c0aaf6dd6a0d184517cc4d16f68e27a); `evidence/eligibility.md` | whole video |
| Documentation | 10 | `README.md`, `CLAIMS.md` (checked by `make gate`), `PRD.md`, `DECISIONS.md`, `DEPLOY_RENDER.md`, `deployments/aevum.json` | — | `evidence/aevum-deployment.md` (16 addresses, 14 verified) | 2:12–2:20 |
| Ecosystem contribution | — | `packages/sdk/`, `examples/verify-node.mjs`, `examples/rental-check/`, `NOTICE.md` | https://www.npmjs.com/package/shaida-sdk | `evidence/sdk/npm-install-0.2.0.md` | 2:05–2:12 (npm + example) |

Not built, and every limit with its scope, reason and next step: README "Real, simplified, not built",
[LIMITS.md](LIMITS.md), [ROADMAP.md](ROADMAP.md).
