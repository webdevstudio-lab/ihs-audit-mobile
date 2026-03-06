import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useTheme } from "../../hooks/useTheme";

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  style,
}) {
  const { colors } = useTheme();

  const bg =
    {
      primary: colors.accent,
      secondary: colors.bgElevated,
      outline: "transparent",
      success: colors.success,
    }[variant] || colors.accent;

  const textColor =
    variant === "secondary"
      ? colors.textSecond
      : variant === "outline"
        ? colors.accent
        : "#FFFFFF";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        {
          backgroundColor: bg,
          borderRadius: 8,
          paddingVertical: 14,
          paddingHorizontal: 20,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 8,
          opacity: disabled ? 0.5 : 1,
          borderWidth: variant === "outline" ? 1 : 0,
          borderColor: colors.accent,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text
          style={{
            color: textColor,
            fontSize: 14,
            fontWeight: "700",
            letterSpacing: 0.3,
          }}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
