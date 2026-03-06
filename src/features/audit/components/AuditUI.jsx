/**
 * AuditUI.jsx
 * Composants UI partagés entre toutes les étapes d'audit.
 * Importer depuis chaque step : import { Field, TInput, Toggle, ... } from "./AuditUI";
 */

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from "react-native";

// ─── Couleurs par condition ───────────────────────────────────────────────────
export const CONDITION_OPTIONS = [
  "excellent",
  "good",
  "fair",
  "poor",
  "critical",
  "unknown",
];
export const CONDITION_LABELS = {
  excellent: "Excellent",
  good: "Bon",
  fair: "Correct",
  poor: "Mauvais",
  critical: "Critique",
  unknown: "Inconnu",
};
export const CONDITION_COLORS = {
  excellent: "#06B6D4",
  good: "#4ADE80",
  fair: "#F59E0B",
  poor: "#F97316",
  critical: "#E63329",
  unknown: "#6B7280",
};

// ─── Card section ─────────────────────────────────────────────────────────────
export function SectionCard({
  title,
  icon: Icon,
  iconColor = "#E63329",
  children,
  colors,
}) {
  return (
    <View
      style={[
        ui.card,
        { backgroundColor: colors.bgCard, borderColor: colors.border },
      ]}
    >
      <View style={[ui.cardHeader, { borderBottomColor: colors.border }]}>
        {Icon && <Icon size={14} color={iconColor} strokeWidth={2} />}
        <Text style={[ui.cardTitle, { color: colors.textPrimary }]}>
          {title}
        </Text>
      </View>
      <View style={ui.cardBody}>{children}</View>
    </View>
  );
}

// ─── Champ avec label ─────────────────────────────────────────────────────────
export function Field({ label, required, children }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={ui.fieldLabel}>
        {label}
        {required && <Text style={{ color: "#E63329" }}> *</Text>}
      </Text>
      {children}
    </View>
  );
}

// ─── Input texte ──────────────────────────────────────────────────────────────
export function TInput({
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  multiline = false,
  colors,
}) {
  return (
    <TextInput
      value={value ?? ""}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      keyboardType={keyboardType}
      multiline={multiline}
      numberOfLines={multiline ? 3 : 1}
      style={[
        ui.input,
        {
          backgroundColor: colors.bgElevated,
          borderColor: colors.border,
          color: colors.textPrimary,
          height: multiline ? 80 : 44,
          textAlignVertical: multiline ? "top" : "center",
        },
      ]}
    />
  );
}

// ─── Toggle switch ────────────────────────────────────────────────────────────
export function Toggle({ label, value, onValueChange, colors }) {
  return (
    <View style={ui.toggleRow}>
      <Text style={[ui.toggleLabel, { color: colors.textSecond }]}>
        {label}
      </Text>
      <Switch
        value={!!value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: "#E63329" + "60" }}
        thumbColor={value ? "#E63329" : colors.textMuted}
      />
    </View>
  );
}

// ─── Sélecteur chips ──────────────────────────────────────────────────────────
export function ChipSelect({ options, value, onChange, colors }) {
  // options : [{ value, label }]
  return (
    <View style={ui.chipRow}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[
              ui.chip,
              {
                backgroundColor: active ? "#E63329" + "20" : colors.bgElevated,
                borderColor: active ? "#E63329" : colors.border,
              },
            ]}
          >
            <Text
              style={[
                ui.chipText,
                { color: active ? "#E63329" : colors.textMuted },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Sélecteur condition ──────────────────────────────────────────────────────
export function ConditionPicker({ value, onChange, colors }) {
  return (
    <View style={ui.chipRow}>
      {CONDITION_OPTIONS.map((opt) => {
        const active = value === opt;
        const color = CONDITION_COLORS[opt];
        return (
          <TouchableOpacity
            key={opt}
            onPress={() => onChange(opt)}
            style={[
              ui.chip,
              {
                backgroundColor: active ? color + "25" : colors.bgElevated,
                borderColor: active ? color : colors.border,
              },
            ]}
          >
            <Text
              style={[
                ui.chipText,
                { color: active ? color : colors.textMuted },
              ]}
            >
              {CONDITION_LABELS[opt]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Bouton Enregistrer ───────────────────────────────────────────────────────
export function SaveBtn({ onPress, loading, saved }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading}
      style={[
        ui.saveBtn,
        {
          backgroundColor: saved ? "#4ADE80" : "#E63329",
          opacity: loading ? 0.7 : 1,
        },
      ]}
    >
      <Text style={ui.saveBtnText}>
        {loading
          ? "Enregistrement…"
          : saved
            ? "✓ Enregistré"
            : "Enregistrer cette section"}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Ligne deux colonnes ──────────────────────────────────────────────────────
export function Row({ children }) {
  return <View style={ui.row}>{children}</View>;
}

// ─── StyleSheet ───────────────────────────────────────────────────────────────
const ui = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderBottomWidth: 1,
  },
  cardTitle: {
    fontSize: 12,
    fontFamily: "SpaceGrotesk_700Bold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  cardBody: { padding: 16 },
  fieldLabel: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_600SemiBold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: "#888",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    fontSize: 13,
    fontFamily: "SpaceGrotesk_400Regular",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  toggleLabel: {
    fontSize: 13,
    fontFamily: "SpaceGrotesk_400Regular",
    flex: 1,
    paddingRight: 8,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 11, fontFamily: "SpaceGrotesk_600SemiBold" },
  saveBtn: {
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  saveBtnText: {
    color: "#fff",
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 14,
  },
  row: { flexDirection: "row", gap: 10 },
});
