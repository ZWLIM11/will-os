export default async function setup() {
  process.env.WILL_TEST = "1";
  const { servers } = await import("../server/local.mjs");
  return async () => {
    for (const s of servers) {
      s.closeAllConnections();
      s.close();
    }
  };
}
