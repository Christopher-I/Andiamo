import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View } from "react-native";
import {
  FontAwesome,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { COLORS } from "../Common/Common";
import MainScreen from "../Screens/MainScreen";
import GuideDownload from "../Screens/GuideDownload";
import Map from "../Screens/Map";
import Tickets from "../Screens/Tickets";
import Schedule from "../Screens/Schedule";
import PlacesScreen from "../Screens/PlacesScreen";
const Tab = createBottomTabNavigator();
export default function BottomTabs() {
  return (
    <Tab.Navigator
      id={undefined}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.ORANGE,
        tabBarInactiveTintColor: COLORS.GRAY,
      }}
    >
      <Tab.Screen
        name="MainScreen"
        component={MainScreen}
        options={{
          title: "HOME",
          tabBarLabel: "HOME",
          tabBarIcon: ({ focused }) => (
            <View>
              <FontAwesome
                name="home"
                size={30}
                color={focused ? COLORS.ORANGE : COLORS.GRAY}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="GuideDownload"
        component={GuideDownload}
        options={{
          title: "GUIDES",
          tabBarLabel: "GUIDES",
          tabBarIcon: ({ focused }) => (
            <View>
              <MaterialCommunityIcons
                name="bookshelf"
                size={30}
                color={focused ? COLORS.ORANGE : COLORS.GRAY}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Places"
        component={PlacesScreen}
        options={{
          title: "PLACES",
          tabBarLabel: "PLACES",
          tabBarIcon: ({ focused }) => (
            <View>
              <FontAwesome
                name="map-marker"
                size={30}
                color={focused ? COLORS.ORANGE : COLORS.GRAY}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Map"
        component={Map}
        options={{
          title: "MAP",
          tabBarLabel: "MAP",
          tabBarIcon: ({ focused }) => (
            <View>
              <Ionicons
                name="map"
                size={30}
                color={focused ? COLORS.ORANGE : COLORS.GRAY}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Schedule"
        component={Schedule}
        options={{
          title: "SCHEDULE",
          tabBarLabel: "SCHED",
          tabBarIcon: ({ focused }) => (
            <View>
              <Ionicons
                name="calendar-sharp"
                size={30}
                color={focused ? COLORS.ORANGE : COLORS.GRAY}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Tickets"
        component={Tickets}
        options={{
          title: "TICKETS",
          tabBarLabel: "TICKETS",
          tabBarIcon: ({ focused }) => (
            <View style={{ alignItems: "center" }}>
              <FontAwesome
                name="ticket"
                size={30}
                color={focused ? COLORS.ORANGE : COLORS.GRAY}
              />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
