// What a detective could say about the file. Each clue: what it means, and the note that gives it away.
import { aiLabel, listed } from "./facts.js";

const about = (m) => (m < 0.6 ? `${Math.max(1, Math.round(m * 39.37))} inches` : `${Math.round(m * 3.281)} feet`);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const WINDS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];

export function clues(tags) {
  const byName = {};
  for (const [k, v] of listed(tags)) byName[k.split(":").pop()] ??= String(v).trim();
  const get = (n) => byName[n] ?? "", num = (n) => parseFloat(get(n)), out = [];
  const say = (line, from) => out.push({ line, from });

  if (aiLabel(tags)) say(/edited/.test(aiLabel(tags)) ? "AI was used to edit this picture." : "An AI image maker made this picture.", "AI label");
  if (/screenshot/i.test(get("UserComment"))) say("This is a screenshot, not a camera photo.", "Comment left by the phone");
  const lens = get("LensModel"), model = get("Model"), selfie = /\bfront\b/i.test(lens);
  if (selfie) say("This was a selfie.", "Front camera lens");
  if (model) say(`It was taken with ${/^[aeiou]/i.test(model) ? "an" : "a"} ${model}.`, "Device model");

  const d = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(get("DateTimeOriginal") || get("CreationDate"));
  if (d && +d[1] > 1900) {
    const at = new Date(+d[1], d[2] - 1, +d[3], +d[4], +d[5]), h = +d[4];
    const part = h < 5 ? "in the middle of the night" : h < 12 ? "morning" : h < 17 ? "afternoon" : h < 21 ? "evening" : "night";
    const day = at.toLocaleDateString("en-US", { weekday: "long" }), time = at.toLocaleTimeString("en-US", { timeStyle: "short" });
    say(h < 5 ? `It was a ${day}, ${part}: ${time}.` : `It was a ${day} ${part}, ${time}.`, "Camera clock");
  }

  const up = /^(?:(\d+) days? )?(\d+):(\d\d):(\d\d)$/.exec(get("RunTimeSincePowerUp"));
  if (up) {
    const days = +(up[1] ?? 0), hours = +up[2], mins = +up[3];
    const time = [days && plural(days, "day"), hours && plural(hours, "hour"), !days && mins && plural(mins, "minute")].filter(Boolean).join(" and ");
    // Apple's clock may stop while the phone sleeps, so never call it exact.
    say(time ? `The phone had been running about ${time} since it was last turned on.` : "The phone had only just been turned on.", "Phone's running clock");
  }

  // Axes, seen from the front of the phone: +x left, +y bottom, +z into the screen.
  const [x, y, z] = get("AccelerationVector").split(" ").map(Number);
  if (Number.isFinite(z)) {
    const hold = Math.abs(x) > 0.75 ? "The phone was held sideways." : y > 0.75 ? "The phone was upside down." : y < -0.75 ? "The phone was held upright." : z < -0.75 ? `The phone was lying flat, screen ${selfie ? "and camera " : ""}up.` : z > 0.75 ? "The phone was held flat, screen down." : "The phone was held at a slant.";
    say(hold, "Motion sensor");
  }

  const focus = /^([\d.]+) - ([\d.]+) m$/.exec(get("FocusDistanceRange"));
  if (focus && +focus[2] > 0 && +focus[2] < 20) say(`The camera was focused on something within about ${about(+focus[2])}.`, "Focus distance");
  if (num("DigitalZoomRatio") >= 1.2) say(`Whoever took it zoomed in ${num("DigitalZoomRatio").toFixed(1)} times.`, "Zoom setting");
  if (/\bfired\b/i.test(get("Flash")) && !/not fire/i.test(get("Flash"))) say("The flash went off.", "Flash");
  const light = num("LightValue");
  if (light >= 12) say("The light was strong, so it was likely daytime outdoors.", "Camera's light settings");
  else if (light <= 3) say("It was dark there.", "Camera's light settings");
  if (get("ContentIdentifier")) say("It's a Live Photo, so a few seconds of video may have been saved with it.", "Live Photo link");

  if (/[1-9]/.test(get("GPSPosition") || get("GPSCoordinates"))) say("I know the spot where it was taken.", "GPS location");
  if (get("GPSImgDirection")) say(`The camera was facing ${WINDS[Math.round(num("GPSImgDirection") / 45) % 8]}.`, "Compass");
  const speed = num("GPSSpeed") * ({ "km/h": 0.6214, knots: 1.1508 }[get("GPSSpeedRef")] ?? 1);
  if (speed >= 8) say(`They were moving at about ${Math.round(speed)} miles an hour.`, "GPS speed");
  return out;
}
