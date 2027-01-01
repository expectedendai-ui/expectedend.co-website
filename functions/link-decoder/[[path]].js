// Cloudflare Pages: every request under /link-decoder/ passes through the door first.
import { handle, toEngine } from '../../gate/link-decoder/gate.mjs';

export const onRequest = context => {
  const env = { LINK_ENGINE_URL: 'https://link-engine.expectedend.co', ...context.env, LINK_KV: context.env.ROAD_GATE_KV }; // the same lockout storage as Road to 1M, under its own names
  return handle(context.request, env, { page: () => context.next(), engine: (request, path) => toEngine(request, path, env) });
};
