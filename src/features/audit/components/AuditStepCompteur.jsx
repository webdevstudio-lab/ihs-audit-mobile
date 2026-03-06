/**
 * AuditStepCompteur.jsx
 * Étape 2 — Compteur CIE (alimentation principale réseau).
 */

import { View, ScrollView } from "react-native";
import { Zap } from "lucide-react-native";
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

const PHASE_OPTIONS = [
  { value: "monophase", label: "Monophasé" },
  { value: "triphase", label: "Triphasé" },
];
const AMPERAGE_OPTIONS = ["5A", "10A", "15A", "20A", "30A", "60A"].map((a) => ({
  value: a,
  label: a,
}));

export default function AuditStepCompteur({
  data,
  onChange,
  photos,
  onPhotosChange,
  onSave,
  saving,
  saved,
  colors,
}) {
  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <SectionCard title="Compteur CIE" icon={Zap} colors={colors}>
        {/* Identification */}
        <Field label="Marque">
          <TInput
            value={data.brand}
            onChangeText={(v) => onChange("brand", v)}
            placeholder="Ex: Landis+Gyr, Itron, Actaris..."
            colors={colors}
          />
        </Field>
        <Field label="Numéro de série">
          <TInput
            value={data.serialNumber}
            onChangeText={(v) => onChange("serialNumber", v)}
            placeholder="N° série compteur..."
            colors={colors}
          />
        </Field>

        {/* Type */}
        <Field label="Type de phase">
          <ChipSelect
            options={PHASE_OPTIONS}
            value={data.phaseType}
            onChange={(v) => onChange("phaseType", v)}
            colors={colors}
          />
        </Field>
        <Field label="Ampérage">
          <ChipSelect
            options={AMPERAGE_OPTIONS}
            value={data.amperage}
            onChange={(v) => onChange("amperage", v)}
            colors={colors}
          />
        </Field>

        {/* Mesures */}
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Index relevé (kWh)">
              <TInput
                value={data.indexValue}
                onChangeText={(v) => onChange("indexValue", v)}
                placeholder="Ex: 15420"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Tension mesurée (V)">
              <TInput
                value={data.measuredVoltage}
                onChangeText={(v) => onChange("measuredVoltage", v)}
                placeholder="Ex: 220"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>
        <Field label="Courant mesuré (A)">
          <TInput
            value={data.measuredCurrent}
            onChangeText={(v) => onChange("measuredCurrent", v)}
            placeholder="Ex: 18.5"
            keyboardType="numeric"
            colors={colors}
          />
        </Field>

        {/* État */}
        <Field label="État général">
          <ConditionPicker
            value={data.condition}
            onChange={(v) => onChange("condition", v)}
            colors={colors}
          />
        </Field>
        <Toggle
          label="Opérationnel ?"
          value={data.isOperational}
          onValueChange={(v) => onChange("isOperational", v)}
          colors={colors}
        />
        <Toggle
          label="Scellé CIE intact ?"
          value={data.isSealIntact}
          onValueChange={(v) => onChange("isSealIntact", v)}
          colors={colors}
        />
        <Toggle
          label="Anomalie détectée ?"
          value={data.hasAnomaly}
          onValueChange={(v) => onChange("hasAnomaly", v)}
          colors={colors}
        />

        <Field label="Notes">
          <TInput
            value={data.notes}
            onChangeText={(v) => onChange("notes", v)}
            placeholder="Observations sur le compteur..."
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
