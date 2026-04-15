import React from "react";
import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from "@react-navigation/bottom-tabs";
import { View, Pressable, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../components/primitives";
import {
  SEMANTIC_COLORS,
  SPACING,
  BORDER_WIDTH,
  FONT_WEIGHT,
} from "../theme";
import MainScreen from "../Screens/MainScreen";
import GuideDownload from "../Screens/GuideDownload";
import Map from "../Screens/Map";
import Tickets from "../Screens/Tickets";
import Schedule from "../Screens/Schedule";
import PlacesScreen from "../Screens/PlacesScreen";
import LibraryScreen from "../Screens/LibraryScreen";
import YouScreen from "../Screens/YouScreen";

const Tab = createBottomTabNavigator();

/**
 * Custom 5-slot tab bar implementing Option B of the IA proposal.
 *
 * Each slot maps to one-or-more underlying route names. The slot is
 * considered "active" when the currently focused route is in its
 * routeNames list — this is what lets the "Trip" slot highlight when
 * the user is on Places, Map, OR Schedule, even though those are three
 * separate React Navigation routes under the hood.
 *
 * Tapping a slot calls navigation.navigate on the first route in the
 * slot's list (the "default entry"). Trip defaults to Places.
 *
 * Critically: Places / Map / Schedule / Tickets remain registered as
 * bottom-tab routes (with tabBarButton: () => null so they don't show
 * up as buttons), which means every existing
 *   navigation.navigate("BottomTabs", { screen: "Places" })
 * call site in the codebase keeps working with zero edits.
 */

type Slot = {
  key: string;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  iconActive: React.ComponentProps<typeof Ionicons>["name"];
  routeNames: string[]; // first one is the default entry
};

const SLOTS: Slot[] = [
  {
    key: "home",
    label: "Home",
    icon: "home-outline",
    iconActive: "home",
    routeNames: ["MainScreen"],
  },
  {
    key: "explore",
    label: "Explore",
    icon: "compass-outline",
    iconActive: "compass",
    routeNames: ["GuideDownload"],
  },
  {
    key: "trip",
    label: "Trip",
    icon: "briefcase-outline",
    iconActive: "briefcase",
    routeNames: ["Places", "Map", "Schedule"],
  },
  {
    key: "library",
    label: "Library",
    icon: "library-outline",
    iconActive: "library",
    routeNames: ["Library"],
  },
  {
    key: "you",
    label: "You",
    icon: "person-outline",
    iconActive: "person",
    routeNames: ["You"],
  },
];

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const focusedRouteName = state.routes[state.index].name;

  return (
    <View style={styles.bar}>
      {SLOTS.map((slot) => {
        const active = slot.routeNames.includes(focusedRouteName);
        const color = active
          ? SEMANTIC_COLORS.accent
          : SEMANTIC_COLORS.onSurfaceMuted;

        return (
          <Pressable
            key={slot.key}
            onPress={() => {
              // If we're already on one of the slot's routes, stay there
              // (tapping Trip while on Map shouldn't bounce us to Places).
              if (!slot.routeNames.includes(focusedRouteName)) {
                navigation.navigate(slot.routeNames[0]);
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={slot.label}
            accessibilityState={{ selected: active }}
            style={styles.slot}
          >
            <Ionicons
              name={active ? slot.iconActive : slot.icon}
              size={22}
              color={color}
            />
            <Text
              style={[
                styles.label,
                { color },
              ]}
            >
              {slot.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function BottomTabs() {
  return (
    <Tab.Navigator
      id={undefined}
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* Visible slots */}
      <Tab.Screen name="MainScreen" component={MainScreen} options={{ title: "Home" }} />
      <Tab.Screen
        name="GuideDownload"
        component={GuideDownload}
        options={{ title: "Explore" }}
      />
      <Tab.Screen name="Library" component={LibraryScreen} options={{ title: "Library" }} />
      <Tab.Screen name="You" component={YouScreen} options={{ title: "You" }} />

      {/* Hidden-but-registered routes. Every existing
          navigation.navigate("BottomTabs", { screen: "Places" }) (and Map,
          Schedule, Tickets) call site keeps working because these routes
          still exist in the tree. They just don't render a button. */}
      <Tab.Screen
        name="Places"
        component={PlacesScreen}
        options={{ title: "Places", tabBarButton: () => null }}
      />
      <Tab.Screen
        name="Map"
        component={Map}
        options={{ title: "Map", tabBarButton: () => null }}
      />
      <Tab.Screen
        name="Schedule"
        component={Schedule}
        options={{ title: "Schedule", tabBarButton: () => null }}
      />
      <Tab.Screen
        name="Tickets"
        component={Tickets}
        options={{ title: "Tickets", tabBarButton: () => null }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: SEMANTIC_COLORS.surface,
    borderTopWidth: BORDER_WIDTH.thin,
    borderTopColor: SEMANTIC_COLORS.border,
    shadowColor: SEMANTIC_COLORS.palette.zinc900,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.04,
    shadowRadius: 14,
    elevation: 8,
    paddingTop: SPACING.sm,
    paddingBottom: Platform.OS === "ios" ? SPACING.xl + SPACING.sm : SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  slot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
    gap: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.2,
    marginTop: 2,
  },
});
