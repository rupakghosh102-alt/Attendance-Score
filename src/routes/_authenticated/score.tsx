import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { computeScore, toDateKey } from "@/lib/attendance";
import { attendanceQuery, semesterQuery, type Semester } from "@/lib/attendance-data";
import { SemesterSetup } from "@/components/attendance/SemesterSetup";

export const Route = createFileRoute("/_authenticated/score")({
  loader: ({ context }) => context.queryClient.ensureQueryData(semesterQuery),
  head: () => ({
    meta: [
      { title: "Attendance score — Attendly" },
      { name: "description", content: "Your semester attendance percentage." },
      { property: "og:title", content: "Attendance score — Attendly" },
      { property: "og:description", content: "Your semester attendance percentage." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScorePage,
  errorComponent: () => <p className="text-destructive">Could not load your data. Please refresh.</p>,
  notFoundComponent: () => <p>Not found</p>,
});

function ScorePage() {
  const { data: semester } = useSuspenseQuery(semesterQuery);
  if (!semester) return <SemesterSetup />;
  return <ScoreView semester={semester} />;
}

function ScoreView({ semester }: { semester: Semester }) {
  const { data: rows = [] } = useQuery(attendanceQuery(semester.id));
  const s = computeScore(rows.map((r) => r.status));
  const ended = toDateKey(new Date()) > semester.end_date;
  const pct = s.percent ?? 0;
  const r = 70;
  const c = 2 * Math.PI * r;

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">
          {semester.name} · {format(parseISO(semester.start_date), "d MMM")} – {format(parseISO(semester.end_date), "d MMM yyyy")}
        </p>
        <h1 className="text-3xl font-bold text-foreground">{ended ? "Final attendance score" : "Attendance score so far"}</h1>
      </div>
      <section className="flex flex-col items-center rounded-2xl border bg-card p-8 shadow-card">
        <div className="relative size-48">
          <svg viewBox="0 0 160 160" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="80" cy="80" r={r} fill="none" strokeWidth="14" className="stroke-secondary" />
            <circle cx="80" cy="80" r={r} fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-accent transition-all" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="font-serif text-4xl font-bold text-foreground">{s.percent === null ? "—" : `${s.percent}%`}</p>
              <p className="text-xs text-muted-foreground">{s.percent === null ? "No class days yet" : "attendance"}</p>
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground">Present days ÷ class days (holidays aren't counted)</p>
      </section>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Present" value={s.present} cls="bg-present text-present-foreground" />
        <Stat label="Absent" value={s.absent} cls="bg-absent text-absent-foreground" />
        <Stat label="Holiday" value={s.holiday} cls="bg-holiday text-holiday-foreground" />
      </div>
    </div>
  );
}

function Stat({ label, value, cls }: { label: string; value: number; cls: string }) {
  return (
    <div className={`rounded-xl p-4 text-center ${cls}`}>
      <p className="font-serif text-3xl font-bold">{value}</p>
      <p className="text-sm opacity-90">{label}</p>
    </div>
  );
}
