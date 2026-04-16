import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { PendingSignupWatcher } from "@/components/pending-signup-watcher";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <PendingSignupWatcher />
      <Sidebar />
      <div className="md:pl-72">
        <Topbar />
        <main className="p-3 sm:p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
