export const C = {
  blue: "#003CFA",
  sky: "#2E9BF0",
  teal: "#0B7F6B",
  green: "#1DB58F",
  coral: "#FF6B4A",
  orange: "#FF8A4C",
  amber: "#FFB547",
  purple: "#7B5CF0",
  navy: "#061433",
  muted: "#56627A",
  soft: "#8D9AB0",
  line: "#E1E8F1",
} as const;

export const G = {
  blue: "linear-gradient(140deg,#3D74FF,#003CFA)",
  purple: "linear-gradient(140deg,#9A7BFF,#4B33C9)",
  orange: "linear-gradient(140deg,#FFB547,#FF6B4A)",
  green: "linear-gradient(140deg,#23C29A,#0B7F6B)",
  sky: "linear-gradient(140deg,#5BB8F5,#1E7FD0)",
  navy: "linear-gradient(140deg,#26478A,#061433)",
} as const;

export const AVATAR_COLORS = [
  C.blue,
  C.purple,
  C.orange,
  C.teal,
  C.sky,
] as const;
