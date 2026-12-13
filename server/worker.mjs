import { protect } from "./access.mjs";
import { blocked } from "./private.mjs";
// Each environment has its own verifier and bounded public signing key cache.
const gates = new WeakMap();
export default {
  async fetch(request, env) {
    try {
      let gate = gates.get(env);
      if (!gate) {
        gate = protect(
          {
            host: env.PRIVATE_HOST,
            issuer: env.ACCESS_ISSUER,
            audience: env.ACCESS_AUD,
            owner: env.OWNER_EMAIL,
          },
          env.ASSETS,
        );
        gates.set(env, gate);
      }
      return await gate(request);
    } catch {
      return blocked(503);
    }
  },
};
