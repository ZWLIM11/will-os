import { expect, it } from "vitest";
import { seal, unseal } from "../src/database/crypto";
import { kinds } from "../src/database/store";
import { stage, reader, sample } from "./vaultModel";
it("requires a verified complete backup before staging, reads a fresh device and rolls back an interrupted rotation", async () => {
  const source = sample(),
    phrase = crypto.randomUUID(),
    recovery = crypto.randomUUID();
  async function prepare(backup: Blob) {
    const copy = await unseal(backup, phrase);
    if (
      copy.version !== 2 ||
      copy.coverage.length !== kinds.length ||
      JSON.stringify(copy.rows) !== JSON.stringify(source.records.rows)
    )
      throw Error("Checkpoint");
    return stage(source, 1, phrase, recovery);
  }
  await expect(
    prepare(await seal(source.records.rows, phrase, ["note"])),
  ).rejects.toThrow("Checkpoint");
  const old = await prepare(
    await seal(source.records.rows, phrase, [...kinds]),
  );
  expect(new TextDecoder().decode(old.payload)).not.toContain(
    "Synthetic notebook",
  );
  const laptop = reader(),
    phone = reader();
  await laptop.unlock(old, "normal", phrase);
  await phone.unlock(structuredClone(old), "offline", recovery);
  expect(phone.read()).toEqual(laptop.read());
  const changed = crypto.randomUUID(),
    paper = crypto.randomUUID();
  const candidate = await stage(laptop.read(), 2, changed, paper);
  laptop.lock();
  expect(() => laptop.read()).toThrow("Locked");
  // Crash before pointer swap. Last verified generation is still readable.
  await laptop.unlock(old, "normal", phrase);
  expect(laptop.read()).toEqual(source);
  await expect(phone.unlock(candidate, "offline", recovery)).rejects.toThrow();
  await phone.unlock(candidate, "offline", paper);
  expect(phone.read()).toEqual(source);
  await laptop.unlock(candidate, "normal", changed);
  expect(laptop.read()).toEqual(source);
}, 20000);
it("rejects altered content, swapped roles, lost secrets, rollback label changes and late unlock after lock", async () => {
  const normal = crypto.randomUUID(),
    offline = crypto.randomUUID();
  const v = await stage(sample(), 1, normal, offline),
    test = reader();
  const broken = structuredClone(v);
  new Uint8Array(broken.payload)[0] ^= 1;
  for (const copy of [
    broken,
    { ...v, generation: 2 },
    { ...v, normal: v.offline },
  ]) {
    await expect(test.unlock(copy, "normal", normal)).rejects.toThrow();
    expect(() => test.read()).toThrow();
  }
  await expect(
    test.unlock(v, "offline", crypto.randomUUID()),
  ).rejects.toThrow();
  await expect(test.unlock(v, "normal", crypto.randomUUID())).rejects.toThrow();
  const late = test.unlock(v, "normal", normal);
  test.lock();
  await expect(late).rejects.toThrow("Lock changed");
  expect(() => test.read()).toThrow();
}, 20000);
