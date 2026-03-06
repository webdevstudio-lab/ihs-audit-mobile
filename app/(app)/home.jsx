import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  MapPin,
  ClipboardCheck,
  ChevronRight,
  Activity,
  Clock,
  CheckCircle2,
  Bell,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../../src/hooks/useTheme";
import { useAuthStore } from "../../src/store/auth.store";
import { auditsApi } from "../../src/api/audits.api";

function StatCard({ label, value, color, Icon, colors }) {
  const scale = useRef(new Animated.Value(0.9)).current;
  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 80,
    }).start();
  }, []);
  return (
    <Animated.View
      style={[
        styles.statCard,
        {
          backgroundColor: colors.bgCard,
          borderColor: colors.border,
          transform: [{ scale }],
        },
      ]}
    >
      <View style={[styles.statIcon, { backgroundColor: color + "20" }]}>
        <Icon size={16} color={color} strokeWidth={2} />
      </View>
      <Text
        style={[
          styles.statValue,
          { color, fontFamily: "SpaceGrotesk_700Bold" },
        ]}
      >
        {value}
      </Text>
      <Text
        style={[
          styles.statLabel,
          { color: colors.textMuted, fontFamily: "SpaceGrotesk_400Regular" },
        ]}
      >
        {label}
      </Text>
    </Animated.View>
  );
}

