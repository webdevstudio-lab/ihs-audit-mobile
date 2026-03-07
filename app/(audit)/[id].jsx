import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

import { useTheme } from "../../src/hooks/useTheme";
import { auditsApi } from "../../src/api/audits.api";
import { uploadStepPhotos } from "../../src/api/photos.api";

import AuditStepGeneral from "../../src/features/audit/components/AuditStepGeneral";
import AuditStepCompteur from "../../src/features/audit/components/AuditStepCompteur";
import AuditStepGenerator from "../../src/features/audit/components/AuditStepGenerator";
import AuditStepRectifier from "../../src/features/audit/components/AuditStepRectifier";
import AuditStepBattery from "../../src/features/audit/components/AuditStepBattery";
import AuditStepSolar from "../../src/features/audit/components/AuditStepSolar";
import AuditStepFuelTank from "../../src/features/audit/components/AuditStepFuelTank";
import AuditStepEarthing from "../../src/features/audit/components/AuditStepEarthing";
import AuditStepClientLoad from "../../src/features/audit/components/AuditStepClientLoad";
import AuditStepSummary from "../../src/features/audit/components/AuditStepSummary";

const STEPS = [
  { key: "general", label: "Général", icon: "📋" },
  { key: "compteur", label: "Compteur CIE", icon: "⚡" },
  { key: "generator", label: "Générateur", icon: "🔧" },
  { key: "rectifier", label: "Redresseur", icon: "🔌" },
  { key: "battery", label: "Batteries", icon: "🔋" },
  { key: "solar", label: "Solaire", icon: "☀️" },
  { key: "fuelTank", label: "Carburant", icon: "⛽" },
  { key: "earthing", label: "Terre", icon: "🌍" },
  { key: "clientLoad", label: "Charges clients", icon: "👥" },
  { key: "summary", label: "Résumé", icon: "✅" },
];

const NUM_FIELDS = new Set([
  "indexValue",
  "measuredVoltage",
  "measuredCurrent",
  "powerKva",
  "powerKw",
  "runningHours",
  "lastMaintenanceHours",
  "outputVoltage",
  "totalCapacityAmps",
  "modulesTotal",
  "modulesOk",
  "nominalVoltage",
  "capacityAh",
  "numberOfStrings",
  "numberOfElementsPerString",
  "yearOfInstallation",
  "measuredVoltageTotal",
  "measuredVoltagePerElement",
  "swollenCount",
  "brokenPanelCount",
  "panelCount",
  "panelPowerWp",
  "capacityLiters",
  "fuelLevel",
  "resistance",
  "electrodeCount",
  "yearOfManufacture",
  "lat",
  "lng",
  "btsCount",
  "measuredCurrentAmps",
  "estimatedPowerW",
]);

const TYPE_MAP = { compteur: "compteurCIE" };

function buildPayload(obj) {
  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === "" || v === null || v === undefined) continue;
    if (Array.isArray(v)) {
      if (v.length > 0) result[k] = v;
      continue;
    }
    if (NUM_FIELDS.has(k)) {
      const n = parseFloat(v);
      if (!isNaN(n)) result[k] = n;
    } else result[k] = v;
  }
  return result;
}

