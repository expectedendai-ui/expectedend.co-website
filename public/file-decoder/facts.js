// Turns ExifTool's tags ("Group:Tag": value) into the few things a person would want to know.
const SKIP = /^(SourceFile$|ExifTool:|System:)/;
export const listed = (tags) => Object.entries(tags).filter(([k]) => !SKIP.test(k));

const text = (v) => (Array.isArray(v) ? v.map(text).join(", ") : v && typeof v === "object" ? JSON.stringify(v) : String(v ?? "").trim());

export function niceDate(v) {
  const m = /^(\d{4}):(\d\d):(\d\d)(?: (\d\d):(\d\d))?/.exec(v);
  if (!m || +m[1] < 1900 || !+m[2] || !+m[3]) return "";
  const d = new Date(+m[1], m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0));
  const day = d.toLocaleDateString("en-US", { dateStyle: "long" });
  return m[4] ? `${day} at ${d.toLocaleTimeString("en-US", { timeStyle: "short" })}` : day;
}

// Labels that image makers write themselves. No label never proves that a picture is real.
export function aiLabel(tags) {
  const all = listed(tags).map(([k, v]) => `${k} ${text(v)}`).join("\n");
  if (/compositeWithTrainedAlgorithmicMedia/i.test(all)) return "Labeled as edited with AI";
  if (/trainedAlgorithmicMedia/i.test(all)) return "Labeled as made with AI";
  if (/^PNG:Parameters .*Steps: \d/ims.test(all) || /^PNG:(Workflow|Prompt) \{/im.test(all)) return "Carries the notes of an AI image maker";
  return "";
}

export function facts(tags) {
  const entries = listed(tags);
  const pick = (...names) => {
    for (const n of names) for (const [k, v] of entries) if (k.split(":").pop() === n && text(v) && !/^Mozilla\//.test(text(v))) return text(v);
    return "";
  };
  const make = pick("Make"), model = pick("Model", "AndroidModel");
  const app = pick("CreatorTool", "Producer", "Application", "Software", "Encoder");
  const gps = /^([+-]?[\d.]+),? ([+-]?[\d.]+)/.exec(pick("GPSPosition", "GPSCoordinates"));
  const at = gps && (+gps[1] || +gps[2]) ? [+gps[1], +gps[2]] : null;
  const date = ["DateTimeOriginal", "CreationDate", "CreateDate", "DateCreated", "ModifyDate"].map((n) => niceDate(pick(n))).find(Boolean);
  const f = pick("FNumber"), speed = pick("ExposureTime"), iso = pick("ISO");
  const rows = [
    ["AI", aiLabel(tags)],
    ["Where", at && `${at[0].toFixed(4)}, ${at[1].toFixed(4)}`, "private"],
    ["When", date, "private"],
    ["Taken with", model && (make && !model.toLowerCase().startsWith(make.toLowerCase()) ? `${make} ${model}` : model), "private"],
    ["Who", pick("Artist", "Author", "Creator", "By-line", "OwnerName", "CameraOwnerName"), "private"],
    ["Serial number", pick("SerialNumber", "BodySerialNumber", "InternalSerialNumber"), "private"],
    ["Title", pick("Title", "ObjectName")],
    ["Album", pick("Album")],
    ["Made in", make === "Apple" && /^\d+(\.\d+)*$/.test(app) ? `iOS ${app}` : app],
    ["Camera settings", [f && `f/${f}`, speed && `${speed} s`, iso && `ISO ${iso}`].filter(Boolean).join(", ")],
    ["Size", pick("ImageSize").replace("x", " x ")],
    ["Length", pick("Duration")],
    ["Pages", pick("PageCount", "Pages")],
    ["Rights", pick("Copyright", "Rights", "CopyrightNotice")],
  ].filter((r) => r[1]).map(([label, value, kind]) => ({ label, value, private: kind === "private" }));
  return { rows, at };
}
