/**
 * AuditStepSolar.jsx - Etape 6 - Systeme solaire.
 * - Marque panneaux : SearchSelect
 */

import { View, ScrollView } from "react-native";
import { Sun } from "lucide-react-native";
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

const PANEL_BRANDS = [
  "Jinko Solar",
  "LONGi Solar",
  "Canadian Solar",
  "Trina Solar",
  "JA Solar",
  "Risen Energy",
  "Suntech",
  "Hanwha Q CELLS",
  "First Solar",
  "Astronergy",
  "Autre",
];

const CONTROLLER_TYPES = [
  { value: "MPPT", label: "MPPT" },
  { value: "PWM", label: "PWM" },
  { value: "unknown", label: "Inconnu" },
];

export default function AuditStepSolar({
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
        title="Systeme solaire"
        icon={Sun}
        iconColor="#F59E0B"
        colors={colors}
      >
        {/* Marque panneaux avec recherche */}
        <Field label="Marque panneaux">
          <SearchSelect
            options={PANEL_BRANDS}
            value={data.panelBrand}
            onChange={(v) => onChange("panelBrand", v)}
            placeholder="Selectionner une marque..."
            colors={colors}
          />
        </Field>

        <Field label="Modele panneaux">
          <TInput
            value={data.panelModel}
            onChangeText={(v) => onChange("panelModel", v)}
            placeholder="Modele..."
            colors={colors}
          />
        </Field>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Nombre de panneaux">
              <TInput
                value={data.panelCount}
                onChangeText={(v) => onChange("panelCount", v)}
                placeholder="Ex: 12"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Puissance unitaire (Wp)">
              <TInput
                value={data.panelPowerWp}
                onChangeText={(v) => onChange("panelPowerWp", v)}
                placeholder="Ex: 400"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Field label="Etat panneaux">
          <ConditionPicker
            value={data.panelCondition}
            onChange={(v) => onChange("panelCondition", v)}
            colors={colors}
          />
        </Field>

        <Toggle
          label="Panneaux casses ?"
          value={data.hasBrokenPanel}
          onValueChange={(v) => onChange("hasBrokenPanel", v)}
          colors={colors}
        />
        {data.hasBrokenPanel && (
          <Field label="Nombre casses">
            <TInput
              value={data.brokenPanelCount}
              onChangeText={(v) => onChange("brokenPanelCount", v)}
              placeholder="Ex: 1"
              keyboardType="numeric"
              colors={colors}
            />
          </Field>
        )}
        <Toggle
          label="Panneaux sales ?"
          value={data.hasDirtyPanel}
          onValueChange={(v) => onChange("hasDirtyPanel", v)}
          colors={colors}
        />

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Marque controleur">
              <TInput
                value={data.controllerBrand}
                onChangeText={(v) => onChange("controllerBrand", v)}
                placeholder="Victron, Morningstar..."
                colors={colors}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Modele controleur">
              <TInput
                value={data.controllerModel}
                onChangeText={(v) => onChange("controllerModel", v)}
                placeholder="Modele..."
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Field label="Type controleur">
          <ChipSelect
            options={CONTROLLER_TYPES}
            value={data.controllerType}
            onChange={(v) => onChange("controllerType", v)}
            colors={colors}
          />
        </Field>

        <Field label="Etat controleur">
          <ConditionPicker
            value={data.controllerCondition}
            onChange={(v) => onChange("controllerCondition", v)}
            colors={colors}
          />
        </Field>

        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Tension mesuree (V)">
              <TInput
                value={data.measuredVoltage}
                onChangeText={(v) => onChange("measuredVoltage", v)}
                placeholder="Ex: 52"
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
                placeholder="Ex: 8.5"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>
          </View>
        </Row>

        <Toggle
          label="Alarme controleur ?"
          value={data.controllerHasAlarm}
          onValueChange={(v) => onChange("controllerHasAlarm", v)}
          colors={colors}
        />
        <Toggle
          label="Systeme operationnel ?"
          value={data.isOperational}
          onValueChange={(v) => onChange("isOperational", v)}
          colors={colors}
        />

        <Field label="Notes">
          <TInput
            value={data.notes}
            onChangeText={(v) => onChange("notes", v)}
            placeholder="Observations sur le solaire..."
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
