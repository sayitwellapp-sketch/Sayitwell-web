import { cn } from "@/lib/cn";
import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";

export function Table({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLTableElement>) {
  return (
    <table className={cn("w-full border-collapse", className)} {...props}>
      {children}
    </table>
  );
}

export function Th({
  className,
  children,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "border-b border-line px-2.5 py-2 text-left text-[11.5px] font-extrabold tracking-[0.08em] text-soft uppercase",
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function Td({
  className,
  children,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn(
        "border-b border-[#EEF2F7] px-2.5 py-[11px] align-middle text-[13.5px]",
        className,
      )}
      {...props}
    >
      {children}
    </td>
  );
}

export function Tr({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={cn("hover:bg-[#F7F9FC]", className)} {...props}>
      {children}
    </tr>
  );
}

export function TableWrap({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-[20px] border border-line bg-white p-1.5 px-2", className)}>
      {children}
    </div>
  );
}
