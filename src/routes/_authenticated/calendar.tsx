import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { addMonths, eachDayOfInterval, endOfMonth, format, getDay, parseISO, startOfMonth } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { toDateKey } from "@/lib/attendance";
import { attendanceQuery, semesterQuery, type Semester } from "@/lib/attendance-data";
import { SemesterSetup } from "@/components/attendance/SemesterSetup";
import { StatusPicker } from "@/components/attendance/StatusPicker";
import { useMark } from "@/components/attendance/useMark";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/calendar")({
  loader: ({ context }) => context.queryClient.ensureQueryData(semesterQuery),
  head: () => ({
    meta: [
      { title: "Calendar — Attendly" },
      { name: "description", content: "See and correct your attendance day by day." },
      { property: "og:title", content: "Calendar — Attendly" },
      { property: "og:description", content: "See and correct your attendance day by day." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
  errorComponent: () => <p className="text-destructive">Could not load your data. Please refresh.</p>,
  notFoundComponent: () => <p>Not found</p>,
});

const colors = { present: "bg-present text-present-foreground", absent: "bg-absent text-absent-foreground", holiday: "bg-holiday text-holiday-foreground" };

function CalendarPage() {
  const { data: semester } = useSuspenseQuery(semesterQuery);
  if (!semester) return <SemesterSetup />;
  return <CalendarView semester={semester} />;
}

function CalendarView({ semester }: { semester: Semester }) {
  const { data: rows = [] } = useQuery(attendanceQuery(semester.id));
  const mark = useMark(semester.id);
  const today = toDateKey(new Date());
  const initial = today < semester.start_date ? semester.start_date : today > semester.end_date ? semester.end_date : today;
  const [month, setMonth] = useState(() => startOfMonth(parseISO(initial)));
  const [selected, setSelected] = useState<string | null>(null);
  const byDate = new Map(rows.map((r) => [r.date, r.status]));
  const days = eachDayOfInterval({ start: month, end: endOfMonth(month) });
  const lead = (getDay(month) + 6) % 7;
  const canPrev = toDateKey(endOfMonth(addMonths(month, -1))) >= semester.start_date;
  const canNext = toDateKey(addMonths(month, 1)) <= semester.end_date;

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">{format(month, "MMMM yyyy")}</h1>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" aria-label="Previous month" disabled={!canPrev} onClick={() => setMonth(addMonths(month, -1))}><ChevronLeft /></Button>
          <Button variant="outline" size="icon" aria-label="Next month" disabled={!canNext} onClick={() => setMonth(addMonths(month, 1))}><ChevronRight /></Button>
        </div>
      </div>
      <div className="rounded-2xl border bg-card p-4 shadow-card">
        <div className="mb-2 grid grid-cols-7 text-center text-xs font-medium text-muted-foreground">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: lead }).map((_, i) => <span key={`e${i}`} />)}
          {days.map((d) => {
            const key = toDateKey(d);
            const status = byDate.get(key);
            const usable = key >= semester.start_date && key <= semester.end_date && key <= today;
            return (
              <button
                key={key}
                type="button"
                disabled={!usable}
                onClick={() => setSelected(key)}
                aria-label={`${format(d, "d MMMM")}${status ? `, ${status}` : ""}`}
                className={cn(
                  "aspect-square rounded-lg text-sm font-medium transition disabled:opacity-30",
                  status ? colors[status] : "bg-secondary text-foreground hover:bg-muted",
                  key === today && "ring-2 ring-accent ring-offset-2 ring-offset-card",
                )}
              >
                {format(d, "d")}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><span className="size-3 rounded bg-present" />Present</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded bg-absent" />Absent</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded bg-holiday" />Holiday</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded bg-secondary" />Not marked</span>
      </div>
      <Dialog open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected ? format(parseISO(selected), "EEEE, d MMMM yyyy") : ""}</DialogTitle>
          </DialogHeader>
          {selected && (
            <StatusPicker
              value={byDate.get(selected)}
              disabled={mark.isPending}
              onPick={(status) => mark.mutate({ date: selected, status }, { onSuccess: () => setSelected(null) })}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
