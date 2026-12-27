import { useState } from "react";
import { OptionBrowse } from "../components/Pickers";
import { Choice, Toggle } from "../components/UI";
import { set, usePref } from "../app/prefs";

function TimeZone({ zh }: { zh: boolean }) {
  const [zones] = useState(() => [
    "Asia/Kuala_Lumpur",
    ...(Intl.supportedValuesOf?.("timeZone") ?? []).filter(
      (zone) => zone !== "Asia/Kuala_Lumpur" && zone !== "UTC",
    ),
    "UTC",
  ]);
  const selected = usePref("zone", zones[0]);
  const title = zh ? "浏览时区" : "Browse time zones";
  return (
    <div className="timezone-control">
      <Choice name="zone" label={zh ? "时区" : "Time zone"} options={zones} />
      <OptionBrowse
        title={title}
        value={selected}
        options={zones.map((value) => ({
          value,
          label: value.replaceAll("_", " "),
        }))}
        change={(value) => set("zone", value)}
        closeLabel={zh ? "关闭时区列表" : "Close time zone list"}
        label={zh ? "时区选项" : "Time zone options"}
        search={zh ? "搜索时区" : "Search time zones"}
        empty={zh ? "没有匹配的时区" : "No matching time zones"}
      />
    </div>
  );
}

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
      <TimeZone zh={zh} />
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
