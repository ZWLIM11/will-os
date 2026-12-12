export default async function setup() {
  const { servers } = await import("../server/local.mjs");
  return async () => {
    for (const s of servers) {
      s.closeAllConnections();
      s.close();
    }
  };
}
