import { Platform } from "react-native";

export const colors = {
  background: "#F3EEE4",
  surface: "#FFFCF6",
  ink: "#1B2A21",
  muted: "#667065",
  line: "#DDD4C2",
  card: "#1E3B2A",
  cardLine: "rgba(247, 241, 227, 0.18)",
  cardText: "#F7F1E3",
  cardMuted: "rgba(247, 241, 227, 0.72)",
  gold: "#E7B64C",
  goldInk: "#2A1F05",
  danger: "#B42318",
  dangerSoft: "#FBEAE7",
};

export const fonts = {
  serif: Platform.select({
    ios: "Georgia",
    android: "serif",
    default: "Georgia, 'Times New Roman', serif",
  }),
};
