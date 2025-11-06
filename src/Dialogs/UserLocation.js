import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";

const base62 = require("base62/lib/ascii");
const geohash = require("ngeohash");

const LOCATION_TRACKING = "location-tracking";
function UserLocation() {
  const [locationStarted, setLocationStarted] = React.useState(false);
  const startLocationTracking = async () => {
    await Location.startLocationUpdatesAsync(LOCATION_TRACKING, {
      accuracy: Location.Accuracy.Highest,
      timeInterval: 1000,
      distanceInterval: 1,
    });
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TRACKING);
    setLocationStarted(hasStarted);
    console.log("tracking started?", hasStarted);
  };
  React.useEffect(() => {
    const config = async () => {
      let resf = await Location.requestForegroundPermissionsAsync();
      if (resf.status != "granted") console.log("Permission to access location in foreground was denied");
      let resb = await Location.requestBackgroundPermissionsAsync();
      if (resb.status !== "granted") {
        console.log("Permission to access location in background was denied");
      } else {
        console.log("Permission to access location granted");
      }
    };
    config();
  }, []);
  const startLocation = () => {
    startLocationTracking();
  };
  const stopLocation = () => {
    setLocationStarted(false);
    TaskManager.isTaskRegisteredAsync(LOCATION_TRACKING).then((tracking) => {
      if (tracking) {
        Location.stopLocationUpdatesAsync(LOCATION_TRACKING);
      }
      console.log("tracking stopped");
    });
  };
  return (
    <View>
      {locationStarted ? (
        <TouchableOpacity onPress={stopLocation}>
          <Text style={styles.btnText}>Stop Tracking</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={startLocation}>
          <Text style={styles.btnText}>Start Tracking</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  btnText: {
    fontSize: 20,
    backgroundColor: "green",
    color: "white",
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 5,
    marginTop: 10,
  },
});
TaskManager.defineTask(LOCATION_TRACKING, async ({ data, error }) => {
  if (error) {
    console.log("LOCATION_TRACKING task ERROR:", error);
    return;
  }
  if (data) {
    const { locations } = data;
    let lat = locations[0].coords.latitude;
    let long = locations[0].coords.longitude;
    let timestamp = locations[0].timestamp;
    // console.log(`${new Date(Date.now()).toLocaleString()}: ${lat},${long}`);
    // console.log(data);

    const entry = geohash.encode(lat.toFixed(5), long.toFixed(5)) + "," + base62.encode(timestamp);
    console.log(entry);
  }
});
export default UserLocation;
