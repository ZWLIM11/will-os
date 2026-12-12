import read from "read-excel-file/web-worker";
import Papa from "papaparse";
self.onmessage = async ({ data: file }: { data: File }) => {
  try {
    if (file.size > 3000000) throw Error();
    const csv = async () => {
      const result = Papa.parse<string[]>(await file.text(), {
        skipEmptyLines: true,
        delimitersToGuess: [",", "\t", ";"],
      });
      if (result.errors.some((e) => e.code !== "UndetectableDelimiter"))
        throw Error();
      return [{ sheet: "CSV", data: result.data }];
    };
    const sheets =
      /\.xlsx$/i.test(file.name) || (await file.slice(0, 2).text()) === "PK"
        ? await read(file)
        : await csv();
    if (
      sheets.length > 12 ||
      sheets.some(
        (s) => s.data.length > 5001 || s.data.some((r) => r.length > 40),
      )
    )
      throw Error();
    self.postMessage(
      sheets.map((s) => ({
        sheet: s.sheet,
        data: s.data.map((r) =>
          r.map((v) =>
            v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? ""),
          ),
        ),
      })),
    );
  } catch {
    self.postMessage(null);
  }
};
