/**
 * AuditStepGenerator.jsx - Etape 3 - Groupe electrogene.
 * - Marque : SearchSelect avec marques connues + IPT-Trion
 */

import { View, ScrollView } from "react-native";
import { Settings } from "lucide-react-native";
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

const GENERATOR_BRANDS = [
  "Perkins",
  "Cummins",
  "FG Wilson",
  "Himoinsa",
  "SDMO",
  "Kohler",
  "Caterpillar",
  "Stamford",
  "Volvo Penta",
  "MTU",
  "IPT-Trion",
  "Autre",
];

const FUEL_OPTIONS = [
  { value: "diesel", label: "Diesel" },
  { value: "gasoline", label: "Essence" },
  { value: "gas", label: "Gaz" },
  { value: "other", label: "Autre" },
];

const LEVEL_OPTIONS = [
  { value: "ok", label: "OK" },
  { value: "low", label: "Bas" },
  { value: "critical", label: "Critique" },
  { value: "unknown", label: "Inconnu" },
];

export default function AuditStepGenerator({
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
      <SectionCard title="Groupe electrogene" icon={Settings} colors={colors}>
        {/* Marque avec recherche */}
        <Field label="Marque">
          <SearchSelect
            options={GENERATOR_BRANDS}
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
            <Field label="Annee fab.">
              <TInput
                value={data.yearOfManufacture}
                onChangeText={(v) => onChange("yearOfManufacture", v)}
                placeholder="Ex: 2019"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Field label="N de serie">
          <TInput
            value={data.serialNumber}
            onChangeText={(v) => onChange("serialNumber", v)}
            placeholder="Numero de serie..."
            colors={colors}
          />
        </Field>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Puissance (kVA)">
              <TInput
                value={data.powerKva}
                onChangeText={(v) => onChange("powerKva", v)}
                placeholder="Ex: 100"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Puissance (kW)">
              <TInput
                value={data.powerKw}
                onChangeText={(v) => onChange("powerKw", v)}
                placeholder="Ex: 80"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Field label="Type de carburant">
          <ChipSelect
            options={FUEL_OPTIONS}
            value={data.fuelType}
            onChange={(v) => onChange("fuelType", v)}
            colors={colors}
          />
        </Field>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Heures compteur">
              <TInput
                value={data.runningHours}
                onChangeText={(v) => onChange("runningHours", v)}
                placeholder="Ex: 4500"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Derniere maintenance (h)">
              <TInput
                value={data.lastMaintenanceHours}
                onChangeText={(v) => onChange("lastMaintenanceHours", v)}
                placeholder="Ex: 4000"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Field label="Niveau huile">
          <ChipSelect
            options={LEVEL_OPTIONS}
            value={data.oilLevel}
            onChange={(v) => onChange("oilLevel", v)}
            colors={colors}
          />
        </Field>
        <Field label="Niveau liquide refroidissement">
          <ChipSelect
            options={LEVEL_OPTIONS}
            value={data.coolantLevel}
            onChange={(v) => onChange("coolantLevel", v)}
            colors={colors}
          />
        </Field>

        <Field label="Etat general">
          <ConditionPicker
            value={data.condition}
            onChange={(v) => onChange("condition", v)}
            colors={colors}
          />
        </Field>
        <Field label="Etat batterie de demarrage">
          <ConditionPicker
            value={data.batteryStarterCondition}
            onChange={(v) => onChange("batteryStarterCondition", v)}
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
          label="Demarrage automatique ?"
          value={data.isAutoStart}
          onValueChange={(v) => onChange("isAutoStart", v)}
          colors={colors}
        />
        <Toggle
          label="Fuite d'huile ?"
          value={data.hasOilLeak}
          onValueChange={(v) => onChange("hasOilLeak", v)}
          colors={colors}
        />
        <Toggle
          label="Fuite liquide refroid. ?"
          value={data.hasCoolantLeak}
          onValueChange={(v) => onChange("hasCoolantLeak", v)}
          colors={colors}
        />
        <Toggle
          label="Fuite carburant ?"
          value={data.hasFuelLeak}
          onValueChange={(v) => onChange("hasFuelLeak", v)}
          colors={colors}
        />
        <Toggle
          label="Probleme d'echappement ?"
          value={data.hasExhaustIssue}
          onValueChange={(v) => onChange("hasExhaustIssue", v)}
          colors={colors}
        />

        <Field label="Notes">
          <TInput
            value={data.notes}
            onChangeText={(v) => onChange("notes", v)}
            placeholder="Observations sur le groupe..."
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
