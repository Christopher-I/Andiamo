import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { Platform } from "react-native";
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

const Tab = createBottomTabNavigator();

// One consistent icon set across the whole tab bar. Outline for inactive,
// filled for active — the iOS system convention. Pulled from Ionicons only
// so strokes, weights, and optical sizing match.
type TabIconName = React.ComponentProps<typeof Ionicons>["name"];

type TabDef = {
  name: string;
  label: string;
  component: React.ComponentType<any>;
  icon: TabIconName;
  iconActive: TabIconName;
};

const TABS: TabDef[] = [
  {
    name: "MainScreen",
    label: "Home",
    component: MainScreen,
    icon: "home-outline",
    iconActive: "home",
  },
  {
    name: "GuideDownload",
    label: "Guides",
    component: GuideDownload,
    icon: "library-outline",
    iconActive: "library",
  },
  {
    name: "Places",
    label: "Places",
    component: PlacesScreen,
    icon: "location-outline",
    iconActive: "location",
  },
  {
    name: "Map",
    label: "Map",
    component: Map,
    icon: "map-outline",
    iconActive: "map",
  },
  {
    name: "Schedule",
    label: "Schedule",
    component: Schedule,
    icon: "calendar-outline",
    iconActive: "calendar",
  },
  {
    name: "Tickets",
    label: "Tickets",
    component: Tickets,
    icon: "ticket-outline",
    iconActive: "ticket",
  },
];

export default function BottomTabs() {
  return (
    <Tab.Navigator
      id={undefined}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: SEMANTIC_COLORS.accent,
        tabBarInactiveTintColor: SEMANTIC_COLORS.onSurfaceMuted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: SEMANTIC_COLORS.surface,
          borderTopWidth: BORDER_WIDTH.thin,
          borderTopColor: SEMANTIC_COLORS.border,
          // Soft top-shadow ("diffusion" from the design tokens, scaled for a tab bar)
          shadowColor: SEMANTIC_COLORS.palette.zinc900,
          shadowOffset: { width: 0, height: -6 },
          shadowOpacity: 0.04,
          shadowRadius: 14,
          elevation: 8,
          height: Platform.OS === "ios" ? 84 : 68,
          paddingTop: SPACING.sm,
          paddingBottom: Platform.OS === "ios" ? SPACING.xl : SPACING.sm,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: FONT_WEIGHT.semibold,
          letterSpacing: 0.2,
          marginTop: 2,
        },
        tabBarItemStyle: {
          paddingTop: 2,
        },
      }}
    >
      {TABS.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            title: tab.label,
            tabBarLabel: tab.label,
            tabBarAccessibilityLabel: tab.label,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons
                name={focused ? tab.iconActive : tab.icon}
                size={22}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}
