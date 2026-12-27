import { useEffect, useRef, useState } from "react";
import { usePref } from "../app/prefs";
import { DisplayPreferences, ReminderSchedule } from "./BrowserPreferences";

export function ReceiverReview() {
  const zh = usePref("language") === "中文";
  const t = (en: string, cn: string) => (zh ? cn : en);
  const summary = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, open] = useState<"display" | "reminders">();
  useEffect(() => {
    summary.current?.focus();
  }, []);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
  }, [panel]);
  const display = t("Review display settings", "检查显示设置");
  const reminders = t("Review reminders", "检查提醒设置");
  return (
    <details
      className="queue-review receiver-review"
      lang={zh ? "zh-Hans" : "en"}
    >
      <summary ref={summary} aria-describedby="transfer-result">
        {t("Check this browser", "检查此浏览器")}
      </summary>
      <p>
        {t(
          "This browser kept its own settings. Check privacy mode before showing previews and confirm the time zone before reviewing dates.",
          "此设备保留原有设置。显示预览前请检查隐私模式，查看日期前请确认时区。",
        )}
      </p>
      <div className="row">
        <button aria-haspopup="dialog" onClick={() => open("display")}>
          {display}
        </button>
        <button aria-haspopup="dialog" onClick={() => open("reminders")}>
          {reminders}
        </button>
      </div>
      <ul>
        <li>
          {t(
            "Check recurring tasks and linked records. Saved journal text stays available even when a source is missing.",
            "检查重复任务和关联记录。即使缺少来源，已保存的日志内容仍会保留。",
          )}
        </li>
        <li>
          {t(
            "Deletion history and file checks stay in each browser. Review file-only items again before your next merge.",
            "删除历史和文件验证记录仅保留在各自的浏览器中。下次合并前，请重新检查仅存在于文件中的记录。",
          )}
        </li>
        <li>
          {t(
            "Open saved attachments to check them. Keep original photos and hosted gallery backups separately.",
            "打开并检查已保存的附件。请另行保管照片原件和托管相册备份。",
          )}
        </li>
      </ul>
      {panel && (
        <dialog
          ref={dialog}
          aria-labelledby="receiver-settings"
          onClose={(event) => {
            if (event.target === event.currentTarget) open(undefined);
          }}
        >
          <div className="between">
            <h3 id="receiver-settings">
              {panel === "display" ? display : reminders}
            </h3>
            <button onClick={() => dialog.current?.close()}>
              {t("Close", "关闭")}
            </button>
          </div>
          <p>
            {t(
              "Changes apply immediately in this browser.",
              "更改会立即在此浏览器中生效。",
            )}
          </p>
          {panel === "display" ? (
            <DisplayPreferences includePrivacy />
          ) : (
            <>
              <p>
                {t(
                  "Reminders appear while WILL OS is open. Review individual alerts in Notifications.",
                  "仅在打开 WILL OS 时显示提醒。可在通知中查看各项提醒。",
                )}
              </p>
              <ReminderSchedule zh={zh} />
            </>
          )}
        </dialog>
      )}
    </details>
  );
}
