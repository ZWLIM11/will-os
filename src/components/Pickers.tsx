import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  X,
} from "lucide-react";
import { day } from "../app/prefs";

export type PickerOption = { value: string; label: string };
export const asOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }));

function PickerDialog({
  title,
  closeLabel,
  icon,
  disabled,
  render,
}: {
  title: string;
  closeLabel: string;
  icon?: ReactNode;
  disabled?: boolean;
  render: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useId();
  useLayoutEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  const close = () => dialog.current?.close();
  return (
    <>
      <button
        type="button"
        ref={trigger}
        disabled={disabled}
        className={icon ? "icon-control picker-trigger" : "browse-zones"}
        aria-label={icon ? title : undefined}
        title={icon ? title : undefined}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {icon ?? title}
      </button>
      {open &&
        createPortal(
          <dialog
            className="option-dialog"
            aria-labelledby={heading}
            ref={dialog}
            onCancel={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
            onClose={(event) => {
              event.stopPropagation();
              if (event.currentTarget.open) return;
              setOpen(false);
              trigger.current?.focus({ preventScroll: true });
            }}
          >
            <div className="option-heading">
              <h2 id={heading}>{title}</h2>
              <button
                type="button"
                className="icon-control"
                aria-label={closeLabel}
                onClick={close}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            {render(close)}
          </dialog>,
          document.getElementById("root")!,
        )}
    </>
  );
}

function OptionRows({
  label,
  options,
  value,
  change,
  empty,
  listRef,
}: {
  label: string;
  options: PickerOption[];
  value: string;
  change: (value: string) => void;
  empty?: string;
  listRef?: Ref<HTMLUListElement>;
}) {
  return (
    <ul
      className="picker-options"
      aria-label={label}
      ref={listRef}
      data-menu-scroll
    >
      {options.map((option) => (
        <li key={option.value}>
          <button
            type="button"
            aria-pressed={option.value === value}
            onClick={() => change(option.value)}
          >
            <span>{option.label}</span>
            {option.value === value && <Check aria-hidden="true" />}
          </button>
        </li>
      ))}
      {!options.length && empty && (
        <li>
          <span role="status">{empty}</span>
        </li>
      )}
    </ul>
  );
}

function SearchableRows({
  options,
  value,
  change,
  label,
  search,
  empty,
}: {
  options: PickerOption[];
  value: string;
  change: (value: string) => void;
  label: string;
  search?: string;
  empty?: string;
}) {
  const [query, setQuery] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const terms = query.toLowerCase().trim().split(/\s+/);
  return (
    <>
      {search && (
        <label className="picker-search">
          {search}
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
      )}
      <OptionRows
        label={label}
        options={options.filter((option) =>
          terms.every((term) => option.label.toLowerCase().includes(term)),
        )}
        value={value}
        change={change}
        empty={empty}
        listRef={list}
      />
    </>
  );
}

export function OptionBrowse({
  title,
  options,
  value,
  change,
  closeLabel = "Close options",
  label = "Options",
  search,
  empty,
  icon,
  disabled,
}: {
  title: string;
  options: PickerOption[];
  value: string;
  change: (value: string) => void;
  closeLabel?: string;
  label?: string;
  search?: string;
  empty?: string;
  icon?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <PickerDialog
      title={title}
      closeLabel={closeLabel}
      icon={icon}
      disabled={disabled}
      render={(close) => (
        <SearchableRows
          options={options}
          value={value}
          label={label}
          search={search}
          empty={empty}
          change={(choice) => {
            change(choice);
            close();
          }}
        />
      )}
    />
  );
}

export function SelectField({
  label,
  options,
  value,
  change,
  required,
  disabled,
}: {
  label: string;
  options: PickerOption[];
  value: string;
  change: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="picker-field">
      <label>
        <span className="picker-label">{label}</span>
        <select
          value={value}
          required={required}
          disabled={disabled}
          onChange={(event) => change(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <OptionBrowse
        title={"Browse options for " + label}
        label={label + " options"}
        options={options}
        value={value}
        change={change}
        disabled={disabled}
        icon={<List aria-hidden="true" />}
      />
    </div>
  );
}

const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function DateChoices({
  value,
  change,
}: {
  value: string;
  change: (date: string) => void;
}) {
  const [month, setMonth] = useState(() =>
    (/^(?!0000)\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(value) ? value : day()).slice(
      0,
      7,
    ),
  );
  const list = useRef<HTMLUListElement>(null);
  const [year, number] = month.split("-").map(Number);
  const length = new Date(
    Date.UTC(2000 + (year % 400), number, 0),
  ).getUTCDate();
  const title = monthFormat.format(new Date(month + "-01T00:00:00Z"));
  function go(offset: number) {
    const index = year * 12 + number - 1 + offset;
    setMonth(
      String(Math.floor(index / 12)).padStart(4, "0") +
        "-" +
        String((index % 12) + 1).padStart(2, "0"),
    );
    list.current?.scrollTo(0, 0);
  }
  const options = Array.from({ length }, (_, i) => {
    const date = month + "-" + String(i + 1).padStart(2, "0");
    return {
      value: date,
      label: dateFormat.format(new Date(date + "T00:00:00Z")),
    };
  });
  return (
    <>
      <div className="picker-month">
        <button
          type="button"
          className="icon-control"
          aria-label="Previous month"
          disabled={month === "0001-01"}
          onClick={() => go(-1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <strong aria-live="polite">{title}</strong>
        <button
          type="button"
          className="icon-control"
          aria-label="Next month"
          disabled={month === "9999-12"}
          onClick={() => go(1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <OptionRows
        label={"Days in " + title}
        options={options}
        value={value}
        change={change}
        listRef={list}
      />
    </>
  );
}

export function DateField({
  label,
  value,
  change,
  required,
  disabled,
}: {
  label: string;
  value: string;
  change: (date: string) => void;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="picker-field">
      <label>
        <span className="picker-label">{label}</span>
        <input
          type="date"
          max="9999-12-31"
          value={value}
          required={required}
          disabled={disabled}
          onChange={(event) => change(event.target.value)}
        />
      </label>
      <PickerDialog
        title={"Browse dates for " + label}
        closeLabel="Close dates"
        disabled={disabled}
        icon={<CalendarDays aria-hidden="true" />}
        render={(close) => (
          <DateChoices
            value={value}
            change={(date) => {
              change(date);
              close();
            }}
          />
        )}
      />
    </div>
  );
}