function ActionCard({ title, subtitle, Icon, onPress, accent, colors, badge }) {
  const scale = useRef(new Animated.Value(1)).current;
  const press = () => {
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.97,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  };
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={press}
        activeOpacity={1}
        style={[
          styles.actionCard,
          {
            backgroundColor: colors.bgCard,
            borderColor: accent ? colors.accent + "60" : colors.border,
          },
        ]}
      >
        {accent && (
          <View
            style={[styles.accentLine, { backgroundColor: colors.accent }]}
          />
        )}
        <View
          style={[
            styles.actionIcon,
            { backgroundColor: accent ? colors.accentSoft : colors.bgElevated },
          ]}
        >
          <Icon
            size={22}
            color={accent ? colors.accent : colors.textSecond}
            strokeWidth={1.8}
          />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text
              style={[
                styles.actionTitle,
                {
                  color: colors.textPrimary,
                  fontFamily: "SpaceGrotesk_700Bold",
                },
              ]}
            >
              {title}
            </Text>
            {badge > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.accent }]}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            )}
          </View>
          <Text
            style={[
              styles.actionSub,
              {
                color: colors.textMuted,
                fontFamily: "SpaceGrotesk_400Regular",
              },
            ]}
          >
            {subtitle}
          </Text>
        </View>
        <ChevronRight
          size={18}
          color={accent ? colors.accent : colors.textMuted}
          strokeWidth={2}
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { technician } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data, refetch } = useQuery({
    queryKey: ["my-audits-count", technician?._id],
    queryFn: () => auditsApi.myAudits(technician._id).then((r) => r.data),
    enabled: !!technician,
    staleTime: 30000,
  });

  async function onRefresh() {
    setRefreshing(true);
    await Promise.all([refetch(), qc.invalidateQueries(["my-audits-count"])]);
    setRefreshing(false);
  }

  const all = data?.data || [];
  const pending = all.filter((a) =>
    ["draft", "in_progress"].includes(a.status),
  ).length;
  const submitted = all.filter((a) => a.status === "submitted").length;
  const validated = all.filter((a) => a.status === "validated").length;

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
            progressBackgroundColor={colors.bgCard}
          />
        }
      >
        {/* Hero Banner */}
        <LinearGradient
          colors={isDark ? ["#1a0a09", "#0D1B2A"] : ["#fde8e7", "#F4F6F9"]}
          style={styles.hero}
        >
          <View style={styles.heroTop}>
            <View
              style={[styles.logoBadge, { backgroundColor: colors.accent }]}
            >
              <View style={styles.targetOuter}>
                <View style={styles.targetMiddle}>
                  <View style={styles.targetInner} />
                </View>
                <View style={styles.crossH} />
                <View style={styles.crossV} />
              </View>
            </View>
            <TouchableOpacity
              style={[
                styles.notifBtn,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <Bell size={18} color={colors.textSecond} strokeWidth={1.8} />
              <View
                style={[styles.notifDot, { backgroundColor: colors.accent }]}
              />
            </TouchableOpacity>
          </View>

          <Text
            style={[
              styles.greeting,
              {
                color: colors.textMuted,
                fontFamily: "SpaceGrotesk_400Regular",
              },
            ]}
          >
            {greeting} 👋
          </Text>
          <Text
            style={[
              styles.heroName,
              { color: colors.textPrimary, fontFamily: "SpaceGrotesk_700Bold" },
            ]}
          >
            {technician?.name || "Technicien"}
          </Text>

          <View style={styles.heroBadges}>
            <View
              style={[
                styles.pill,
                {
                  backgroundColor: colors.accent + "20",
                  borderColor: colors.accent + "40",
                },
              ]}
            >
              <View
                style={[styles.pillDot, { backgroundColor: colors.accent }]}
              />
              <Text
                style={[
                  styles.pillText,
                  {
                    color: colors.accent,
                    fontFamily: "SpaceGrotesk_600SemiBold",
                  },
                ]}
              >
                {technician?.techCode}
              </Text>
            </View>
            <View
              style={[
                styles.pill,
                {
                  backgroundColor: colors.info + "20",
                  borderColor: colors.info + "40",
                },
              ]}
            >
              <MapPin size={10} color={colors.info} strokeWidth={2} />
              <Text
                style={[
                  styles.pillText,
                  {
                    color: colors.info,
                    fontFamily: "SpaceGrotesk_600SemiBold",
                  },
                ]}
              >
                {technician?.zone || "—"}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard
            label="En cours"
            value={pending}
            color={colors.warning}
            Icon={Clock}
            colors={colors}
          />
          <StatCard
            label="Soumis"
            value={submitted}
            color={colors.purple}
            Icon={Activity}
            colors={colors}
          />
          <StatCard
            label="Validés"
            value={validated}
            color={colors.success}
            Icon={CheckCircle2}
            colors={colors}
          />
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.textMuted, fontFamily: "SpaceGrotesk_700Bold" },
            ]}
          >
            ACTIONS RAPIDES
          </Text>
          <ActionCard
            accent
            Icon={MapPin}
            title="Nouvel audit"
            subtitle="Sélectionner un site sur la carte"
            badge={0}
            onPress={() => router.push("/(app)/map")}
            colors={colors}
          />
          <ActionCard
            Icon={ClipboardCheck}
            title="Mes missions"
            subtitle={
              pending > 0
                ? `${pending} audit${pending > 1 ? "s" : ""} en attente`
                : "Aucun audit en cours"
            }
            badge={pending}
            onPress={() => router.push("/(app)/missions")}
            colors={colors}
          />
        </View>

        {/* Activité récente */}
        {all.length > 0 && (
          <View style={styles.section}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.textMuted, fontFamily: "SpaceGrotesk_700Bold" },
              ]}
            >
              ACTIVITÉ RÉCENTE
            </Text>
            {all.slice(0, 3).map((audit) => (
              <View
                key={audit._id}
                style={[
                  styles.recentItem,
                  {
                    backgroundColor: colors.bgCard,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.recentDot,
                    {
                      backgroundColor:
                        audit.status === "validated"
                          ? colors.success
                          : audit.status === "submitted"
                            ? colors.purple
                            : colors.warning,
                    },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.recentSite,
                      {
                        color: colors.textPrimary,
                        fontFamily: "SpaceGrotesk_600SemiBold",
                      },
                    ]}
                  >
                    {audit.site?.name || "—"}
                  </Text>
                  <Text
                    style={[
                      styles.recentDate,
                      {
                        color: colors.textMuted,
                        fontFamily: "SpaceGrotesk_400Regular",
                      },
                    ]}
                  >
                    {new Date(audit.visitDate).toLocaleDateString("fr-FR")} ·{" "}
                    {audit.site?.code}
                  </Text>
                </View>
                {audit.globalScore != null && (
                  <Text
                    style={[
                      styles.recentScore,
                      {
                        color:
                          audit.globalScore > 70
                            ? colors.success
                            : audit.globalScore > 40
                              ? colors.warning
                              : colors.accent,
                        fontFamily: "SpaceGrotesk_700Bold",
                      },
                    ]}
                  >
                    {audit.globalScore}/100
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: { padding: 20, paddingTop: 16, paddingBottom: 28 },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  logoBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: "absolute",
    top: 8,
    right: 8,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  greeting: { fontSize: 13, marginBottom: 2 },
  heroName: { fontSize: 26, letterSpacing: -0.5, marginBottom: 12 },
  heroBadges: { flexDirection: "row", gap: 8 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 11, letterSpacing: 0.5 },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginTop: -14,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 6,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 22, letterSpacing: -0.5 },
  statLabel: {
    fontSize: 9,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    textAlign: "center",
  },
  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 10, letterSpacing: 1.5, marginBottom: 12 },
  actionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 10,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  accentLine: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderRadius: 2,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTitle: { fontSize: 14, letterSpacing: -0.2 },
  actionSub: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10 },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  recentItem: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  recentDot: { width: 8, height: 8, borderRadius: 4, marginTop: 2 },
  recentSite: { fontSize: 13 },
  recentDate: { fontSize: 11, marginTop: 2 },
  recentScore: { fontSize: 13 },
  targetOuter: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  targetMiddle: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    borderWidth: 1.8,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  targetInner: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#fff",
  },
  crossH: {
    position: "absolute",
    width: 32,
    height: 2,
    backgroundColor: "#fff",
    borderRadius: 1,
  },
  crossV: {
    position: "absolute",
    width: 2,
    height: 32,
    backgroundColor: "#fff",
    borderRadius: 1,
  },
});
