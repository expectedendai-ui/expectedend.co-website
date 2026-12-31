// node scripts/file-decoder/facts.test.mjs
import assert from "node:assert/strict";
import { aiLabel, facts, niceDate } from "../../public/file-decoder/facts.js";
import { clues } from "../../public/file-decoder/detective.js";
const r = facts({ "IFD0:Make": "Apple", "IFD0:Model": "iPhone 15 Pro", "ExifIFD:DateTimeOriginal": "2026:06:14 19:42:10", "Composite:GPSPosition": "+25.790700, -80.130000", "System:FileName": "x" });
assert.deepEqual(r.at, [25.7907, -80.13]);
assert.deepEqual(r.rows.map((x) => x.label), ["Where", "When", "Taken with"]);
assert.equal(r.rows[2].value, "Apple iPhone 15 Pro");
assert.equal(niceDate("0000:00:00 00:00:00"), "");
assert.equal(facts({ "Composite:GPSPosition": "+0.000000, +0.000000" }).at, null);
assert.match(aiLabel({ "XMP-iptcExt:DigitalSourceType": "http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia" }), /made with AI/);
assert.match(aiLabel({ "XMP-iptcExt:DigitalSourceType": "compositeWithTrainedAlgorithmicMedia" }), /edited/);
assert.equal(aiLabel({ "IFD0:Software": "18.5" }), "");
assert.equal(facts({ "IFD0:Make": "Apple", "IFD0:Software": "18.5" }).rows[0].value, "iOS 18.5");
assert.equal(facts({ "PDF:Creator": "Mozilla/5.0 (Macintosh)" }).rows.length, 0); // a PDF printed from a browser
const lines = (t) => clues(t).map((c) => c.line);
assert.deepEqual(lines({ "ExifIFD:LensModel": "iPhone 13 Pro front camera 2.71mm f/2.2", "Composite:RunTimeSincePowerUp": "1 days 11:13:05", "Apple:AccelerationVector": "-0.99 0.004 -0.06" }),
  ["This was a selfie.", "The phone had been running about 1 day and 11 hours since it was last turned on.", "The phone was held sideways."]);
assert.deepEqual(lines({ "Composite:RunTimeSincePowerUp": "1:01:33", "Apple:AccelerationVector": "0.05 -0.98 -0.15" }),
  ["The phone had been running about 1 hour and 1 minute since it was last turned on.", "The phone was held upright."]);
assert.deepEqual(lines({ "Apple:FocusDistanceRange": "0.09 - 0.36 m", "ExifIFD:Flash": "Off, Did not fire" }), ["The camera was focused on something within about 14 inches."]);
assert.deepEqual(lines({ "ExifIFD:Flash": "Auto, Fired", "GPS:GPSSpeed": 100, "GPS:GPSSpeedRef": "km/h", "GPS:GPSImgDirection": 359 }),
  ["The flash went off.", "The camera was facing north.", "They were moving at about 62 miles an hour."]);
assert.deepEqual(lines({ "ExifIFD:DateTimeOriginal": "2026:06:14 19:58:10" }), ["It was a Sunday evening, 7:58 PM."]);
assert.deepEqual(lines({ "File:FileType": "TXT", "Composite:GPSPosition": "+0.000000, +0.000000" }), []);
console.log("facts ok");
