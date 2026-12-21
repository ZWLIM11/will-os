import type { Page } from "@playwright/test";
import type { Row } from "../src/database/store";
export async function records(p: Page, insert: Row[] = []) {
  return p.evaluate(
    (rows) =>
      new Promise<Row[]>((resolve, reject) => {
        const request = indexedDB.open("will-local-demo");
        request.onsuccess = () => {
          const db = request.result,
            tx = db.transaction("rows", rows.length ? "readwrite" : "readonly"),
            store = tx.objectStore("rows");
          rows.forEach((row) => store.put(row));
          const list = store.getAll();
          tx.oncomplete = () => {
            db.close();
            resolve(list.result);
          };
          tx.onabort = () => reject(Error("fixture"));
        };
      }),
    insert,
  );
}

// Detect identical writes that a final row comparison would miss.
export function countWrites(clean: Page) {
  return clean.evaluateHandle(() => {
    const counts = { writes: 0 };
    for (const method of ["put", "add", "delete", "clear"] as const) {
      const original = IDBObjectStore.prototype[method];
      Object.defineProperty(IDBObjectStore.prototype, method, {
        configurable: true,
        writable: true,
        value(this: IDBObjectStore, ...args: unknown[]) {
          if (this.name === "rows") counts.writes++;
          return Reflect.apply(original, this, args);
        },
      });
    }
    return counts;
  });
}
