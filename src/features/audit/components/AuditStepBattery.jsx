/**
 * AuditStepBattery.jsx - Etape 5 - Banc de batteries.
 * - Marque : SearchSelect avec les 10 marques les plus connues
 * - Tension nominale : 2V, 6V, 12V, 24V, 48V
 */

import { View, ScrollView } from "react-native";
import { BatteryCharging } from "lucide-react-native";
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

const BATTERY_BRANDS = [
  "Enersys",
  "Fiamm",
  "Haze",
  "CSB Battery",
  "Sonnenschein",
  "Exide",
  "Victron Energy",
  "VRLA Tech",
  "Narada",
  "Coslight",
  "Autre",
];

const BATTERY_TYPES = [
  { value: "lithium", label: "Lithium" },
  { value: "VRLA", label: "VRLA" },
  { value: "OPzV", label: "OPzV" },
  { value: "OPzS", label: "OPzS" },
  { value: "water_2v", label: "Eau 2V" },
  { value: "water_12v", label: "Eau 12V" },
];

const VOLTAGE_OPTIONS = [
  { value: "2", label: "2V" },
  { value: "6", label: "6V" },
  { value: "12", label: "12V" },
  { value: "24", label: "24V" },
  { value: "48", label: "48V" },
];

export default function AuditStepBattery({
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
      <SectionCard
        title="Banc de batteries"
        icon={BatteryCharging}
        colors={colors}
      >
        <Field label="Marque">
          <SearchSelect
            options={BATTERY_BRANDS}
            value={data.brand}
            onChange={(v) => onChange("brand", v)}
            placeholder="Selectionner une marque..."
            colors={colors}
          />
        </Field>

        <Field label="Modele">
          <TInput
            value={data.model}
            onChangeText={(v) => onChange("model", v)}
            placeholder="Ex: PowerSafe Li, OPzV 200..."
            colors={colors}
          />
        </Field>

        <Field label="Type de batterie">
          <ChipSelect
            options={BATTERY_TYPES}
            value={data.type}
            onChange={(v) => onChange("type", v)}
            colors={colors}
          />
        </Field>

        <Field label="Tension nominale par element">
          <ChipSelect
            options={VOLTAGE_OPTIONS}
            value={String(data.nominalVoltage ?? "")}
            onChange={(v) => onChange("nominalVoltage", v)}
            colors={colors}
          />
        </Field>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Capacite (Ah)">
              <TInput
                value={data.capacityAh}
                onChangeText={(v) => onChange("capacityAh", v)}
                placeholder="Ex: 200"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Annee installation">
              <TInput
                value={data.yearOfInstallation}
                onChangeText={(v) => onChange("yearOfInstallation", v)}
                placeholder="Ex: 2021"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Nombre de strings">
              <TInput
                value={data.numberOfStrings}
                onChangeText={(v) => onChange("numberOfStrings", v)}
                placeholder="Ex: 2"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Elements / string">
              <TInput
                value={data.numberOfElementsPerString}
                onChangeText={(v) => onChange("numberOfElementsPerString", v)}
                placeholder="Ex: 24"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Tension totale (V)">
              <TInput
                value={data.measuredVoltageTotal}
                onChangeText={(v) => onChange("measuredVoltageTotal", v)}
                placeholder="Ex: 47.8"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Tension / element (V)">
              <TInput
                value={data.measuredVoltagePerElement}
                onChangeText={(v) => onChange("measuredVoltagePerElement", v)}
                placeholder="Ex: 1.99"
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
          label="Elements gonfles ?"
          value={data.isSwollen}
          onValueChange={(v) => onChange("isSwollen", v)}
          colors={colors}
        />
        {data.isSwollen && (
          <Field label="Nombre d'elements gonfles">
            <TInput
              value={data.swollenCount}
              onChangeText={(v) => onChange("swollenCount", v)}
              placeholder="Ex: 2"
              keyboardType="numeric"
              colors={colors}
            />
          </Field>
        )}
        <Toggle
          label="Fuite detectee ?"
          value={data.hasLeak}
          onValueChange={(v) => onChange("hasLeak", v)}
          colors={colors}
        />
        <Toggle
          label="Sulfatation ?"
          value={data.hasSulfation}
          onValueChange={(v) => onChange("hasSulfation", v)}
          colors={colors}
        />
        <Toggle
          label="Corrosion ?"
          value={data.hasCorrosion}
          onValueChange={(v) => onChange("hasCorrosion", v)}
          colors={colors}
        />

        <Field label="Notes">
          <TInput
            value={data.notes}
            onChangeText={(v) => onChange("notes", v)}
            placeholder="Observations sur les batteries..."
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
