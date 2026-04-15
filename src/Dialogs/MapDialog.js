import { Component } from "react";
import {
  Image,
  StyleSheet,
  View,
  Alert,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { setMapSearchRegion } from "../Store/Actions/Actions";
//import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";
import { MenuItem, Menu } from "react-native-material-menu";
import MapView, {
  Marker,
  Callout,
  Polyline,
  Polygon,
  PROVIDER_GOOGLE,
} from "react-native-maps";
import { Place_Source } from "../Models/Place";
import { COLORS } from "../Common/Common";

class MapDialog extends Component {
  constructor(props) {
    super(props);
    const type = this.props.route?.params?.type || "Icon"; // "Icon", "olyLine", "Polygon", "map_region"
    let lineMode = type == "Icon" ? false : true;
    if (type == "map_region") {
      lineMode = false;
    }
    const initialCoordinate = this.props.route?.params?.initialCoordinate;
    const initialPoints = this.props.route?.params?.initialPoints;
    let markers = [];
    let polyline = [];
    //console.log("MapDialog1");
    if (type != "Icon") {
      if (initialPoints != null) {
        const points = initialPoints.split(":");
        let key = 1;
        for (let i = 0; i < points.length; i++) {
          const coords = points[i].split(",");
          let marker = {
            title: "New place",
            coordinate: {
              longitude: parseFloat(coords[0]),
              latitude: parseFloat(coords[1]),
            },
            key: key.toString(),
          };
          polyline.push(marker.coordinate);
          markers.push(marker);
          key += 1;
        }
      }
    } else {
      let marker = {
        title: "New place",
        coordinate: { longitude: 0, latitude: 0 },
        key: "1",
      };
      if (initialCoordinate != null) marker.coordinate = initialCoordinate;
      else marker.coordinate = this.props.Guide.attributes.base_location;
      //console.log(marker);
      markers.push(marker);
    }

    //console.log("MapDialog2");
    this.state = {
      markers: markers,
      lineMode: lineMode,
      polyline: polyline,
      type: type,
      mapType: "standard",
      showPlaces: false,
      showPaths: false,
      showAreas: false,
      MapRegionSelected: this.props.MapSearchRegion,
    };
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Location",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View flexDirection="row" alignItems="center">
          <TouchableOpacity
            onPress={() => {
              this.okPressed(this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              this.showHidePressed(this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <FontAwesome name="filter" size={30} color={COLORS.BLUE} />
            </View>
          </TouchableOpacity>
        </View>
      ),
    });
    //const initialCoordinate = this.props.route?.params("initialCoordinate", null);
    //(this.props.MapSearchRegion);
    // if (
    //   this.props.MapSearchRegion.latitude == 0 &&
    //   this.props.MapSearchRegion.latitude == 0 &&
    //   this.props.MapSearchRegion.latitudeDelta == 1 &&
    //   this.props.MapSearchRegion.latitudeDelta == 1
    // )
    //   this.props.onSetMapSearchRegion({
    //     latitude: this.props.Guide.attributes.base_location.latitude,
    //     latitudeDelta: 0.11,
    //     longitude: this.props.Guide.attributes.base_location.longitude,
    //     longitudeDelta: 0.071,
    //   });
  }

  mapRef = null;
  _marker = null;
  setMenuRef = (ref) => {
    this._placeMenu = ref;
  };

  mapPressed = (event) => {
    //console.log("mapPressed", event.nativeEvent.coordinate);
    if (this.state.type == "map_region") return;
    if (this.state.lineMode == false) {
      let marker = {
        title: "New place",
        coordinate: event.nativeEvent.coordinate,
        key: "1",
      };
      this.setState({ markers: [marker] });
    } else {
      let _markers = this.state.markers;
      let marker = {
        title: "New place",
        coordinate: event.nativeEvent.coordinate,
        key: _markers.length + 1,
      };
      _markers.push(marker);
      let _polyline = [];
      for (let i = 0; i < _markers.length; i++) {
        _polyline.push(_markers[i].coordinate);
      }
      //console.log("mapRef", this.mapRef);
      this.setState({ markers: _markers, polyline: _polyline });
    }
  };

  okPressed = (_this) => {
    const updateCoordinate = _this.props.route?.params?.updateCoordinate;
    if (updateCoordinate == null) {
      //console.log("updateCoordinate is null");
      return;
    }
    if (_this.state.type == "map_region") {
      _this.getMapBoundaries(updateCoordinate);
      _this.props.navigation.goBack();
      return;
    }

    if (_this.state.markers == []) {
      Alert.alert("Must select a location by clicking on map");
      return;
    }
    if (_this.state.lineMode == false) {
      updateCoordinate(_this.state.markers[0].coordinate, null);
    } else {
      let _markers = _this.state.markers;
      let points = "";
      for (let i = 0; i < _markers.length; i++) {
        if (points != "") points += ":";
        points +=
          _markers[i].coordinate.longitude.toFixed(6) +
          "," +
          _markers[i].coordinate.latitude.toFixed(6);
      }
      //console.log(points);
      updateCoordinate(null, points);
    }
    _this.props.navigation.goBack();
  };

  getMapBoundaries = async (updateCoordinate) => {
    const MapBoundaries = await this.mapRef.getMapBoundaries();
    //const region = await this.mapRef.getMapRegion();
    let region =
      this.props.Guide.places.getMapRegionFromBoundary(MapBoundaries);
    //console.log("getMapBoundaries", region);
    this.props.onSetMapSearchRegion(region);
    updateCoordinate(MapBoundaries);
  };

  dragEnd = (e, marker) => {
    const _markers = this.state.markers;
    for (let i = 0; i < _markers.length; i++) {
      if (_markers[i].key == marker.key) {
        _markers[i].coordinate = e.nativeEvent.coordinate;
      }
    }
    let _polyline = [];
    for (let i = 0; i < _markers.length; i++) {
      _polyline.push(_markers[i].coordinate);
    }
    //console.log("mapRef", this.mapRef);
    this.setState({ markers: _markers, polyline: _polyline });
    //console.log(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude);
    //console.log("marker", marker);
  };

  linePlaceSelection = (value) => {
    if (value == "Place")
      this.setState({ lineMode: false, polyline: [], markers: [] });
    else this.setState({ lineMode: true, polyline: [], markers: [] });
  };

  onRegionChangeComplete = async () => {
    const MapBoundaries = await this.mapRef.getMapBoundaries();
    let region =
      this.props.Guide.places.getMapRegionFromBoundary(MapBoundaries);
    this.props.onSetMapSearchRegion(region);
    //console.log("onRegionChangeComplete", region);
    this.setState({ MapBoundaries: MapBoundaries });
  };

  getMapStyle = () => {
    return {
      width: Dimensions.get("window").width,
      height: Dimensions.get("window").height,
    };
  };

  _mapMenu = null;
  setMapMenuRef = (ref) => {
    this._mapMenu = ref;
  };

  showHidePressed = (_this) => {
    _this._mapMenu.show();
  };

  showHidePlaces = () => {
    this._mapMenu.hide();
    this.setState({ showPlaces: !this.state.showPlaces });
  };

  showHidePaths = () => {
    this._mapMenu.hide();
    this.setState({ showPaths: !this.state.showPaths });
  };

  showHideAreas = () => {
    this._mapMenu.hide();
    this.setState({ showAreas: !this.state.showAreas });
  };

  isSearchResult = (source) => {
    if (source != null)
      return (
        source == Place_Source.OPENTRIPMAP ||
        source == Place_Source.GOOGLEPLACES ||
        source == Place_Source.FLICKR ||
        source == Place_Source.WIKIPEDIA ||
        source == Place_Source.ATTRACTION
      );
    if (this._place == null) return false;
    return (
      this._place.Source == Place_Source.OPENTRIPMAP ||
      this._place.Source == Place_Source.GOOGLEPLACES ||
      this._place.Source == Place_Source.FLICKR ||
      this._place.Source == Place_Source.WIKIPEDIA ||
      this._place.Source == Place_Source.ATTRACTION
    );
  };

  fitMarkers = () => {
    if (this.mapRef == null) return;
    const DEFAULT_PADDING = { top: 80, right: 50, bottom: 230, left: 50 };
    this.mapRef.fitToCoordinates(this.state.markers, {
      edgePadding: DEFAULT_PADDING,
      animated: false,
    });
  };

  render() {
    //console.log("render", this.props.MapSearchRegion);
    // var radio_props = [
    //   [
    //     { label: "Place", value: "Place" },
    //     { label: "Path", value: "Path" },
    //   ],
    // ];
    //console.log("XXXXXXXXX1");
    let placesToDisplay = this.props.MarkersToDisplay;
    if (this.state.Places != null) placesToDisplay = this.state.Places;
    let placesWithoutPaths = placesToDisplay.filter(
      (place) => place.PType == "Icon"
    );
    //console.log("placesToDisplay.length", placesToDisplay.length);
    let MapRegion = this.props.MapSearchRegion;
    if (this.props.MapSearchRegion.latitude != 0)
      MapRegion = this.props.MapSearchRegion;
    else if (this.props.Guide != null && placesToDisplay.length != 0)
      MapRegion = this.props.Guide.places.getMapRegion(
        placesToDisplay,
        null,
        null
      );
    else {
      MapRegion = {
        latitude: this.props.Guide.attributes.base_location.latitude,
        longitude: this.props.Guide.attributes.base_location.longitude,
        latitudeDelta: 0.4,
        longitudeDelta: 0.4,
      };
    }
    //console.log("XXXXXXXXX2");

    //console.log(this.state.type, MapRegion);
    return (
      <View style={{ height: "100%", width: "100%" }}>
        <View>
          <Menu ref={this.setMapMenuRef} button={<Text></Text>}>
            <MenuItem onPress={this.showHidePlaces}>
              {this.state.showPlaces ? (
                <Ionicons name="checkmark-circle-outline" size={20} />
              ) : null}
              <Text style={styles.menu}>Show places</Text>
            </MenuItem>
            <MenuItem onPress={this.showHidePaths}>
              {this.state.showPaths ? (
                <Ionicons name="checkmark-circle-outline" size={20} />
              ) : null}
              <Text style={styles.menu}>Show paths</Text>
            </MenuItem>
            <MenuItem onPress={this.showHideAreas}>
              {this.state.showAreas ? (
                <Ionicons name="checkmark-circle-outline" size={20} />
              ) : null}
              <Text style={styles.menu}>Show Areas</Text>
            </MenuItem>
          </Menu>
        </View>
        <MapView
          provider={PROVIDER_GOOGLE}
          // style={styles.mapStyle}
          style={this.getMapStyle()}
          mapType={this.state.mapType}
          ref={(ref) => {
            this.mapRef = ref;
          }}
          moveOnMarkerPress={false}
          initialRegion={MapRegion} //{this.props.MapRegion}
          onRegionChangeComplete={this.onRegionChangeComplete}
          //onPoiClick={this.onPoiClick}
          onPress={this.mapPressed}
          //onMapReady={this.fitMarkers}
          // onLayout={() =>
          //   this.mapRef.fitToCoordinates(>placesToDisplay, {
          //     edgePadding: { top: 50, right: 10, bottom: 10, left: 10 },
          //     animated: false,
          //   })
          // }
        >
          {/* onLayout={this.mapRef.fitToElements(true)} */}
          {placesWithoutPaths.map((marker, index) =>
            this.state.showPlaces ? (
              <Marker
                coordinate={{
                  latitude: parseFloat(marker.Lat),
                  longitude: parseFloat(marker.Longi),
                }}
                title={marker.Name}
                key={index} //{marker.ID}
                //onPress={(event) => this.handleMarkerPress(marker)}
                // ref={this.markerRef}
              >
                {this.props.displayCallout ? (
                  <View>
                    <View
                      width={150}
                      backgroundColor={"#fff"}
                      justifyContent={"center"}
                      alignItems={"center"}
                    >
                      <Text
                        style={styles.callout_name}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {marker.Name}
                      </Text>
                    </View>
                    <View justifyContent={"center"} alignItems={"center"}>
                      {this.isSearchResult(marker.Source) ? (
                        <Image
                          style={styles.image}
                          source={require("../assets/icons/color_light_green.png")}
                        ></Image>
                      ) : (
                        <Image
                          style={styles.image}
                          source={require("../assets/images/poi.png")}
                        ></Image>
                      )}
                    </View>
                  </View>
                ) : (
                  <View
                    width={150}
                    justifyContent={"center"}
                    alignItems={"center"}
                  >
                    {this.isSearchResult(marker.Source) ? (
                      <Image
                        style={styles.image}
                        source={require("../assets/icons/search.png")}
                      ></Image>
                    ) : (
                      <Image
                        style={styles.image}
                        source={require("../assets/images/poi.png")}
                      ></Image>
                    )}
                  </View>
                )}
                <Callout
                //onPress={() => this.handleCalloutPress()}
                >
                  <View>
                    <View>
                      <Text>
                        {this.props.displayCallout ? "Menu" : marker.Name}
                      </Text>
                    </View>
                  </View>
                </Callout>
              </Marker>
            ) : null
          )}
          {this.props.polylines.map((polyline, index) =>
            polyline.place.PType == "PolyLine" && this.state.showPaths ? (
              <Polyline
                tappable={true}
                key={index}
                //onPress={(event) => this.handlepolylinePress(polyline)}
                coordinates={polyline.coordinates}
                strokeColor="#f00"
                lineDashPattern={[50, 10]}
                strokeWidth={5}
              />
            ) : this.state.showAreas && polyline.place.PType == "Polygon" ? (
              <Polygon
                tappable={true}
                key={index}
                //onPress={(event) => this.handlepolylinePress(polyline)}
                coordinates={polyline.coordinates}
                strokeColor="#f00"
                strokeWidth={2}
                fillColor={"rgba(0, 0, 255, 0.1)"}
              />
            ) : null
          )}
          {this.state.markers.map((marker) => (
            <Marker
              coordinate={marker.coordinate}
              title={marker.name}
              key={marker.key}
              draggable
              onDragEnd={(e) => this.dragEnd(e, marker)}
              onDrag={(e) => this.dragEnd(e, marker)}
            >
              <View>
                <View justifyContent={"center"} alignItems={"center"}>
                  <Image
                    style={styles.image}
                    source={require("../assets/icons/color_light_green.png")}
                  ></Image>
                </View>
              </View>
            </Marker>
          ))}
          {this.state.type == "PolyLine" && this.state.polyline.length > 0 ? (
            <Polyline
              coordinates={this.state.polyline}
              strokeColor="#0f0"
              lineDashPattern={[50, 10]}
              strokeWidth={5}
            />
          ) : null}

          {this.state.type == "Polygon" && this.state.polyline.length > 0 ? (
            <Polygon
              coordinates={this.state.polyline}
              strokeColor="#0f0"
              strokeWidth={2}
              fillColor={"rgba(0, 0, 255, 0.1)"}
            />
          ) : null}
        </MapView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#e5e5e5", //"#3498db",
    justifyContent: "center",
  },
  mapStyle: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  },
  logoContainer: {
    alignItems: "center",
    flexGrow: 1,
    justifyContent: "center",
  },
  logo: {
    width: 100,
    height: 100,
  },
  title: {
    color: "#000", //"#FFF",
    marginTop: 50,
    width: 190,
    textAlign: "right",
    opacity: 0.9,
  },
  inputViews: {
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 20,
    width: 110,
  },
  input: {
    minWidth: 200,
    fontSize: 20,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  callout_name: {
    flex: 1,
    fontSize: 12,
    textAlign: "left",
  },
  info: {
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 5,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  formContainer: {
    padding: 0,
  },
  buttonContainer: {
    backgroundColor: "#2980b9",
    paddingVertical: 15,
    marginBottom: 20,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
  headerBar: {
    height: 75,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#3498db",
  },
  container: {
    flex: 1,
    paddingTop: 30,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  headerBgLeft: {
    flex: 5,
    flexDirection: "column",
    justifyContent: "flex-start",
    backgroundColor: "#3498db",
    height: 50,
  },
  headerBgRight: {
    flex: 5,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: "#3498db",
    alignItems: "center",
    height: 50,
  },
  headerText: {
    fontSize: 20,
    textAlign: "center",
    margin: 10,
    fontWeight: "bold",
  },
  iconText: {
    fontSize: 10,
    textAlign: "center",
  },
  itemPercent: {
    fontSize: 18,
    height: 45,
    color: "#16a085",
  },
  item: {
    fontWeight: "bold",
    fontSize: 20,
    height: 25,
  },
  editIcons: {
    padding: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formContainer: {
    flex: 1,
    padding: 10,
    width: 120,
  },
  buttonModContainer: {
    backgroundColor: "#2980b9",
    padding: 15,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
function mapStateToProps(state) {
  return {
    MapToDisplay: state.theGuideReducer.MapToDisplay,
    MapRegion: state.theGuideReducer.MapRegion,
    activityIndicator: state.theGuideReducer.activityIndicator,
    MarkersToDisplay: state.theGuideReducer.MarkersToDisplay,
    polylines: state.theGuideReducer.polylines,
    Guide: state.theGuideReducer.Guide,
    MapSearchRegion: state.theGuideReducer.MapSearchRegion,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetMapSearchRegion: (region) => dispatch(setMapSearchRegion(region)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(MapDialog);
