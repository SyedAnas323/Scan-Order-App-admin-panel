"use client";

import { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

const titles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/restaurants": "Restaurants",
  "/users": "Users",
  "/subscriptions": "Subscriptions",
  "/orders": "Orders"
};

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();

  const title = useMemo(() => {
    if (pathname.startsWith("/restaurants/")) return "Restaurant Details";
    return titles[pathname] ?? "Sofra Admin";
  }, [pathname]);

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 bg-white px-4 py-4 shadow-sm md:px-8">
      <div className="pl-14 md:pl-0">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500">Manage platform activity, subscriptions, and restaurant data.</p>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 sm:inline-flex">
          admin@sofraqr.com
        </span>
        <button className="button-secondary gap-2" onClick={handleLogout} type="button">
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </header>
  );
}
