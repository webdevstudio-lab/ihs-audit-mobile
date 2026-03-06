import { View, ScrollView } from "react-native";
import { Users } from "lucide-react-native";
import { SectionCard, Field, TInput, Toggle, SaveBtn, Row } from "./AuditUI";

const CLIENTS = ["MTN", "Orange", "Moov"];

const CLIENT_COLORS = {
  MTN: "#FFC107",
  Orange: "#FF6B00",
  Moov: "#0066CC",
};

export default function AuditStepClientLoad({
  data,
  onChange, // (client, subKey, subVal) => void
  onSave,
  saving,
  saved,
  colors,
}) {
  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {CLIENTS.map((client) => {
        const d = data[client] || {};
        const col = CLIENT_COLORS[client];

        return (
          <SectionCard
            key={client}
            title={`Charge ${client}`}
            icon={Users}
            iconColor={col}
            colors={colors}
          >
            <Row>
              <View style={{ flex: 1 }}>
                <Field label="Nombre de BTS">
                  <TInput
                    value={d.btsCount}
                    onChangeText={(v) => onChange(client, "btsCount", v)}
                    placeholder="Ex: 2"
                    keyboardType="numeric"
                    colors={colors}
                  />
                </Field>
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Courant mesuré (A)">
                  <TInput
                    value={d.measuredCurrentAmps}
                    onChangeText={(v) =>
                      onChange(client, "measuredCurrentAmps", v)
                    }
                    placeholder="Ex: 12.5"
                    keyboardType="numeric"
                    colors={colors}
                  />
                </Field>
              </View>
            </Row>

            <Field label="Puissance estimée (W)">
              <TInput
                value={d.estimatedPowerW}
                onChangeText={(v) => onChange(client, "estimatedPowerW", v)}
                placeholder="Ex: 600"
                keyboardType="numeric"
                colors={colors}
              />
            </Field>

            <Toggle
              label="Alarme équipement active ?"
              value={!!d.hasEquipmentAlarm}
              onValueChange={(v) => onChange(client, "hasEquipmentAlarm", v)}
              colors={colors}
            />
            <Toggle
              label="Équipements opérationnels ?"
              value={d.isOperational ?? true}
              onValueChange={(v) => onChange(client, "isOperational", v)}
              colors={colors}
            />

            <Field label="Notes">
              <TInput
                value={d.notes}
                onChangeText={(v) => onChange(client, "notes", v)}
                placeholder={`Observations équipements ${client}...`}
                multiline
                colors={colors}
              />
            </Field>
          </SectionCard>
        );
      })}

      <SaveBtn onPress={onSave} loading={saving} saved={saved} />
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
