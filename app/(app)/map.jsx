import { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { useRouter } from "expo-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MapPin, Search, Play } from "lucide-react-native";
import { useTheme } from "../../src/hooks/useTheme";
import { auditsApi } from "../../src/api/audits.api";
import { sitesApi } from "../../src/api/sites.api";

const STATUS_COLORS = {
  pending: "#6B7280",
  in_progress: "#F59E0B",
  completed: "#4ADE80",
  critical: "#E63329",
};

export default function MapScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const webviewRef = useRef(null);
  const [siteCode, setSiteCode] = useState("");
  const [selected, setSelected] = useState(null);
  const [mapReady, setMapReady] = useState(false);

  const { data: sitesData } = useQuery({
    queryKey: ["sites-map"],
    queryFn: () => sitesApi.list({ limit: 200 }).then((r) => r.data),
    staleTime: 60000,
  });

  const sites = (sitesData?.data || []).filter(
    (s) => s.coordinates?.lat && s.coordinates?.lng,
  );

  const startMutation = useMutation({
    mutationFn: (code) => auditsApi.start(code), // ← start reçoit la string, wrapping fait dans api
    onSuccess: (res) => router.push(`/(audit)/${res.data.data._id}`),
    onError: (err) =>
      Alert.alert("Erreur", err.response?.data?.message || "Site introuvable"),
  });

  function handleStart() {
    const code = selected?.code || siteCode.trim().toUpperCase();
    if (!code) {
      Alert.alert("Code requis", "Saisissez ou sélectionnez un site.");
      return;
    }
    Alert.alert("Démarrer l'audit", `Confirmer l'audit sur ${code} ?`, [
      { text: "Annuler", style: "cancel" },
      { text: "Confirmer", onPress: () => startMutation.mutate(code) },
    ]);
  }

  function onWebViewMessage(event) {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === "mapReady") {
        setMapReady(true);
        // Injecte les sites une fois la carte prête
        webviewRef.current?.injectJavaScript(
          `updateSites(${JSON.stringify(sites)}); true;`,
        );
      }
      if (msg.type === "siteSelected") {
        setSelected(msg.site);
        setSiteCode(msg.site.code);
      }
    } catch (e) {}
  }

  const leafletHTML = `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body, #map { width: 100%; height: 100%; overflow: hidden; }
  body { background: ${isDark ? "#08101A" : "#F4F6F9"}; }
  .leaflet-control-zoom { border: none !important; }
  .leaflet-control-zoom a {
    background: ${isDark ? "#0D1B2A" : "#fff"} !important;
    color: ${isDark ? "#F0F6FF" : "#0F172A"} !important;
    border: 1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} !important;
    border-radius: 8px !important;
    margin-bottom: 4px !important;
  }
  .site-tooltip {
    background: ${isDark ? "#0D1B2A" : "#fff"};
    color: ${isDark ? "#F0F6FF" : "#0F172A"};
    border: 1px solid ${isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)"};
    border-radius: 8px;
    padding: 8px 12px;
    font-family: sans-serif;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    box-shadow: 0 4px 16px rgba(0,0,0,0.2);
  }
  .leaflet-tooltip-top:before { border-top-color: ${isDark ? "#0D1B2A" : "#fff"} !important; }
  .marker-wrap { position: relative; display: flex; align-items: center; justify-content: center; }
  .marker-dot { border-radius: 50%; border: 2.5px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.4); cursor: pointer; transition: transform 0.15s; }
  .marker-ring { position: absolute; border-radius: 50%; animation: pulse 2s ease-out infinite; }
  @keyframes pulse {
    0% { transform: scale(1); opacity: 0.6; }
    100% { transform: scale(2.5); opacity: 0; }
  }
</style>
</head>
<body>
<div id="map"></div>
<script>
  const statusColors = {
    pending: "#6B7280",
    in_progress: "#F59E0B",
    completed: "#4ADE80",
    critical: "#E63329"
  };

  const tileUrl = ${isDark}
    ? 'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'
    : 'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';

  const map = L.map('map', {
    zoomControl: false,
    attributionControl: false,
    preferCanvas: true,
  }).setView([7.54, -5.55], 6);

  L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(map);
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  let markers = [];

  function updateSites(sites) {
    markers.forEach(m => map.removeLayer(m));
    markers = [];

    sites.forEach(function(site) {
      if (!site.coordinates || !site.coordinates.lat) return;
      const color = statusColors[site.status] || statusColors.pending;
      const size = 14;

      const icon = L.divIcon({
        className: '',
        html:
          '<div class="marker-wrap" style="width:' + (size + 16) + 'px;height:' + (size + 16) + 'px">' +
            '<div class="marker-ring" style="width:' + (size + 12) + 'px;height:' + (size + 12) + 'px;background:' + color + '30;border:1.5px solid ' + color + '60"></div>' +
            '<div class="marker-dot" style="width:' + size + 'px;height:' + size + 'px;background:' + color + ';position:relative;z-index:2"></div>' +
          '</div>',
        iconSize: [size + 16, size + 16],
        iconAnchor: [(size + 16) / 2, (size + 16) / 2],
      });

      const marker = L.marker(
        [site.coordinates.lat, site.coordinates.lng],
        { icon }
      ).addTo(map);

      marker.bindTooltip(
        '<div>' + site.name + '</div><div style="color:#E63329;font-size:10px;margin-top:2px">' + site.code + ' · ' + (site.city || '') + '</div>',
        { permanent: false, direction: 'top', offset: [0, -10], className: 'site-tooltip' }
      );

      marker.on('click', function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'siteSelected',
          site: site
        }));
      });

      markers.push(marker);
    });
  }

  // Signale que la carte est prête
  map.whenReady(function() {
    setTimeout(function() {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'mapReady' }));
    }, 300);
  });
</script>
</body>
</html>`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.bgCard, borderBottomColor: colors.border },
        ]}
      >
        <View
          style={[styles.headerIcon, { backgroundColor: colors.accentSoft }]}
        >
          <MapPin size={16} color={colors.accent} strokeWidth={2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.headerTitle,
              { color: colors.textPrimary, fontFamily: "SpaceGrotesk_700Bold" },
            ]}
          >
            Sélectionner un site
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
            {sites.length} sites géolocalisés
          </Text>
        </View>
      </View>

      {/* Carte */}
      <View style={{ flex: 1 }}>
        <WebView
          ref={webviewRef}
          source={{ html: leafletHTML }}
          style={{ flex: 1, opacity: mapReady ? 1 : 0 }}
          onMessage={onWebViewMessage}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={["*"]}
          mixedContentMode="always"
          allowUniversalAccessFromFileURLs
          allowFileAccessFromFileURLs
          scrollEnabled={false}
        />

        {/* Loader overlay */}
        {!mapReady && (
          <View style={[styles.loader, { backgroundColor: colors.bg }]}>
            <View
              style={[
                styles.loaderCard,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <ActivityIndicator color={colors.accent} size="large" />
              <Text
                style={[
                  styles.loaderText,
                  {
                    color: colors.textPrimary,
                    fontFamily: "SpaceGrotesk_600SemiBold",
                  },
                ]}
              >
                Chargement de la carte
              </Text>
              <Text
                style={[
                  styles.loaderSub,
                  {
                    color: colors.textMuted,
                    fontFamily: "SpaceGrotesk_400Regular",
                  },
                ]}
              >
                Connexion aux tuiles CartoDB...
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Panel bas */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.bgCard, borderTopColor: colors.border },
          ]}
        >
          {/* Site sélectionné */}
          {selected && (
            <View
              style={[
                styles.selectedSite,
                {
                  backgroundColor: colors.bgElevated,
                  borderLeftColor: colors.accent,
                },
              ]}
            >
              <MapPin size={14} color={colors.accent} strokeWidth={2} />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.selectedName,
                    {
                      color: colors.textPrimary,
                      fontFamily: "SpaceGrotesk_700Bold",
                    },
                  ]}
                >
                  {selected.name}
                </Text>
                <Text
                  style={[
                    styles.selectedInfo,
                    {
                      color: colors.textMuted,
                      fontFamily: "SpaceGrotesk_400Regular",
                    },
                  ]}
                >
                  {selected.code} · {selected.city} · {selected.zone}
                </Text>
              </View>
            </View>
          )}

          {/* Input + bouton */}
          <View style={styles.inputRow}>
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: colors.bgElevated,
                  borderColor: colors.border,
                },
              ]}
            >
              <Search size={15} color={colors.textMuted} strokeWidth={1.8} />
              <TextInput
                value={siteCode}
                onChangeText={(v) => {
                  setSiteCode(v.toUpperCase());
                  setSelected(null);
                }}
                placeholder="Code site (ex: IHS_LGN_552M)"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="characters"
                style={[
                  styles.input,
                  {
                    color: colors.textPrimary,
                    fontFamily: "SpaceGrotesk_500Medium",
                  },
                ]}
              />
            </View>
            <TouchableOpacity
              onPress={handleStart}
              disabled={startMutation.isPending}
              style={[
                styles.startBtn,
                {
                  backgroundColor: colors.accent,
                  opacity: startMutation.isPending ? 0.6 : 1,
                },
              ]}
            >
              {startMutation.isPending ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Play size={18} color="#fff" strokeWidth={2.5} fill="#fff" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderBottomWidth: 1,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 15 },
  headerSub: { fontSize: 11, marginTop: 1 },
  loader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  loaderCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    gap: 12,
    minWidth: 220,
  },
  loaderText: { fontSize: 15, marginTop: 4 },
  loaderSub: { fontSize: 12 },
  panel: { borderTopWidth: 1, padding: 16, gap: 12 },
  selectedSite: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 10,
    padding: 12,
    borderLeftWidth: 3,
  },
  selectedName: { fontSize: 13 },
  selectedInfo: { fontSize: 11, marginTop: 2 },
  inputRow: { flexDirection: "row", gap: 10 },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  input: { flex: 1, paddingVertical: 13, fontSize: 13 },
  startBtn: {
    width: 50,
    height: 50,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#E63329",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 4,
  },
});
