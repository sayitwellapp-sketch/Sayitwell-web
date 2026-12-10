import { cn } from "@/lib/cn";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "outline" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "md" | "sm";
  children: ReactNode;
};

const variants: Record<Variant, string> = {
  primary: "bg-blue text-white hover:bg-blue2",
  outline: "border border-blue bg-blue text-white hover:bg-blue2",
  danger: "bg-white text-[#C2401F] border border-[#F6C9BC]",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-[7px] font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:cursor-not-allowed disabled:opacity-60",
        size === "md" && "rounded-xl px-3.5 py-2.5 text-[13.5px]",
        size === "sm" && "rounded-[10px] px-2.5 py-1.5 text-[12.5px]",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
