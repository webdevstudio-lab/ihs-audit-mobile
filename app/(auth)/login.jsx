import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  Dimensions,
} from "react-native";
import { WebView } from "react-native-webview";
import { useRouter } from "expo-router";
import { useAuthStore } from "../../src/store/auth.store";
import { authApi } from "../../src/api/auth.api";
import { User, Hash } from "lucide-react-native";

const { width: W, height: H } = Dimensions.get("window");

const BG_HTML = `
<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html,body,canvas { width:100%; height:100%; display:block; background:#08101A; overflow:hidden; }
</style>
</head><body>
<canvas id="c"></canvas>
<script>
const c = document.getElementById('c');
const ctx = c.getContext('2d');
c.width = window.innerWidth;
c.height = window.innerHeight;
const W = c.width, H = c.height;
const cx = W / 2, cy = H / 2;
const R = Math.min(W, H) * 0.42;

const blips = Array.from({length: 7}, () => ({
  dist: Math.random() * R * 0.82 + R * 0.12,
  angle: Math.random() * Math.PI * 2,
  alpha: 0,
  size: Math.random() * 3 + 2,
}));

let sweepAngle = 0;

function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#08101A';
  ctx.fillRect(0, 0, W, H);

  [R, R * 0.7, R * 0.45, R * 0.22].forEach((r, i) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(230,51,41,' + [0.18, 0.14, 0.12, 0.10][i] + ')';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    ctx.strokeStyle = 'rgba(230,51,41,0.07)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  for (let i = 0; i < 80; i++) {
    const a = sweepAngle - (i / 80) * Math.PI * 0.7;
    const op = (1 - i / 80) * 0.28;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, a, a + 0.04);
    ctx.closePath();
    ctx.fillStyle = 'rgba(230,51,41,' + op + ')';
    ctx.fill();
  }

  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(sweepAngle) * R, cy + Math.sin(sweepAngle) * R);
  ctx.strokeStyle = 'rgba(230,51,41,0.95)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  blips.forEach(b => {
    const diff = ((b.angle - sweepAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    if (diff < 0.12) b.alpha = 1;
    else b.alpha = Math.max(0, b.alpha - 0.012);
    if (b.alpha > 0.02) {
      const bx = cx + Math.cos(b.angle) * b.dist;
      const by = cy + Math.sin(b.angle) * b.dist;
      ctx.beginPath();
      ctx.arc(bx, by, b.size * 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(230,51,41,' + (b.alpha * 0.15) + ')';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx, by, b.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(230,51,41,' + b.alpha + ')';
      ctx.fill();
    }
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(230,51,41,1)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(230,51,41,0.2)';
  ctx.fill();

  sweepAngle += 0.02;
  requestAnimationFrame(draw);
}
draw();
</script></body></html>
`;

