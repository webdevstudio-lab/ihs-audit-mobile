import { View, TextInput, Text } from "react-native";
import { useTheme } from "../../hooks/useTheme";

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  autoCapitalize = "none",
  keyboardType,
  style,
}) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      {label && (
        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            color: colors.textMuted,
            textTransform: "uppercase",
            letterSpacing: 1,
            marginBottom: 6,
          }}
        >
          {label}
        </Text>
      )}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        style={[
          {
            backgroundColor: colors.bgElevated,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            padding: 14,
            fontSize: 14,
            color: colors.textPrimary,
            fontFamily: "SpaceGrotesk_500Medium",
          },
          style,
        ]}
      />
    </View>
  );
}
