import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, LogOut, Trophy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: AppLayout,
});

const tabs = [
  { to: "/today", label: "Today", icon: CheckCircle2 },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/score", label: "Score", icon: Trophy },
] as const;

function AppLayout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  async function deleteData() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase.from("semesters").delete().eq("user_id", data.user.id);
    if (error) {
      toast.error("Could not delete your data. Please try again.");
      return;
    }
    await queryClient.invalidateQueries();
    toast.success("All your attendance data was deleted.");
    navigate({ to: "/today" });
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="border-b bg-card/60">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Link to="/today" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-primary font-serif font-bold text-primary-foreground">A</span>
            <span className="font-serif text-lg font-bold text-foreground">Attendly</span>
          </Link>
          <nav className="hidden gap-1 sm:flex">
            {tabs.map((t) => (
              <Link key={t.to} to={t.to} className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground" activeProps={{ className: "bg-secondary font-medium text-foreground" }}>
                {t.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                <Trash2 /> <span className="hidden sm:inline">Delete my data</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete all your data?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently removes your semester and every attendance mark. It can't be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={deleteData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut /> Sign out
          </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-8">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 border-t bg-card sm:hidden">
        <div className="grid grid-cols-3">
          {tabs.map((t) => (
            <Link key={t.to} to={t.to} className="flex flex-col items-center gap-1 py-3 text-xs text-muted-foreground" activeProps={{ className: "text-primary font-medium" }}>
              <t.icon className="size-5" />
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
