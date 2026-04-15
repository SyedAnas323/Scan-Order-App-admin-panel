import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { Providers } from "@/components/providers";

export default async function SubscriptionsLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <Providers>
      <DashboardShell>{children}</DashboardShell>
    </Providers>
  );
}
