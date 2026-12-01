import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { attendanceQuery, saveMark } from "@/lib/attendance-data";
import type { AttendanceStatus } from "@/lib/attendance";

export function useMark(semesterId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { date: string; status: AttendanceStatus }) => saveMark(semesterId, v.date, v.status),
    onSuccess: () => qc.invalidateQueries({ queryKey: attendanceQuery(semesterId).queryKey }),
    onError: () => toast.error("Could not save. Please try again."),
  });
}
