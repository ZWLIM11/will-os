import { useId, useLayoutEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Choice, Toggle } from "../components/UI";
import { set, usePref } from "../app/prefs";

const zoneWords = (value: string) => value.toLowerCase().replaceAll("_", " ");

function TimeZone({ zh }: { zh: boolean }) {
  const [zones] = useState(() => [
    "Asia/Kuala_Lumpur",
    ...(Intl.supportedValuesOf?.("timeZone") ?? []).filter(
      (zone) => zone !== "Asia/Kuala_Lumpur" && zone !== "UTC",
    ),
    "UTC",
  ]);
  const selected = usePref("zone", zones[0]);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const heading = useId();
  const [query, setQuery] = useState("");
  const [browse, setBrowse] = useState(false);
  const title = zh ? "浏览时区" : "Browse time zones";
  const close = zh ? "关闭时区列表" : "Close time zone list";
  const terms = zoneWords(query.trim()).split(/\s+/);
  const matches = browse
    ? zones.filter((zone) =>
        terms.every((term) => zoneWords(zone).includes(term)),
      )
    : [];
  useLayoutEffect(() => {
    if (browse && !dialog.current?.open) dialog.current?.showModal();
  }, [browse]);
  return (
    <div className="timezone-control">
      <Choice name="zone" label={zh ? "时区" : "Time zone"} options={zones} />
      <button
        ref={trigger}
        className="browse-zones"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setQuery("");
          setBrowse(true);
        }}
      >
        {title}
      </button>
      {browse && (
        <dialog
          className="option-dialog"
          ref={dialog}
          aria-labelledby={heading}
          onClose={(event) => {
            if (event.currentTarget.open) return;
            setBrowse(false);
            trigger.current?.focus({ preventScroll: true });
          }}
        >
          <div className="option-heading">
            <h2 id={heading}>{title}</h2>
            <button
              type="button"
              className="icon-control"
              aria-label={close}
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden="true" />
            </button>
            <label>
              {zh ? "搜索时区" : "Search time zones"}
              <input
                type="search"
                autoComplete="off"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  list.current?.scrollTo(0, 0);
                }}
              />
            </label>
          </div>
          <ul
            ref={list}
            className="zone-options"
            aria-label={zh ? "时区选项" : "Time zone options"}
            data-menu-scroll
          >
            {matches.map((zone) => (
              <li key={zone}>
                <button
                  type="button"
                  aria-pressed={zone === selected}
                  onClick={() => {
                    set("zone", zone);
                    dialog.current?.close();
                  }}
                >
                  <span>{zone.replaceAll("_", " ")}</span>
                  {zone === selected && <Check aria-hidden="true" />}
                </button>
              </li>
            ))}
            {!matches.length && (
              <li>
                <span role="status">
                  {zh ? "没有匹配的时区" : "No matching time zones"}
                </span>
              </li>
            )}
          </ul>
        </dialog>
      )}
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
