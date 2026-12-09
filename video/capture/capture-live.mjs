#!/usr/bin/env node
// Captures the demo video's footage from the live site (https://shaida.onrender.com, Aevum testnet 44005) in
// headless Chromium: stills and screencast frames of the real app. It sends no transaction: it never presses Sweep,
// Revoke, Record, Pay or Withdraw, and never ticks a consent box. Building a proof link and verifying are local or
// read-only (eth_call).
// Secrets: Ada's (demo) vault passphrase is read from ~/.config/shaida and goes to the page over CDP only. Bola's
// (demo) reader code is made on /v with nothing recording, kept in ~/.config/shaida/video-reader-code (mode 600,
// for the final frame check) and never written anywhere else; every code field is drawn as dots by CSS injected
// before the page loads, and the code card is never on screen while a frame is taken.
// Usage: node video/capture/capture-live.mjs <frames-dir>   (frames are large: keep them out of the repo)
import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { sleep, withChromium } from "./cdp.mjs";

const BASE = "https://shaida.onrender.com";
const REPO = fileURLToPath(new URL("../..", import.meta.url));
const STILLS = join(REPO, "video/assets/live");
const FRAMES = process.argv[2];
if (!FRAMES) throw new Error("usage: capture-live.mjs <frames-dir>");
const PRIVATE = join(homedir(), ".config/shaida");
const VAULT = join(PRIVATE, "ada-after-run-2.vault.json");
const PASS = readFileSync(join(PRIVATE, "ada-live-run-1.vault-passphrase"), "utf8").trim();
const SAMPLE = readFileSync(join(REPO, "README.md"), "utf8").match(/underwrite\?preset=rent-check#([A-Za-z0-9_-]+)\)/)[1];
let CODE = null;
// curl, not fetch: Node's fetch timed out on this machine while curl reached the site (2026-12-09).
const getJson = (url) => JSON.parse(execFileSync("curl", ["-sf", "-m", "90", url], { encoding: "utf8" }));
const scrub = (s) => { let t = String(s).split(PASS).join("[passphrase]"); if (CODE) t = t.split(CODE).join("[reader code]"); return t; };
const log = [];
const note = (s) => { const line = `${new Date().toISOString()} ${scrub(s)}`; log.push(line); console.log(line); };

// Drawn as dots before any script of the page runs: the code is never painted as text.
const MASK = `(() => { const css = 'input[name="reader-code"]{-webkit-text-security:disc !important} .reader-code{visibility:hidden !important}';
  const add = () => { const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st); };
  if (document.documentElement) add(); else document.addEventListener("DOMContentLoaded", add); })()`;
const desktop = { width: 1280, height: 720, scale: 2, mobile: false, init: [MASK] };
const phone = { width: 390, height: 844, scale: 2, mobile: true, init: [MASK] };
const facts = {};

async function unlock(ada) {
  await ada.until(`document.querySelector(".vault-bar") || document.querySelector("input[type=password]")`, 120_000, "vault gate");
  if (await ada.eval(`!!document.querySelector(".vault-bar")`)) return;
  await ada.setValue("input[type=password]", PASS);
  await ada.click({ text: "Unlock" }, "unlock");
  await ada.until(`document.querySelector(".vault-bar")`, 120_000, "vault unlocked");
}

async function main() {
  mkdirSync(STILLS, { recursive: true });
  const health = getJson(`${BASE}/api/health`);
  facts.health = { ok: health.ok, commit: health.commit, network: health.network ?? health.networks };
  note(`live site /api/health: ok ${health.ok}, commit ${String(health.commit).slice(0, 7)}`);
  const bot = getJson(`${BASE}/api/underwrite`);
  if (bot.recording?.enabled !== false) throw new Error(`the bot's recording is not off (enabled: ${bot.recording?.enabled}); stopping before anything is asked`);
  note("bot recording off (/api/underwrite enabled: false)");

  await withChromium({ port: 9351, base: BASE }, async (page) => {
    // S1/S2 landing, S3 explorer
    const site = await page("site", desktop);
    await site.goto("/");
    await sleep(2500);
    await site.still(join(STILLS, "landing-full.png"), true);
    await site.still(join(STILLS, "landing-top.png"));
    note("landing captured (1280 × 720 at 2×, full page)");
    await site.goto("https://explorer-test.qday.info/tx/0x98c64110aec9049f1745dd8564c7c5418c0aaf6dd6a0d184517cc4d16f68e27a");
    await sleep(8000);
    await site.still(join(STILLS, "explorer-vouchedpay-full.png"), true);
    await site.goto("https://explorer-test.qday.info/tx/0x98c64110aec9049f1745dd8564c7c5418c0aaf6dd6a0d184517cc4d16f68e27a?tab=logs");
    await sleep(8000);
    await site.still(join(STILLS, "explorer-vouchedpay-logs.png"), true);
    note("explorer: run 2's vouched pay 0x98c64110…, details and logs");

    // Bola (demo) makes a reader code with nothing recording, then hides it
    const bola = await page("bola", desktop);
    await bola.goto("/v");
    await bola.click({ text: "Get a code to give the person proving to you" }, "get a code");
    await bola.until(`document.querySelector(".reader-code")`, 10_000, "the code");
    CODE = await bola.eval(`document.querySelector(".reader-code").textContent.trim()`);
    if (!/^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){3}$/.test(CODE)) throw new Error("not a reader code");
    writeFileSync(join(PRIVATE, "video-reader-code"), CODE, { mode: 0o600 });
    chmodSync(join(PRIVATE, "video-reader-code"), 0o600);
    await bola.click({ text: "Done, hide it" }, "hide the code");
    note("Bola's reader code made with nothing recording; hidden (kept only in ~/.config/shaida, mode 600)");

    // Ada (demo) restores her run-2 vault
    const ada = await page("ada", phone);
    await ada.goto("/app/inbox");
    await ada.until(`document.querySelector("details summary")`, 120_000, "the vault box");
    await ada.eval(`document.querySelector("details summary").click()`);
    const { root } = await ada.send("DOM.getDocument", {});
    const { nodeId } = await ada.send("DOM.querySelector", { nodeId: root.nodeId, selector: "input[type=file]" });
    await ada.send("DOM.setFileInputFiles", { nodeId, files: [VAULT] });
    await ada.setValue("input[type=password]", PASS);
    await ada.click({ text: "Restore" }, "restore");
    await ada.until(`document.querySelector(".vault-bar") || document.querySelector("[role=alert]")`, 120_000, "vault open");
    if (!(await ada.eval(`!!document.querySelector(".vault-bar")`))) throw new Error(`restore refused: ${await ada.eval(`document.querySelector("[role=alert]").innerText`)}`);
    note("Ada's vault restored from ada-after-run-2.vault.json");

    // S4 inbox
    await ada.until(`document.querySelectorAll(".payment").length >= 3`, 240_000, "payments in the inbox");
    await sleep(4000);
    facts.inbox = await ada.eval(`[...document.querySelectorAll(".payment")].map(e => e.innerText.replace(/\\s+/g, " ").trim())`);
    note(`inbox: ${facts.inbox.join(" | ")}`);
    await ada.still(join(STILLS, "ada-inbox-full.png"), true);

    // S5 prove, recorded
    await ada.goto("/app/prove");
    await unlock(ada);
    await ada.until(`document.querySelector(".period-summary") && document.querySelector("input[name=from]")`, 240_000, "the prove form");
    await ada.setValue("input[name=from]", "2026-11-23");
    await ada.setValue("input[name=to]", "2026-11-23");
    await sleep(1500);
    facts.period = await ada.eval(`document.querySelector(".period-summary").innerText`);
    note(`period: ${facts.period}`);
    await ada.eval(`window.scrollTo(0, 0)`);
    await sleep(800);
    await ada.record(join(FRAMES, "s5-prove"));
    await sleep(1200);
    await ada.scrollTo({ css: "input[name=from]" }, "start");
    await sleep(1200);
    await ada.scrollTo({ css: "input[name=threshold]" });
    await ada.click({ css: "input[name=threshold]" }, "at least");
    await ada.typeText("1");
    await sleep(500);
    await ada.scrollTo({ css: "input[name=reader]" });
    await ada.click({ css: "input[name=reader]" }, "reader name");
    await ada.typeText("Landlord Bola");
    await sleep(400);
    await ada.click({ css: "input[name=reader-code]" }, "reader code");
    await ada.typeText(CODE, 35);
    await sleep(600);
    await ada.scrollTo({ css: "input[name=expiry]" });
    await sleep(900);
    facts.expiry = await ada.eval(`document.querySelector("input[name=expiry]").value`);
    await ada.scrollTo({ text: "Build proof link" });
    await ada.click({ text: "Build proof link" }, "build proof link");
    await ada.until(`document.querySelector(".link-result") || document.querySelector("section[aria-labelledby=prove] [role=alert]")`, 1_200_000, "proof link");
    const alert = await ada.eval(`document.querySelector("section[aria-labelledby=prove] [role=alert]")?.innerText ?? ""`);
    if (alert) throw new Error(`prove refused: ${alert}`);
    ada.mark({ kind: "linkReady" });
    await sleep(600);
    await ada.scrollTo({ css: ".link-result" }, "start");
    await sleep(2500);
    const proveRec = await ada.stopRecording();
    facts.proveMs = await ada.eval(`document.querySelector(".link-result").dataset.proveMs`);
    facts.linkReady = await ada.eval(`document.querySelector(".link-result dl").innerText.replace(/\\s+/g, " ")`);
    const link = await ada.eval(`document.querySelector(".link-box").innerText.trim()`);
    note(`S5 recorded: ${proveRec.frames.length} frames over ${proveRec.seconds.toFixed(1)} s; proving ${facts.proveMs} ms; ${facts.linkReady}`);
    await ada.still(join(STILLS, "ada-link-ready.png"));

    // S7 lead-in: the new link on Shared proofs, with its Revoke button (not pressed)
    await ada.goto("/app/shared");
    await unlock(ada);
    await ada.until(`[...document.querySelectorAll("button")].some(b => b.innerText.trim() === "Revoke")`, 120_000, "a Revoke button");
    await sleep(2000);
    await ada.still(join(STILLS, "ada-shared.png"));
    const revokeBox = await ada.box({ text: "Revoke" });
    facts.revokeButton = revokeBox;

    // S6 Bola verifies, recorded
    await bola.goto(`/v${link.slice(link.indexOf("#"))}`);
    await bola.until(`document.querySelector("input[name=reader-code]") && !document.querySelector("main button.btn.big").innerText.includes("ledger")`, 180_000, "the code field and the ledger read");
    await bola.eval(`document.querySelector("input[name=reader]").closest(".card").scrollIntoView({ block: "start" })`);
    await sleep(1500);
    await bola.record(join(FRAMES, "s6-verify"));
    await sleep(1000);
    await bola.click({ css: "input[name=reader]" }, "reader name");
    await bola.typeText("Landlord Bola");
    await sleep(300);
    await bola.click({ css: "input[name=reader-code]" }, "reader code");
    await bola.typeText(CODE, 35);
    await sleep(500);
    await bola.click({ css: "main button.btn.big:not([disabled])" }, "verify");
    await sleep(1500);
    if (!(await bola.eval(`!!document.querySelector("[data-verdict]") || document.querySelector("main button.btn.big").innerText.startsWith("Checking")`))) {
      note("S6: the first Verify click did not start a check; clicked again");
      await bola.click({ css: "main button.btn.big:not([disabled])" }, "verify");
    }
    await bola.until(`document.querySelector("[data-verdict]")`, 240_000, "verdict");
    bola.mark({ kind: "verdict" });
    await sleep(800);
    await bola.scrollTo({ css: "[data-verdict]" }, "start");
    await sleep(1800);
    facts.verdict = await bola.eval(`(() => { const e = document.querySelector("[data-verdict]"); return e.dataset.verdict + " " + (e.dataset.code ?? "") + ": " + e.innerText.replace(/\\s+/g, " ").slice(0, 300); })()`);
    await bola.scrollTo({ text: "Check on-chain" });
    await bola.click({ text: "Check on-chain" }, "check on-chain");
    await bola.until(`document.querySelector(".on-chain-ok") || document.querySelector(".on-chain [role=alert]")`, 120_000, "on-chain check");
    bola.mark({ kind: "onchain" });
    await sleep(600);
    await bola.scrollTo({ css: ".on-chain-ok" });
    await sleep(2500);
    facts.onchain = await bola.eval(`document.querySelector(".on-chain-ok")?.innerText ?? document.querySelector(".on-chain [role=alert]").innerText`);
    const verifyRec = await bola.stopRecording();
    note(`S6 recorded: ${verifyRec.frames.length} frames; ${facts.verdict}; ${facts.onchain}`);

    // S8 the bot, recorded (recording is off on the server; Record is never pressed)
    const lender = await page("lender", desktop);
    await lender.goto(`/underwrite?preset=rent-check#${SAMPLE}`);
    await lender.until(`document.querySelector("textarea[name=link]")?.value.length > 100`, 60_000, "the prefilled link");
    await sleep(1500);
    await lender.record(join(FRAMES, "s8-bot"));
    await sleep(800);
    await lender.scrollTo({ text: "Ask the bot" });
    await lender.click({ text: "Ask the bot" }, "ask (rent-check)");
    await lender.until(`document.querySelector("[data-decision]")`, 240_000, "a decision");
    lender.mark({ kind: "decision1" });
    await lender.scrollTo({ css: "[data-decision]" });
    await sleep(2500);
    facts.rent = await lender.eval(`(() => { const e = document.querySelector("[data-decision]"); return e.dataset.decision + " " + (e.dataset.codes ?? ""); })()`);
    await lender.scrollTo({ css: ".policy-switch" });
    const credit = await lender.eval(`[...document.querySelectorAll(".policy-switch [role=radio]")].map(b => b.innerText.trim())`);
    await lender.click({ text: credit.find((t) => /revenue|credit/i.test(t)) }, "revenue-credit");
    await sleep(600);
    await lender.scrollTo({ text: "Ask the bot" });
    await lender.click({ text: "Ask the bot" }, "ask (revenue-credit)");
    await lender.until(`document.querySelector("[data-decision=DECLINE]") || document.querySelector("[data-decision=INCONCLUSIVE]")`, 240_000, "a decision");
    lender.mark({ kind: "decision2" });
    await lender.scrollTo({ css: "[data-decision]" }, "start");
    await sleep(3000);
    facts.credit = await lender.eval(`(() => { const e = document.querySelector("[data-decision]"); return e.dataset.decision + " " + (e.dataset.codes ?? ""); })()`);
    const botRec = await lender.stopRecording();
    note(`S8 recorded: ${botRec.frames.length} frames; rent-check ${facts.rent}; revenue-credit ${facts.credit}`);
  });
}

const report = (ok, extra = "") => `# Video footage: live captures\n\nGenerated by \`node video/capture/capture-live.mjs\` (headless Chromium, the agent) against ${BASE}. Personas are demo. No transaction was sent: the script presses no Sweep, Revoke, Record, Pay or Withdraw button. The vault passphrase and Bola's reader code appear nowhere here; every reader-code field is drawn as dots.\n\nResult: ${ok ? "passed" : `FAILED${scrub(extra)}`}\n\n${log.map((l) => `- ${l}`).join("\n")}\n\n## Facts read from the pages\n\n\`\`\`json\n${scrub(JSON.stringify(facts, null, 1))}\n\`\`\`\n`;
main().then(
  () => { writeFileSync(join(REPO, "video/capture/CAPTURES.md"), report(true)); process.exit(0); },
  (e) => { note(`FAILED: ${e.message}`); writeFileSync(join(REPO, `video/capture/CAPTURES-FAILED-${Date.now()}.md`), report(false, `: ${e.message}`)); process.exit(1); },
);
