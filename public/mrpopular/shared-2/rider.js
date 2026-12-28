import * as T from 'three';
// Poses the rider on the jet ski: hands stay on the grips, boots stay on the deck.
const V = (x, y, z) => new T.Vector3(x, y, z), Q = () => new T.Quaternion();
const basis = (d, p) => { const y = d.clone().normalize(), x = new T.Vector3().crossVectors(p, y).normalize(), z = new T.Vector3().crossVectors(x, y); return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); };
const eu = (x, y, z) => Q().setFromEuler(new T.Euler(x, y, z, 'YXZ'));

const SKI_SCALE = 1.22;
const JET = { gripL: [.335, .468, .13], gripR: [-.335, .468, .13], footL: [.36, .08, -.34], footR: [-.36, .08, -.34] };
const POSES = {
  ride: { hips: [0, .57, -.52], hipPitch: .55, lean: 1.0, head: .12, roll: 0, yaw: 0, look: 0 },
  climb: { hips: [0, .56, -.44], hipPitch: .55, lean: 1.12, head: .05, roll: 0, yaw: 0, look: 0 },
  tuck: { hips: [0, .5, -.5], hipPitch: .45, lean: 1.18, head: .22, roll: 0, yaw: 0, look: 0 },
  extend: { hips: [0, .68, -.5], hipPitch: .42, lean: .8, head: .3, roll: 0, yaw: 0, look: 0 },
  land: { hips: [0, .44, -.52], hipPitch: .5, lean: 1.05, head: .05, roll: 0, yaw: 0, look: 0 },
};
const mixPose = (o, w, P = POSES) => { // weighted sum of named poses
  const r = { hips: [0, 0, 0], hipPitch: 0, lean: 0, head: 0, roll: 0, yaw: 0, look: 0 }; let s = 0;
  for (const k in o) s += o[k];
  for (const k in o) { const q = P[k], f = o[k] / s; for (let i = 0; i < 3; i++) r.hips[i] += q.hips[i] * f; for (const n of ['hipPitch', 'lean', 'head']) r[n] += q[n] * f; }
  return Object.assign(r, w);
};

function makeRig(root, FIX = JET) {
  const b = {}, rest = {}; root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert();
  root.traverse(o => { if (o.isBone) { b[o.name] = o; rest[o.name] = o.getWorldPosition(V()).applyMatrix4(inv); } if (o.isSkinnedMesh) o.frustumCulled = false; });
  const w = {};
  const setW = (n, q) => { w[n] = q; const p = w[b[n].parent?.name]; b[n].quaternion.copy(p && b[n].parent.isBone ? p.clone().invert().multiply(q) : q); };
  const pos = n => { const p = b[n].parent; return p?.isBone ? rest[n].clone().sub(rest[p.name]).applyQuaternion(w[p.name]).add(pos(p.name)) : b.hips.position.clone(); };
  const limb = (a, m, e, target, pole, poleRest) => {
    const A = pos(a), l1 = rest[a].distanceTo(rest[m]), l2 = rest[m].distanceTo(rest[e]), d = target.clone().sub(A), L = Math.min(d.length(), (l1 + l2) * .992); d.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    const M = A.clone().addScaledVector(d, x).addScaledVector(n, h), E = A.clone().addScaledVector(d, L);
    setW(a, basis(M.clone().sub(A), pole).multiply(basis(rest[m].clone().sub(rest[a]), poleRest).invert()));
    setW(m, basis(E.clone().sub(M), pole).multiply(basis(rest[e].clone().sub(rest[m]), poleRest).invert()));
    return target.clone().sub(E);
  };
  const Z = V(0, 0, 1), err = V();
  const solve = p => {
    b.hips.position.set(...p.hips);
    setW('hips', eu(p.hipPitch, p.yaw, p.roll)); setW('spine', eu(p.lean * .6 + p.hipPitch * .4, p.yaw, p.roll)); setW('chest', eu(p.lean, p.yaw * 1.2, p.roll));
    setW('neck', eu(p.lean * .55, p.look * .5, 0)); setW('head', eu(p.head, p.look, p.roll * .3)); err.set(0, 0, 0);
    for (const [s, k] of [['L', 1], ['R', -1]]) {
      const hd = V(-.1 * k, -.3, 1).normalize(), wr = V(...FIX['grip' + s]).addScaledVector(hd, -.085).add(V(0, .034, 0));
      const e = limb('arm' + s, 'fore' + s, 'hand' + s, wr, V(.75 * k, -.35, -.5), V(0, 0, -1)); if (e.lengthSq() > err.lengthSq()) err.copy(e);
      setW('hand' + s, basis(hd, V(0, -1, -.3)).multiply(basis(rest['hand' + s].clone().sub(rest['fore' + s]), V(-k, -.3, .1)).invert()));
      b['fing' + s].quaternion.setFromAxisAngle(Z, -k * 1.15); b['tip' + s].quaternion.setFromAxisAngle(Z, -k * 1.25);
      limb('thigh' + s, 'shin' + s, 'foot' + s, V(...FIX['foot' + s]), V(.42 * k, .1, 1), V(0, 0, 1)); setW('foot' + s, eu(0, .12 * k, 0));
    }
    return err.length();
  };
  return { b, pose(p) { const q = { ...p, hips: [...p.hips] }; let e = solve(q); for (let i = 0; i < 3 && e > .002; i++) { q.hips[0] += err.x * 1.05; q.hips[1] += err.y * 1.05; q.hips[2] += err.z * 1.05; e = solve(q); } return e; } };
}
export { makeRig, mixPose, SKI_SCALE, JET, POSES };
