// Every request under /road-to-1m/ passes through the gold door gate first.
// The logic lives outside ./functions so Pages does not turn it into a route.
import { handleGateRequest } from '../../gate/road-gate.mjs';

export const onRequest = (context) => handleGateRequest(context);
