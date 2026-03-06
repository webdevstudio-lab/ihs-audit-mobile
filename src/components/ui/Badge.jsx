import { View, Text } from "react-native";

export function Badge({ label, color = "#6B7280", style }) {
  return (
    <View
      style={[
        {
          backgroundColor: `${color}18`,
          borderRadius: 4,
          borderWidth: 1,
          borderColor: `${color}30`,
          paddingHorizontal: 8,
          paddingVertical: 3,
          alignSelf: "flex-start",
        },
        style,
      ]}
    >
      <Text
        style={{
          fontSize: 9,
          fontWeight: "700",
          color,
          textTransform: "uppercase",
          letterSpacing: 0.8,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
