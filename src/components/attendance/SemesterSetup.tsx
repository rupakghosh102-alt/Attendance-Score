import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { semesterQuery } from "@/lib/attendance-data";

export function SemesterSetup() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (end < start) {
      toast.error("End date must be after the start date");
      return;
    }
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("semesters")
      .insert({ name, start_date: start, end_date: end, user_id: u.user?.id ?? "" });
    setBusy(false);
    if (error) {
      toast.error("Could not save the semester");
      return;
    }
    await qc.invalidateQueries({ queryKey: semesterQuery.queryKey });
  }

  return (
    <div className="rounded-2xl border bg-card p-6 shadow-card">
      <h1 className="text-2xl font-bold text-foreground">Set up your semester</h1>
      <p className="mt-1 text-sm text-muted-foreground">Tell us when your semester runs so we can ask about each day.</p>
      <form onSubmit={onSubmit} className="mt-6 grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="sem-name">Semester name</Label>
          <Input id="sem-name" required placeholder="e.g. Spring 2027" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-2">
            <Label htmlFor="sem-start">Start date</Label>
            <Input id="sem-start" type="date" required value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="sem-end">End date</Label>
            <Input id="sem-end" type="date" required value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>
        <Button type="submit" className="h-11" disabled={busy}>Start tracking</Button>
      </form>
    </div>
  );
}
