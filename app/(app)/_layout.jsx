import { Tabs } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { Map, ClipboardList, HardHat } from "lucide-react-native";
import { useTheme } from "../../src/hooks/useTheme";

function TabIcon({ Icon, label, focused, colors }) {
  return (
    <View style={styles.tabItem}>
      {Icon ? (
        <Icon
          size={20}
          color={focused ? colors.accent : colors.textMuted}
          strokeWidth={focused ? 2.5 : 1.8}
        />
      ) : (
        <View style={styles.targetWrap}>
          <View
            style={[
              styles.targetOuter,
              { borderColor: focused ? colors.accent : colors.textMuted },
            ]}
          >
            <View
              style={[
                styles.targetMiddle,
                { borderColor: focused ? colors.accent : colors.textMuted },
              ]}
            >
              <View
                style={[
                  styles.targetInner,
                  {
                    backgroundColor: focused ? colors.accent : colors.textMuted,
                  },
                ]}
              />
            </View>
            <View
              style={[
                styles.crossH,
                { backgroundColor: focused ? colors.accent : colors.textMuted },
              ]}
            />
            <View
              style={[
                styles.crossV,
                { backgroundColor: focused ? colors.accent : colors.textMuted },
              ]}
            />
          </View>
        </View>
      )}
      <Text
        style={[
          styles.tabLabel,
          {
            color: focused ? colors.accent : colors.textMuted,
            fontFamily: focused
              ? "SpaceGrotesk_600SemiBold"
              : "SpaceGrotesk_400Regular",
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export default function AppLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgCard,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={null}
              label="Home"
              focused={focused}
              colors={colors}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={Map}
              label="Carte"
              focused={focused}
              colors={colors}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={HardHat}
              label="Profil"
              focused={focused}
              colors={colors}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="missions"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={ClipboardList}
              label="Audit"
              focused={focused}
              colors={colors}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabItem: { alignItems: "center", gap: 3 },
  tabLabel: { fontSize: 10, letterSpacing: 0.2 },
  targetWrap: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  targetOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.8,
    alignItems: "center",
    justifyContent: "center",
  },
  targetMiddle: {
    width: 13,
    height: 13,
    borderRadius: 6.5,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  targetInner: { width: 4, height: 4, borderRadius: 2 },
  crossH: { position: "absolute", width: 24, height: 1.5, borderRadius: 1 },
  crossV: { position: "absolute", width: 1.5, height: 24, borderRadius: 1 },
});
