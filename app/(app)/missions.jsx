import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import {
  ClipboardList,
  MapPin,
  Calendar,
  ChevronRight,
  CheckCircle,
  Clock,
  Send,
  Inbox,
} from "lucide-react-native";
import { useTheme } from "../../src/hooks/useTheme";
import { useAuthStore } from "../../src/store/auth.store";
import { auditsApi } from "../../src/api/audits.api";

const STATUS_CONFIG = {
  draft: { label: "Brouillon", color: "#6B7280", Icon: Clock },
  in_progress: { label: "En cours", color: "#F59E0B", Icon: Clock },
  submitted: { label: "Soumis", color: "#A78BFA", Icon: Send },
};

function AuditCard({ audit, onPress, colors }) {
  const st = STATUS_CONFIG[audit.status] || STATUS_CONFIG.draft;
  const sc = audit.globalScore;
  const scoreColor =
    sc != null ? (sc > 70 ? "#4ADE80" : sc > 40 ? "#F59E0B" : "#E63329") : null;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        styles.card,
        { backgroundColor: colors.bgCard, borderColor: colors.border },
      ]}
    >
      <View style={[styles.cardAccent, { backgroundColor: st.color }]} />
      <View style={styles.cardContent}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.siteName,
                {
                  color: colors.textPrimary,
                  fontFamily: "SpaceGrotesk_700Bold",
                },
              ]}
            >
              {audit.site?.name || "—"}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginTop: 4,
              }}
            >
              <MapPin size={10} color={colors.textMuted} strokeWidth={2} />
              <Text
                style={[
                  styles.siteInfo,
                  {
                    color: colors.textMuted,
                    fontFamily: "SpaceGrotesk_400Regular",
                  },
                ]}
              >
                {audit.site?.code} · {audit.site?.city}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: st.color + "20",
                borderColor: st.color + "40",
              },
            ]}
          >
            <st.Icon size={10} color={st.color} strokeWidth={2} />
            <Text
              style={[
                styles.statusText,
                { color: st.color, fontFamily: "SpaceGrotesk_600SemiBold" },
              ]}
            >
              {st.label}
            </Text>
          </View>
        </View>

        <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Calendar size={11} color={colors.textMuted} strokeWidth={1.8} />
            <Text
              style={[
                styles.footerText,
                {
                  color: colors.textMuted,
                  fontFamily: "SpaceGrotesk_400Regular",
                },
              ]}
            >
              {new Date(audit.visitDate).toLocaleDateString("fr-FR")}
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            {sc != null && (
              <Text
                style={[
                  styles.score,
                  { color: scoreColor, fontFamily: "SpaceGrotesk_700Bold" },
                ]}
              >
                {sc}/100
              </Text>
            )}
            <View
              style={[
                styles.continueBtn,
                { backgroundColor: colors.accent + "15" },
              ]}
            >
              <Text
                style={[
                  styles.continueText,
                  {
                    color: colors.accent,
                    fontFamily: "SpaceGrotesk_600SemiBold",
                  },
                ]}
              >
                Continuer
              </Text>
              <ChevronRight size={12} color={colors.accent} strokeWidth={2.5} />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function MissionsScreen() {
  const { colors } = useTheme();
  const { technician } = useAuthStore();
  const router = useRouter();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["my-audits", technician?._id],
    queryFn: () => auditsApi.myAudits(technician._id).then((r) => r.data),
    enabled: !!technician,
    staleTime: 15000,
  });

  const audits = (data?.data || []).filter((a) => a.status !== "validated");
  const inProgress = audits.filter((a) => a.status === "in_progress").length;
  const submitted = audits.filter((a) => a.status === "submitted").length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.bgCard, borderBottomColor: colors.border },
        ]}
      >
        <ClipboardList size={20} color={colors.accent} strokeWidth={2} />
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.headerTitle,
              { color: colors.textPrimary, fontFamily: "SpaceGrotesk_700Bold" },
            ]}
          >
            Mes missions
          </Text>
          <Text
            style={[
              styles.headerSub,
              {
                color: colors.textMuted,
                fontFamily: "SpaceGrotesk_400Regular",
              },
            ]}
          >
            {inProgress} en cours · {submitted} soumis
          </Text>
        </View>
      </View>

      <FlatList
        data={audits}
        keyExtractor={(a) => a._id}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        renderItem={({ item }) => (
          <AuditCard
            audit={item}
            colors={colors}
            onPress={() => router.push(`/(audit)/${item._id}`)}
          />
        )}
        ListEmptyComponent={
          !isLoading && (
            <View style={styles.empty}>
              <View
                style={[
                  styles.emptyIcon,
                  {
                    backgroundColor: colors.bgCard,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Inbox size={32} color={colors.textMuted} strokeWidth={1.5} />
              </View>
              <Text
                style={[
                  styles.emptyTitle,
                  {
                    color: colors.textPrimary,
                    fontFamily: "SpaceGrotesk_700Bold",
                  },
                ]}
              >
                Tout est à jour
              </Text>
              <Text
                style={[
                  styles.emptySub,
                  {
                    color: colors.textMuted,
                    fontFamily: "SpaceGrotesk_400Regular",
                  },
                ]}
              >
                Aucun audit en attente
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 20,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18 },
  headerSub: { fontSize: 12, marginTop: 2 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    flexDirection: "row",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardAccent: { width: 4 },
  cardContent: { flex: 1, padding: 14 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  siteName: { fontSize: 14 },
  siteInfo: { fontSize: 11 },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusText: { fontSize: 10 },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  footerText: { fontSize: 11 },
  score: { fontSize: 12 },
  continueBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  continueText: { fontSize: 11 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    gap: 12,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { fontSize: 16 },
  emptySub: { fontSize: 13 },
});