const INIT = {
  general: {
    general: "",
    urgent: "",
    lat: "",
    lng: "",
    accessLevel: "",
    keyLocation: "",
    accessNotes: "",
    contactType: "",
    contactName: "",
    contactPhone: "",
    clients: [],
    siteType: "",
  },
  compteur: {
    brand: "",
    serialNumber: "",
    phaseType: "",
    amperage: "",
    indexValue: "",
    measuredVoltage: "",
    measuredCurrent: "",
    condition: "",
    isOperational: false,
    isSealIntact: false,
    hasAnomaly: false,
    notes: "",
  },
  generator: {
    brand: "",
    model: "",
    serialNumber: "",
    yearOfManufacture: "",
    powerKva: "",
    powerKw: "",
    fuelType: "diesel",
    runningHours: "",
    lastMaintenanceHours: "",
    oilLevel: "",
    coolantLevel: "",
    condition: "",
    batteryStarterCondition: "",
    isOperational: false,
    isAutoStart: false,
    hasOilLeak: false,
    hasCoolantLeak: false,
    hasFuelLeak: false,
    hasExhaustIssue: false,
    notes: "",
  },
  rectifier: {
    brand: "",
    model: "",
    serialNumber: "",
    outputVoltage: "",
    totalCapacityAmps: "",
    modulesTotal: "",
    modulesOk: "",
    measuredVoltage: "",
    measuredCurrent: "",
    condition: "",
    isOperational: false,
    hasAlarmActive: false,
    hasDisplayFault: false,
    notes: "",
  },
  battery: {
    brand: "",
    model: "",
    type: "",
    nominalVoltage: "",
    capacityAh: "",
    numberOfStrings: "",
    numberOfElementsPerString: "",
    yearOfInstallation: "",
    measuredVoltageTotal: "",
    measuredVoltagePerElement: "",
    condition: "",
    isSwollen: false,
    swollenCount: "",
    hasLeak: false,
    hasSulfation: false,
    hasCorrosion: false,
    waterLevel: "not_applicable",
    notes: "",
  },
  solar: {
    panelBrand: "",
    panelModel: "",
    panelCount: "",
    panelPowerWp: "",
    panelCondition: "",
    hasBrokenPanel: false,
    brokenPanelCount: "",
    hasDirtyPanel: false,
    controllerBrand: "",
    controllerModel: "",
    controllerType: "",
    controllerCondition: "",
    measuredVoltage: "",
    measuredCurrent: "",
    controllerHasAlarm: false,
    isOperational: false,
    notes: "",
  },
  fuelTank: {
    capacityLiters: "",
    fuelLevel: "",
    fuelType: "diesel",
    condition: "",
    hasLeak: false,
    hasCorrosion: false,
    hasWaterInFuel: false,
    isFuelFiltered: false,
    notes: "",
  },
  earthing: {
    resistance: "",
    electrodeCount: "",
    measureDevice: "",
    condition: "",
    hasCorrosion: false,
    hasBrokenConductor: false,
    hasLooseConnection: false,
    notes: "",
  },
  clientLoad: {
    MTN: {
      btsCount: "",
      measuredCurrentAmps: "",
      estimatedPowerW: "",
      hasEquipmentAlarm: false,
      isOperational: true,
      notes: "",
    },
    Orange: {
      btsCount: "",
      measuredCurrentAmps: "",
      estimatedPowerW: "",
      hasEquipmentAlarm: false,
      isOperational: true,
      notes: "",
    },
    Moov: {
      btsCount: "",
      measuredCurrentAmps: "",
      estimatedPowerW: "",
      hasEquipmentAlarm: false,
      isOperational: true,
      notes: "",
    },
  },
};

