import { useState } from "react";
import { FileCode2, Undo2, Download, X } from "lucide-react";
import { download } from "../database/store";

export type Source = { name: string; text: string; original: string };
export function Patch({ text }: { text: string }) {
  // Source and model replies are rendered strictly as text.
  const lines = text.split("\n");
  if (lines.length > 1400) return <pre>{text}</pre>;
  return (
    <pre className="code-patch" tabIndex={0}>
      {lines.map((line, i) => (
        <span
          key={i}
          className={
            line.startsWith("+")
              ? "add"
              : line.startsWith("-")
                ? "remove"
                : line.startsWith("@@")
                  ? "range"
                  : ""
          }
        >
          {line}
          {"\n"}
        </span>
      ))}
    </pre>
  );
}
export function changeBlock({ name, original, text }: Source) {
  const before = original.split("\n"),
    after = text.split("\n");
  let start = 0,
    end = 0;
  while (start < before.length && before[start] === after[start]) start++;
  while (
    end < Math.min(before.length, after.length) - start &&
    before[before.length - end - 1] === after[after.length - end - 1]
  )
    end++;
  const a = before.slice(start, before.length - end),
    b = after.slice(start, after.length - end);
  return [
    "--- " + name,
    "+++ Edited copy",
    "@@ -" +
      (start + 1) +
      "," +
      a.length +
      " +" +
      (start + 1) +
      "," +
      b.length +
      " @@",
    ...a.map((s) => "-" + s),
    ...b.map((s) => "+" + s),
  ].join("\n");
}
export function Files({
  files,
  onChange,
  disabled,
}: {
  files: Source[];
  onChange: (f: Source[]) => void;
  disabled: boolean;
}) {
  const [name, choose] = useState(""),
    [diff, compare] = useState(false);
  const file = files.find((f) => f.name === name) || files[0];
  if (!file) return null;
  const edited = file.text !== file.original;
  const edit = (text: string) =>
    onChange(files.map((f) => (f === file ? { ...f, text } : f)));
  return (
    <div className="code-files">
      <div className="row">
        {files.map((f) => (
          <button
            key={f.name}
            aria-pressed={file === f}
            onClick={() => {
              choose(f.name);
              compare(false);
            }}
          >
            <FileCode2 />
            {f.name}
            {f.text !== f.original ? " •" : ""}
          </button>
        ))}
      </div>
      {diff && edited ? (
        <Patch text={changeBlock(file)} />
      ) : (
        <label>
          Edit a copy of {file.name}
          <textarea
            rows={8}
            className="code-source"
            spellCheck={false}
            maxLength={24000}
            disabled={disabled}
            value={file.text}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
      )}
      <div className="row">
        {edited && (
          <>
            <button onClick={() => compare(!diff)}>
              {diff ? "Edit copy" : "View changes"}
            </button>
            <button
              disabled={disabled}
              onClick={() => {
                edit(file.original);
                compare(false);
              }}
            >
              <Undo2 />
              Reset copy
            </button>
          </>
        )}
        <button onClick={() => download(file.name + ".txt", file.text)}>
          <Download />
          Save copy
        </button>
        <button
          disabled={disabled}
          onClick={() => onChange(files.filter((f) => f !== file))}
        >
          <X />
          Remove file
        </button>
      </div>
    </div>
  );
}
