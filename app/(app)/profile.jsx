import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import {
  User,
  MapPin,
  Phone,
  Mail,
  Shield,
  Moon,
  Sun,
  LogOut,
  ChevronRight,
  CheckCircle2,
  Clock,
  Send,
  BarChart3,
  Zap,
} from "lucide-react-native";
import { useTheme } from "../../src/hooks/useTheme";
import { useAuthStore } from "../../src/store/auth.store";
import { auditsApi } from "../../src/api/audits.api";

function InfoRow({ Icon, label, value, colors, last }) {
  return (
    <View
      style={[
        styles.infoRow,
        !last && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View style={[styles.infoIcon, { backgroundColor: colors.bgElevated }]}>
        <Icon size={14} color={colors.textSecond} strokeWidth={1.8} />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={[
            styles.infoLabel,
            { color: colors.textMuted, fontFamily: "SpaceGrotesk_400Regular" },
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.infoValue,
            { color: colors.textPrimary, fontFamily: "SpaceGrotesk_500Medium" },
          ]}
        >
          {value || "—"}
        </Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { colors, isDark, toggle } = useTheme();
  const { technician, logout } = useAuthStore();
  const router = useRouter();

  const { data } = useQuery({
    queryKey: ["my-audits-profile", technician?._id],
    queryFn: () => auditsApi.myAudits(technician._id).then((r) => r.data),
    enabled: !!technician,
  });

  const all = data?.data || [];
  const validated = all.filter((a) => a.status === "validated").length;
  const submitted = all.filter((a) => a.status === "submitted").length;
  const inProgress = all.filter((a) => a.status === "in_progress").length;
  const scores = all
    .filter((a) => a.globalScore != null)
    .map((a) => a.globalScore);
  const avgScore = scores.length
    ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length)
    : null;

  const initials =
    technician?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "T";

  async function handleLogout() {
    Alert.alert("Déconnexion", "Voulez-vous vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Déconnecter",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Hero */}
        <LinearGradient
          colors={isDark ? ["#1a0a09", "#0D1B2A"] : ["#fde8e7", "#F4F6F9"]}
          style={styles.hero}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: colors.accent, shadowColor: colors.accent },
            ]}
          >
            <Text
              style={[
                styles.avatarText,
                { fontFamily: "SpaceGrotesk_700Bold" },
              ]}
            >
              {initials}
            </Text>
          </View>
          <Text
            style={[
              styles.name,
              { color: colors.textPrimary, fontFamily: "SpaceGrotesk_700Bold" },
            ]}
          >
            {technician?.name}
          </Text>
          <View
            style={[
              styles.codeBadge,
              {
                backgroundColor: colors.accent + "20",
                borderColor: colors.accent + "40",
              },
            ]}
          >
            <Zap size={10} color={colors.accent} strokeWidth={2} />
            <Text
              style={[
                styles.codeText,
                {
                  color: colors.accent,
                  fontFamily: "SpaceGrotesk_600SemiBold",
                },
              ]}
            >
              {technician?.techCode}
            </Text>
          </View>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsGrid}>
          {[
            {
              label: "Validés",
              value: validated,
              color: colors.success,
              Icon: CheckCircle2,
            },
            {
              label: "Soumis",
              value: submitted,
              color: colors.purple,
              Icon: Send,
            },
            {
              label: "En cours",
              value: inProgress,
              color: colors.warning,
              Icon: Clock,
            },
            {
              label: "Score moy.",
              value: avgScore ? `${avgScore}` : "—",
              color:
                avgScore > 70
                  ? colors.success
                  : avgScore > 40
                    ? colors.warning
                    : colors.accent,
              Icon: BarChart3,
            },
          ].map(({ label, value, color, Icon }) => (
            <View
              key={label}
              style={[
                styles.statCard,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <Icon size={18} color={color} strokeWidth={1.8} />
              <Text
                style={[
                  styles.statVal,
                  { color, fontFamily: "SpaceGrotesk_700Bold" },
                ]}
              >
                {value}
              </Text>
              <Text
                style={[
                  styles.statLbl,
                  {
                    color: colors.textMuted,
                    fontFamily: "SpaceGrotesk_400Regular",
                  },
                ]}
              >
                {label}
              </Text>
            </View>
          ))}
        </View>

        {/* Infos */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.textMuted, fontFamily: "SpaceGrotesk_700Bold" },
            ]}
          >
            INFORMATIONS
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
          >
            <InfoRow
              Icon={User}
              label="Nom complet"
              value={technician?.name}
              colors={colors}
            />
            <InfoRow
              Icon={Shield}
              label="Code technicien"
              value={technician?.techCode}
              colors={colors}
            />
            <InfoRow
              Icon={MapPin}
              label="Zone"
              value={technician?.zone}
              colors={colors}
            />
            <InfoRow
              Icon={Phone}
              label="Téléphone"
              value={technician?.phone}
              colors={colors}
            />
            <InfoRow
              Icon={Mail}
              label="Email"
              value={technician?.email}
              colors={colors}
              last
            />
          </View>
        </View>

        {/* Préférences */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.textMuted, fontFamily: "SpaceGrotesk_700Bold" },
            ]}
          >
            PRÉFÉRENCES
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
          >
            <View style={styles.themeRow}>
              <View
                style={[
                  styles.infoIcon,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                {isDark ? (
                  <Moon size={14} color={colors.info} strokeWidth={1.8} />
                ) : (
                  <Sun size={14} color={colors.warning} strokeWidth={1.8} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.infoValue,
                    {
                      color: colors.textPrimary,
                      fontFamily: "SpaceGrotesk_500Medium",
                    },
                  ]}
                >
                  {isDark ? "Mode sombre" : "Mode clair"}
                </Text>
                <Text
                  style={[
                    styles.infoLabel,
                    {
                      color: colors.textMuted,
                      fontFamily: "SpaceGrotesk_400Regular",
                    },
                  ]}
                >
                  Changer l'apparence
                </Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggle}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor="#fff"
              />
            </View>
          </View>
        </View>

        {/* Déconnexion */}
        <View style={{ paddingHorizontal: 20 }}>
          <TouchableOpacity
            onPress={handleLogout}
            style={[
              styles.logoutBtn,
              {
                backgroundColor: "rgba(230,51,41,0.08)",
                borderColor: "rgba(230,51,41,0.25)",
              },
            ]}
          >
            <LogOut size={16} color="#E63329" strokeWidth={2} />
            <Text
              style={[
                styles.logoutText,
                { fontFamily: "SpaceGrotesk_700Bold" },
              ]}
            >
              Se déconnecter
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 10,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
    marginBottom: 4,
  },
  avatarText: { fontSize: 28, color: "#fff" },
  name: { fontSize: 22, letterSpacing: -0.5 },
  codeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  codeText: { fontSize: 12, letterSpacing: 1 },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    padding: 20,
    paddingTop: 16,
  },
  statCard: {
    width: "47%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statVal: { fontSize: 24, letterSpacing: -0.5 },
  statLbl: { fontSize: 10, letterSpacing: 0.5, textTransform: "uppercase" },
  section: { paddingHorizontal: 20, marginBottom: 16 },
  sectionTitle: { fontSize: 10, letterSpacing: 1.5, marginBottom: 10 },
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: { fontSize: 10, letterSpacing: 0.3, marginBottom: 2 },
  infoValue: { fontSize: 13 },
  themeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  logoutBtn: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  logoutText: { fontSize: 14, color: "#E63329" },
});
