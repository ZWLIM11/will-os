import { Choice, Toggle } from "../components/UI";
import { usePref } from "../app/prefs";

export function DisplayPreferences({
  includePrivacy = false,
}: {
  includePrivacy?: boolean;
}) {
  const zh = usePref("language") === "中文" && includePrivacy;
  return (
    <>
      {includePrivacy && (
        <Toggle
          name="privacy"
          initial
          label={zh ? "隐私模式" : "Privacy mode"}
        />
      )}
      <Choice
        name="zone"
        label={zh ? "时区" : "Time zone"}
        options={[
          "Asia/Kuala_Lumpur",
          ...Intl.supportedValuesOf("timeZone").filter(
            (z) => z !== "Asia/Kuala_Lumpur",
          ),
          "UTC",
        ]}
      />
      <Choice
        name="language"
        label={zh ? "报告语言" : "Report language"}
        options={["English", "中文"]}
      />
      <Toggle name="compact" label={zh ? "紧凑表格" : "Compact tables"} />
      <Toggle name="motion" label={zh ? "减少动态效果" : "Reduce motion"} />
    </>
  );
}
export function ReminderSchedule({ zh = false }: { zh?: boolean }) {
  return (
    <>
      <Choice
        label={zh ? "提前提醒（天）" : "Look ahead (days)"}
        name="reminderDays"
        options={["7", "1", "3", "14", "30"]}
      />
      <Choice
        label={zh ? "备份提醒间隔（天）" : "Remind me to back up every (days)"}
        name="backupDays"
        options={["30", "7", "14", "60"]}
      />
      <Toggle
        name="taskAlerts"
        label={zh ? "任务和截止日期" : "Tasks and deadlines"}
        initial
      />
      <Toggle
        name="backupAlerts"
        label={zh ? "备份提醒通知" : "Backup warnings"}
        initial
      />
    </>
  );
}
