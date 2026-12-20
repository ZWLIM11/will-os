// Serialized into the offline HTML ahead of the practice bundle. No imports.
export function practiceBrowser(start) {
  const status = document.querySelector("output");
  const button = document.querySelector("#check");
  const hint = document.querySelector("#picker-state");
  const inputs = [...document.querySelectorAll("input[type=file]")];
  const supported =
    location.protocol === "file:" ||
    (location.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
  if (!supported || !window.isSecureContext) {
    status.textContent =
      "Blocked. Use a local file or a trusted offline loopback on this device.";
    return;
  }
  function result(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(Error("Storage"));
    });
  }
  async function probe() {
    const name = "will-practice-probe-" + crypto.randomUUID();
    let db;
    const open = indexedDB.open(name, 1);
    open.onupgradeneeded = () => open.result.createObjectStore("probe");
    try {
      db = await result(open);
      const tx = db.transaction("probe", "readwrite");
      await new Promise((resolve, reject) => {
        tx.oncomplete = resolve;
        tx.onabort = reject;
        tx.objectStore("probe").put("ready", 1);
      });
      const read = db.transaction("probe");
      await new Promise((resolve, reject) => {
        const request = read.objectStore("probe").get(1);
        read.oncomplete = () =>
          request.result === "ready" ? resolve() : reject(Error("Read"));
        read.onabort = reject;
      });
    } finally {
      db?.close();
      await result(indexedDB.deleteDatabase(name));
    }
  }
  button.disabled = false;
  button.onclick = async () => {
    button.disabled = true;
    status.focus();
    status.textContent = "Checking temporary storage and browser support…";
    let stage = "Browser capability check failed.";
    let timer;
    try {
      if (
        !window.crypto?.subtle ||
        !window.crypto.randomUUID ||
        !window.BroadcastChannel ||
        !window.File ||
        !window.Blob?.prototype.arrayBuffer ||
        !window.URL?.createObjectURL ||
        inputs.some((i) => i.type !== "file")
      ) {
        status.textContent =
          "Blocked. Missing browser capabilities. Recovery untested.";
        return;
      }
      const channel = new BroadcastChannel("will-check-" + crypto.randomUUID());
      channel.postMessage("check");
      channel.close();
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      const k = await crypto.subtle.importKey("raw", bytes, "PBKDF2", false, [
        "deriveKey",
      ]);
      const key = await crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: bytes, iterations: 600000, hash: "SHA-256" },
        k,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"],
      );
      const params = {
        name: "AES-GCM",
        iv: crypto.getRandomValues(new Uint8Array(12)),
      };
      const sealed = await crypto.subtle.encrypt(params, key, bytes);
      const read = new Uint8Array(
        await crypto.subtle.decrypt(params, key, sealed),
      );
      if (!bytes.every((b, i) => b === read[i])) throw Error();
      stage = "Temporary storage unavailable. No recovery result.";
      await Promise.race([
        probe(),
        new Promise((_, reject) => {
          timer = setTimeout(reject, 7000);
        }),
      ]);
      stage = "Practice kit unavailable.";
      start();
      document
        .querySelectorAll("input, #prepare, #restore")
        .forEach((el) => (el.disabled = false));
      status.textContent = "Browser check passed. Recovery still untested.";
      for (const input of inputs) {
        input.onchange = () => {
          const n = inputs.filter((i) => i.files?.length).length;
          hint.textContent =
            n === 2
              ? "Both practice files selected. Contents unverified."
              : n + " of 2 files selected. Choose both practice files.";
        };
        input.oncancel = () => {
          hint.textContent = "Selection cancelled. Recovery untested.";
        };
      }
    } catch {
      status.textContent =
        "Incomplete. " +
        stage +
        " Try a fresh disposable profile with available storage.";
    } finally {
      clearTimeout(timer);
    }
  };
}
