import { View } from "react-native";
import { useTheme } from "../../hooks/useTheme";

export function Card({ children, style, accent }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.bgCard,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          borderLeftWidth: accent ? 3 : 1,
          borderLeftColor: accent || colors.border,
          overflow: "hidden",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
