import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { AttendanceStatus } from "./attendance";

export interface Semester {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
}
export interface AttendanceRow {
  date: string;
  status: AttendanceStatus;
}

export const semesterQuery = queryOptions({
  queryKey: ["semester"],
  queryFn: async (): Promise<Semester | null> => {
    const { data, error } = await supabase
      .from("semesters")
      .select("id,name,start_date,end_date")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
});

export const attendanceQuery = (semesterId: string) =>
  queryOptions({
    queryKey: ["attendance", semesterId],
    queryFn: async (): Promise<AttendanceRow[]> => {
      const { data, error } = await supabase
        .from("attendance")
        .select("date,status")
        .eq("semester_id", semesterId)
        .order("date");
      if (error) throw error;
      return data;
    },
  });

export async function saveMark(semesterId: string, date: string, status: AttendanceStatus) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Not signed in");
  const { error } = await supabase
    .from("attendance")
    .upsert(
      { semester_id: semesterId, user_id: u.user.id, date, status, updated_at: new Date().toISOString() },
      { onConflict: "semester_id,date" },
    );
  if (error) throw error;
}
