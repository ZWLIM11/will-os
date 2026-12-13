import worker from "./worker.mjs";
import files from "virtual:will-assets";
const assets = {
  fetch(request) {
    const file = files[new URL(request.url).pathname];
    return file
      ? new Response(request.method === "HEAD" ? null : file[1], {
          headers: { "Content-Type": file[0] },
        })
      : new Response(null, { status: 404 });
  },
};
const environments = new WeakMap();
export default {
  fetch(request, env) {
    let config = environments.get(env);
    if (!config) {
      config = {
        PRIVATE_HOST: env.PRIVATE_HOST,
        ACCESS_ISSUER: env.ACCESS_ISSUER,
        ACCESS_AUD: env.ACCESS_AUD,
        OWNER_EMAIL: env.OWNER_EMAIL,
        ASSETS: assets,
      };
      environments.set(env, config);
    }
    return worker.fetch(request, config);
  },
};
