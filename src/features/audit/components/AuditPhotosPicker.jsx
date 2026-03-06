import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import {
  Camera,
  Image as ImageIcon,
  X,
  AlertTriangle,
  CheckCircle,
} from "lucide-react-native";
import { SectionCard } from "./AuditUI";

const MIN_PHOTOS = 5;
const MAX_PHOTOS = 10;

// ── Compression WhatsApp-style ────────────────────────────────────────────────
// Resize à 1280px max (portrait ou paysage), JPEG 65% → résultat ~40-80ko
async function compressPhoto(uri) {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 1280 } }], // resize largeur max 1280px, hauteur auto
    {
      compress: 0.65, // qualité JPEG 65% — équivalent WhatsApp
      format: ImageManipulator.SaveFormat.JPEG,
    },
  );
  return result.uri;
}

export default function AuditPhotosPicker({ photos = [], onChange, colors }) {
  const [compressing, setCompressing] = useState(false);

  // ── Caméra ──────────────────────────────────────────────────────────────────
  async function takePhoto() {
    if (photos.length >= MAX_PHOTOS) {
      Alert.alert(
        "Maximum atteint",
        `Maximum ${MAX_PHOTOS} photos par section.`,
      );
      return;
    }
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission refusée",
        "Autorisez l'accès à la caméra dans les paramètres.",
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 1, // on prend en pleine qualité, on compresse ensuite
      allowsEditing: false,
    });
    if (!result.canceled && result.assets?.[0]) {
      setCompressing(true);
      try {
        const compressed = await compressPhoto(result.assets[0].uri);
        onChange([...photos, compressed]);
      } catch (e) {
        // Si la compression échoue on garde l'original
        onChange([...photos, result.assets[0].uri]);
      } finally {
        setCompressing(false);
      }
    }
  }

  // ── Galerie ──────────────────────────────────────────────────────────────────
  async function pickFromGallery() {
    if (photos.length >= MAX_PHOTOS) {
      Alert.alert(
        "Maximum atteint",
        `Maximum ${MAX_PHOTOS} photos par section.`,
      );
      return;
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission refusée",
        "Autorisez l'accès à la galerie dans les paramètres.",
      );
      return;
    }
    const remaining = MAX_PHOTOS - photos.length;
    const result = await ImagePicker.launchImageLibraryAsync({
      // MODIFICATION ICI : On utilise 'images' au lieu de ImagePicker.MediaTypeOptions.Images
      mediaTypes: "images",
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 1, // pleine qualité à la sélection, compression après
    });

    if (!result.canceled && result.assets?.length) {
      setCompressing(true);
      try {
        const compressed = await Promise.all(
          result.assets.map((a) => compressPhoto(a.uri).catch(() => a.uri)),
        );
        onChange([...photos, ...compressed]);
      } finally {
        setCompressing(false);
      }
    }
  }

  // ── Suppression ──────────────────────────────────────────────────────────────
  function removePhoto(index) {
    Alert.alert("Supprimer ?", "Voulez-vous supprimer cette photo ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: () => onChange(photos.filter((_, i) => i !== index)),
      },
    ]);
  }

  const isValid = photos.length >= MIN_PHOTOS;
  const remaining = MIN_PHOTOS - photos.length;
  const isFull = photos.length >= MAX_PHOTOS;

  return (
    <SectionCard
      title="Photos"
      icon={Camera}
      iconColor={isValid ? "#4ADE80" : "#F59E0B"}
      colors={colors}
    >
      {/* ── Compteur ── */}
      <View style={styles.counter}>
        {isValid ? (
          <CheckCircle size={14} color="#4ADE80" strokeWidth={2} />
        ) : (
          <AlertTriangle size={14} color="#F59E0B" strokeWidth={2} />
        )}
        <Text
          style={[
            styles.counterText,
            { color: isValid ? "#4ADE80" : "#F59E0B" },
          ]}
        >
          {photos.length}/{MAX_PHOTOS} photos
          {!isValid &&
            photos.length === 0 &&
            ` — minimum ${MIN_PHOTOS} requises`}
          {!isValid &&
            photos.length > 0 &&
            ` — encore ${remaining} requise${remaining > 1 ? "s" : ""}`}
        </Text>
        {/* Indicateur compression en cours */}
        {compressing && (
          <View style={styles.compressingBadge}>
            <ActivityIndicator size={10} color="#fff" />
            <Text style={styles.compressingText}>Compression…</Text>
          </View>
        )}
      </View>

      {/* ── Grille photos ── */}
      {photos.length > 0 && (
        <View style={styles.grid}>
          {photos.map((uri, i) => (
            <View key={i} style={styles.photoWrap}>
              <Image source={{ uri }} style={styles.photo} resizeMode="cover" />
              <View style={styles.photoIndex}>
                <Text style={styles.photoIndexText}>{i + 1}</Text>
              </View>
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => removePhoto(i)}
              >
                <X size={10} color="#fff" strokeWidth={3} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* ── Boutons ajout ── */}
      <View style={styles.btnRow}>
        <TouchableOpacity
          onPress={takePhoto}
          disabled={isFull || compressing}
          style={[
            styles.addBtn,
            {
              backgroundColor: "#E63329" + "15",
              borderColor: "#E63329" + "50",
              opacity: isFull || compressing ? 0.5 : 1,
            },
          ]}
        >
          <Camera size={18} color="#E63329" strokeWidth={1.8} />
          <Text style={[styles.addBtnText, { color: "#E63329" }]}>Caméra</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={pickFromGallery}
          disabled={isFull || compressing}
          style={[
            styles.addBtn,
            {
              backgroundColor: colors.bgElevated,
              borderColor: colors.border,
              opacity: isFull || compressing ? 0.5 : 1,
            },
          ]}
        >
          <ImageIcon size={18} color={colors.textSecond} strokeWidth={1.8} />
          <Text style={[styles.addBtnText, { color: colors.textSecond }]}>
            Galerie
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Info compression ── */}
      <Text style={[styles.infoText, { color: colors.textMuted }]}>
        📦 Photos compressées automatiquement (~50ko) — qualité préservée
      </Text>

      {/* ── Warning minimum ── */}
      {!isValid && photos.length > 0 && (
        <View
          style={[
            styles.warning,
            { backgroundColor: "#F59E0B10", borderColor: "#F59E0B30" },
          ]}
        >
          <Text style={styles.warningText}>
            ⚠ Ajoutez encore {remaining} photo{remaining > 1 ? "s" : ""} pour
            valider cette section
          </Text>
        </View>
      )}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  counter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  counterText: { fontSize: 12, fontFamily: "SpaceGrotesk_600SemiBold" },
  compressingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#6366F1",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  compressingText: {
    color: "#fff",
    fontSize: 10,
    fontFamily: "SpaceGrotesk_400Regular",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  photoWrap: {
    width: 88,
    height: 88,
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
  },
  photo: { width: "100%", height: "100%" },
  photoIndex: {
    position: "absolute",
    bottom: 4,
    left: 4,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  photoIndexText: {
    color: "#fff",
    fontSize: 9,
    fontFamily: "SpaceGrotesk_600SemiBold",
  },
  removeBtn: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#E63329",
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  btnRow: { flexDirection: "row", gap: 10 },
  addBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  addBtnText: { fontSize: 13, fontFamily: "SpaceGrotesk_600SemiBold" },
  infoText: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_400Regular",
    marginTop: 8,
    textAlign: "center",
  },
  warning: { marginTop: 10, padding: 10, borderRadius: 8, borderWidth: 1 },
  warningText: {
    color: "#F59E0B",
    fontSize: 11,
    fontFamily: "SpaceGrotesk_400Regular",
  },
});