export default function AuditScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();

  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ ...INIT });
  const [autoSaving, setAutoSaving] = useState(false);
  const [autoSaveProgress, setAutoSaveProgress] = useState({
    total: 0,
    done: 0,
    current: "",
  });
  const [photos, setPhotos] = useState({
    general: [],
    compteur: [],
    generator: [],
    rectifier: [],
    battery: [],
    solar: [],
    fuelTank: [],
    earthing: [],
    clientLoad: [],
  });

  // ── Chargement ──────────────────────────────────────────────────────────────
  useEffect(() => {
    async function loadAudit() {
      try {
        const res = await auditsApi.getOne(id);
        const data = res.data?.data || res.data;
        if (!data) return;

        if (data.comments) {
          setFormData((prev) => ({
            ...prev,
            general: {
              ...prev.general,
              general: data.comments.general || "",
              urgent: data.comments.urgent || "",
              accessNotes: data.comments.access || "",
            },
          }));
        }

        if (data.site) {
          setFormData((prev) => ({
            ...prev,
            general: {
              ...prev.general,
              lat: String(data.site.coordinates?.lat || ""),
              lng: String(data.site.coordinates?.lng || ""),
              accessLevel: data.site.accessLevel || "",
              keyLocation: data.site.keyLocation || "",
              accessNotes: data.site.accessNotes || prev.general.accessNotes,
              clients: data.site.clients || [],
              siteType: data.site.siteType || "",
              contactType: data.site.contacts?.[0]?.type || "",
              contactName: data.site.contacts?.[0]?.name || "",
              contactPhone: data.site.contacts?.[0]?.phone || "",
            },
          }));

          if (
            data.comments?.general ||
            data.comments?.urgent ||
            data.site.accessLevel
          ) {
            setCompletedSteps((prev) =>
              prev.includes("general") ? prev : [...prev, "general"],
            );
            setSaved((prev) => ({ ...prev, general: true }));
          }
        }

        const EQUIP_KEYS = [
          "compteur",
          "generator",
          "rectifier",
          "battery",
          "solar",
          "fuelTank",
          "earthing",
        ];
        const API_MAP = { compteur: "compteurCIE" };

        for (const key of EQUIP_KEYS) {
          const apiKey = API_MAP[key] || key;
          const equip = data[apiKey];
          if (!equip || typeof equip !== "object") continue;

          const prefilled = {};
          for (const [k, v] of Object.entries(equip)) {
            if (v === null || v === undefined) continue;
            if (["_id", "audit", "__v", "photos"].includes(k)) continue; // ← ignore photos[]
            prefilled[k] = typeof v === "number" ? String(v) : v;
          }

          setFormData((prev) => ({
            ...prev,
            [key]: { ...prev[key], ...prefilled },
          }));
          setCompletedSteps((prev) =>
            prev.includes(key) ? prev : [...prev, key],
          );
          setSaved((prev) => ({ ...prev, [key]: true }));
        }

        if (data.clientLoads?.length) {
          const clData = {
            MTN: { ...INIT.clientLoad.MTN },
            Orange: { ...INIT.clientLoad.Orange },
            Moov: { ...INIT.clientLoad.Moov },
          };
          for (const cl of data.clientLoads) {
            if (!cl.client || !clData[cl.client]) continue;
            clData[cl.client] = {
              btsCount: String(cl.btsCount || ""),
              measuredCurrentAmps: String(cl.measuredCurrentAmps || ""),
              estimatedPowerW: String(cl.estimatedPowerW || ""),
              hasEquipmentAlarm: cl.hasEquipmentAlarm || false,
              isOperational: cl.isOperational ?? true,
              notes: cl.notes || "",
            };
          }
          setFormData((prev) => ({ ...prev, clientLoad: clData }));
          setCompletedSteps((prev) =>
            prev.includes("clientLoad") ? prev : [...prev, "clientLoad"],
          );
          setSaved((prev) => ({ ...prev, clientLoad: true }));
        }
      } catch (e) {
        console.warn("Chargement audit échoué :", e.message);
      } finally {
        setLoading(false);
      }
    }
    loadAudit();
  }, [id]);

  // ── Handlers ────────────────────────────────────────────────────────────────
  function handleChange(section, key, value) {
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));
    setSaved((prev) => ({ ...prev, [section]: false }));
  }

  function handlePhotos(section, newPhotos) {
    setPhotos((prev) => ({ ...prev, [section]: newPhotos }));
  }

  // ── Sauvegarde ───────────────────────────────────────────────────────────────
  async function handleSave(stepKey) {
    setSaving(true);
    try {
      if (stepKey === "general") {
        const d = formData.general;
        const comments = {};
        const siteUpdate = {};

        if (d.general) comments.general = d.general;
        if (d.urgent) comments.urgent = d.urgent;
        if (d.accessNotes) comments.access = d.accessNotes;
        if (d.lat) siteUpdate.lat = d.lat;
        if (d.lng) siteUpdate.lng = d.lng;
        if (d.accessLevel) siteUpdate.accessLevel = d.accessLevel;
        if (d.keyLocation) siteUpdate.keyLocation = d.keyLocation;
        if (d.accessNotes) siteUpdate.accessNotes = d.accessNotes;
        if (d.contactType) siteUpdate.contactType = d.contactType;
        if (d.contactName) siteUpdate.contactName = d.contactName;
        if (d.contactPhone) siteUpdate.contactPhone = d.contactPhone;
        if (d.clients?.length) siteUpdate.clients = d.clients;
        if (d.siteType) siteUpdate.siteType = d.siteType;

        await auditsApi.updateComments(id, { comments, siteUpdate });
      } else if (stepKey === "clientLoad") {
        const saves = ["MTN", "Orange", "Moov"]
          .filter((client) => {
            const d = formData.clientLoad[client];
            return d.btsCount || d.measuredCurrentAmps || d.estimatedPowerW;
          })
          .map((client) => {
            const payload = buildPayload({
              ...formData.clientLoad[client],
              client,
            });
            return auditsApi.saveClientLoad(id, payload);
          });
        await Promise.all(saves);
      } else {
        const type = TYPE_MAP[stepKey] || stepKey;
        const payload = buildPayload(formData[stepKey]);
        await auditsApi.saveEquipment(id, type, payload);
      }

      // Upload photos
      const sectionPhotos = photos[stepKey] || [];
      if (sectionPhotos.length > 0) {
        const { uploaded, failed } = await uploadStepPhotos(
          id,
          sectionPhotos,
          stepKey,
        );
        if (failed > 0) {
          Alert.alert(
            "Photos partielles",
            `${uploaded} sauvegardée(s), ${failed} échouée(s).\nRe-enregistrez pour réessayer.`,
          );
        }
      }

      setSaved((prev) => ({ ...prev, [stepKey]: true }));
      setCompletedSteps((prev) =>
        prev.includes(stepKey) ? prev : [...prev, stepKey],
      );
    } catch (e) {
      const msg =
        e.response?.data?.errors
          ?.map((er) => `• ${er.field}: ${er.message}`)
          .join("\n") ||
        e.response?.data?.message ||
        e.message ||
        "Erreur lors de la sauvegarde";
      Alert.alert("Erreur sauvegarde", msg);
    } finally {
      setSaving(false);
    }
  }

  // ── Soumission avec auto-save ────────────────────────────────────────────────
  async function handleSubmit() {
    setSubmitting(true);
    try {
      const unsavedSteps = STEPS.filter(
        (s) => s.key !== "summary" && s.key !== "clientLoad" && !saved[s.key],
      ).map((s) => s.key);

      const hasClientLoadData = ["MTN", "Orange", "Moov"].some((client) => {
        const d = formData.clientLoad[client];
        return d.btsCount || d.measuredCurrentAmps || d.estimatedPowerW;
      });
      if (hasClientLoadData && !saved.clientLoad)
        unsavedSteps.push("clientLoad");

      if (unsavedSteps.length > 0) {
        setAutoSaving(true);
        setAutoSaveProgress({
          total: unsavedSteps.length,
          done: 0,
          current: "",
        });

        for (const stepKey of unsavedSteps) {
          setAutoSaveProgress((prev) => ({ ...prev, current: stepKey }));
          try {
            await handleSave(stepKey);
          } catch (e) {
            console.warn(`[AutoSave] Échec step ${stepKey}:`, e.message);
          }
          setAutoSaveProgress((prev) => ({ ...prev, done: prev.done + 1 }));
        }
        setAutoSaving(false);
      }

      await auditsApi.submit(id);
      Alert.alert(
        "✅ Audit soumis",
        "Votre audit a été soumis et est en attente de validation.",
        [{ text: "OK", onPress: () => router.replace("/(app)/missions") }],
      );
    } catch (e) {
      setAutoSaving(false);
      Alert.alert(
        "Erreur",
        e.response?.data?.message || "Erreur lors de la soumission",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const stepProps = (key) => ({
    data: formData[key],
    onChange: (k, v) => handleChange(key, k, v),
    photos: photos[key] || [],
    onPhotosChange: (p) => handlePhotos(key, p),
    onSave: () => handleSave(key),
    saving,
    saved: !!saved[key],
    colors,
  });

  const step = STEPS[currentStep];
  const isFirst = currentStep === 0;

  if (loading) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color="#E63329" />
        <Text
          style={{
            color: colors.textMuted,
            marginTop: 12,
            fontFamily: "SpaceGrotesk_400Regular",
            fontSize: 13,
          }}
        >
          Chargement de l'audit...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Top bar */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.bgCard, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={20} color={colors.textMuted} strokeWidth={2} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={[styles.topTitle, { color: colors.textPrimary }]}>
            {step.icon} {step.label}
          </Text>
          <Text style={[styles.topSub, { color: colors.textMuted }]}>
            Étape {currentStep + 1} / {STEPS.length}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Barre progression globale */}
      <View style={[styles.progressBg, { backgroundColor: colors.bgElevated }]}>
        <View
          style={[
            styles.progressFill,
            { width: `${(currentStep / (STEPS.length - 1)) * 100}%` },
          ]}
        />
      </View>

      {/* Indicateurs étapes */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[
          styles.stepBar,
          { backgroundColor: colors.bgCard, borderBottomColor: colors.border },
        ]}
        contentContainerStyle={{ paddingHorizontal: 8 }}
      >
        {STEPS.map((s, i) => {
          const isActive = i === currentStep;
          const isDone = completedSteps.includes(s.key);
          return (
            <TouchableOpacity
              key={s.key}
              onPress={() => setCurrentStep(i)}
              style={styles.stepItem}
            >
              <View
                style={[
                  styles.stepCircle,
                  {
                    backgroundColor: isActive
                      ? "#E63329"
                      : isDone
                        ? "#4ADE8025"
                        : colors.bgElevated,
                    borderColor: isActive
                      ? "#E63329"
                      : isDone
                        ? "#4ADE80"
                        : colors.border,
                  },
                ]}
              >
                <Text style={{ fontSize: 11 }}>
                  {isDone && !isActive ? "✓" : s.icon}
                </Text>
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  {
                    color: isActive
                      ? "#E63329"
                      : isDone
                        ? "#4ADE80"
                        : colors.textMuted,
                    fontFamily: isActive
                      ? "SpaceGrotesk_600SemiBold"
                      : "SpaceGrotesk_400Regular",
                  },
                ]}
              >
                {s.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Contenu */}
      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 12 }}>
        {step.key === "general" && (
          <AuditStepGeneral {...stepProps("general")} />
        )}
        {step.key === "compteur" && (
          <AuditStepCompteur {...stepProps("compteur")} />
        )}
        {step.key === "generator" && (
          <AuditStepGenerator {...stepProps("generator")} />
        )}
        {step.key === "rectifier" && (
          <AuditStepRectifier {...stepProps("rectifier")} />
        )}
        {step.key === "battery" && (
          <AuditStepBattery {...stepProps("battery")} />
        )}
        {step.key === "solar" && <AuditStepSolar {...stepProps("solar")} />}
        {step.key === "fuelTank" && (
          <AuditStepFuelTank {...stepProps("fuelTank")} />
        )}
        {step.key === "earthing" && (
          <AuditStepEarthing {...stepProps("earthing")} />
        )}

        {step.key === "clientLoad" && (
          <AuditStepClientLoad
            data={formData.clientLoad}
            onChange={(client, subKey, subVal) => {
              setFormData((prev) => ({
                ...prev,
                clientLoad: {
                  ...prev.clientLoad,
                  [client]: { ...prev.clientLoad[client], [subKey]: subVal },
                },
              }));
              setSaved((prev) => ({ ...prev, clientLoad: false }));
            }}
            onSave={() => handleSave("clientLoad")}
            saving={saving}
            saved={!!saved.clientLoad}
            colors={colors}
          />
        )}

        {step.key === "summary" && (
          <AuditStepSummary
            steps={STEPS.filter((s) => s.key !== "summary")}
            completedSteps={completedSteps}
            photosCount={Object.fromEntries(
              Object.entries(photos).map(([k, v]) => [k, v.length]),
            )}
            onSubmit={handleSubmit}
            submitting={submitting}
            autoSaving={autoSaving} // ✅ corrigé
            autoSaveProgress={autoSaveProgress} // ✅ corrigé
            colors={colors}
          />
        )}
      </View>

      {/* Nav */}
      {step.key !== "summary" && (
        <View
          style={[
            styles.navBar,
            { backgroundColor: colors.bgCard, borderTopColor: colors.border },
          ]}
        >
          <TouchableOpacity
            onPress={() => setCurrentStep((p) => Math.max(0, p - 1))}
            disabled={isFirst}
            style={[
              styles.navBtn,
              {
                backgroundColor: colors.bgElevated,
                borderColor: colors.border,
                opacity: isFirst ? 0.4 : 1,
              },
            ]}
          >
            <ChevronLeft size={18} color={colors.textSecond} strokeWidth={2} />
            <Text style={[styles.navBtnText, { color: colors.textSecond }]}>
              Précédent
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              setCurrentStep((p) => Math.min(STEPS.length - 1, p + 1))
            }
            style={[
              styles.navBtn,
              { backgroundColor: "#E63329", borderColor: "#E63329" },
            ]}
          >
            <Text style={[styles.navBtnText, { color: "#fff" }]}>
              {currentStep === STEPS.length - 2 ? "Voir résumé" : "Suivant"}
            </Text>
            <ChevronRight size={18} color="#fff" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 52,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 14, fontFamily: "SpaceGrotesk_700Bold" },
  topSub: { fontSize: 10, fontFamily: "SpaceGrotesk_400Regular", marginTop: 1 },
  progressBg: { height: 3 },
  progressFill: { height: 3, backgroundColor: "#E63329", borderRadius: 2 },
  stepBar: { maxHeight: 74, borderBottomWidth: 1 },
  stepItem: {
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: 72,
  },
  stepCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  stepLabel: { fontSize: 9, letterSpacing: 0.2 },
  navBar: { flexDirection: "row", gap: 10, padding: 12, borderTopWidth: 1 },
  navBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  navBtnText: { fontSize: 13, fontFamily: "SpaceGrotesk_600SemiBold" },
});
