// Day and time chips in the visitor's own time zone. Slots come from the
// expert's Cal.com calendar.
import { useMemo, useState } from "react";
import type { AvailabilitySlot } from "@/lib/tax-experts";

const chip = (on: boolean) =>
  `border text-[14px] font-bold transition-colors ${
    on ? "border-[#07695c] bg-[#07695c] text-white" : "border-[#eee] bg-white hover:border-[#07695c]"
  }`;

export function SlotPicker({
  slots,
  value,
  onChange,
}: {
  slots: AvailabilitySlot[];
  /** The picked slot's start, or null. */
  value: string | null;
  onChange: (start: string | null) => void;
}) {
  const days = useMemo(() => {
    const byDay = new Map<string, AvailabilitySlot[]>();
    for (const s of slots) {
      const key = new Date(s.start).toDateString();
      byDay.set(key, [...(byDay.get(key) ?? []), s]);
    }
    return Array.from(byDay.entries());
  }, [slots]);

  const picked = value ? new Date(value).toDateString() : null;
  const [chosenDay, setDay] = useState<string | null>(null);
  const day = chosenDay ?? picked ?? days[0]?.[0];
  const times = days.find(([key]) => key === day)?.[1] ?? [];

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="min-w-0">
        <legend className="mb-3 text-[16px] font-extrabold">Day</legend>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {days.map(([key, list]) => {
            const d = new Date(list[0].start);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={key === day}
                onClick={() => {
                  setDay(key);
                  onChange(null);
                }}
                className={`flex min-h-[60px] min-w-[68px] flex-1 shrink-0 flex-col items-center justify-center rounded-[12px] ${chip(key === day)}`}
              >
                <span className="text-[12px] font-medium">{d.toLocaleDateString(undefined, { weekday: "short" })}</span>
                <span>{d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1 text-[16px] font-extrabold">Time</legend>
        <p className="mb-3 text-[13px] font-medium text-[#778491]">
          Your time zone: {Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ")}
        </p>
        <div className="grid max-h-[220px] grid-cols-3 gap-2.5 overflow-y-auto">
          {times.map((s) => (
            <button
              key={s.start}
              type="button"
              aria-pressed={value === s.start}
              onClick={() => onChange(s.start)}
              className={`min-h-[44px] rounded-full ${chip(value === s.start)}`}
              data-testid="chip-slot"
            >
              {new Date(s.start).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export const whenLabel = (iso: string) =>
  `${new Date(iso).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} at ${new Date(
    iso,
  ).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", timeZoneName: "short" })}`;
