import React, { Component } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { connect } from "react-redux";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import A_Button from "../components/A_Button";
import {
  addPlace,
  setShowHiddenPlaces,
  setTrackLocation,
  setRecordLocationPath,
  setTrackLocationLastTime,
  setTrackLocationPath,
  modifyPlace,
} from "../Store/Actions/Actions";
import Place, { Place_Source } from "../Models/Place";
import Common, { AUTHORIZATION_LEVEL, COLORS } from "../Common/Common";

class UserLocationxx extends Component {
  constructor(props) {
    super(props);
    this.state = {
      heartBeat: 0,
      permission: false,
    };
  }
  componentDidMount() {
    console.log("componentDidMount");
    TaskManager.defineTask(this.LOCATION_TRACKING, async ({ data, error }) => {
      if (error) {
        console.log("LOCATION_TRACKING task ERROR:", error);
        return;
      }
      if (data) {
        const { locations } = data;
        const loc = locations[0];
        let lat = loc.coords.latitude;
        let long = loc.coords.longitude;
        let timestamp = loc.timestamp;
        console.log(`${new Date(Date.now()).toLocaleString()}: ${lat},${long}`);
        const num_gps = this.state.heartBeat + 1;
        this.setState({ heartBeat: num_gps });
        // console.log(data);
        //console.log(entry);

        const lastTime = this.props.TrackLocationLastTime;
        let elapsedMseconds = 0;
        if (lastTime.timestamp === 0) elapsedTimeHash = this.base62.encode(loc.timestamp);
        else {
          elapsedMseconds = loc.timestamp - lastTime.timestamp;
          elapsedTimeHash = this.base62.encode(Math.round(elapsedMseconds / 1000));
        }
        const geohashLoc = this.geohash.encode(lat.toFixed(5), long.toFixed(5));
        console.log("geohashLoc", geohashLoc, loc.timestamp, lastTime, elapsedMseconds);
        if (
          geohashLoc !== lastTime.geohashLoc &&
          (elapsedMseconds > 1000 || lastTime.timestamp === 0) &&
          this.props.TrackLocationPath.length < 500000
        ) {
          const path = `${this.props.TrackLocationPath};${geohashLoc},${elapsedTimeHash}`;
          this.props.onSetTrackLocationLastTime({ timestamp: loc.timestamp, geohashLoc: geohashLoc });
          this.props.onSetTrackLocationPath(path);
          console.log("TrackLocationPath", path);
        }
      }
    });
    this.config();
  }

  LOCATION_TRACKING = "location-tracking";

  base62 = require("base62/lib/ascii");
  geohash = require("ngeohash");

  config = async () => {
    let resf = await Location.requestForegroundPermissionsAsync();
    if (resf.status != "granted") console.log("Permission to access location in foreground was denied");
    let resb = await Location.requestBackgroundPermissionsAsync();
    if (resb.status !== "granted") {
      console.log("Permission to access location in background was denied");
      this.setState({ permission: false });
    } else {
      console.log("Permission to access location granted");
      this.setState({ permission: true });
    }
  };

  startLocationTracking = async () => {
    this.props.onSetTrackLocationLastTime({ timestamp: 0, geohashLoc: ";" });
    this.props.onSetTrackLocationPath("");
    console.log("start tracking...");
    await Location.startLocationUpdatesAsync(this.LOCATION_TRACKING, {
      accuracy: Location.Accuracy.Highest,
      timeInterval: 1000,
      distanceInterval: 1,
    });
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(this.LOCATION_TRACKING);
    this.props.onSetRecordLocationPath(hasStarted);
    console.log("tracking started?", hasStarted);
  };

  startRecording = () => {
    this.startLocationTracking();
  };

  cancelRecording = () => {
    this.props.onSetRecordLocationPath(false);
    TaskManager.isTaskRegisteredAsync(this.LOCATION_TRACKING).then((tracking) => {
      if (tracking) {
        Location.stopLocationUpdatesAsync(this.LOCATION_TRACKING);
      }
      console.log("tracking stopped");
    });
  };

