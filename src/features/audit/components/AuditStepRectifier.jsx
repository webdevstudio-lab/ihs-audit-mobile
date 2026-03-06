/**
 * AuditStepRectifier.jsx - Etape 4 - Redresseur / Rectifier.
 * - Marque : SearchSelect avec marques connues
 * - Tension de sortie : chips 24V / 48V en plus des autres
 */

import { View, ScrollView } from "react-native";
import { Cpu } from "lucide-react-native";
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
import SearchSelect from "./SearchSelect";

const RECTIFIER_BRANDS = [
  "Huawei",
  "Eltek",
  "Emerson",
  "ZTE",
  "Delta Electronics",
  "Vertiv",
  "ABB",
  "Schneider Electric",
  "Eaton",
  "GE Power",
  "Autre",
];

// Tensions de sortie courantes en telecom
const OUTPUT_VOLTAGE_OPTIONS = [
  { value: "24", label: "24V" },
  { value: "48", label: "48V" },
  { value: "220", label: "220V" },
  { value: "380", label: "380V" },
];

export default function AuditStepRectifier({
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
      <SectionCard title="Redresseur / Rectifier" icon={Cpu} colors={colors}>
        {/* Marque avec recherche */}
        <Field label="Marque">
          <SearchSelect
            options={RECTIFIER_BRANDS}
            value={data.brand}
            onChange={(v) => onChange("brand", v)}
            placeholder="Selectionner une marque..."
            colors={colors}
          />
        </Field>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Modele">
              <TInput
                value={data.model}
                onChangeText={(v) => onChange("model", v)}
                placeholder="Modele..."
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="N de serie">
              <TInput
                value={data.serialNumber}
                onChangeText={(v) => onChange("serialNumber", v)}
                placeholder="N serie..."
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        {/* Tension de sortie — chips rapides 24V/48V + saisie libre */}
        <Field label="Tension de sortie (V)">
          <ChipSelect
            options={OUTPUT_VOLTAGE_OPTIONS}
            value={String(data.outputVoltage ?? "")}
            onChange={(v) => onChange("outputVoltage", v)}
            colors={colors}
          />
        </Field>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Capacite totale (A)">
              <TInput
                value={data.totalCapacityAmps}
                onChangeText={(v) => onChange("totalCapacityAmps", v)}
                placeholder="Ex: 200"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Capacite saisie manuelle (V)">
              <TInput
                value={String(data.outputVoltage ?? "")}
                onChangeText={(v) => onChange("outputVoltage", v)}
                placeholder="Autre valeur..."
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Modules total">
              <TInput
                value={data.modulesTotal}
                onChangeText={(v) => onChange("modulesTotal", v)}
                placeholder="Ex: 6"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Modules OK">
              <TInput
                value={data.modulesOk}
                onChangeText={(v) => onChange("modulesOk", v)}
                placeholder="Ex: 5"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Tension mesuree (V DC)">
              <TInput
                value={data.measuredVoltage}
                onChangeText={(v) => onChange("measuredVoltage", v)}
                placeholder="Ex: 48.2"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Courant mesure (A)">
              <TInput
                value={data.measuredCurrent}
                onChangeText={(v) => onChange("measuredCurrent", v)}
                placeholder="Ex: 12"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Field label="Etat general">
          <ConditionPicker
            value={data.condition}
            onChange={(v) => onChange("condition", v)}
            colors={colors}
          />
        </Field>

        <Toggle
          label="Operationnel ?"
          value={data.isOperational}
          onValueChange={(v) => onChange("isOperational", v)}
          colors={colors}
        />
        <Toggle
          label="Alarme active ?"
          value={data.hasAlarmActive}
          onValueChange={(v) => onChange("hasAlarmActive", v)}
          colors={colors}
        />
        <Toggle
          label="Defaut sur ecran ?"
          value={data.hasDisplayFault}
          onValueChange={(v) => onChange("hasDisplayFault", v)}
          colors={colors}
        />

        <Field label="Notes">
          <TInput
            value={data.notes}
            onChangeText={(v) => onChange("notes", v)}
            placeholder="Observations..."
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
