// The 19 looks from the test hill, for the older games: put on top of kit.js's world().
import { touch, sharp } from './kit.js';
import { look } from '../test-hill/look.js';
export const every = u => { const on = {}, U = { uT: u.uT }; for (const k of 'noise bumps rough ao sky shadow mirror sss dust beam blur grade model waves ridge crack mist clouds glow'.split(' ')) { on[k] = true; U[k] = { value: 1 }; } return { on, U }; };
export function looks(W, place) {
  const { on, U } = every(W.u), pic = look(W, U, touch, place), L = { on, U, pic, level: 0 }; W.U = U;
  W.cam.layers.enable(1); W.cam.far = 8000; W.sun.shadow.radius = 2.4; // layer 1 stays out of the mirror
  W.quality(sharp(touch ? .9e6 : 1.8e6));
  W.draw = () => { W.sky(); pic.draw(on, L.level); };
  return L;
}
