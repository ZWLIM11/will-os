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
