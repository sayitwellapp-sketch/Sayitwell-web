import type { SVGProps } from "react";

const PATHS = {
  home: (
    <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
  ),
  card: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3 10h18M7 15h4" />
    </>
  ),
  chart: <path d="M5 20V10M12 20V4M19 20v-7" />,
  brain: (
    <path d="M9 4a3 3 0 0 0-3 3v1a3 3 0 0 0-2 5 3 3 0 0 0 3 5 3 3 0 0 0 5 1V5a3 3 0 0 0-3-1zM15 4a3 3 0 0 1 3 3v1a3 3 0 0 1 2 5 3 3 0 0 1-3 5 3 3 0 0 1-5 1" />
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 20c.8-3.5 3.2-5.5 6-5.5s5.2 2 6 5.5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.5c2.4 0 4.3 1.6 5 4.5" />
    </>
  ),
  book: (
    <path d="M4 5c3-1.3 6-1.3 8 .5V20c-2-1.8-5-1.8-8-.5zM20 5c-3-1.3-6-1.3-8 .5V20c2-1.8 5-1.8 8-.5z" />
  ),
  inbox: (
    <>
      <path d="M4 13l2.5-8h11L20 13v6H4z" />
      <path d="M4 13h5l1 2h4l1-2h5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  check: <path d="m5 12 5 5 9-11" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  pound: <path d="M16 6.5A4 4 0 0 0 9 9v11M6 13h8M6 20h12" />,
  flame: (
    <path d="M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.8 1.6-3.7.2 1.5 1 2.4 2 2.7C11 8 11 5.5 12 3z" />
  ),
  trend: (
    <>
      <path d="M4 17l6-6 4 4 6-7" />
      <path d="M15 8h5v5" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  gift: (
    <>
      <rect x="3" y="9" width="18" height="12" rx="2" />
      <path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1s4 1 6 1zM12 9c2-4 6-4 6-1s-4 1-6 1z" />
    </>
  ),
  download: (
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  ),
  trash: <path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  bell: (
    <>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </>
  ),
  out: <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />,
  warn: (
    <>
      <path d="M12 4 2.5 20h19z" />
      <path d="M12 10v4M12 17v.5" />
    </>
  ),
  apple: (
    <path
      d="M16 3c-1.2.1-2.6.9-3.4 1.9-.7.8-1.3 2.1-1.1 3.3 1.3.1 2.6-.7 3.4-1.7.8-1 1.3-2.2 1.1-3.5zM20 16.5c-.6 1.4-.9 2-1.7 3.2-1.1 1.7-2.7 3.8-4.6 3.8-1.7 0-2.2-1.1-4.5-1.1s-2.9 1.1-4.5 1.1C2.8 23.5 1.3 21.6.2 19.9-2.8 15.2 0 9.4 4.2 9.4c1.8 0 3 1.1 4.5 1.1 1.4 0 2.3-1.1 4.5-1.1 1.6 0 3.3.9 4.5 2.4-4 2.2-3.3 7.9 2.3 4.7z"
      transform="scale(.82) translate(3 -1)"
    />
  ),
  web: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
    </>
  ),
  android: (
    <>
      <rect x="5" y="9" width="14" height="10" rx="2" />
      <path d="M8 9a4 4 0 0 1 8 0M9 6 7.5 4M15 6l1.5-2" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
  size?: number;
  strokeWidth?: number;
};

export function Icon({
  name,
  size = 18,
  strokeWidth = 2,
  className,
  ...props
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}
