import { format } from "sql-formatter";
self.onmessage = ({ data: { mode, input, pattern, flags } }) => {
  try {
    let result = "";
    if (mode === "Regex") {
      if (pattern.length > 300 || input.length > 30000) throw Error();
      const re = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
      const found = [];
      for (const match of input.matchAll(re)) {
        found.push([match.index, match[0]]);
        if (found.length >= 200) break;
      }
      result = JSON.stringify(found, null, 2);
    } else if (mode === "SQL") result = format(input);
    else if (mode === "Encode")
      result = btoa(
        Array.from(new TextEncoder().encode(input), (n) =>
          String.fromCharCode(n),
        ).join(""),
      );
    else if (mode === "Decode")
      result = new TextDecoder("utf8", { fatal: true }).decode(
        Uint8Array.from(atob(input), (c) => c.charCodeAt(0)),
      );
    else
      result = JSON.stringify(
        JSON.parse(input),
        null,
        mode === "Minify" ? 0 : 2,
      );
    self.postMessage(result);
  } catch {
    self.postMessage("Invalid input, pattern or flags.");
  }
};
