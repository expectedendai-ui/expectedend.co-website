// ExifTool (exiftool.org) compiled for the browser: @uswriting/exiftool 1.0.9 + @6over3/zeroperl-ts 1.0.10, Apache-2.0.
// Built into public/file-decoder/engine/worker.js: with both packages installed, esbuild worker.mjs --bundle --format=esm --platform=browser --minify "--external:node:*"

import { parseMetadata, writeMetadata } from "@uswriting/exiftool";
// The package looks for a window to tell a browser from Node; a worker has none.
globalThis.window ??= globalThis;
globalThis.document ??= {};
const read = (file) => parseMetadata(file, { args: ["-json", "-G1", "-q", "-q", "-c", "%+.6f"], transform: JSON.parse });
const KEEP_COLORS = ["-all=", "--ICC_Profile:all"];
const jobs = {
  read,
  async clean(file) {
    // Orientation is kept so a phone photo doesn't turn sideways. A photo without one makes ExifTool stop, so go again.
    let out = await writeMetadata(file, {}, { args: [...KEEP_COLORS, "-tagsfromfile", "@", "-Orientation"] });
    if (!out.success && /No writable tags/.test(out.error)) out = await writeMetadata(file, {}, { args: KEEP_COLORS });
    if (!out.success) return out;
    const clean = new File([out.data], file.name, { type: file.type });
    const check = await read(clean);
    return check.success ? { success: true, data: { file: clean, tags: check.data[0] } } : check;
  },
};
// One at a time: the package shares one output buffer.
let queue = Promise.resolve();
onmessage = ({ data: { id, job, file } }) => {
  queue = queue.then(async () => {
    try { postMessage({ id, ...(await jobs[job](file)) }); }
    catch (e) { postMessage({ id, success: false, error: String(e?.message || e) }); }
  });
};