  saveRecording = () => {
    this.props.onSetRecordLocationPath(false);
    TaskManager.isTaskRegisteredAsync(this.LOCATION_TRACKING).then((tracking) => {
      if (tracking) {
        Location.stopLocationUpdatesAsync(this.LOCATION_TRACKING);
      }
      console.log("tracking stopped");
    });
    this.saveRecordedPath();
    this.props.navigation.goBack();
  };

  saveRecordedPath = () => {
    this.props.onSetRecordLocationPath(false);
    this.props.onSetTrackLocationLastTime({ timestamp: 0, geohashLoc: ";" });
    if (this.props.TrackLocationPath.length === 0) return;
    if (this.props.TrackLocationPath.length + JSON.stringify(this.props.Guide).length > 900000) {
      Alert.alert("Guide + path exceed guide size limit");
      return;
    }
    let place = this.addPlaceToMap({
      Name: "New Path",
      Info: "",
      Photo: "",
      Photo_m: "",
      Lat: 0,
      Longi: 0,
      poi_img: "0",
      Points: this.props.TrackLocationPath,
      PType: "PolyLine",
    });
    this.props.onSetTrackLocationPath("");
  };

  addPlaceToMap = (info) => {
    let new_place = new Place(this.props.Guide.places);
    if (info === null || typeof info === "undefined") {
      new_place.Name = "New";
      new_place.Lat = this._mapCoordinate.latitude;
      new_place.Longi = this._mapCoordinate.longitude;
    } else {
      new_place.Name = info.Name;
      new_place.Info = info.Info;
      new_place.Photo = info.Photo;
      new_place.Photo_m = info.Photo_m;
      new_place.Lat = info.Lat;
      new_place.Longi = info.Longi;
      new_place.poi_img = info.poi_img;
      new_place.Points = info.Points;
      new_place.PType = info.PType;
    }
    //console.log(new_place);
    this.props.onAddPlace(new_place);
  };

  render() {
    return (
      <View margin={10} padding={10}>
        <Text>
          This will track user location and time. You can then save it as a Path, and view the Path on a map. Multiple
          Paths are allowed. Note: Long Paths can use up a lot of memory.
        </Text>
        {!this.props.RecordLocationPath ? (
          <View>
            <A_Button method={this.startRecording} text="Start Recording" color={COLORS.BLUE}></A_Button>
            <Text>{`Permission: ${this.state.permission ? "" : "not"} granted`}</Text>
          </View>
        ) : (
          <View>
            <A_Button method={this.saveRecording} text="Save Recording" color={COLORS.GREEN}></A_Button>
            <Text>{`Path bytes: ${this.props.TrackLocationPath.length}`}</Text>
            <Text>{`GPS events: ${this.state.heartBeat}`}</Text>
            <Text>{`Permission: ${this.state.permission ? "" : "not"} granted`}</Text>
            <A_Button method={this.cancelRecording} text="Cancel" color={COLORS.RED}></A_Button>
          </View>
        )}
      </View>
    );
  }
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
function mapStateToProps(state) {
  return {
    CategoriesToDisplay: state.theGuideReducer.CategoriesToDisplay,
    GroupsToDisplay: state.theGuideReducer.GroupsToDisplay,
    guide_id: state.theGuideReducer.guide_id,
    user_info: state.theGuideReducer.user_info,
    Guide: state.theGuideReducer.Guide,
    TrackLocation: state.theGuideReducer.TrackLocation,
    TrackLocationStartTime: state.theGuideReducer.TrackLocationStartTime,
    TrackLocationPath: state.theGuideReducer.TrackLocationPath,
    TrackLocationLastTime: state.theGuideReducer.TrackLocationLastTime,
    RecordLocationPath: state.theGuideReducer.RecordLocationPath,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onAddPlace: (place) => dispatch(addPlace(place)),
    onModifyPlace: (place) => dispatch(modifyPlace(place)),
    onGetCategoriesToDisplay: (guide_id) => dispatch(getCategoriesToDisplay(guide_id)),
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onSetTrackLocation: (value) => dispatch(setTrackLocation(value)),
    onSetRecordLocationPath: (value) => dispatch(setRecordLocationPath(value)),
    onSetTrackLocationPath: (value) => dispatch(setTrackLocationPath(value)),
    onSetTrackLocationLastTime: (value) => dispatch(setTrackLocationLastTime(value)),
    onAddPlace: (place) => dispatch(addPlace(place)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(UserLocationxx);
