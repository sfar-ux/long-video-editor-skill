// Draws with Remotion: node tools/draw.mjs film ID | shots ID [first] [last] | pictures ID...
import { bundle } from "@remotion/bundler";
import { ensureBrowser, openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [mode, ...rest] = process.argv.slice(2), work = "work";
const newest = (p) => { const s = fs.statSync(p); return s.isDirectory() ? Math.max(0, ...fs.readdirSync(p).map((f) => newest(path.join(p, f)))) : s.mtimeMs; };
const changed = Math.max(...["src", "public/media", "public/fonts", "video.json", "sizes.json"].filter((p) => fs.existsSync(p)).map(newest));
// One page of Chrome needs about 1 GB; half of the processor is left for the person at the computer.
const many = Math.max(1, Math.min(8, Math.floor(os.cpus().length / 2), Math.floor(os.freemem() / 1.1e9), Number(process.env.JOBS ?? 99)));

// Only one drawing at a time in a project: two would fight over memory and over the same place on the computer.
const lock = path.resolve(work, "drawing.lock"), alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
fs.mkdirSync(work, { recursive: true });
for (let told = false; ; ) {
  try { fs.writeFileSync(lock, String(process.pid), { flag: "wx" }); break; } catch { /* somebody is drawing */ }
  let pid = 0; try { pid = Number(fs.readFileSync(lock, "utf8")); } catch { continue; }
  if (pid && !alive(pid)) { fs.rmSync(lock, { force: true }); continue; }
  if (!told) { console.log("waiting for another drawing in this project to finish"); told = true; }
  await new Promise((r) => setTimeout(r, 700));
}
process.on("exit", () => fs.rmSync(lock, { force: true }));
let getting = false;
await ensureBrowser({ logLevel: "error", onBrowserDownload: () => ({ version: null, onProgress: () => { if (!getting) console.log("getting the small Chrome that draws the pictures (about 130 MB, only once)"); getting = true; } }) });
const dir = path.resolve(work, "bundle"), mark = path.join(dir, "made.txt");
if (!fs.existsSync(mark) || Number(fs.readFileSync(mark, "utf8")) !== changed) {
  // Sound is mixed outside, so the large sound files need not be copied for drawing.
  const pub = path.resolve(work, "public"); fs.rmSync(pub, { recursive: true, force: true });
  for (const f of ["fonts", "media"]) if (fs.existsSync(`public/${f}`)) fs.cpSync(`public/${f}`, path.join(pub, f), { recursive: true });
  await bundle({ entryPoint: path.resolve("src/index.ts"), outDir: dir, publicDir: pub, onProgress: () => undefined });
  fs.writeFileSync(mark, String(changed));
}
const serveUrl = dir, loud = { onBrowserLog: (l) => l.type === "error" && console.error(l.text) };
const pool = async (jobs, n, draw) => {
  const browsers = await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, () => openBrowser("chrome")));
  try { await Promise.all(browsers.map(async (b) => { for (let j; (j = jobs.shift()); ) await draw(j, b); })); } finally { await Promise.all(browsers.map((b) => b.close({ silent: true }))); }
};

if (mode === "film") {
  const id = rest[0], composition = await selectComposition({ serveUrl, id }), folder = `${work}/${id}`, step = 1800, list = [];
  fs.mkdirSync(folder, { recursive: true });
  for (let a = 0; a < composition.durationInFrames; a += step) {
    const b = Math.min(a + step, composition.durationInFrames) - 1, name = `part-${String(a).padStart(6, "0")}-${b}.mp4`, file = `${folder}/${name}`; list.push(`file '${name}'`);
    // Finished parts stay, so a long video can be stopped and continued.
    if (fs.existsSync(file) && fs.statSync(file).mtimeMs > changed) { console.log(`${id}: frames ${a} to ${b} were ready`); continue; }
    const start = Date.now();
    await renderMedia({ serveUrl, composition, codec: "h264", crf: 18, pixelFormat: "yuv420p", colorSpace: "bt709", muted: true, frameRange: [a, b], concurrency: many, outputLocation: `${folder}/drawing.mp4`, timeoutInMilliseconds: 120000, logLevel: "error", ...loud });
    fs.renameSync(`${folder}/drawing.mp4`, file); console.log(`${id}: frames ${a} to ${b} of ${composition.durationInFrames} in ${Math.round((Date.now() - start) / 1000)} s`);
  }
  fs.writeFileSync(`${folder}/list.txt`, list.join("\n"));
} else if (mode === "shots") {
  const [id, first = 0, last = 9999] = rest, composition = await selectComposition({ serveUrl, id }), out = `${work}/${id}/shots`;
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const shots = JSON.parse(fs.readFileSync(`${work}/${id}/plan.json`, "utf8")).shots.filter((s) => s.i >= +first && s.i <= +last);
  await pool(shots.flatMap((s) => [0.45, 0.93].map((k, n) => ({ s, k, n }))), Math.min(4, many), ({ s, k, n }, puppeteerInstance) => renderStill({ serveUrl, composition, puppeteerInstance, frame: Math.min(composition.durationInFrames - 1, Math.round((s.from + (s.to - s.from) * k) * composition.fps)), output: `${out}/${String(s.i).padStart(3, "0")}-${n}.jpg`, imageFormat: "jpeg", scale: 0.5, timeoutInMilliseconds: 60000, ...loud }));
} else if (mode === "pictures") {
  fs.mkdirSync("out", { recursive: true });
  await pool([...rest], Math.min(3, many), async (id, puppeteerInstance) => { const composition = await selectComposition({ serveUrl, id, puppeteerInstance }); await renderStill({ serveUrl, composition, puppeteerInstance, frame: Math.min(120, composition.durationInFrames - 1), output: `out/${id}.png`, imageFormat: "png", timeoutInMilliseconds: 60000, ...loud }); console.log(`out/${id}.png`); });
}
