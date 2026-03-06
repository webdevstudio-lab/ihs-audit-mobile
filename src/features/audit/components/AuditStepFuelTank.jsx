/**
 * AuditStepFuelTank.jsx — Étape 7 — Réservoir carburant.
 */

import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Fuel } from "lucide-react-native";
import {
  SectionCard,
  Field,
  TInput,
  Toggle,
  ChipSelect,
  ConditionPicker,
  SaveBtn,
  Row,
} from "./AuditUI";
import AuditPhotosPicker from "./AuditPhotosPicker";

const FUEL_TYPES = [
  { value: "diesel", label: "Diesel" },
  { value: "gasoline", label: "Essence" },
  { value: "other", label: "Autre" },
];

export default function AuditStepFuelTank({
  data,
  onChange,
  photos,
  onPhotosChange,
  onSave,
  saving,
  saved,
  colors,
}) {
  // Calcul visuel niveau carburant
  const level = parseFloat(data.fuelLevel) || 0;
  const levelColor =
    level > 50 ? "#4ADE80" : level > 20 ? "#F59E0B" : "#E63329";

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <SectionCard title="Réservoir carburant" icon={Fuel} colors={colors}>
        {/* Jauge visuelle */}
        {level > 0 && (
          <View
            style={[
              styles.gauge,
              {
                backgroundColor: colors.bgElevated,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.gaugeFill,
                {
                  width: `${Math.min(level, 100)}%`,
                  backgroundColor: levelColor,
                },
              ]}
            />
            <Text style={[styles.gaugeText, { color: colors.textPrimary }]}>
              {level}%
            </Text>
          </View>
        )}

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Capacité totale (L)">
              <TInput
                value={data.capacityLiters}
                onChangeText={(v) => onChange("capacityLiters", v)}
                placeholder="Ex: 300"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Niveau actuel (%)">
              <TInput
                value={data.fuelLevel}
                onChangeText={(v) => onChange("fuelLevel", v)}
                placeholder="0-100"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Field label="Type de carburant">
          <ChipSelect
            options={FUEL_TYPES}
            value={data.fuelType}
            onChange={(v) => onChange("fuelType", v)}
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
          label="Fuite détectée ?"
          value={data.hasLeak}
          onValueChange={(v) => onChange("hasLeak", v)}
          colors={colors}
        />
        <Toggle
          label="Corrosion ?"
          value={data.hasCorrosion}
          onValueChange={(v) => onChange("hasCorrosion", v)}
          colors={colors}
        />
        <Toggle
          label="Eau dans le carburant ?"
          value={data.hasWaterInFuel}
          onValueChange={(v) => onChange("hasWaterInFuel", v)}
          colors={colors}
        />
        <Toggle
          label="Filtre carburant en bon état ?"
          value={data.isFuelFiltered}
          onValueChange={(v) => onChange("isFuelFiltered", v)}
          colors={colors}
        />

        <Field label="Notes">
          <TInput
            value={data.notes}
            onChangeText={(v) => onChange("notes", v)}
            placeholder="Observations sur le réservoir..."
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
  gauge: {
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 16,
    justifyContent: "center",
  },
  gaugeFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 8,
  },
  gaugeText: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: "SpaceGrotesk_700Bold",
    zIndex: 1,
  },
});
