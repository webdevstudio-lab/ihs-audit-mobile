/**
 * AuditStepEarthing.jsx — Étape 8 — Mise à la terre.
 */

import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Radio } from "lucide-react-native";
import {
  SectionCard,
  Field,
  TInput,
  Toggle,
  ConditionPicker,
  SaveBtn,
  Row,
} from "./AuditUI";
import AuditPhotosPicker from "./AuditPhotosPicker";

export default function AuditStepEarthing({
  data,
  onChange,
  photos,
  onPhotosChange,
  onSave,
  saving,
  saved,
  colors,
}) {
  const resistance = parseFloat(data.resistance);
  const hasValue = !isNaN(resistance) && data.resistance !== "";
  const isCompliant = hasValue && resistance < 5;

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <SectionCard title="Mise à la terre" icon={Radio} colors={colors}>
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Résistance mesurée (Ω)">
              <TInput
                value={data.resistance}
                onChangeText={(v) => onChange("resistance", v)}
                placeholder="Ex: 4.2"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Nombre d'électrodes">
              <TInput
                value={data.electrodeCount}
                onChangeText={(v) => onChange("electrodeCount", v)}
                placeholder="Ex: 3"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        {/* Badge conformité automatique */}
        {hasValue && (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: isCompliant ? "#4ADE8018" : "#E6332918",
                borderColor: isCompliant ? "#4ADE8040" : "#E6332940",
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: isCompliant ? "#4ADE80" : "#E63329" },
              ]}
            >
              {isCompliant
                ? "✓ Conforme — résistance < 5 Ω"
                : "✗ Non conforme — résistance ≥ 5 Ω (norme dépassée)"}
            </Text>
          </View>
        )}

        <Field label="Appareil de mesure">
          <TInput
            value={data.measureDevice}
            onChangeText={(v) => onChange("measureDevice", v)}
            placeholder="Ex: Fluke 1630, Megger DET2/2..."
            colors={colors}
          />
        </Field>

        <Field label="État général">
          <ConditionPicker
            value={data.condition}
            onChange={(v) => onChange("condition", v)}
            colors={colors}
          />
        </Field>

        <Toggle
          label="Corrosion sur conducteurs ?"
          value={data.hasCorrosion}
          onValueChange={(v) => onChange("hasCorrosion", v)}
          colors={colors}
        />
        <Toggle
          label="Conducteur coupé / endommagé ?"
          value={data.hasBrokenConductor}
          onValueChange={(v) => onChange("hasBrokenConductor", v)}
          colors={colors}
        />
        <Toggle
          label="Connexion desserrée ?"
          value={data.hasLooseConnection}
          onValueChange={(v) => onChange("hasLooseConnection", v)}
          colors={colors}
        />

        <Field label="Notes">
          <TInput
            value={data.notes}
            onChangeText={(v) => onChange("notes", v)}
            placeholder="Observations sur la mise à la terre..."
            multiline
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
  badge: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    marginBottom: 14,
    alignItems: "center",
  },
  badgeText: { fontSize: 12, fontFamily: "SpaceGrotesk_600SemiBold" },
});
