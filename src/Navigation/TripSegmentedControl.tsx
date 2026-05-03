/**
 * TripSegmentedControl — iOS-style segmented control that switches between
 * the three views of the current guide (Places / Map / Schedule).
 *
 * Rendered at the top of PlacesScreen, Map, and Schedule so the user can
 * move between the three views without going back through the tab bar.
 * Uses navigation.navigate to jump sibling routes, which means React
 * Navigation keeps each screen mounted and their Redux state is preserved
 * across segment switches.
 */

import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { Text } from "../components/primitives";
import {
  SEMANTIC_COLORS,
  SPACING,
  RADIUS,
  BORDER_WIDTH,
  FONT_SIZE,
  FONT_WEIGHT,
} from "../theme";
import { Ionicons } from "@expo/vector-icons";

type Segment = "places" | "map" | "schedule";

type TripSegmentedControlProps = {
  current: Segment;
  navigation: any;
};

const SEGMENTS: {
  key: Segment;
  label: string;
  route: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
}[] = [
  { key: "places", label: "Places", route: "Places", icon: "location" },
  { key: "map", label: "Map", route: "Map", icon: "map" },
  { key: "schedule", label: "Schedule", route: "Schedule", icon: "calendar" },
];

export default function TripSegmentedControl({
  current,
  navigation,
}: TripSegmentedControlProps) {
  const go = (route: string) => {
    if (!navigation) return;
    navigation.navigate("BottomTabs", { screen: route });
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.track}>
        {SEGMENTS.map((seg) => {
          const active = seg.key === current;
          return (
            <Pressable
              key={seg.key}
              onPress={() => go(seg.route)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={seg.label}
              style={[styles.segment, active && styles.segmentActive]}
            >
              <Ionicons
                name={seg.icon}
                size={14}
                color={
                  active
                    ? SEMANTIC_COLORS.onSurface
                    : SEMANTIC_COLORS.onSurfaceMuted
                }
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  active ? styles.labelActive : styles.labelInactive,
                ]}
                numberOfLines={1}
              >
                {seg.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: SEMANTIC_COLORS.bg,
  },
  track: {
    flexDirection: "row",
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
    borderRadius: RADIUS.lg,
    padding: 3,
    gap: 2,
  },
  segment: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: 6,
  },
  segmentActive: {
    backgroundColor: SEMANTIC_COLORS.surface,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: SEMANTIC_COLORS.border,
    // iOS-style subtle shadow on the active pill
    shadowColor: SEMANTIC_COLORS.palette.zinc900,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  icon: {
    marginRight: 0,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.1,
  },
  labelActive: {
    color: SEMANTIC_COLORS.onSurface,
  },
  labelInactive: {
    color: SEMANTIC_COLORS.onSurfaceMuted,
  },
});
