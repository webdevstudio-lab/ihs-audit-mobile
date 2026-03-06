/**
 * SearchSelect.jsx
 * Composant select avec recherche — utilisé pour les marques d'équipements.
 * Usage :
 *   <SearchSelect
 *     options={BATTERY_BRANDS}
 *     value={data.brand}
 *     onChange={(v) => onChange("brand", v)}
 *     placeholder="Sélectionner une marque..."
 *     colors={colors}
 *   />
 */

import { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from "react-native";
import { ChevronDown, Search, Check, X } from "lucide-react-native";

export default function SearchSelect({
  options = [],
  value,
  onChange,
  placeholder = "Sélectionner...",
  colors,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Filtre la liste selon la recherche
  const filtered = useMemo(
    () => options.filter((o) => o.toLowerCase().includes(query.toLowerCase())),
    [options, query],
  );

  const displayValue = value || "";

  function select(opt) {
    onChange(opt);
    setOpen(false);
    setQuery("");
  }

  function clear(e) {
    onChange("");
  }

  return (
    <>
      {/* ── Bouton déclencheur ── */}
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={[
          styles.trigger,
          {
            backgroundColor: colors.bgElevated,
            borderColor: value ? colors.accent || "#E63329" : colors.border,
          },
        ]}
      >
        <Text
          style={[
            styles.triggerText,
            { color: value ? colors.textPrimary : colors.textMuted },
          ]}
        >
          {displayValue || placeholder}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {value ? (
            <TouchableOpacity onPress={clear} hitSlop={10}>
              <X size={14} color={colors.textMuted} strokeWidth={2} />
            </TouchableOpacity>
          ) : null}
          <ChevronDown size={16} color={colors.textMuted} strokeWidth={2} />
        </View>
      </TouchableOpacity>

      {/* ── Modal liste ── */}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setOpen(false);
          setQuery("");
        }}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => {
            setOpen(false);
            setQuery("");
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[
              styles.sheet,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
          >
            {/* Header */}
            <View
              style={[styles.sheetHeader, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                Sélectionner
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setOpen(false);
                  setQuery("");
                }}
              >
                <X size={20} color={colors.textMuted} strokeWidth={2} />
              </TouchableOpacity>
            </View>

            {/* Recherche */}
            <View
              style={[
                styles.searchWrap,
                {
                  backgroundColor: colors.bgElevated,
                  borderColor: colors.border,
                },
              ]}
            >
              <Search size={15} color={colors.textMuted} strokeWidth={1.8} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Rechercher..."
                placeholderTextColor={colors.textMuted}
                style={[styles.searchInput, { color: colors.textPrimary }]}
                autoFocus
              />
              {query ? (
                <TouchableOpacity onPress={() => setQuery("")}>
                  <X size={14} color={colors.textMuted} strokeWidth={2} />
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Liste options */}
            <FlatList
              data={filtered}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              style={{ maxHeight: 320 }}
              renderItem={({ item }) => {
                const selected = value === item;
                return (
                  <TouchableOpacity
                    onPress={() => select(item)}
                    style={[
                      styles.option,
                      {
                        backgroundColor: selected
                          ? "#E63329" + "15"
                          : "transparent",
                        borderBottomColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: selected ? "#E63329" : colors.textPrimary,
                          fontFamily: selected
                            ? "SpaceGrotesk_600SemiBold"
                            : "SpaceGrotesk_400Regular",
                        },
                      ]}
                    >
                      {item}
                    </Text>
                    {selected && (
                      <Check size={16} color="#E63329" strokeWidth={2.5} />
                    )}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text style={[styles.empty, { color: colors.textMuted }]}>
                  Aucun résultat pour "{query}"
                </Text>
              }
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
  },
  triggerText: { fontSize: 13, fontFamily: "SpaceGrotesk_400Regular", flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingBottom: 32,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
  },
  sheetTitle: { fontSize: 15, fontFamily: "SpaceGrotesk_700Bold" },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    margin: 12,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 13, fontFamily: "SpaceGrotesk_400Regular" },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  optionText: { fontSize: 14 },
  empty: {
    textAlign: "center",
    padding: 24,
    fontSize: 13,
    fontFamily: "SpaceGrotesk_400Regular",
  },
});
