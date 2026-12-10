import { Icon, type IconName } from "@/components/icons";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

export function Kpi({
  label,
  value,
  detail,
  gradient,
  icon,
}: {
  label: string;
  value: ReactNode;
  detail: ReactNode;
  gradient: string;
  icon: IconName;
}) {
  return (
    <div
      className="relative min-h-[118px] overflow-hidden rounded-[20px] p-4 text-white"
      style={{ background: gradient }}
    >
      <span className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/20">
        <Icon name={icon} size={18} strokeWidth={2.3} />
      </span>
      <div className="text-xs font-bold opacity-90">{label}</div>
      <div className="mt-2 text-[30px] leading-none font-extrabold tracking-[-0.03em]">
        {value}
      </div>
      <div className="mt-2 text-xs font-bold opacity-95">{detail}</div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  detailClassName,
}: {
  label: string;
  value: ReactNode;
  detail: ReactNode;
  detailClassName?: string;
}) {
  return (
    <div className="rounded-[20px] border border-line bg-white p-4">
      <div className="text-xs font-bold text-muted">{label}</div>
      <div className="mt-1.5 text-2xl font-extrabold tracking-[-0.03em]">
        {value}
      </div>
      <div className={cn("mt-1 text-xs font-bold", detailClassName)}>
        {detail}
      </div>
    </div>
  );
}
