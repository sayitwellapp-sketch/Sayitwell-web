import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3.5">
      {title || subtitle ? (
        <div>
          {title ? (
            <h1 className="text-[26px] tracking-[-0.03em] font-bold">
              {title}
            </h1>
          ) : null}
          {subtitle ? (
            <div
              className={
                title
                  ? "mt-[3px] text-[13px] text-muted"
                  : "text-[13px] text-muted"
              }
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      ) : (
        <div />
      )}
      {actions ? (
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      ) : null}
    </div>
  );
}