export default function LoginPage() {
  const [name, setName] = useState("");
  const [techCode, setTechCode] = useState("");
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  async function handleLogin() {
    if (!name.trim() || !techCode.trim()) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }
    try {
      setLoading(true);
      const res = await authApi.loginTech(techCode, name);
      const { accessToken, user } = res.data.data;
      await setAuth({ technician: user, token: accessToken });
      router.replace("/(app)/home");
    } catch (err) {
      Alert.alert(
        "Connexion échouée",
        err?.response?.data?.message ||
          err?.message ||
          "Identifiants invalides.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      {/* Radar animé */}
      <WebView
        source={{ html: BG_HTML }}
        style={StyleSheet.absoluteFill}
        scrollEnabled={false}
        javaScriptEnabled
        originWhitelist={["*"]}
        pointerEvents="none"
      />

      {/* Overlay */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: "rgba(8,16,26,0.58)" },
        ]}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Logo cible */}
          <View style={styles.logoSection}>
            <View style={styles.logoBadge}>
              <View style={styles.targetOuter}>
                <View style={styles.targetMiddle}>
                  <View style={styles.targetInner} />
                </View>
                <View style={styles.crossH} />
                <View style={styles.crossV} />
              </View>
            </View>
            <Text style={styles.logoTitle}>IPT PowerTech</Text>
            <Text style={styles.logoSub}>AUDIT INTELLIGENCE</Text>
          </View>

          {/* Card formulaire */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardAccentBar} />
              <Text style={styles.cardHeaderText}>
                ACCÈS SÉCURISÉ — TECHNICIENS
              </Text>
            </View>

            {/* Nom */}
            <Text style={styles.fieldLabel}>NOM COMPLET</Text>
            <View style={styles.inputWrap}>
              <User size={17} color="#4A6480" strokeWidth={1.8} />
              <TextInput
                style={styles.input}
                placeholder="Ex: Kone Mamadou"
                placeholderTextColor="#253545"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>

            <View style={{ height: 18 }} />

            {/* Code */}
            <Text style={styles.fieldLabel}>CODE TECHNICIEN</Text>
            <View style={styles.inputWrap}>
              <Hash size={17} color="#4A6480" strokeWidth={1.8} />
              <TextInput
                style={styles.input}
                placeholder="Ex: TECH-001"
                placeholderTextColor="#253545"
                value={techCode}
                onChangeText={(v) => setTechCode(v.toUpperCase())}
                autoCapitalize="characters"
              />
            </View>

            {/* Bouton */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              style={[styles.button, loading && { opacity: 0.7 }]}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Se connecter</Text>
              )}
            </TouchableOpacity>

            {/* Sécurité */}
            <View style={styles.securityRow}>
              <View style={styles.securityDot} />
              <Text style={styles.securityText}>
                Connexion chiffrée AES-256. Accès réservé au personnel autorisé
                IPT PowerTech. Toute tentative non autorisée est enregistrée et
                tracée.
              </Text>
            </View>
          </View>

          {/* Légende */}
          <View style={styles.legend}>
            {[
              { color: "#4ADE80", label: "Site normal" },
              { color: "#E63329", label: "Site critique" },
              { color: "#06B6D4", label: "Radar actif" },
            ].map(({ color, label }) => (
              <View key={label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: color }]} />
                <Text style={styles.legendText}>{label}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.copyright}>
            IPT POWERTECH © 2025 — SYSTÈME SÉCURISÉ
          </Text>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#08101A" },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  logoSection: { alignItems: "center", marginBottom: 24 },
  logoBadge: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: "#E63329",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    shadowColor: "#E63329",
    shadowOpacity: 0.55,
    shadowRadius: 24,
    elevation: 10,
    borderWidth: 1,
    borderColor: "rgba(230,51,41,0.35)",
  },
  targetOuter: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2.5,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  targetMiddle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  targetInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#fff",
  },
  crossH: {
    position: "absolute",
    width: 64,
    height: 2,
    backgroundColor: "#fff",
    borderRadius: 1,
  },
  crossV: {
    position: "absolute",
    width: 2,
    height: 64,
    backgroundColor: "#fff",
    borderRadius: 1,
  },
  logoTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#F0F6FF",
    letterSpacing: 0.3,
  },
  logoSub: {
    fontSize: 11,
    color: "#E63329",
    letterSpacing: 4,
    marginTop: 5,
    fontWeight: "700",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "rgba(10,20,32,0.93)",
    borderRadius: 20,
    padding: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    shadowColor: "#000",
    shadowOpacity: 0.6,
    shadowRadius: 32,
    elevation: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 24,
  },
  cardAccentBar: {
    width: 3,
    height: 22,
    borderRadius: 2,
    backgroundColor: "#E63329",
  },
  cardHeaderText: {
    fontSize: 10,
    color: "#4A6480",
    letterSpacing: 1.5,
    fontWeight: "700",
  },
  fieldLabel: {
    fontSize: 10,
    color: "#4A6480",
    letterSpacing: 1.5,
    fontWeight: "700",
    marginBottom: 10,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(8,16,26,0.85)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    paddingVertical: 18,
    fontSize: 16,
    color: "#F0F6FF",
  },
  button: {
    backgroundColor: "#E63329",
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
    marginTop: 24,
    shadowColor: "#E63329",
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 7,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  securityRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 20,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
  },
  securityDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#4ADE80",
    marginTop: 2,
  },
  securityText: {
    flex: 1,
    fontSize: 11,
    color: "#2A4055",
    lineHeight: 16,
  },
  legend: {
    flexDirection: "row",
    gap: 18,
    marginTop: 20,
    justifyContent: "center",
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 6, height: 6, borderRadius: 3 },
  legendText: { fontSize: 10, color: "#4A6480" },
  copyright: {
    fontSize: 9,
    color: "#1A2F42",
    marginTop: 14,
    letterSpacing: 1,
  },
});
