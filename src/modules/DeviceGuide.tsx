import { Link } from "react-router-dom";
import { useSignedIn } from "../app/Session";
import { usePref } from "../app/prefs";
import { useBackupStatus } from "./backupStatus";
export function DeviceGuide() {
  const signed = useSignedIn(),
    b = useBackupStatus();
  const zh = usePref("language", "English") === "中文";
  const t = (en: string, cn: string) => (zh ? cn : en);
  return (
    <div className="device-guide" lang={zh ? "zh-Hans" : "en"}>
      <div className="between">
        <h2>{t("Recover after losing a device", "设备丢失后如何恢复")}</h2>
        <Link to="/app">{t("Back to Today", "返回今天")}</Link>
      </div>
      <div className="device-steps">
        <div>
          <h3>{t("1 · Account access", "1 · 账户访问")}</h3>
          <p>
            {signed
              ? t("You’re signed in on this device.", "此设备已登录。")
              : t(
                  "Local demo. No signed-in account.",
                  "本地演示，未登录账户。",
                )}{" "}
            {t(
              "Ending a session leaves local records and downloads on that device.",
              "结束会话不会移除该设备上的本地记录和下载文件。",
            )}
          </p>
          <Link to="/app/settings#sessions">
            {t("Review sessions", "查看会话")}
          </Link>
        </div>
        <div>
          <h3>{t("2 · This browser", "2 · 此浏览器")}</h3>
          <p role="status">
            {b.readError
              ? t(
                  "Couldn’t read this browser’s records.",
                  "无法读取此浏览器的记录。",
                )
              : b.count === undefined
                ? t("Checking this browser…", "正在检查此浏览器…")
                : b.count === 0
                  ? t(
                      "This browser has no saved records. Other devices may have their own copies.",
                      "此浏览器没有已保存的记录。其他设备可能有自己的副本。",
                    )
                  : t(
                      b.count === 1
                        ? "1 local record. Sync is off."
                        : b.count + " local records. Sync is off.",
                      b.count + " 条本地记录。同步已关闭。",
                    )}
          </p>
          {b.readError ? (
            <button onClick={b.retryRead}>{t("Try again", "重试")}</button>
          ) : b.count === 0 && (b.info || b.legacy) ? (
            <p>
              {t(
                "An earlier export is recorded here. Check the file before starting over.",
                "检测到之前的导出记录，请先检查备份文件。",
              )}
            </p>
          ) : null}
          <Link to="/app/settings#recovery">
            {t("Check backup history", "查看备份记录")}
          </Link>
        </div>
        <div>
          <h3>{t("3 · Find a copy", "3 · 查找副本")}</h3>
          <p>
            {t(
              "We can’t see files on your missing device. Later changes are unknown. Preview a .will file before deciding what to import.",
              "无法看到丢失设备上的文件或后续改动。请先预览 .will 文件，再选择导入内容。",
            )}
          </p>
          <Link className="primary" to="/app/settings#transfer">
            {t("Open encrypted backup", "打开加密备份")}
          </Link>
          <details>
            <summary>{t("I don’t have the file", "我没有备份文件")}</summary>
            <p>
              {t(
                "Signing in cannot recreate local records. Check independent copies and keep the passphrase separate. Your hosted gallery is separate from these records.",
                "登录无法重建本地记录。请检查独立副本，并分开保管密码。托管相册与这些记录相互独立。",
              )}
            </p>
          </details>
        </div>
      </div>
    </div>
  );
}
