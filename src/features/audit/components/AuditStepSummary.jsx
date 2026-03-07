import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { CheckCircle, Circle, Send, Save } from "lucide-react-native";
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
  { key: "clientLoad", label: "Charges clients", icon: "👥" },
];

const STEP_LABEL = Object.fromEntries(STEPS_INFO.map((s) => [s.key, s.label]));

export default function AuditStepSummary({
  completedSteps,
  photosCount,
  onSubmit,
  submitting,
  autoSaving,
  autoSaveProgress,
  colors,
}) {
  const total = STEPS_INFO.length;
  const done = completedSteps.length;
  const pct = Math.round((done / total) * 100);

  const isProcessing = submitting || autoSaving;

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <SectionCard title="Résumé de l'audit" icon={Send} colors={colors}>
        {/* ── Barre progression sections ── */}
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

        {/* ── Auto-save en cours ── */}
        {autoSaving && (
          <View
            style={[
              styles.autoSaveBox,
              { backgroundColor: "#6366F110", borderColor: "#6366F140" },
            ]}
          >
            <ActivityIndicator size={14} color="#6366F1" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.autoSaveTitle, { color: "#6366F1" }]}>
                Sauvegarde automatique en cours…
              </Text>
              <Text style={[styles.autoSaveSub, { color: colors.textMuted }]}>
                {autoSaveProgress.done}/{autoSaveProgress.total} —{" "}
                {STEP_LABEL[autoSaveProgress.current] ||
                  autoSaveProgress.current}
              </Text>
              {/* Barre progression auto-save */}
              <View
                style={[
                  styles.autoSaveBar,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                <View
                  style={[
                    styles.autoSaveBarFill,
                    {
                      width:
                        autoSaveProgress.total > 0
                          ? `${(autoSaveProgress.done / autoSaveProgress.total) * 100}%`
                          : "0%",
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        )}

        {/* ── Liste sections ── */}
        {STEPS_INFO.map((step) => {
          const isDone = completedSteps.includes(step.key);
          const isCurrent = autoSaving && autoSaveProgress.current === step.key;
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
                {!isDone && !isCurrent && (
                  <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                    Non enregistrée — sera sauvegardée à la soumission
                  </Text>
                )}
                {isCurrent && (
                  <Text style={[styles.rowSub, { color: "#6366F1" }]}>
                    ⏳ Sauvegarde en cours…
                  </Text>
                )}
              </View>
              {isCurrent ? (
                <ActivityIndicator size={16} color="#6366F1" />
              ) : isDone ? (
                <CheckCircle size={18} color="#4ADE80" strokeWidth={2} />
              ) : (
                <Save size={16} color={colors.textMuted} strokeWidth={1.8} />
              )}
            </View>
          );
        })}

        {/* ── Avertissement sections manquantes ── */}
        {done < total && !autoSaving && (
          <View
            style={[
              styles.warning,
              { backgroundColor: "#6366F110", borderColor: "#6366F140" },
            ]}
          >
            <Text
              style={{
                color: "#6366F1",
                fontSize: 12,
                fontFamily: "SpaceGrotesk_400Regular",
                lineHeight: 18,
              }}
            >
              ℹ {total - done} section{total - done > 1 ? "s" : ""} non
              enregistrée{total - done > 1 ? "s" : ""}. Elles seront
              sauvegardées automatiquement à la soumission.
            </Text>
          </View>
        )}

        {/* ── Disclaimer ── */}
        <Text style={[styles.disclaimer, { color: colors.textMuted }]}>
          En soumettant, vous confirmez que toutes les informations sont exactes
          et conformes à votre visite terrain.
        </Text>

        {/* ── Bouton soumission ── */}
        <TouchableOpacity
          onPress={onSubmit}
          disabled={isProcessing}
          style={[styles.submitBtn, { opacity: isProcessing ? 0.7 : 1 }]}
        >
          {isProcessing ? (
            <ActivityIndicator color="#0a1a0a" size="small" />
          ) : (
            <Send size={18} color="#0a1a0a" strokeWidth={2.5} />
          )}
          <Text style={styles.submitText}>
            {autoSaving
              ? `Sauvegarde… (${autoSaveProgress.done}/${autoSaveProgress.total})`
              : submitting
                ? "Soumission en cours…"
                : "Soumettre l'audit"}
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
  autoSaveBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 14,
  },
  autoSaveTitle: {
    fontSize: 12,
    fontFamily: "SpaceGrotesk_600SemiBold",
    marginBottom: 2,
  },
  autoSaveSub: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_400Regular",
    marginBottom: 6,
  },
  autoSaveBar: { height: 4, borderRadius: 2, overflow: "hidden" },
  autoSaveBarFill: { height: 4, borderRadius: 2, backgroundColor: "#6366F1" },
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
