import { Check, Palmtree, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AttendanceStatus } from "@/lib/attendance";

const options: { value: AttendanceStatus; label: string; icon: typeof Check; cls: string }[] = [
  { value: "present", label: "Present", icon: Check, cls: "bg-present text-present-foreground" },
  { value: "absent", label: "Absent", icon: X, cls: "bg-absent text-absent-foreground" },
  { value: "holiday", label: "Holiday", icon: Palmtree, cls: "bg-holiday text-holiday-foreground" },
];

export function StatusPicker({
  value,
  onPick,
  disabled,
  size = "lg",
}: {
  value?: AttendanceStatus | undefined;
  onPick: (s: AttendanceStatus) => void;
  disabled?: boolean;
  size?: "lg" | "sm";
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onPick(o.value)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl border font-medium transition disabled:opacity-60",
              size === "lg" ? "flex-col py-5 text-base" : "py-2 text-sm",
              active ? cn(o.cls, "border-transparent") : "bg-card text-foreground hover:bg-secondary",
            )}
          >
            <o.icon className={size === "lg" ? "size-6" : "size-4"} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
