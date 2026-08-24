"use client";

import type { Weekday } from "@/lib/types";

interface DayTabsProps {
  active: Weekday;
  today: Weekday;
  disabled?: boolean;
  onChange: (day: Weekday) => void;
}

const DAYS: Weekday[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export function DayTabs({ active, today, disabled = false, onChange }: DayTabsProps) {
  return (
    <div
      className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-xl border border-white/5 bg-zinc-900/70 p-1.5"
      role="tablist"
      aria-label="Days of the week"
    >
      {DAYS.map((day) => {
        const isActive = day === active;
        return (
          <button
            key={day}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            onClick={() => onChange(day)}
            className={`relative shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition sm:px-4 ${
              isActive
                ? "bg-gradient-to-b from-rose-500 to-rose-600 text-white shadow-md shadow-rose-500/25"
                : "text-zinc-400 hover:bg-white/5 hover:text-white"
            } ${disabled ? "opacity-60" : ""}`}
          >
            {day.charAt(0).toUpperCase() + day.slice(1)}
            {day === today && (
              <span
                aria-label="(Today in Japan)"
                title="Today in Japan"
                className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${
                  isActive ? "bg-white" : "bg-sky-400"
                }`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export default DayTabs;
