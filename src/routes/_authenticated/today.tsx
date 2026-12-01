import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { computeScore, toDateKey, unmarkedDays } from "@/lib/attendance";
import { attendanceQuery, semesterQuery, type Semester } from "@/lib/attendance-data";
import { SemesterSetup } from "@/components/attendance/SemesterSetup";
import { StatusPicker } from "@/components/attendance/StatusPicker";
import { useMark } from "@/components/attendance/useMark";

export const Route = createFileRoute("/_authenticated/today")({
  loader: ({ context }) => context.queryClient.ensureQueryData(semesterQuery),
  head: () => ({
    meta: [
      { title: "Today — Attendly" },
      { name: "description", content: "Mark today as present, absent or holiday." },
      { property: "og:title", content: "Today — Attendly" },
      { property: "og:description", content: "Mark today as present, absent or holiday." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TodayPage,
  errorComponent: () => <p className="text-destructive">Could not load your data. Please refresh.</p>,
  notFoundComponent: () => <p>Not found</p>,
});

function TodayPage() {
  const { data: semester } = useSuspenseQuery(semesterQuery);
  if (!semester) return <SemesterSetup />;
  return <TodayView semester={semester} />;
}

function TodayView({ semester }: { semester: Semester }) {
  const { data: rows = [], isPending } = useQuery(attendanceQuery(semester.id));
  const mark = useMark(semester.id);
  const today = toDateKey(new Date());
  const byDate = new Map(rows.map((r) => [r.date, r.status]));
  const inSemester = today >= semester.start_date && today <= semester.end_date;
  const ended = today > semester.end_date;
  const missed = unmarkedDays(semester.start_date, semester.end_date, today, new Set(byDate.keys())).filter((d) => d !== today);
  const score = computeScore(rows.map((r) => r.status));

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">{semester.name}</p>
        <h1 className="text-3xl font-bold text-foreground">{format(new Date(), "EEEE, d MMMM")}</h1>
      </div>

      {inSemester ? (
        <section className="rounded-2xl border bg-card p-6 shadow-card">
          <h2 className="text-xl font-bold text-foreground">How was today?</h2>
          <p className="mb-5 mt-1 text-sm text-muted-foreground">
            {byDate.get(today) ? "Saved. You can change it any time." : "Pick one to record today's attendance."}
          </p>
          <StatusPicker value={byDate.get(today)} disabled={isPending || mark.isPending} onPick={(status) => mark.mutate({ date: today, status })} />
        </section>
      ) : (
        <section className="rounded-2xl border bg-card p-6 text-center shadow-card">
          <h2 className="text-xl font-bold text-foreground">{ended ? "Your semester has ended" : "Your semester hasn't started yet"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {ended ? "See your final attendance score." : `It starts on ${format(parseISO(semester.start_date), "d MMMM yyyy")}.`}
          </p>
          {ended && <Link to="/score" className="mt-4 inline-block font-medium text-primary underline-offset-4 hover:underline">View final score →</Link>}
        </section>
      )}

      <Link to="/score" className="flex items-center justify-between rounded-2xl bg-primary p-5 text-primary-foreground shadow-card">
        <span>
          <span className="block text-sm opacity-80">Attendance so far</span>
          <span className="font-serif text-3xl font-bold">{score.percent === null ? "—" : `${score.percent}%`}</span>
        </span>
        <span className="text-sm opacity-80">{score.present} present · {score.absent} absent</span>
      </Link>

      {!isPending && missed.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-foreground">Days you missed marking ({missed.length})</h2>
          <ul className="mt-3 grid gap-3">
            {missed.slice(0, 14).map((d) => (
              <li key={d} className="rounded-xl border bg-card p-4">
                <p className="mb-3 text-sm font-medium text-foreground">{format(parseISO(d), "EEE, d MMM yyyy")}</p>
                <StatusPicker size="sm" disabled={mark.isPending} onPick={(status) => mark.mutate({ date: d, status })} />
              </li>
            ))}
          </ul>
          {missed.length > 14 && <p className="mt-3 text-sm text-muted-foreground">Mark older days from the <Link to="/calendar" className="text-primary underline">calendar</Link>.</p>}
        </section>
      )}
    </div>
  );
}
