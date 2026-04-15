import type { LucideIcon } from "lucide-react";

type StatsCardProps = {
  title: string;
  value: string | number;
  icon: LucideIcon;
  accent: string;
};

export function StatsCard({ title, value, icon: Icon, accent }: StatsCardProps) {
  return (
    <div className="rounded-2xl border-l-4 bg-white p-5 shadow-panel ring-1 ring-slate-200" style={{ borderLeftColor: accent }}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
        </div>
        <div className="rounded-2xl p-3" style={{ backgroundColor: `${accent}18`, color: accent }}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
