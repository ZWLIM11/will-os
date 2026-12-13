import { save, type Row } from "../database/store";
export async function complete(row: Row) {
  return save("agenda", { ...row.v, status: "Done" }, row.id);
}
