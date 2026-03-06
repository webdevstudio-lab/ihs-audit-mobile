import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import * as Location from "expo-location";
import {
  MapPin,
  Navigation,
  Lock,
  User,
  FileText,
  Building2,
} from "lucide-react-native";
import { SectionCard, Field, TInput, ChipSelect, SaveBtn } from "./AuditUI";
import AuditPhotosPicker from "./AuditPhotosPicker";

const ACCESS_OPTIONS = [
  { value: "easy", label: "Facile" },
  { value: "moderate", label: "Modéré" },
  { value: "difficult", label: "Difficile" },
  { value: "very_hard", label: "Très difficile" },
  { value: "blocked", label: "Bloqué" },
];

const KEY_OPTIONS = [
  { value: "on_site", label: "Sur place" },
  { value: "guard", label: "Vigile" },
  { value: "owner", label: "Propriétaire" },
  { value: "agency", label: "Agence" },
  { value: "technician", label: "Technicien" },
  { value: "other", label: "Autre" },
];

const CONTACT_OPTIONS = [
  { value: "guard", label: "Vigile" },
  { value: "maintenance", label: "Maintenancier" },
  { value: "owner", label: "Propriétaire" },
  { value: "manager", label: "Gestionnaire" },
  { value: "other", label: "Autre" },
];

const CLIENT_OPTIONS = [
  { value: "MTN", label: "MTN" },
  { value: "Orange", label: "Orange" },
  { value: "Moov", label: "Moov" },
];

const SITE_TYPE_OPTIONS = [
  { value: "rooftop", label: "Rooftop" },
  { value: "greenfield", label: "Greenfield" },
  { value: "indoor", label: "Indoor" },
  { value: "outdoor", label: "Outdoor" },
  { value: "shelter", label: "Shelter" },
];

export default function AuditStepGeneral({
  data,
  onChange,
  photos,
  onPhotosChange,
  onSave,
  saving,
  saved,
  colors,
}) {
  const [locLoading, setLocLoading] = useState(false);

  async function getGPS() {
    setLocLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission refusée",
          "Activez la localisation dans les paramètres.",
        );
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      onChange("lat", String(loc.coords.latitude.toFixed(6)));
      onChange("lng", String(loc.coords.longitude.toFixed(6)));
    } catch (e) {
      Alert.alert("Erreur GPS", e.message);
    } finally {
      setLocLoading(false);
    }
  }

  function toggleClient(val) {
    const current = data.clients || [];
    const updated = current.includes(val)
      ? current.filter((c) => c !== val)
      : [...current, val];
    onChange("clients", updated);
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* ── Observations ── */}
      <SectionCard title="Observations" icon={FileText} colors={colors}>
        <Field label="Notes générales">
          <TInput
            value={data.general}
            onChangeText={(v) => onChange("general", v)}
            placeholder="État général du site, propreté, anomalies..."
            multiline
            colors={colors}
          />
        </Field>
        <Field label="Points urgents">
          <TInput
            value={data.urgent}
            onChangeText={(v) => onChange("urgent", v)}
            placeholder="Problèmes nécessitant une intervention immédiate..."
            multiline
            colors={colors}
          />
        </Field>
      </SectionCard>

      {/* ── GPS ── */}
      <SectionCard title="Coordonnées GPS" icon={MapPin} colors={colors}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Field label="Latitude">
              <TInput
                value={data.lat}
                onChangeText={(v) => onChange("lat", v)}
                placeholder="5.354722"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Longitude">
              <TInput
                value={data.lng}
                onChangeText={(v) => onChange("lng", v)}
                placeholder="-4.004333"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </View>

        <TouchableOpacity
          onPress={getGPS}
          disabled={locLoading}
          style={[
            styles.gpsBtn,
            { borderColor: "#06B6D4", backgroundColor: "#06B6D415" },
          ]}
        >
          {locLoading ? (
            <ActivityIndicator color="#06B6D4" size="small" />
          ) : (
            <Navigation size={15} color="#06B6D4" strokeWidth={2} />
          )}
          <Text style={[styles.gpsBtnText, { color: "#06B6D4" }]}>
            {locLoading
              ? "Localisation en cours…"
              : "Utiliser ma position actuelle"}
          </Text>
        </TouchableOpacity>

        {!!(data.lat && data.lng) && (
          <View
            style={[
              styles.coordBadge,
              { backgroundColor: "#06B6D415", borderColor: "#06B6D430" },
            ]}
          >
            <Text
              style={{
                color: "#06B6D4",
                fontSize: 11,
                fontFamily: "SpaceGrotesk_400Regular",
              }}
            >
              📍 {data.lat}, {data.lng}
            </Text>
          </View>
        )}
      </SectionCard>

      {/* ── Accès ── */}
      <SectionCard title="Accès au site" icon={Lock} colors={colors}>
        <Field label="Niveau d'accès">
          <ChipSelect
            options={ACCESS_OPTIONS}
            value={data.accessLevel}
            onChange={(v) => onChange("accessLevel", v)}
            colors={colors}
          />
        </Field>
        <Field label="Emplacement des clés">
          <ChipSelect
            options={KEY_OPTIONS}
            value={data.keyLocation}
            onChange={(v) => onChange("keyLocation", v)}
            colors={colors}
          />
        </Field>
        <Field label="Notes d'accès">
          <TInput
            value={data.accessNotes}
            onChangeText={(v) => onChange("accessNotes", v)}
            placeholder="Informations pour accéder au site..."
            multiline
            colors={colors}
          />
        </Field>
      </SectionCard>

      {/* ── Contact ── */}
      <SectionCard title="Contact sur site" icon={User} colors={colors}>
        <Field label="Type de contact">
          <ChipSelect
            options={CONTACT_OPTIONS}
            value={data.contactType}
            onChange={(v) => onChange("contactType", v)}
            colors={colors}
          />
        </Field>
        <Field label="Nom complet">
          <TInput
            value={data.contactName}
            onChangeText={(v) => onChange("contactName", v)}
            placeholder="Nom et prénom..."
            colors={colors}
          />
        </Field>
        <Field label="Téléphone">
          <TInput
            value={data.contactPhone}
            onChangeText={(v) => onChange("contactPhone", v)}
            placeholder="+225 XX XX XX XX XX"
            keyboardType="phone-pad"
            colors={colors}
          />
        </Field>
      </SectionCard>

      {/* ── Infos site ── */}
      <SectionCard title="Informations site" icon={Building2} colors={colors}>
        <Field label="Clients présents">
          <View style={styles.chipRow}>
            {CLIENT_OPTIONS.map((opt) => {
              const active = (data.clients || []).includes(opt.value);
              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => toggleClient(opt.value)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? "#E6332920" : colors.bgElevated,
                      borderColor: active ? "#E63329" : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontFamily: "SpaceGrotesk_600SemiBold",
                      color: active ? "#E63329" : colors.textMuted,
                    }}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Field>

        <Field label="Type de site">
          <ChipSelect
            options={SITE_TYPE_OPTIONS}
            value={data.siteType}
            onChange={(v) => onChange("siteType", v)}
            colors={colors}
          />
        </Field>
      </SectionCard>

      <AuditPhotosPicker
        photos={photos}
        onChange={onPhotosChange}
        colors={colors}
      />
      <SaveBtn onPress={onSave} loading={saving} saved={saved} />
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10 },
  gpsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginTop: 4,
  },
  gpsBtnText: { fontSize: 13, fontFamily: "SpaceGrotesk_600SemiBold" },
  coordBadge: {
    marginTop: 10,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
});
