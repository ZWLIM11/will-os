import { createInterface } from "node:readline";
import { resolve } from "node:path";
export function permits(result, root) {
  return (
    result?.sandbox?.type === "readOnly" &&
    result.sandbox.networkAccess === false &&
    result.modelProvider === "openai" &&
    result.approvalPolicy === "on-request" &&
    resolve(result.cwd) === resolve(root)
  );
}
export function decision(method) {
  if (method === "item/permissions/requestApproval")
    return { permissions: {}, scope: "turn" };
  if (
    method === "item/commandExecution/requestApproval" ||
    method === "item/fileChange/requestApproval"
  )
    return { decision: "decline" };
  return null;
}
export class Stdio {
  pending = new Map();
  serial = 0;
  closed = false;
  constructor(child, onEvent) {
    this.child = child;
    child.stderr?.resume();
    const close = () => {
      if (this.closed) return;
      this.closed = true;
      onEvent("will/lost", {});
      for (const p of this.pending.values()) p.reject(Error("Disconnected"));
      this.pending.clear();
    };
    child.once("exit", close);
    child.once("error", close);
    child.stdin.on("error", close);
    createInterface({ input: child.stdout }).on("line", (line) => {
      if (line.length > 1000000) {
        child.kill();
        return;
      }
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        return;
      }
      if (!message || typeof message !== "object" || Array.isArray(message))
        return;
      const { id, method, params, result, error } = message;
      if (method && id !== undefined) {
        const refusal = decision(method);
        this.send(
          refusal
            ? { id, result: refusal }
            : { id, error: { code: -32601, message: "Operation denied" } },
        );
        onEvent("will/denied", {});
        return;
      }
      if (method) {
        onEvent(method, params || {});
        return;
      }
      const pending = this.pending.get(id);
      if (!pending) return;
      this.pending.delete(id);
      if (error)
        pending.reject(
          Error("Request failed " + pending.method + " " + Number(error.code)),
        );
      else pending.resolve(result);
    });
  }
  send(payload) {
    if (!this.closed)
      this.child.stdin.write(
        JSON.stringify({ jsonrpc: "2.0", ...payload }) + "\n",
      );
  }
  request(method, params) {
    if (this.closed) throw Error("Runtime disconnected");
    return new Promise((resolve, reject) => {
      const id = ++this.serial;
      this.pending.set(id, { resolve, reject, method });
      this.send({ id, method, params });
    });
  }
}
