import type { Inspection } from "./backupStatus";

// Keep titles, record IDs and field values out of the status announcement.
export function coverageMessage(
  check: Inspection,
  stale: boolean,
  tracked: boolean,
  zh: boolean,
) {
  const opened = zh
    ? "文件已打开。未更改任何记录。"
    : "File opened. No records changed. ";
  if (stale)
    return (
      opened +
      (zh ? "记录已更改，请重新比较。" : "Records changed. Compare again.")
    );
  if (check.scope !== "full") {
    return (
      opened +
      (check.scope === "legacy"
        ? zh
          ? "旧版文件，无法确认涵盖的类别。"
          : "Legacy backup. Category coverage is unknown."
        : zh
          ? "部分备份，无法确认整个工作区。"
          : "Partial file. Full workspace coverage is unknown.")
    );
  }
  const { missing, extra, changed, equal } = check.coverage;
  const identity = tracked
    ? zh
      ? "此文件是本机已记录的完整备份。"
      : "This is the full backup recorded here. "
    : zh
      ? "已单独检查其他完整文件。"
      : "Other full file checked separately. ";
  if (equal)
    return (
      opened +
      identity +
      (zh
        ? "检查时，所有备份类别均与此设备一致。"
        : "All backed-up categories matched this device at the time of the check.")
    );
  const details: string[] = [];
  if (missing)
    details.push(
      zh
        ? "此备份缺少本机的 " + missing + " 条记录。"
        : missing === 1
          ? "1 record on this device is missing from this backup."
          : missing + " records on this device are missing from this backup.",
    );
  if (changed)
    details.push(
      zh
        ? changed + " 条记录的版本不同。"
        : changed === 1
          ? "1 record differs."
          : changed + " records differ.",
    );
  if (extra)
    details.push(
      zh
        ? extra + " 条记录仅在文件中存在。"
        : extra === 1
          ? "1 record is only in the file."
          : extra + " records are only in the file.",
    );
  if (changed || extra)
    details.push(
      zh ? "导入前请核对差异。" : "Review differences before importing.",
    );
  return (
    opened + details.join(zh ? "" : " ") + (zh ? "" : " ") + identity.trim()
  );
}
