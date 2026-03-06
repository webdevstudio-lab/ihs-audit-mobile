/**
 * AuditStepSummary.jsx — Étape 9 — Résumé et soumission.
 */

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { CheckCircle, Circle, Send } from "lucide-react-native";
import { SectionCard } from "./AuditUI";

const STEPS_INFO = [
  { key: "general", label: "Informations générales", icon: "📋" },
  { key: "compteur", label: "Compteur CIE", icon: "⚡" },
  { key: "generator", label: "Groupe électrogène", icon: "🔧" },
  { key: "rectifier", label: "Redresseur", icon: "🔌" },
  { key: "battery", label: "Batteries", icon: "🔋" },
  { key: "solar", label: "Solaire", icon: "☀️" },
  { key: "fuelTank", label: "Carburant", icon: "⛽" },
  { key: "earthing", label: "Mise à la terre", icon: "🌍" },
];

export default function AuditStepSummary({
  completedSteps,
  photosCount,
  onSubmit,
  submitting,
  colors,
}) {
  const total = STEPS_INFO.length;
  const done = completedSteps.length;
  const pct = Math.round((done / total) * 100);

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <SectionCard title="Résumé de l'audit" icon={Send} colors={colors}>
        {/* Barre de progression */}
        <View
          style={[styles.progressBg, { backgroundColor: colors.bgElevated }]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${pct}%`,
                backgroundColor: pct === 100 ? "#4ADE80" : "#E63329",
              },
            ]}
          />
        </View>
        <Text style={[styles.progressLabel, { color: colors.textMuted }]}>
          {done}/{total} sections enregistrées ({pct}%)
        </Text>

        {/* Liste sections */}
        {STEPS_INFO.map((step) => {
          const isDone = completedSteps.includes(step.key);
          const nPhotos = photosCount[step.key] || 0;
          return (
            <View
              key={step.key}
              style={[styles.row, { borderBottomColor: colors.border }]}
            >
              <Text style={{ fontSize: 16 }}>{step.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                  {step.label}
                </Text>
                {isDone && (
                  <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                    {nPhotos} photo{nPhotos !== 1 ? "s" : ""}
                    {nPhotos < 5 && (
                      <Text style={{ color: "#F59E0B" }}>
                        {" "}
                        (min 5 recommandées)
                      </Text>
                    )}
                  </Text>
                )}
              </View>
              {isDone ? (
                <CheckCircle size={18} color="#4ADE80" strokeWidth={2} />
              ) : (
                <Circle size={18} color={colors.border} strokeWidth={2} />
              )}
            </View>
          );
        })}

        {/* Avertissement sections manquantes */}
        {done < total && (
          <View
            style={[
              styles.warning,
              { backgroundColor: "#F59E0B10", borderColor: "#F59E0B30" },
            ]}
          >
            <Text
              style={{
                color: "#F59E0B",
                fontSize: 12,
                fontFamily: "SpaceGrotesk_400Regular",
                lineHeight: 18,
              }}
            >
              ⚠ {total - done} section{total - done > 1 ? "s" : ""} non
              enregistrée{total - done > 1 ? "s" : ""}. Vous pouvez soumettre
              mais l'audit sera incomplet.
            </Text>
          </View>
        )}

        {/* Disclaimer */}
        <Text style={[styles.disclaimer, { color: colors.textMuted }]}>
          En soumettant, vous confirmez que toutes les informations sont exactes
          et conformes à votre visite terrain.
        </Text>

        {/* Bouton soumission */}
        <TouchableOpacity
          onPress={onSubmit}
          disabled={submitting}
          style={[styles.submitBtn, { opacity: submitting ? 0.7 : 1 }]}
        >
          {submitting ? (
            <ActivityIndicator color="#0a1a0a" size="small" />
          ) : (
            <Send size={18} color="#0a1a0a" strokeWidth={2.5} />
          )}
          <Text style={styles.submitText}>
            {submitting ? "Soumission en cours…" : "Soumettre l'audit"}
          </Text>
        </TouchableOpacity>
      </SectionCard>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  progressBg: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: { height: 8, borderRadius: 4 },
  progressLabel: {
    fontSize: 12,
    fontFamily: "SpaceGrotesk_400Regular",
    textAlign: "center",
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  rowLabel: { fontSize: 13, fontFamily: "SpaceGrotesk_600SemiBold" },
  rowSub: { fontSize: 11, fontFamily: "SpaceGrotesk_400Regular", marginTop: 2 },
  warning: { marginTop: 16, padding: 12, borderRadius: 8, borderWidth: 1 },
  disclaimer: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_400Regular",
    lineHeight: 17,
    marginTop: 16,
    marginBottom: 16,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#4ADE80",
    borderRadius: 12,
    padding: 16,
  },
  submitText: {
    color: "#0a1a0a",
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 15,
  },
});
