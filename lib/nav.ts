export const ADMIN_NAV = [
  { href: "/overview", label: "Overview", icon: "home" as const },
  { href: "/subscriptions", label: "Subscriptions", icon: "card" as const },
  { href: "/usage", label: "Usage", icon: "chart" as const },
  { href: "/ai", label: "AI quality & cost", icon: "brain" as const },
  { href: "/members", label: "Members", icon: "users" as const },
  { href: "/content", label: "Content", icon: "book" as const },
  {
    href: "/support",
    label: "Support",
    icon: "inbox" as const,
    badge: 3,
  },
  { href: "/team", label: "Team & settings", icon: "shield" as const },
] as const;

export type AdminHref = (typeof ADMIN_NAV)[number]["href"];
