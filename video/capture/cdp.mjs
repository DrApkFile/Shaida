// Headless Chromium over the DevTools protocol for the video's captures of the live site. Modelled on
// tools/ui-cdp.mjs, with two additions: CDP events (for Page.screencastFrame) and real input (mouse clicks at an
// element's centre, typing one character at a time), so the footage is the live app doing what a person does.
// Each page() is its own browser context (own localStorage: one vault each).
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function debuggerUrl(port) {
  for (let i = 0; i < 300; i++) {
    try { return (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; } catch { await sleep(200); } // not listening yet
  }
  throw new Error("chromium did not open its debugging port");
}

function connect(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const waiting = new Map();
  const listeners = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && waiting.has(msg.id)) {
      const { ok, bad } = waiting.get(msg.id);
      waiting.delete(msg.id);
      msg.error ? bad(new Error(`${msg.error.message} ${msg.error.data ?? ""}`)) : ok(msg.result);
    } else if (msg.method) for (const l of listeners) if (l.method === msg.method && l.sessionId === msg.sessionId) l.fn(msg.params);
  };
  const ready = new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  const send = (method, params = {}, sessionId) => ready.then(() => new Promise((ok, bad) => { const n = ++id; waiting.set(n, { ok, bad }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); }));
  const on = (method, sessionId, fn) => { const l = { method, sessionId, fn }; listeners.push(l); return () => listeners.splice(listeners.indexOf(l), 1); };
  return { send, on, close: () => ws.close() };
}

export async function withChromium({ port, base }, run) {
  const profile = mkdtempSync(join(tmpdir(), "shaida-video-"));
  const chrome = spawn("/usr/bin/chromium", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--no-sandbox", "--hide-scrollbars", "--force-device-scale-factor=2", "--font-render-hinting=none"], { stdio: "ignore" });
  try {
    const c = connect(await debuggerUrl(port));
    await run((name, opts) => page(c, name, { base, ...opts }));
    c.close();
  } finally {
    const exited = new Promise((r) => { chrome.once("exit", r); setTimeout(r, 5_000); });
    chrome.kill();
    await exited;
    rmSync(profile, { recursive: true, force: true });
  }
}

async function page(c, name, { base, width, height, scale, mobile, init = [] }) {
  const { browserContextId } = await c.send("Target.createBrowserContext");
  const { targetId } = await c.send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await c.send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => c.send(m, p, sessionId);
  await s("Page.enable");
  await s("Runtime.enable");
  await s("DOM.enable");
  for (const source of init) await s("Page.addScriptToEvaluateOnNewDocument", { source });
  // deviceScaleFactor 0 keeps the launch flag's 2×: an emulated scale would give 1× screencast frames (measured).
  await s("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 0, mobile });
  const evaluate = async (expression) => {
    const r = await s("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    return r.result.value;
  };
  const q = JSON.stringify;
  let rec = null; // the running screencast
  const p = {
    name, send: s, browserContextId, width, height, scale,
    eval: evaluate,
    goto: async (url) => { await s("Page.navigate", { url: url.startsWith("http") ? url : base + url }); await p.until(`document.readyState === "complete"`, 120_000, `load ${url}`); },
    until: async (expr, ms, what) => {
      const end = Date.now() + ms;
      while (Date.now() < end) { if (await evaluate(`Boolean(${expr})`)) return; await sleep(300); }
      throw new Error(`${name}: timed out waiting for ${what}`);
    },
    /** Box of the first element matching a CSS selector, or of the first button/link whose text starts with `text`. */
    box: (target) => evaluate(`(() => { const t = ${q(target)};
      const el = t.css ? document.querySelector(t.css) : [...document.querySelectorAll("button, [role=radio]"), ...document.querySelectorAll("a")].find(b => b.innerText.trim().startsWith(t.text) && !b.disabled);
      if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`),
    scrollTo: async (target, block = "center") => {
      await evaluate(`(() => { const t = ${q(target)}; const el = t.css ? document.querySelector(t.css) : [...document.querySelectorAll("button, [role=radio]"), ...document.querySelectorAll("a")].find(b => b.innerText.trim().startsWith(t.text));
        el.scrollIntoView({ behavior: "instant", block: ${q(block)} }); })()`);
      await sleep(900);
    },
    /** A real mouse click at the element's centre; the click is logged for the video's cursor. */
    click: async (target, label) => {
      await p.until(`(() => { const t = ${q(target)}; return t.css ? !!document.querySelector(t.css) : [...document.querySelectorAll("button, [role=radio]"), ...document.querySelectorAll("a")].some(b => b.innerText.trim().startsWith(t.text) && !b.disabled); })()`, 120_000, label);
      let b = await p.box(target);
      if (b.y < 0 || b.y + b.h > height) await p.scrollTo(target);
      for (let i = 0; i < 20; i++) { await sleep(120); const n = await p.box(target); if (n.y === b.y && n.x === b.x) break; b = n; } // smooth scroll settled
      const x = b.x + b.w / 2, y = b.y + b.h / 2;
      p.mark({ kind: "click", label, x, y, w: b.w, h: b.h });
      await s("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
      await s("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
      await sleep(60);
      await s("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
    },
    /** Types into the focused field one character at a time, as a person would. */
    typeText: async (text, msPerChar = 55) => { for (const ch of text) { await s("Input.insertText", { text: ch }); await sleep(msPerChar); } },
    /** Sets a field the way a picker does (date inputs take no typed text). */
    setValue: (css, value) => evaluate(`(() => { const el = document.querySelector(${q(css)});
      Object.getOwnPropertyDescriptor(el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype, "value").set.call(el, ${q(value)});
      el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true })); })()`),
    marks: [],
    mark: (m) => { if (rec) p.marks.push({ t: (Date.now() - rec.wall0) / 1000, ...m }); },
    still: async (file, full = false) => {
      const { data } = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: full });
      writeFileSync(file, Buffer.from(data, "base64"));
    },
    /** Starts recording every frame Chromium paints (JPEG, full device resolution) into `dir`. */
    record: async (dir) => {
      mkdirSync(dir, { recursive: true });
      rec = { dir, frames: [], wall0: Date.now(), off: null };
      p.marks = [];
      const r = rec;
      r.stop = c.on("Page.screencastFrame", sessionId, async ({ data, metadata, sessionId: frameId }) => {
        const n = r.frames.length;
        const file = `f${String(n).padStart(5, "0")}.jpg`;
        writeFileSync(join(dir, file), Buffer.from(data, "base64"));
        r.frames.push({ file, t: (metadata.timestamp ?? Date.now() / 1000) * 1000 - r.wall0, scroll: metadata.scrollOffsetY });
        await s("Page.screencastFrameAck", { sessionId: frameId });
      });
      await s("Page.startScreencast", { format: "jpeg", quality: 94, maxWidth: width * scale, maxHeight: height * scale, everyNthFrame: 1 });
    },
    stopRecording: async () => {
      await s("Page.stopScreencast");
      await sleep(300);
      rec.stop();
      const out = { frames: rec.frames, marks: p.marks, seconds: (Date.now() - rec.wall0) / 1000 };
      writeFileSync(join(rec.dir, "frames.json"), JSON.stringify(out, null, 1));
      rec = null;
      return out;
    },
  };
  return p;
}
