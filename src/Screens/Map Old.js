import { Component } from "react";
import {
  Image,
  Platform,
  StyleSheet,
  View,
  Alert,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  TextInput,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "native-base";
import { connect } from "react-redux";
import { Ionicons, FontAwesome, MaterialIcons } from "@expo/vector-icons";
import {
  showPlaceInMap,
  togglePlaceAsFavorite,
  togglePlaceAsVisited,
  getPlacesToDisplay,
  deletePlace,
  setSortBy,
  setSearchText,
  toggleFavoritesFilter,
  toggleVisitedFilter,
  toggleNotVisitedFilter,
  setCurrentLocation,
  clearAllFilters,
  getChooseDatesList,
  getChoosePlacesList,
  setPlacesFilter,
  setGroupsFilter,
  setGroupsHide,
  setCategoriesFilter,
  setDatesFilter,
  getScheduleToDisplay,
  getDocumentToDisplay,
  getMapToDisplay,
  showCallout,
  searchOpenTripMapPlacesBB,
  setOpenTripMapPlacesBB,
  setPlacesSearchMode,
  addSearchResultToGuide,
  setActivityIndicator,
  setSearchResultsFilter,
  addPlace,
  setShowHiddenPlaces,
  setTrackLocation,
  setShowLocation,
  toggleMustSeeFilter,
  setSchedulesFilter,
  getScheduleNames,
  setDistanceFilter,
  setCenterPlace,
  setPlaceTypeFilter,
  setDirectionsFromLocation,
} from "../Store/Actions/Actions";
import MapView, {
  Marker,
  Callout,
  Polyline,
  Polygon,
  PROVIDER_GOOGLE,
} from "react-native-maps";
import { otm_categories } from "../Data/OTMCategories";
import Prompt from "react-native-prompt-crossplatform";
import Place, { Place_Source } from "../Models/Place";
import Places from "../Models/Places";
import GooglePlaces from "../Models/GooglePlaces";
import * as Location from "expo-location";
import Common, { DISTANCES, COLORS } from "../Common/Common";
import BottomNavigation from "../components/BottomNavigation";
// import PlaceMenu from "../components/PlaceMenu";
import FilterMenu from "../components/FilterMenu";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import ModalMenu from "../components/ModalMenu";
import PropTypes from "prop-types";

class Map extends Component {
  constructor(props) {
    super(props);
    //let place = this.props.route?.params?.place
    let places = this.props.route?.params?.places;
    if (places != null) {
      //console.log("places != null");
      setTimeout(() => this.centerMapToPlaces(places), 1000);
    } //else console.log("places === null");
    this.state = {
      placeVisited: false,
      placeFavorite: false,
      OrientationStatus: "",
      Height_Layout: "",
      Width_Layout: "",
      //Place: place,
      Places: places,
      mapType: "standard",
      activityIndicator: false,
      searchText: "",
      searchTextValue: "",
      visiblePrompt: false,
      MapBoundaries: {},
      placeProvider: null,
      POI: null,
      focusedLocation: {
        latitude: 36.14319077106534,
        longitude: -86.76708101838142,
        latitudeDelta: 0.00522,
        longitudeDelta:
          (Dimensions.get("window").width / Dimensions.get("window").height) *
          0.00522,
      },
      visibleSearch: false,
      visiblePlaceMenu: false,
      visibleFilterMenu: false,
      visibleModalMenu: false,
      ModalMenuList: [],
      ModalMenuHeading: null,
      ModalMenuImage: null,
      ModalMenuPlace: null,
      TrackedLocation: null,
      CenterOfMap: { latitude: 0, longitude: 0 },
      FromLocation: null,
      WaypointLocations: [],
      ToLocation: null,
      tracksViewChanges: true,
      centeredFlag: false,
    };
  }

  componentDidMount() {
    this.DetectOrientation();
    this._firstTime = true;
    this.load();
    this.props.navigation.addListener("willFocus", this.load);
  }

  // componentWillUpdate(nextProps) {
  //   console.log("componentWillUpdate");
  //   this.setState(() => ({
  //     centeredFlag: false,
  //   }));
  // }

  // componentDidUpdate() {
  //   console.log("componentDidUpdate");
  //   if (!this.state.centeredFlag) {
  //     let places = this.props.route?.params?.places
  //     if (places != null) {
  //       console.log("places != null");
  //       setTimeout(() => this.centerMapToPlaces(places), 1000);
  //     } else console.log("places === null");
  //     this.setState(() => ({
  //       centeredFlag: true,
  //     }));
  //   }
  // }

  // componentWillReceiveProps(nextProps) {
  //   console.log("componentWillReceiveProps");
  //   if (!isEqual(this.props, nextProps)) {
  //     this.setState(() => ({
  //       tracksViewChanges: true,
  //     }));
  //   }
  // }
  // componentWillUpdate(nextProps) {
  //   console.log("componentWillUpdate");
  //   if (!this.state.tracksViewChanges) {
  //     this.setState(() => ({
  //       tracksViewChanges: true,
  //     }));
  //   }
  // }
  // componentDidUpdate() {
  //   console.log("componentDidUpdate");
  //   setTimeout(() => {
  //     if (this.state.tracksViewChanges) this.setState({ tracksViewChanges: false });
  //   }, 2000);
  // }

  load = () => {
    this.props.ongetChooseDatesList();
    this.props.onGetScheduleNames();
    this.setState({ searchTextValue: this.props.SearchText });
    this.props.onGetMapToDisplay(this.props.guide_id);
  };

  DetectOrientation() {
    if (this.state.Width_Layout > this.state.Height_Layout) {
      this.setState({
        OrientationStatus: "Landscape Mode",
      });
    } else {
      this.setState({
        OrientationStatus: "Portrait Mode",
      });
    }
  }

  getMapStyle = () => {
    return {
      width: Dimensions.get("window").width,
      height:
        Dimensions.get("window").height - (Platform.OS === "ios" ? 15 : 0),
    };
  };

  mapRef = null;
  _place = null;
  _marker = null;
  markerRef = null;

  showFilterMenu = () => {
    // this.setState({ visibleFilterMenu: true });
    this.createFilterMenu();
  };

  toggleMenu = () => {
    this.setState({ visiblePlaceMenu: false });
    //console.log("toggleMenu", this.state.visiblePlaceMenu);
  };

  toggleFilterMenu = () => {
    this.setState({ visibleFilterMenu: false });
  };

  handleMarkerPress(marker) {
    //console.log("handleMarkerPress");
    this._place = marker;
    //console.log(this._place);
    this.setState({
      placeVisited: this._place.Visited,
      placeFavorite: this._place.Favorite,
    });
    //this.createPlaceMenu();
  }

  handleCalloutPress(item) {
    //console.log("handleCalloutPress", item);
    this.setState({
      placeVisited: this._place.Visited,
      placeFavorite: this._place.Favorite,
    });
    //this.setState({ visiblePlaceMenu: true });
    this.createPlaceMenu();
    return;
  }

  handlepolylinePress = (polyline) => {
    this._place = polyline.place;
    this.createPlaceMenu();
  };

  showPlaceInMap = (item) => {
    //this.centerMapTo(parseFloat(this._place.Lat), parseFloat(this._place.Longi));
    this.props.onSetShowHiddenPlaces([this._place]);
    this.centerMapToPlaces([this._place]);
  };

  centerMapToPlaces = (places) => {
    //console.log("centerMapToPlaces");
    if (places.length === 1) {
      //console.log("centerMapToPlaces2");
      this.centerMapTo(places[0].Lat, places[0].Longi);
      return;
    }
    if (this.mapRef == null) return;
    let mapCorners = this.props.Guide.places.getMapCorners(
      places,
      null,
      null,
      null,
      true
    );
    const DEFAULT_PADDING = { top: 100, right: 50, bottom: 100, left: 50 };
    this.mapRef.fitToCoordinates(mapCorners, {
      edgePadding: DEFAULT_PADDING,
      animated: false,
    });
  };

  centerMapTo = (lat, lon) => {
    if (this.mapRef == null) return;
    let place = new Place(this.props.Guide.places);
    place.Lat = lat;
    place.Longi = lon;
    let mapCorners = this.props.Guide.places.getMapCorners(
      [place],
      null,
      null,
      null,
      true
    );
    const DEFAULT_PADDING = { top: 100, right: 50, bottom: 100, left: 50 };
    this.mapRef.fitToCoordinates(mapCorners, {
      edgePadding: DEFAULT_PADDING,
      animated: false,
    });
  };

  centerMapToOld = (lat, lon) => {
    if (this.mapRef == null) return;
    let camera = this.mapRef.getCamera();
    const temp_cordinate = { latitude: lat, longitude: lon };
    this.mapRef.animateCamera(
      {
        center: temp_cordinate,
        pitch: camera.pitch,
        heading: camera.heading,
        altitude: camera.altitude,
        zoom: camera.zoom,
      },
      1000
    );
    // console.log("centerMapTo", {
    //   center: temp_cordinate,
    //   pitch: camera.pitch,
    //   heading: camera.heading,
    //   altitude: camera.altitude,
    //   zoom: camera.zoom,
    // });
    setTimeout(() => {
      this.onRegionChangeComplete();
    }, 200);
  };

  getCenterOfMap = () => {
    if (typeof this.state.MapBoundaries.northEast === "undefined")
      return { latitude: 0, longitude: 0 };
    let deltaLat =
      Math.abs(
        Math.min(
          0.25,
          this.state.MapBoundaries.northEast.latitude -
            this.state.MapBoundaries.southWest.latitude
        )
      ) / 2;
    let deltaLon =
      Math.abs(
        Math.min(
          0.18,
          this.state.MapBoundaries.northEast.longitude -
            this.state.MapBoundaries.southWest.longitude
        )
      ) / 2;

    if (deltaLat > deltaLon) deltaLat = deltaLon;
    if (deltaLon > deltaLat) deltaLon = deltaLat;
    let centerLat =
      (this.state.MapBoundaries.southWest.latitude +
        this.state.MapBoundaries.northEast.latitude) /
      2;
    let centerLon =
      (this.state.MapBoundaries.southWest.longitude +
        this.state.MapBoundaries.northEast.longitude) /
      2;
    return { latitude: centerLat, longitude: centerLon };
  };

  // getCenterOfMapxx = () => {
  //   if (this.mapRef == null) return { latitude: 0, longitude: 0 };
  //   let camera = this.mapRef.getCamera();
  //console.log("camera", camera);
  //   return camera.center;
  // };

  getCenterLatLongiOfMap = () => {
    const center = this.getCenterOfMap();
    return { Lat: center.latitude, Longi: center.longitude };
    //if (this.props.TrackLocation) return this.props.CurrentLocation.latitude;
  };

  getCenterLatOfMap = () => {
    const center = this.getCenterOfMap();
    return center.latitude;
    //if (this.props.TrackLocation) return this.props.CurrentLocation.latitude;
  };

  getCenterLonOfMap = () => {
    const center = this.getCenterOfMap();
    return center.longitude;
    //if (this.props.TrackLocation) return this.props.CurrentLocation.longitude;
  };

  editPlace = () => {
    this.props.navigation.navigate("PlaceEdit", {
      place: this._place,
      mode: "UPDATE",
    });
  };

  showBirdsEyeView = () => {
    this.props.navigation.navigate("BirdsEyeView", { place: this._place });
  };
  showPlaceAttributes = () => {
    if (this._place == null) {
      //console.log("this._place == null");
      return;
    }
    this.props.navigation.navigate("PlaceDetails", { place: this._place });
  };

  showPlaceInfo = () => {
    if (this._place == null) {
      //console.log("this._place == null");
      return;
    }
    const html = this._place.Info;
    this.props.navigation.navigate("HTMLViewer", {
      html: html,
      place: this._place,
      title: "Place Info",
    });
  };

  displayMoreInfo = () => {
    if (this._place == null) return false;
    if (this._place.getFirstHLink() == "") return false;
    else return true;
  };

  showPlaceMoreInfo = (place) => {
    if (place == null) place = this._place;
    let link = place.getFirstHLink();
    //console.log("link", link);
    if (link != "") {
      if (link.includes("place_id=")) {
        const parts = link.split("=");
        //console.log("parts", parts);
        GooglePlaces.getMoreDetails(this.getMoreDetailsCallback, parts[1]);
        return;
      }
      this.props.navigation.navigate("StreetView", {
        place: null,
        mode: "url",
        url_string: link,
        title: "Place Info",
      });
    } else {
      const text = place.Info;
      let html = this._place.createPlaceDetailsHTML(
        text,
        null,
        this.props.Guide,
        this._place.scheduledDates
      );
      this.props.navigation.navigate("HTMLViewer", {
        html: html,
        place: this._place,
        title: "Place Info",
      });
    }
    return false;
  };

  getMoreDetailsCallback = (place_id, details) => {
    if (details === null) return;
    let link = "";
    //console.log("getMoreDetailsCallback", details);
    if (typeof details.url != "undefined") {
      if (details.url.includes(";")) {
        const urls = details.url.split(";");
        link = `${urls[0]}`;
      } else link = `${details.url}`;
    }
    //console.log("getMoreDetailsCallback", link);
    if (link !== "") {
      this.props.navigation.navigate("StreetView", {
        place: null,
        mode: "url",
        url_string: link,
        title: "Place URL",
      });
    }
  };

  deletePlace = () => {
    Alert.alert(
      "Confirmation",
      "Confirm Delete Place?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this.props.onDeletePlace(this._place) },
      ],
      { cancelable: false }
    );
  };

  setCurrentLocation = () => {
    const location = {
      latitude: parseFloat(this._place.Lat),
      longitude: parseFloat(this._place.Longi),
    };
    this.props.onSetCurrentLocation(location);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  updatePlace = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.Guide.places.getPlacesToDisplay(null),
      selectedItems: [],
      callBack: this.selectPlaceCallBack,
      title: "Place",
      selectText: "Select Place",
      mode: "uni",
    });
  };

  selectPlaceCallBack = (Places) => {
    //console.log(Places);
    if (Places.length == 0) return;
    this.props.Guide.places.modifyPlace(this._place, Places[0].value);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  addToPlace = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.Guide.places.getPlacesToDisplay(null),
      selectedItems: [],
      callBack: this.selectAddToPlaceCallBack,
      title: "Place",
      selectText: "Select Place",
      mode: "uni",
    });
  };

  selectAddToPlaceCallBack = (Places) => {
    if (("selectAddToPlaceCallBack", Places.length == 0)) return;
    //console.log(Places[0].value);
    this.props.Guide.places.addToPlace(this._place, Places[0].value);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  updatePhoto = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.Guide.places.getPlacesToDisplay(null),
      selectedItems: [],
      callBack: this.selectUpdatePhotoCallBack,
      title: "Place",
      selectText: "Select Place",
      mode: "uni",
    });
  };

  selectUpdatePhotoCallBack = (Places) => {
    if (("selectAddToPlaceCallBack", Places.length == 0)) return;
    //console.log(Places[0].value);
    this.props.Guide.places.updatePhoto(this._place, Places[0].value);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  showStreetView = () => {
    let action = `http://maps.google.com/maps?q=&layer=c&cbll=${this._place.Lat},${this._place.Longi}&cbp=11,0,0,0,0`;
    Linking.openURL(action);
    //this.props.navigation.navigate("StreetView", { place: this._place, title: "Street View" });
  };

  showGoogleMaps = () => {
    this.props.navigation.navigate("StreetView", {
      place: this._place,
      mode: "map",
      title: "Goggle Maps",
    });
  };

  showWebImages = () => {
    let action = `https://www.google.com/search?tbm=isch&q=${this._place.Name}`;
    Linking.openURL(action);
  };

  showWebVideos = () => {
    let action = `https://www.youtube.com/results?search_query=${this._place.Name}`;
    Linking.openURL(action);
  };

  showWebArticles = () => {
    let action = `http://www.google.com/search?q=${this._place.Name}`;
    Linking.openURL(action);
  };

  _from_loc = null;
  _waypoints = [];

  setToLocationPlace = () => {
    this.setState({
      ToLocation: { Lat: this._place.Lat, Longi: this._place.Longi },
    });
    setTimeout(() => {
      this.showDirections({ Lat: this._place.Lat, Longi: this._place.Longi });
    }, 100);
  };

  setToLocationPOI = () => {
    this.setState({
      ToLocation: {
        Lat: this._poi.coordinate.latitude,
        Longi: this._poi.coordinate.longitude,
      },
    });
    setTimeout(() => {
      this.showDirections({ Lat: this._place.Lat, Longi: this._place.Longi });
    }, 100);
  };

  setToLocationMap = () => {
    this.setState({
      ToLocation: {
        Lat: this._mapCoordinate.latitude,
        Longi: this._mapCoordinate.longitude,
      },
    });
    setTimeout(() => {
      this.showDirections({ Lat: this._place.Lat, Longi: this._place.Longi });
    }, 100);
  };

  showDirections = (to_loc) => {
    if (to_loc === null) {
      Alert.alert("Must specify a 'To' location");
      return;
    }
    let waypoints = "";
    if (this.state.WaypointLocations.length !== 0) {
      waypoints = "&waypoints=";
      for (let i = this.state.WaypointLocations.length - 1; i >= 0; i--) {
        waypoints += waypoints === "&waypoints=" ? "" : "|";
        waypoints += `${this.state.WaypointLocations[i].Lat},${this.state.WaypointLocations[i].Longi}`;
      }
    }
    let action = `https://www.google.com/maps/dir/?api=1&destination=${to_loc.Lat},${to_loc.Longi}${waypoints}`;
    if (this.state.FromLocation !== null)
      action = `https://www.google.com/maps/dir/?api=1&origin=${this.state.FromLocation.Lat},${this.state.FromLocation.Longi}&destination=${to_loc.Lat},${to_loc.Longi}${waypoints}`;

    //console.log(action);
    Linking.openURL(action);
    //this._from_loc = null;
    this.setState({ FromLocation: null });
    this.setState({ ToLocation: null });
    this.setState({ WaypointLocations: [] });
    this.props.onsetDirectionsFromLocation(null);
    this.props.onsetDirectionsToLocation(null);
    this.props.onsetDirectionsWaypointsLocation([]);
    //this._waypoints = [];
  };

  fromDirectionsPlace = () => {
    //this._from_loc = { Lat: this._place.Lat, Longi: this._place.Longi };
    this.setState({
      FromLocation: { Lat: this._place.Lat, Longi: this._place.Longi },
    });
    this.setState({ WaypointLocations: [] });
    this.props.onsetDirectionsFromLocation({
      Lat: this._place.Lat,
      Longi: this._place.Longi,
    });
    //this._waypoints = [];
  };

  fromDirectionsPOI = () => {
    //this._from_loc = { Lat: this._poi.coordinate.latitude, Longi: this._poi.coordinate.longitude };
    this.setState({
      FromLocation: {
        Lat: this._poi.coordinate.latitude,
        Longi: this._poi.coordinate.longitude,
      },
    });
    this.setState({ WaypointLocations: [] });
    this.props.onsetDirectionsFromLocation({
      Lat: this._poi.coordinate.latitude,
      Longi: this._poi.coordinate.longitude,
    });
    //this._waypoints = [];
  };

  fromDirectionsMap = () => {
    //this._from_loc = { Lat: this._mapCoordinate.latitude, Longi: this._mapCoordinate.longitude };
    this.setState({
      FromLocation: {
        Lat: this._mapCoordinate.latitude,
        Longi: this._mapCoordinate.longitude,
      },
    });
    this.setState({ WaypointLocations: [] });
    this.props.onsetDirectionsFromLocation({
      Lat: this._mapCoordinate.latitude,
      Longi: this._mapCoordinate.longitude,
    });
    //this._waypoints = [];
  };

  addWayPointPlace = () => {
    let waypoints = this.state.WaypointLocations;
    waypoints.push({ Lat: this._place.Lat, Longi: this._place.Longi });
    this.setState({ WaypointLocations: waypoints });
  };

  addWayPointPOI = () => {
    let waypoints = this.state.WaypointLocations;
    waypoints.push({
      Lat: this._poi.coordinate.latitude,
      Longi: this._poi.coordinate.longitude,
    });
    this.setState({ WaypointLocations: waypoints });
    //this._waypoints.push({ Lat: this._poi.coordinate.latitude, Longi: this._poi.coordinate.longitude });
  };

  addWayPointMap = () => {
    let waypoints = this.state.WaypointLocations;
    waypoints.push({
      Lat: this._mapCoordinate.latitude,
      Longi: this._mapCoordinate.longitude,
    });
    this.setState({ WaypointLocations: waypoints });
    //this._waypoints.push({ Lat: this._mapCoordinate.latitude, Longi: this._mapCoordinate.longitude });
  };

  weatherForecastPlace = () => {
    let action = `https://www.wunderground.com/forecast/${this._place.Lat},${this._place.Longi}`;
    Linking.openURL(action);
  };

  weatherForecastPOI = () => {
    let action = `https://www.wunderground.com/forecast/${this._poi.coordinate.latitude},${this._poi.coordinate.longitude}`;
    Linking.openURL(action);
  };

  weatherForecastMap = () => {
    let action = `https://www.wunderground.com/forecast/${this._mapCoordinate.latitude},${this._mapCoordinate.longitude}`;
    Linking.openURL(action);
  };

  goToYelp = () => {
    this.props.navigation.navigate("StreetView", {
      place: this.getCenterLatLongiOfMap(),
      mode: "yelp",
      title: "Yelp",
    });
  };

  goToFourSquare = () => {
    this.props.navigation.navigate("StreetView", {
      place: this.getCenterLatLongiOfMap(),
      mode: "four_square",
      title: "Four Square",
    });
  };

  goToHappyCow = () => {
    const centerRadius = this.getCenterAndRadius();
    const lon_min = this.state.MapBoundaries.southWest.longitude.toFixed(6);
    const lon_max = this.state.MapBoundaries.northEast.longitude.toFixed(6);
    const lat_min = this.state.MapBoundaries.southWest.latitude.toFixed(6);
    const lat_max = this.state.MapBoundaries.northEast.latitude.toFixed(6);
    const bb = `${lat_min}%2C${lon_min}%2C${lat_max}%2C${lon_max}`;
    this.props.navigation.navigate("StreetView", {
      place: this._place,
      mode: "happy_cow",
      title: "Happy Cow",
      center: centerRadius.center,
      bb: bb,
    });
  };

  addPlace = () => {
    this.props.navigation.navigate("PlaceEdit", {
      place: null,
      mode: "ADD",
      type: "Icon",
    });
  };

  addPath = () => {
    this.props.navigation.navigate("PlaceEdit", {
      place: null,
      mode: "ADD",
      type: "PolyLine",
    });
  };

  addArea = () => {
    this.props.navigation.navigate("PlaceEdit", {
      place: null,
      mode: "ADD",
      type: "Polygon",
    });
  };

  addPlaceToSchedule = () => {
    //console.log("this._event", this._event);
    this.props.navigation.navigate("EventEdit", {
      mode: "ADD",
      event: null,
      place: this.place,
    });
  };
  showPlaceInSchedule = () => {
    if (this._place.scheduledDates.length == 0) {
      Alert.alert(
        "Place is not in Schedule",
        "Add it to the schedule",
        [
          {
            text: "OK",
            style: "cancel",
          },
        ],
        { cancelable: false }
      );
      return;
    }
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Schedule'}, { place: this._place });
  };
  togglePlaceAsFavorite = () => {
    this.props.ontogglePlaceAsFavorite(this._place);
  };
  togglePlaceAsVisited = () => {
    this.props.ontogglePlaceAsVisited(this._place);
  };

  // onTriggerPress() {
  //   this.setState({ opened: true });
  // }

  // onBackdropPress() {
  //   this.setState({ opened: false });
  // }

  // onOptionSelect(value) {
  //   alert(`Selected number: ${value}`);
  //   this.setState({ opened: false });
  // }

  // onSearch = (searchText) => {
  //   return new Promise((resolve, reject) => {
  //     //console.log(searchText);
  //     this.props.onSetSearchText(searchText);
  //     this.props.onGetMapToDisplay(this.props.guide_id);
  //     resolve();
  //   });
  // };

  onChangeText = (searchText) => {
    //return new Promise((resolve, reject) => {
    //console.log(searchText);
    this.setState({ searchTextValue: searchText });
    this.props.onSetSearchText(searchText);
    this.props.onGetMapToDisplay(this.props.guide_id);
    //resolve();
    //});
  };

  cancelTextSearch = () => {
    //console.log("cancelTextSearch");
    this.setState({ searchTextValue: "" });
    this.props.onSetSearchText("");
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ visibleSearch: false });
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  makeSearchVisible = () => {
    this.setState({ visibleSearch: true });
  };

  // afterCancel = () => {
  //   //console.log("afterCancel");
  //   return new Promise((resolve, reject) => {
  //     this.props.onSetSearchText("");
  //     this.props.onGetMapToDisplay(this.props.guide_id);
  //     resolve();
  //   });
  // };

  promptSearchStringOTM = () => {
    this.setState({ visiblePrompt: true, placeProvider: "otm" });
  };

  promptSearchStringGoogle = () => {
    //this.setState({ visibleModalMenu: false });
    this.setState({ visiblePrompt: true, placeProvider: "google" });
  };

  promptSearchStringFlickr = () => {
    this.setState({ visiblePrompt: true, placeProvider: "flickr" });
  };

  promptSearchStringWikipedia = () => {
    this.setState({ visiblePrompt: true, placeProvider: "wikipedia" });
  };

  searchTextChanged = (text) => {
    this.setState({ searchText: text });
  };

  // otmTextSearch = () => {
  //   this.setState({ visiblePrompt: false });
  //   if (this.state.searchText.length < 3) {
  //     Alert.alert("Search text must be at least 3 characters");
  //     return;
  //   }
  //   this.setState({ activityIndicator: true });
  //   let places = this.props.OpenTripMapPlaces.searchPlaces(
  //     { lon_min: "2.0", lon_max: "2.6", lat_min: "48.6", lat_max: "48.9" },
  //     "20",
  //     "",
  //     "1",
  //     this.state.searchText,
  //     this.searchPlaceCallback
  //   );
  // };

  findPlacebyCategory = () => {
    this.setState({ placeProvider: "google" });
    let selectedItems = [];
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: GooglePlaces.getGoogleCategories(),
      selectedItems: selectedItems,
      callBack: this.googleCategoriesCallBack,
      mode: "uni",
      title: "Category",
      selectText: "Select Category",
    });
  };

  googleCategoriesCallBack = (google_categories) => {
    //console.log("google_categories", google_categories);
    if (google_categories.length == 0) return;
    let cats = google_categories[0].value;
    //console.log("cats", cats);
    //cats = encodeURIComponent(cats);
    cats = cats.replace(/ /g, "%20");
    //console.log("cats", cats);
    //this.props.onsetActivityIndicator(true);
    this.setState({ activityIndicator: true });

    // const distance_lat = Places.calculateDistance(
    //   {
    //     latitude: this.state.MapBoundaries.southWest.latitude,
    //     longitude: this.state.MapBoundaries.southWest.longitude,
    //   },
    //   { latitude: this.state.MapBoundaries.northEast.latitude, longitude: this.state.MapBoundaries.southWest.longitude }
    // );
    // const distance_lon = Places.calculateDistance(
    //   {
    //     latitude: this.state.MapBoundaries.southWest.latitude,
    //     longitude: this.state.MapBoundaries.southWest.longitude,
    //   },
    //   { latitude: this.state.MapBoundaries.southWest.latitude, longitude: this.state.MapBoundaries.northEast.longitude }
    // );
    // const radius = Math.min(distance_lat, distance_lon, 50000);
    const centerRadius = this.getCenterAndRadius();
    //console.log(distance_lat, distance_lon, radius);
    let places = this.props.GooglePlaces.searchPlaces(
      // `${(
      //   (this.state.MapBoundaries.southWest.latitude + this.state.MapBoundaries.northEast.latitude) /
      //   2
      // ).toString()},${(
      //   (this.state.MapBoundaries.southWest.longitude + this.state.MapBoundaries.northEast.longitude) /
      //   2
      // ).toString()}`,
      `${centerRadius.center.latitude},${centerRadius.center.longitude}`,
      centerRadius.radius,
      //radius,
      cats,
      null,
      this.searchGooglePlaceCallback
    );
  };

  getCenterAndRadius = () => {
    //const MapBoundaries = this.getMapBoundaries();
    const MapBoundaries = this.state.MapBoundaries;
    //console.log(MapBoundaries);
    const distance_lat =
      Places.calculateDistance(
        {
          latitude: MapBoundaries.southWest.latitude,
          longitude: MapBoundaries.southWest.longitude,
        },
        {
          latitude: MapBoundaries.northEast.latitude,
          longitude: MapBoundaries.southWest.longitude,
        }
      ) * 1000;
    const distance_lon =
      Places.calculateDistance(
        {
          latitude: MapBoundaries.southWest.latitude,
          longitude: MapBoundaries.southWest.longitude,
        },
        {
          latitude: MapBoundaries.southWest.latitude,
          longitude: MapBoundaries.northEast.longitude,
        }
      ) * 1000;
    const radius = Math.min(distance_lat, distance_lon, 50000);
    const center = {
      latitude:
        (MapBoundaries.southWest.latitude + MapBoundaries.northEast.latitude) /
        2,
      longitude:
        (MapBoundaries.southWest.longitude +
          MapBoundaries.northEast.longitude) /
        2,
    };
    return { center: center, radius: radius };
  };

  getMapBoundaries = async () => {
    const MapBoundaries = await this.mapRef.getMapBoundaries();
    return MapBoundaries;
  };

  wikipediaTextSearch = () => {
    this.setState({ visiblePrompt: false, placeProvider: "wikipedia" });
    this.setState({ activityIndicator: true });

    const distance_lat =
      Places.calculateDistance(
        {
          latitude: this.state.MapBoundaries.southWest.latitude,
          longitude: this.state.MapBoundaries.southWest.longitude,
        },
        {
          latitude: this.state.MapBoundaries.northEast.latitude,
          longitude: this.state.MapBoundaries.southWest.longitude,
        }
      ) * 1000;
    const distance_lon =
      Places.calculateDistance(
        {
          latitude: this.state.MapBoundaries.southWest.latitude,
          longitude: this.state.MapBoundaries.southWest.longitude,
        },
        {
          latitude: this.state.MapBoundaries.southWest.latitude,
          longitude: this.state.MapBoundaries.northEast.longitude,
        }
      ) * 1000;
    const radius = Math.round(Math.min(distance_lat, distance_lon, 10000));
    let deltaLat =
      Math.abs(
        Math.min(
          0.25,
          this.state.MapBoundaries.northEast.latitude -
            this.state.MapBoundaries.southWest.latitude
        )
      ) / 2;
    let deltaLon =
      Math.abs(
        Math.min(
          0.18,
          this.state.MapBoundaries.northEast.longitude -
            this.state.MapBoundaries.southWest.longitude
        )
      ) / 2;

    if (deltaLat > deltaLon) deltaLat = deltaLon;
    if (deltaLon > deltaLat) deltaLon = deltaLat;

    let centerLat =
      (this.state.MapBoundaries.southWest.latitude +
        this.state.MapBoundaries.northEast.latitude) /
      2;
    let centerLon =
      (this.state.MapBoundaries.southWest.longitude +
        this.state.MapBoundaries.northEast.longitude) /
      2;

    let places = this.props.Wikipedia.searchPlaces(
      `${(centerLat + deltaLat).toString()}|${(
        centerLon - deltaLon
      ).toString()}|${(centerLat - deltaLat).toString()}|${(
        centerLon + deltaLon
      ).toString()}`,
      200,
      this.searchWikipediaCallback
    );
  };

  _wikipedia_geosearch_results = [];
  _wikepedia_pages = [];
  _wiki_calls = 1;
  _wiki_callbacks = 0;

  searchWikipediaCallback = (wikipedia_places) => {
    //console.log("searchWikipediaCallback", wikipedia_places);
    if (wikipedia_places === null) {
      this.setState({ activityIndicator: false });
      Alert.alert("Try smaller search area");
      return;
      r;
    }
    if (typeof wikipedia_places["query"] == "undefined") {
      this.setState({ activityIndicator: false });
      //console.log("searchWikipediaCallback ", wikipedia_places);
      const info =
        typeof wikipedia_places["error"]["info"] == "undefined"
          ? "Try smaller search area"
          : wikipedia_places["error"]["info"];
      this.setState({ activityIndicator: false });
      Alert.alert(info);
      return;
    }

    if (wikipedia_places == null || wikipedia_places.length == 0) {
      //console.log("searchWikipediaCallback wikipedia_places, null or zero");
      this.setState({ activityIndicator: false });
      Alert.alert("No results try a smaller or bigger area");
      return;
    }
    if (typeof wikipedia_places["query"] == "undefined") {
      //console.log("searchWikipediaCallback wikipedia_places, wikipedia_places query == undefined");
      this.setState({ activityIndicator: false });
      return;
    }
    if (typeof wikipedia_places["query"]["geosearch"] == "undefined") {
      //console.log("searchWikipediaCallback wikipedia_places, wikipedia_places geosearch == undefined");
      this.setState({ activityIndicator: false });
      return;
    }
    this._wikepedia_pages = [];
    this._wikipedia_geosearch_results = wikipedia_places["query"]["geosearch"];
    //console.log("this._wikipedia_geosearch_results.length", this._wikipedia_geosearch_results.length);
    if (this._wikipedia_geosearch_results.length == 0) {
      this.setState({ activityIndicator: false });
      Alert.alert("No results try a smaller area");
      return;
    }
    this.setState({ activityIndicator: true });
    this._wiki_calls = this._wikipedia_geosearch_results.length / 50;
    this._wiki_callbacks = 0;
    //for (let i = 0; i < this._wiki_calls; i++) {
    const number =
      this._wikipedia_geosearch_results.length >= 50
        ? 50
        : this._wikipedia_geosearch_results.length;
    let batch = this._wikipedia_geosearch_results.slice(0, number);
    //console.log("batch", this._wikipedia_geosearch_results.length, batch.length);
    this.props.Wikipedia.getDetails(batch, this.getWikipediaCallback);
    //}
  };

  getWikipediaCallback = (places) => {
    const _places = this.props.Wikipedia.parsePlaces(
      this._wikipedia_geosearch_results,
      places,
      this.state.searchText
    );
    this._wikepedia_pages = this._wikepedia_pages.concat(_places);
    this._wiki_callbacks += 1;
    //console.log(
    //   "getWikipediaCallback",
    //   this._wiki_callbacks,
    //   this._wiki_calls,
    //   this._wikepedia_pages.length,
    //   _places.length
    // );
    if (this._wiki_callbacks >= this._wiki_calls) {
      this.processWikepediaPages();
      return;
    }
    const number =
      this._wikipedia_geosearch_results.length >=
      50 * (this._wiki_callbacks + 1)
        ? 50
        : this._wikipedia_geosearch_results.length - 50 * this._wiki_callbacks;
    let batch = this._wikipedia_geosearch_results.slice(
      this._wiki_callbacks * 50,
      this._wiki_callbacks * 50 + number
    );

    //console.log("batch", this._wikipedia_geosearch_results.length, batch.length);

    setTimeout(() => {
      this.props.Wikipedia.getDetails(batch, this.getWikipediaCallback);
    }, 100);
  };

  processWikepediaPages = () => {
    //console.log("Map processWikepediaPages", this._wikepedia_pages);
    this.props.onSetOpenTripMapPlacesBB(this._wikepedia_pages);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ activityIndicator: false });
  };

  googleTextSearch = () => {
    this.setState({ visiblePrompt: false, placeProvider: "google" });
    // if (this.state.searchText.length < 3) {
    //   Alert.alert("Search text must be at least 3 characters");
    //   return;
    // }
    this.setState({ activityIndicator: true });
    //location, radius, type, query, callback;

    const distance_lat =
      Places.calculateDistance(
        {
          latitude: this.state.MapBoundaries.southWest.latitude,
          longitude: this.state.MapBoundaries.southWest.longitude,
        },
        {
          latitude: this.state.MapBoundaries.northEast.latitude,
          longitude: this.state.MapBoundaries.southWest.longitude,
        }
      ) * 1000;
    const distance_lon =
      Places.calculateDistance(
        {
          latitude: this.state.MapBoundaries.southWest.latitude,
          longitude: this.state.MapBoundaries.southWest.longitude,
        },
        {
          latitude: this.state.MapBoundaries.southWest.latitude,
          longitude: this.state.MapBoundaries.northEast.longitude,
        }
      ) * 1000;
    const radius = Math.min(distance_lat, distance_lon, 50000);
    //console.log("googleTextSearch", distance_lat, distance_lon, radius);
    //location, radius, type, query, callback
    let places = this.props.GooglePlaces.searchPlaces(
      `${(
        (this.state.MapBoundaries.southWest.latitude +
          this.state.MapBoundaries.northEast.latitude) /
        2
      ).toString()},${(
        (this.state.MapBoundaries.southWest.longitude +
          this.state.MapBoundaries.northEast.longitude) /
        2
      ).toString()}`,
      radius,
      null,
      this.state.searchText,
      this.searchGooglePlaceCallback
    );
  };

  searchGooglePlaceCallback = (google_places) => {
    if (google_places == null || google_places.length == 0) {
      //console.log("searchGooglePlaceCallback google_places", google_places);
      this.setState({ activityIndicator: false });
      return;
    }
    //console.log("searchGooglePlaceCallback google_places.length", google_places.length);
    //console.log("otm_places", otm_places);

    //this.props.GooglePlaces.getDetails(google_places, this.getGoogleDetailsCallback);
    this.props.GooglePlaces.getQuickDetails(
      google_places,
      this.getGoogleDetailsCallback
    );
  };

  getGoogleDetailsCallback = (places) => {
    //console.log("getGoogleDetailsCallback", places);
    this.props.onSetOpenTripMapPlacesBB(places);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ activityIndicator: false });
  };

  searchStringEntered = () => {
    if (this.state.placeProvider == "otm") this.otmTextSearch();
    else if (this.state.placeProvider == "google") this.googleTextSearch();
    else if (this.state.placeProvider == "wikipedia")
      this.wikipediaTextSearch();
    else this.searchFlickrPhotos();
  };

  searchFlickrPhotos = () => {
    //console.log("searchFlickrPhotos");
    this.setState({ visiblePrompt: false });
    if (this.state.searchText.length < 3) {
      Alert.alert("Search text must be at least 3 characters");
      return;
    }
    this.setState({ activityIndicator: true });
    let places = this.props.Flickr.searchPhotos(
      `${this.state.MapBoundaries.southWest.longitude.toString()},${this.state.MapBoundaries.southWest.latitude.toString()},${this.state.MapBoundaries.northEast.longitude.toString()},${this.state.MapBoundaries.northEast.latitude.toString()}`,
      this.state.searchText,
      "50",
      this.searchFlickrPhotosCallBack
    );
  };

  searchFlickrPhotosCallBack = (flickr_places) => {
    //console.log("searchFlickrPhotosCallBack", flickr_places);
    if (flickr_places == null || flickr_places.length == 0) {
      //console.log("searchFlickrPhotosCallBack flickr_places", flickr_places);
      this.setState({ activityIndicator: false });
      return;
    }
    this.props.Flickr.getDetails(flickr_places, this.getFlickrDetailsCallback);
  };

  getFlickrDetailsCallback = (places) => {
    //console.log("getFlickrDetailsCallback", places);
    this.props.onSetOpenTripMapPlacesBB(places);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ activityIndicator: false });
  };

  otmTextSearch = () => {
    this.setState({ visiblePrompt: false });
    this.setState({ placeProvider: "otm" });
    if (this.state.searchText.length < 3) {
      Alert.alert("Search text must be at least 3 characters");
      return;
    }
    this.setState({ activityIndicator: true });
    let places = this.props.OpenTripMapPlaces.searchPlaces(
      {
        lon_min: this.state.MapBoundaries.southWest.longitude.toString(),
        lon_max: this.state.MapBoundaries.northEast.longitude.toString(),
        lat_min: this.state.MapBoundaries.southWest.latitude.toString(),
        lat_max: this.state.MapBoundaries.northEast.latitude.toString(),
      },
      "20",
      "",
      "1",
      this.state.searchText,
      this.searchPlaceCallback
    );
  };

  searchPlace = () => {
    this.setState({ placeProvider: "otm" });
    //console.log(otm_categories);
    let otm_categories_sorted = otm_categories.sort((a, b) =>
      a.label.toUpperCase() > b.label.toUpperCase() ? 1 : -1
    );
    let selectedItems = []; //this.props.Guide.places.sortPlacesByLabelValue(this.props.PlacesFilter);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: otm_categories,
      selectedItems: selectedItems,
      callBack: this.otmCategoriesCallBack,
      title: "Category",
      selectText: "Select Category",
    });
  };

  otmCategoriesCallBack = (otm_categories) => {
    //console.log("otm_categories", otm_categories);
    if (otm_categories.length == 0) return;
    let cats = "";
    otm_categories.forEach((cat) => {
      if (cats != "") cats += ",";
      cats += cat.value;
    });
    //cats = encodeURIComponent(cats);
    cats = cats.replace(/ /g, "%20");
    //console.log("cats", cats);
    //this.props.onsetActivityIndicator(true);
    this.setState({ activityIndicator: true });
    let places = this.props.OpenTripMapPlaces.searchPlaces(
      {
        lon_min: this.state.MapBoundaries.southWest.longitude.toString(),
        lon_max: this.state.MapBoundaries.northEast.longitude.toString(),
        lat_min: this.state.MapBoundaries.southWest.latitude.toString(),
        lat_max: this.state.MapBoundaries.northEast.latitude.toString(),
      },
      "20",
      cats,
      "1",
      null,
      this.searchPlaceCallback
    );
  };

  searchPlaceCallback = (otm_places) => {
    if (otm_places == null || otm_places.length == 0) {
      //console.log("searchPlaceCallback otm_places", otm_places);
      this.setState({ activityIndicator: false });
      return;
    }
    //console.log("searchPlaceCallback otm_places.length", otm_places.length);
    //console.log("otm_places", otm_places);
    this.props.OpenTripMapPlaces.getDetails(
      otm_places,
      this.getDetailsCallback
    );
  };

  getDetailsCallback = (places) => {
    //console.log("getDetailsCallback");
    this.props.onSetOpenTripMapPlacesBB(places);
    //this.setMode(true);
    //this.props.onsetActivityIndicator(false);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ activityIndicator: false });
  };

  ///
  searchAttractions = () => {
    this.setState({ activityIndicator: true });
    let places = this.props.Attractions.searchPlaces(
      {
        lon_min: this.state.MapBoundaries.southWest.longitude.toString(),
        lon_max: this.state.MapBoundaries.northEast.longitude.toString(),
        lat_min: this.state.MapBoundaries.southWest.latitude.toString(),
        lat_max: this.state.MapBoundaries.northEast.latitude.toString(),
      },
      "20",
      this.searchAttractionsCallback
    );
  };

  searchAttractionsCallback = (attractions) => {
    if (attractions == null || attractions.length == 0) {
      //console.log("searchAttractionsCallback attractions", attractions);
      this.setState({ activityIndicator: false });
      return;
    }
    //console.log("searchAttractionsCallback attractions.length", attractions.length);
    this.props.Attractions.getDetails(
      attractions,
      this.getAttractionsDetailsCallback
    );
  };

  getAttractionsDetailsCallback = (places) => {
    //console.log("getAttractionsDetailsCallback");
    this.props.onSetOpenTripMapPlacesBB(places);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ activityIndicator: false });
  };
  ///

  addResultToguide = () => {
    //console.log("addResultToguide");
    this.props.onAddSearchResultToGuide(this._place, false);
    this.props.onGetMapToDisplay(this.props.guide_id);
  };

  AddAllSearchResults = () => {
    this.props.onAddSearchResultToGuide(this._place, true);
    this.props.onGetMapToDisplay(this.props.guide_id);
  };

  removeSearchResults = () => {
    this.props.onSetOpenTripMapPlacesBB([]);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  ShowHome = () => {
    this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
  };

  ShowPlaces = () => {
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Places'});
  };

  ShowMap = () => {
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
  };

  ShowSchedule = () => {
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Schedule'});
  };

  showFavorites = () => {
    this.props.onToggleFavoritesFilter(!this.props.FilterFavorites);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  showVisited = () => {
    this.props.onToggleNotVisitedFilter(false);
    this.props.onToggleVisitedFilter(!this.props.FilterVisited);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  showNotVisited = () => {
    this.props.onToggleVisitedFilter(false);
    this.props.onToggleNotVisitedFilter(!this.props.FilterNotVisited);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  showMustSee = () => {
    this.props.onToggleMustSeeFilter(!this.props.FilterMustSee);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  SearchResultsOnly = () => {
    if (this.props.FilterSearched != "only_search")
      this.props.onSetSearchResultsFilter("only_search");
    else this.props.onSetSearchResultsFilter("all");
    this.props.onGetMapToDisplay(this.props.guide_id);
  };

  SearchResultsFilter = () => {
    if (this.props.FilterSearched != "no_search")
      this.props.onSetSearchResultsFilter("no_search");
    else this.props.onSetSearchResultsFilter("all");
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  showHiddenPlaces = () => {
    this.props.onSetShowHiddenPlaces(!this.props.ShowHiddenPlaces);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  filterByDates = () => {
    //console.log("ChooseDatesList", this.props.ChooseDatesList);
    //console.log("DatesFilter", this.props.DatesFilter);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.ChooseDatesList,
      selectedItems: this.props.DatesFilter,
      callBack: this.FilterDatesCallBack,
      title: "Days",
      selectText: "Select days",
    });
  };

  FilterDatesCallBack = (days) => {
    //console.log("FilterDatesCallBack", days);
    this.props.onSetDatesFilter(days);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  filterByDistance = () => {
    distancesList = [];
    id = 0;
    DISTANCES.forEach((distance) => {
      distancesList.push({
        label: `${distance.toString()} km/${(distance * 0.621371).toFixed(
          2
        )} mi`,
        value: distance,
        id: (id++).toString(),
      });
    });
    let selectedDistance = [];
    if (this.props.DistanceFilter != -1)
      selectedDistance = [
        {
          label: `${this.props.DistanceFilter.toString()} km/${(
            this.props.DistanceFilter * 0.621371
          ).toFixed(2)} mi`,
          value: this.props.DistanceFilter,
        },
      ];
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: distancesList,
      selectedItems: selectedDistance,
      callBack: this.FilterDistanceCallBack,
      title: "Distance",
      selectText: "Select Distance",
      mode: "uni",
    });
  };

  FilterDistanceCallBack = (ret) => {
    //console.log("FilterDistanceCallBack", ret[0].value);
    this.props.onSetDistanceFilter(ret[0].value);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  filterByPlaces = () => {
    //console.log("filterByPlaces", this.props.PlacesFilter);
    let places = [];
    if (this.props.PlacesFilter != null) {
      this.props.PlacesFilter.forEach((place) => {
        places.push({ label: place.Name, value: place });
      });
    }

    let _ChoosePlacesList = this.props.Guide.places.getChoosePlacesList();
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _ChoosePlacesList,
      selectedItems: places,
      callBack: this.FilterPlacesCallBack,
      title: "Places",
      selectText: "Select Places",
    });
  };

  FilterPlacesCallBack = (_places) => {
    //console.log("FilterPlacesCallBack", _places);
    let places = [];
    if (_places != null) {
      _places.forEach((place) => {
        places.push(place.value);
      });
    }
    this.props.onSetPlacesFilter(places);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  filterByGroups = () => {
    //console.log("this.props.GroupsFilter", this.props.GroupsFilter);
    let _ChooseGroupsList = this.props.Guide.getGroupsToDisplay(null, true);
    let groupsObjArray = this.props.Guide.groupObjectArrayFromIDArray(
      this.props.GroupsFilter
    );
    let _selectedItems = [];
    for (let i = 0; i < groupsObjArray.length; i++) {
      _selectedItems.push({
        id: groupsObjArray[i].id,
        name: groupsObjArray[i].name,
        label: groupsObjArray[i].name,
        value: groupsObjArray[i],
      });
    }
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _ChooseGroupsList,
      selectedItems: _selectedItems,
      callBack: this.FilterGroupsCallBack,
      title: "Groups",
      selectText: "Select Groups",
    });
  };

  FilterGroupsCallBack = (groups) => {
    //console.log("FilterGroupsCallBack", groups);
    let filterList = [];
    groups.forEach((group) => {
      filterList.push(group.value.id);
    });
    this.props.onSetGroupsFilter(filterList);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  hideByGroups = () => {
    let _ChooseGroupsList = this.props.Guide.getGroupsToDisplay(null, true);
    let groupsObjArray = this.props.Guide.groupObjectArrayFromIDArray(
      this.props.GroupsHide
    );
    let _selectedItems = [];
    for (let i = 0; i < groupsObjArray.length; i++) {
      _selectedItems.push({
        id: groupsObjArray[i].id,
        name: groupsObjArray[i].name,
        label: groupsObjArray[i].name,
        value: groupsObjArray[i],
      });
    }
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _ChooseGroupsList,
      selectedItems: _selectedItems,
      callBack: this.HideGroupsCallBack,
      title: "Groups",
      selectText: "Select Groups",
    });
  };

  HideGroupsCallBack = (groups) => {
    //console.log("FilterGroupsCallBack", groups);
    let filterList = [];
    groups.forEach((group) => {
      filterList.push(group.value.id);
    });
    this.props.onSetGroupsHide(filterList);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  filterByCategories = () => {
    //console.log("filterByCategories", this.props.CategoriesFilter);
    let _ChooseCategoriesList = this.props.Guide.getCategoriesToDisplay(
      null,
      true
    );
    let categoriesObjArray = this.props.Guide.categoryObjectArrayFromIDArray(
      this.props.CategoriesFilter
    );
    let _selectedItems = [];
    for (let i = 0; i < categoriesObjArray.length; i++) {
      _selectedItems.push({
        id: categoriesObjArray[i].id,
        name: categoriesObjArray[i].name,
        label: categoriesObjArray[i].name,
        value: categoriesObjArray[i],
      });
    }
    //console.log("filterByCategories", _selectedItems);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _ChooseCategoriesList,
      selectedItems: _selectedItems,
      callBack: this.FilterCategoriesCallBack,
      title: "Categories",
      selectText: "Select Categories",
    });
  };

  FilterCategoriesCallBack = (categories) => {
    let filterList = [];
    categories.forEach((category) => {
      filterList.push(category.value.id);
    });
    this.props.onSetCategoriesFilter(filterList);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  FilterBySchedules = () => {
    this.props.onGetScheduleNames();
    let _ChooseSchedulesList = this.props.ScheduleNames;
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _ChooseSchedulesList,
      selectedItems: this.props.SchedulesFilter,
      callBack: this.FilterBySchedulesCallBack,
      title: "Schedules",
      selectText: "Select Schedules",
    });
  };

  FilterBySchedulesCallBack = (schedules) => {
    //console.log("FilterBySchedulesCallBack", schedules);
    this.props.onSetSchedulesFilter(schedules);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  showAll = () => {
    this.props.onClearAllFilters();
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  CenterMapToMyLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      const location = await Location.getCurrentPositionAsync({
        enableHighAccuracy: true,
      });
      //console.log(location);
      this.centerMapTo(location.coords.latitude, location.coords.longitude);
    }
  };

  displayCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      const location = await Location.getCurrentPositionAsync({
        enableHighAccuracy: true,
      });
      Alert.alert(
        `Current position (lat/lng) is: ${location.coords.latitude},${location.coords.longitude}`
      );
    }
  };

  getUserLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      const location = await Expo.Location.getCurrentPositionAsync({
        enableHighAccuracy: true,
      });
      return location;
    } else return null;
  };

  moveMapWhileTracking = () => {
    this.props.onSetShowLocation(!this.props.ShowLocation);
  };

  trackMyLocation = () => {
    if (this.props.TrackLocation == false) {
      if (this._removeLocationUpdates == null) {
        this.startUserLocationUpdates();
      }
      this.props.onSetShowLocation(true);
      this.props.onSetTrackLocation(true);
    } else {
      if (this._removeLocationUpdates != null) {
        this._removeLocationUpdates();
        this._removeLocationUpdates = null;
      }
      this.setState({ TrackedLocation: null });
      this.props.onSetTrackLocation(false);
    }
  };

  _removeLocationUpdates = null;

  startUserLocationUpdates = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status != "granted") {
      return;
    }
    const returns = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 1000,
        distanceInterval: 3,
      },
      (loc) => {
        //console.log("location update", loc);
        if (this.props.ShowLocation)
          this.centerMapTo(loc.coords.latitude, loc.coords.longitude);
        this.setState({ TrackedLocation: loc });
        this.props.onSetCurrentLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
      }
    );
    this._removeLocationUpdates = returns.remove;
    //console.log(returns);
  };

  showPlaceNames = () => {
    this.props.onShowCallout(!this.props.displayCallout);
  };

  showSatelliteView = () => {
    this.setState({
      mapType: this.state.mapType == "standard" ? "satellite" : "standard",
    });
  };

  _firstTime = true;
  onMapReady = () => {
    if (this._firstTime == true) {
      this._firstTime = false;
      if (this.props.MarkersToDisplay.length == 0) return;
      this.fitAllPlaces();
    }
    //console.log("onMapReady");
  };

  fitAllPlaces = () => {
    this.props.onGetMapToDisplay(this.props.guide_id);
    //this.mapRef.fitToElements(false);

    // const latitudeDelta = this.props.MapRegion.latitudeDelta  2;
    // const longitudeDelta = this.props.MapRegion.longitudeDelta / 2;
    // const latitude = this.props.MapRegion.latitude;
    // const longitude = this.props.MapRegion.longitude;

    // this.mapRef.setMapBoundaries(
    //   { latitude: latitude + latitudeDelta, longitude: longitude + longitudeDelta },
    //   { latitude: latitude - latitudeDelta, longitude: longitude - longitudeDelta }
    // );
    //console.log(this.props.MarkersToDisplay);

    let mapCorners = this.props.Guide.places.getMapCorners(
      this.props.MarkersToDisplay,
      null,
      null,
      null,
      true
    );

    // if (this.props.CenterPlace != null) {
    //   let centerPlaces = this.props.CenterPlace;
    //   if (!Array.isArray(centerPlaces)) centerPlaces = [centerPlaces];
    //   mapCorners = this.props.Guide.places.getMapCorners(centerPlaces, null, null);
    //   //this.centerMapTo(this.props.CenterPlace.latitude, this.props.CenterPlace.longitude);
    //   this.props.onSetCenterPlace(null);
    // }
    const DEFAULT_PADDING = { top: 100, right: 50, bottom: 100, left: 50 };
    this.mapRef.fitToCoordinates(mapCorners, {
      edgePadding: DEFAULT_PADDING,
      animated: false,
    });
    //console.log(markers);
  };

  onRegionChangeComplete = async () => {
    const MapBoundaries = await this.mapRef.getMapBoundaries();
    //console.log("MapBoundaries", MapBoundaries);
    const center = this.getCenterOfMap();
    this.setState({ MapBoundaries: MapBoundaries, CenterOfMap: center });
    //console.log("CenterOfMap", center);

    // const distance_lat = Places.calculateDistance(
    //   {
    //     latitude: this.state.MapBoundaries.southWest.latitude,
    //     longitude: this.state.MapBoundaries.southWest.longitude,
    //   },
    //   { latitude: this.state.MapBoundaries.northEast.latitude, longitude: this.state.MapBoundaries.southWest.longitude }
    // );
    // const distance_lon = Places.calculateDistance(
    //   {
    //     latitude: this.state.MapBoundaries.southWest.latitude,
    //     longitude: this.state.MapBoundaries.southWest.longitude,
    //   },
    //   { latitude: this.state.MapBoundaries.southWest.latitude, longitude: this.state.MapBoundaries.northEast.longitude }
    // );
    //const radius = Math.min(distance_lat, distance_lon, 50000);
    //console.log(distance_lat, distance_lon, radius);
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

  // searchButton = () => {
  //console.log("searchButton");
  // };

  mapLongPress = (event) => {
    //console.log("mapLongPress");
    this._mapCoordinate = event.nativeEvent.coordinate;
    this.createPlaceFromMap();
  };

  _mapCoordinate = null;
  createPlaceFromMap = () => {
    let menuList = [
      {
        label: "Add place here",
        method: this.addPlaceToMap,
        icon: null,
        visible: true,
      },
      {
        label: "Directions from here",
        method: this.fromDirectionsMap,
        icon: null,
        visible: true,
      },
      {
        label: "Directions add waypoint",
        method: this.addWayPointMap,
        icon: null,
        visible: true,
      },
      {
        label: "Directions to here",
        method: this.setToLocationMap,
        icon: null,
        visible: true,
      },
      {
        label: "Weather Forecast",
        method: this.weatherForecastMap,
        icon: null,
        visible: true,
      },
    ];
    this.props.navigation.navigate("MenuList", {
      selectionList: menuList,
      title: "Map Press Menu",
      mode: "uni",
      menuImage: (
        <FontAwesome
          name="map-marker"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
    });
    // this.setState({
    //   visibleModalMenu: true,
    //   ModalMenuList: menuList,
    //   ModalMenuHeading: "Add place",
    //   ModalMenuImage: <FontAwesome name="map-marker" size={30} style={styles.iconImage} marginRight={10} />,
    //   ModalMenuPlace: null,
    // });
  };

  addPlaceToMap = () => {
    let new_place = new Place(this.props.Guide.places);
    new_place.Name = "New";
    new_place.Lat = this._mapCoordinate.latitude;
    new_place.Longi = this._mapCoordinate.longitude;
    //console.log(new_place);
    this.props.onAddPlace(new_place);
  };

  _poi = null;
  onPoiClick = (poi) => {
    //console.log("POI clicked");
    this._poi = poi.nativeEvent;
    this.setState({ POI: this._poi });
    this.createPoiMenu();
  };

  createPoiMenu = () => {
    //console.log("create POI menu");
    let menuList = [
      {
        label: "View POI in google Maps",
        method: this.viewPOI,
        icon: null,
        visible: true,
      },
      {
        label: "Add POI to Guide",
        method: this.addPOIToguide,
        icon: null,
        visible: true,
      },
      {
        label: "Directions from here",
        method: this.fromDirectionsPOI,
        icon: null,
        visible: true,
      },
      {
        label: "Directions add waypoint",
        method: this.addWayPointPOI,
        icon: null,
        visible: true,
      },
      {
        label: "Directions to here",
        method: this.setToLocationPOI,
        icon: null,
        visible: true,
      },
      {
        label: "Weather Forecast",
        method: this.weatherForecastPOI,
        icon: null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "POI Menu",
      ModalMenuImage: (
        <FontAwesome
          name="map-marker"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
      ModalMenuPlace: null,
    });
  };

  showPOIInMap = () => {
    this.centerMapTo(
      this._poi.coordinate.latitude,
      this._poi.coordinate.longitude
    );
  };

  showPOIInfo = () => {
    this.props.GooglePlaces.getOneDetails(this.showPOIInfoCallback, {
      place_id: this._poi.placeId,
    });
  };

  showPOIInfoCallback = (place, details) => {
    //console.log("showPOIInfoCallback", details);
    let new_place = this.props.GooglePlaces.parsePOI(this._poi, details, []);
    this.props.navigation.navigate("PlaceDetails", { place: new_place });
  };

  addPOIToguide = () => {
    this.setState({ activityIndicator: true });
    //console.log("addPOIToguide", this._poi.placeId);
    this.props.GooglePlaces.getOneDetails(this.addPOIToguideCallback, {
      place_id: this._poi.placeId,
    });
  };

  viewPOI = () => {
    this.setState({ activityIndicator: true });
    this.props.GooglePlaces.getOneDetails(this.viewPOICallback, {
      place_id: this._poi.placeId,
    });
  };

  viewPOICallback = (place, details) => {
    if (details == null) {
      Alert.alert("Could not view POI");
      this.setState({ activityIndicator: false });
      return;
    }
    let new_place = this.props.GooglePlaces.parsePOI(this._poi, details, []);
    this.showPlaceMoreInfo(new_place);
    this.setState({ activityIndicator: false });
  };

  addPOIToguideCallback = (place, details) => {
    //console.log("addPOIToguideCallback");
    if (details == null) {
      //console.log("addPOIToguideCallback details = null");
      Alert.alert("Could not add POI");
      this.setState({ activityIndicator: false });
      return;
    }
    let new_place = this.props.GooglePlaces.parsePOI(this._poi, details, []);
    //console.log("addPOIToguideCallback call onAddPlace");
    const ret = this.props.Guide.places.addPlace(new_place);
    if (ret == null) {
      //console.log("addPOIToguideCallback error in onAddPlace");
      Alert.alert("Could not add POI");
      this.setState({ activityIndicator: false });
      return;
    }
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ activityIndicator: false });
  };

  setPOICurrentLocation = () => {
    const location = {
      latitude: parseFloat(this._poi.coordinate.latitude),
      longitude: parseFloat(this._poi.coordinate.longitude),
    };
    this.props.onSetCurrentLocation(location);
  };

  onPressZoomIn = () => {
    this.region = {
      latitude: this.state.focusedLocation.latitude,
      longitude: this.state.focusedLocation.longitude,
      latitudeDelta: this.state.focusedLocation.latitudeDelta * 10,
      longitudeDelta: this.state.focusedLocation.longitudeDelta * 10,
    };

    this.setState({
      focusedLocation: {
        latitudeDelta: this.region.latitudeDelta,
        longitudeDelta: this.region.longitudeDelta,
        latitude: this.region.latitude,
        longitude: this.region.longitude,
      },
    });
    this.mapRef.animateToRegion(this.region, 100);
  };

  onPressZoomOut = () => {
    this.region = {
      latitude: this.state.focusedLocation.latitude,
      longitude: this.state.focusedLocation.longitude,
      latitudeDelta: this.state.focusedLocation.latitudeDelta / 10,
      longitudeDelta: this.state.focusedLocation.longitudeDelta / 10,
    };
    this.setState({
      focusedLocation: {
        latitudeDelta: this.region.latitudeDelta,
        longitudeDelta: this.region.longitudeDelta,
        latitude: this.region.latitude,
        longitude: this.region.longitude,
      },
    });
    this.mapRef.animateToRegion(this.region, 100);
  };

  noFiltering = () => {
    if (
      this.props.FilterFavorites == false &&
      this.props.FilterSearched == "all" &&
      this.props.FilterMustSee == false &&
      this.props.ShowHiddenPlaces == false &&
      this.props.FilterVisited == false &&
      this.props.SchedulesFilter.length == 0 &&
      this.props.DatesFilter.length == 0 &&
      this.props.PlacesFilter.length == 0 &&
      this.props.GroupsFilter.length == 0 &&
      this.props.GroupsHide.length == 0 &&
      this.props.CategoriesFilter.length == 0 &&
      this.props.DistanceFilter == -1
    )
      return true;
    else return false;
  };

  purchaseTickets = (item) => {
    //global.HTMLContentName = "Purchase Tickets";
    this.props.navigation.navigate("HTMLViewer", {
      html: Common.purchaseTicketsHTML(this.props.creator_info),
      title: "Purchase tickets",
    });
  };

  navigateBack = () => {
    this.props.navigation.goBack();
  };

  onMarkerDragEnd = (item) => {
    //console.log("onMarkerDragEnd", item);
  };

  createPlaceMenu() {
    var place = this._place;
    if (this.props.GuideSettings.mode !== "custom_view") {
      this._createPlaceMenu();
      return;
    }
    if (place == null) return;
    if (this.props.GuideSettings.mode === "custom_view") {
      if (this.props.GuideSettings.places_map.menu === true) {
        this._createPlaceMenu();
      }
      if (this.props.GuideSettings.places_map.attributes === true) {
        // this.showPlaceInfo();
        const text = this._place.Info;
        let html = this._place.createPlaceDetailsHTML(
          text,
          null,
          this.props.Guide,
          this._place.scheduledDates
        );
        this.props.navigation.push("HTMLViewer", {
          html: html,
          place: this._place,
          title: "Place Attributes",
        });
        return;
      }
      if (this.props.GuideSettings.places_map.center === true) {
        // this.showPlaceInMap();
        this.props.navigation.navigate('BottomTabs', { screen: 'Map'}, { places: [this._place] });
        return;
      }
      if (this.props.GuideSettings.places_map.filter === true) {
        this.props.onClearAllFilters();
        this.props.onSetPlacesFilter([place]);
        this.props.onGetPlacesToDisplay(this.props.guide_id);
        this.props.onGetMapToDisplay(this.props.guide_id);
        return;
      }
      if (this.props.GuideSettings.places_map.url === true) {
        let link = this._place.getFirstHLink();
        if (link != "") {
          this.props.navigation.navigate("StreetView", {
            place: null,
            mode: "url",
            url_string: link,
            title: "Place URL",
          });
        }
        return;
      }
      if (this.props.GuideSettings.places_map.info === true) {
        const html = this._place.Info;
        //console.log("info", html);
        this.props.navigation.push("HTMLViewer", {
          html: html,
          place: this._place,
          title: "Place Info",
        });
        return;
      }
    }
  }

  _createPlaceMenu = () => {
    const place = this._place;
    let favorite = false;
    let visited = false;
    let display = true;
    if (place != null) {
      favorite = place.Favorite;
      visited = place.Visited;
      display = place.PType == "Icon";
    }
    let menuList = [
      {
        label: "Center in Map",
        method: this.showPlaceInMap,
        icon: null,
        visible: true,
      },
      {
        label: "Directions from here",
        method: this.fromDirectionsPlace,
        icon: null,
        visible: display,
      },
      {
        label: "Directions add waypoint",
        method: this.addWayPointPlace,
        icon: null,
        visible: display,
      },
      {
        label: "Directions to here",
        method: this.setToLocationPlace,
        icon: null,
        visible: display,
      },
      // { label: "Show Street View", method: this.showStreetView, icon: null, visible: display },
      {
        label: "Display Directions",
        method: this.setToLocationPlace,
        icon: null,
        visible:
          this.state.FromLocation !== null && this.state.ToLocation !== null,
      },
      // { label: "Show Street View", method: this.showStreetView, icon: null, visible: display },
      // { label: "Show Weather Forecast", method: this.weatherForecastPlace, icon: null, visible: true },
      // { label: "Show in google Maps", method: this.showGoogleMaps, icon: null, visible: display },
      // { label: "Show Images from Web", method: this.showWebImages, icon: null, visible: display },
      // { label: "Show Videos from Web", method: this.showWebVideos, icon: null, visible: display },
      // { label: "Show Articles from Web", method: this.showWebArticles, icon: null, visible: display },
      {
        label: "Show Place Info",
        method: this.showPlaceAttributes,
        icon: null,
        visible: true,
      },
      // { label: "Show Place Info", method: this.showPlaceInfo, icon: null, visible: true },
      // {
      //   label: "Show Place URL",
      //   method: this.showPlaceMoreInfo,
      //   icon: null,
      //   visible: this.displayMoreInfo(),
      // },
      {
        label: "Set as current location",
        method: this.setCurrentLocation,
        icon: null,
        visible: display,
      },
      {
        label: "Add to Schedule",
        method: this.addPlaceToSchedule,
        icon: null,
        visible: !this.isSearchResult(),
      },
      {
        label: "Add to Guide",
        method: this.addResultToguide,
        icon: null,
        visible: this.isSearchResult(),
      },
      {
        label: "Web Resources...",
        method: this.createWebMenu,
        icon: null,
        visible: display,
      },
      {
        label: "Edit place",
        method: this.editPlace,
        icon: null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        label: "Delete Place",
        method: this.deletePlace,
        icon: null,
        visible:
          this.isSearchResult() != true &&
          this.props.user_info.edit_mode != "Off",
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Place Menu",
      ModalMenuImage: null,
      ModalMenuPlace: place,
    });
  };

  createWebMenu = () => {
    const place = this._place;
    let favorite = false;
    let visited = false;
    let display = true;
    if (place != null) {
      favorite = place.Favorite;
      visited = place.Visited;
      display = place.PType == "Icon";
    }
    let menuList = [
      {
        label: "Show Street View",
        method: this.showStreetView,
        icon: null,
        visible: display,
      },
      {
        label: "Weather Forecast",
        method: this.weatherForecastPlace,
        icon: null,
        visible: true,
      },
      {
        label: "Show in google Maps",
        method: this.showGoogleMaps,
        icon: null,
        visible: display,
      },
      {
        label: "Show Images from Web",
        method: this.showWebImages,
        icon: null,
        visible: display,
      },
      {
        label: "Show Videos from Web",
        method: this.showWebVideos,
        icon: null,
        visible: display,
      },
      {
        label: "Show Articles from Web",
        method: this.showWebArticles,
        icon: null,
        visible: display,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Google Maps Menu",
      ModalMenuImage: null,
      ModalMenuPlace: null,
    });
  };

  createGoogleMenu = () => {
    const place = this._place;
    let favorite = false;
    let visited = false;
    let display = true;
    if (place != null) {
      favorite = place.Favorite;
      visited = place.Visited;
      display = place.PType == "Icon";
    }
    let menuList = [
      {
        label: "Show Street View",
        method: this.showStreetView,
        icon: null,
        visible: display,
      },
      {
        label: "Show in google Maps",
        method: this.showGoogleMaps,
        icon: null,
        visible: display,
      },
      {
        label: "Directions from here",
        method: this.fromDirectionsPlace,
        icon: null,
        visible: display,
      },
      {
        label: "Directions add waypoint",
        method: this.addWayPointPlace,
        icon: null,
        visible: display,
      },
      {
        label: "Directions to here",
        method: this.setToLocationPlace,
        icon: null,
        visible: display,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Google Maps Menu",
      ModalMenuImage: null,
      ModalMenuPlace: null,
    });
  };

  createAdvancedPlaceMenu = () => {
    const place = this._place;
    let favorite = false;
    let visited = false;
    let display = true;
    if (place != null) {
      favorite = place.Favorite;
      visited = place.Visited;
      display = place.PType == "Icon";
    }
    let menuList = [
      {
        label: "Update Place",
        method: this.updatePlace,
        icon: null,
        visible:
          this.props.user_info.edit_mode != "Off" &&
          this.props.user_info.advanced_mode != "Off",
      },
      {
        label: "Add to Place",
        method: this.addToPlace,
        icon: null,
        visible:
          this.props.user_info.edit_mode != "Off" &&
          this.props.user_info.advanced_mode != "Off",
      },
      {
        label: "Update Photo",
        method: this.updatePhoto,
        icon: null,
        visible:
          this.props.user_info.edit_mode != "Off" &&
          this.props.user_info.advanced_mode != "Off",
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Advanced Menu",
      ModalMenuImage: null,
      ModalMenuPlace: null,
    });
  };

  filterByPlaceType = () => {
    const options = [
      { name: "Location", label: "Location", value: "Icon" },
      { name: "Path", label: "Path", value: "PolyLine" },
      { name: "Area", label: "Area", value: "Polygon" },
    ];
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: options,
      selectedItems: this.props.PlaceTypeFilter,
      callBack: this.filterByPlaceTypeCallBack,
      title: "Places",
      selectText: "Select Place Types",
    });
  };

  filterByPlaceTypeCallBack = (types) => {
    this.props.onSetPlaceTypeFilter(types);
  };

  createFilterMenu = () => {
    const place = this._place;
    let favorite = false;
    let visited = false;
    if (place != null) {
      favorite = place.Favorite;
      visited = place.Visited;
    }
    let menuList = [
      {
        label: "Only Favorites",
        method: this.showFavorites,
        icon: this.props.FilterFavorites ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
      {
        label: "Only Visited",
        method: this.showVisited,
        icon: this.props.FilterVisited ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
      {
        label: "Only Not Visited",
        method: this.showNotVisited,
        icon: this.props.FilterNotVisited ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
      {
        label: "Only Must See",
        method: this.showMustSee,
        icon:
          this.props.FilterMustSee == true ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },

      {
        label: "Only Search Results",
        method: this.SearchResultsOnly,
        icon:
          this.props.FilterSearched == "only_search" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Filter by days",
        method: this.filterByDates,
        icon:
          this.props.DatesFilter.length != 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Filter by schedules",
        method: this.FilterBySchedules,
        icon:
          this.props.SchedulesFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Filter by Places",
        method: this.filterByPlaces,
        icon:
          this.props.PlacesFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Filter by Place Type",
        method: this.filterByPlaceType,
        icon:
          this.props.PlaceTypeFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Filter by Groups",
        method: this.filterByGroups,
        icon:
          this.props.GroupsFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Filter by Categories",
        method: this.filterByCategories,
        icon:
          this.props.CategoriesFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        label: "Filter by Distance",
        method: this.filterByDistance,
        icon:
          this.props.DistanceFilter > -1 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Hide Search Results",
        method: this.SearchResultsFilter,
        icon:
          this.props.FilterSearched == "no_search" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Hide Specific Groups",
        method: this.hideByGroups,
        icon:
          this.props.GroupsHide.length != 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Show hidden places",
        method: this.showHiddenPlaces,
        icon: this.props.ShowHiddenPlaces ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
      {
        label: "Show All",
        method: this.showAll,
        icon: this.noFiltering() ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
    ];
    this.props.navigation.navigate("MenuList", {
      selectionList: menuList,
      title: "Filter Menu",
      menuImage: <FontAwesome name="filter" size={30} color={COLORS.BLUE} />,
    });
    // this.setState({
    //   visibleModalMenu: true,
    //   ModalMenuList: menuList,
    //   ModalMenuHeading: "Filter Menu",
    //   ModalMenuImage: <Ionicons name="search" size={30} style={styles.iconImage} marginRight={10} />,
    //   ModalMenuPlace: null,
    // });
  };

  createSearchMenu = () => {
    //console.log("createSearchMenu");
    let menuList = [
      {
        label: "Add place",
        method: this.addPlace,
        icon: null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        label: "Add path",
        method: this.addPath,
        icon: null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        label: "Add area",
        method: this.addArea,
        icon: null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      // {
      //   label: "Search Attractions",
      //   method: this.searchAttractions,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Wikidata text search",
      //   method: this.promptSearchStringOTM,
      //   icon: null,
      //   visible: true,
      // },
      {
        label: "Google text search",
        method: this.promptSearchStringGoogle,
        icon: null,
        visible: true,
      },
      {
        label: "Google category search",
        method: this.findPlacebyCategory,
        icon: null,
        visible: true,
      },
      {
        label: "Wikipedia text search",
        method: this.promptSearchStringWikipedia,
        icon: null,
        visible: true,
      },
      // {
      //   label: "Wikidata category search",
      //   method: this.searchPlace,
      //   icon: null,
      //   visible: true,
      // },
      {
        label: "Search in Foursquare",
        method: this.goToFourSquare,
        icon: null,
        visible: true,
      },
      {
        label: "Search in Yelp",
        method: this.goToYelp,
        icon: null,
        visible: true,
      },
      {
        label: "Search Happy Cow (vegan)",
        method: this.goToHappyCow,
        icon: null,
        visible: true,
      },
      {
        label: "Add all search results",
        method: this.AddAllSearchResults,
        icon: null,
        visible: this.props.OpenTripMapPlacesList.length > 0,
      },
      {
        label: "Remove all search Results",
        method: this.removeSearchResults,
        icon: null,
        visible: this.props.OpenTripMapPlacesList.length > 0,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Search/Add Menu",
      ModalMenuImage: (
        <Ionicons
          name="add-circle-outline"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
      ModalMenuPlace: null,
    });
  };

  // addAllResultsToGuide = () => {
  //   state.SearchResultsPlacesList.forEach((result) => {
  //     result.Category = ["53"]; //Search
  //    this.props.Guide.places.addPlace(result);
  //   });
  //   state.SearchResultsPlacesList = [];
  //   return state;
  // },

  createMapMenu = () => {
    let menuList = [
      {
        label: "Get current location",
        method: this.displayCurrentLocation,
        icon: null,
        visible: true,
        info: "Display the latitude and longitude of the current location.",
      },
      {
        label: "Center to current location",
        method: this.CenterMapToMyLocation,
        icon: null,
        visible: true,
      },
      {
        label: "Track my location",
        method: this.trackMyLocation,
        icon: this.props.TrackLocation ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      // {
      //   label: "Move map while tracking",
      //   method: this.moveMapWhileTracking,
      //   icon: this.props.ShowLocation ? <Ionicons name="checkmark-circle-outline" size={20} /> : null,
      //   visible: this.props.TrackLocation,
      // },
      // {
      //   label: "Show place names",
      //   method: this.showPlaceNames,
      //   icon: this.props.displayCallout ? <Ionicons name="checkmark-circle-outline" size={20} /> : null,
      //   visible: this.props.user_info.edit_mode != "Off",
      // },
      {
        label: "Fit all places",
        method: this.fitAllPlaces,
        icon: null,
        visible: true,
      },
      {
        label: "Satellite View",
        method: this.showSatelliteView,
        icon:
          this.state.mapType == "satellite" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Map Menu",
      ModalMenuImage: (
        <Ionicons
          name="menu"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
      ModalMenuPlace: null,
    });
  };

  toggleModalMenu = () => {
    this.setState({ visibleModalMenu: false });
  };

  directionsMarker = null;
  createDirectionsMenu = (marker, index) => {
    this.directionsMarker = { marker: marker, index: index };
    let menuList = [
      {
        label: "Delete directions Marker",
        method: this.DeleteDirectionMarker,
        icon: null,
        visible: true,
        info: "Get the latitude and longitude of the location just clicked on the map.",
      },
      {
        label: "Delete all directions Markers",
        method: this.DeleteDirectionsMarkers,
        icon: null,
        visible: true,
        info: "Get the latitude and longitude of the location just clicked on the map.",
      },
      {
        label: "Show Directions",
        method: () => this.showDirections(null),
        icon: null,
        visible: true,
        info: "Set the guides location as the location just clicked on the map. Note: this is default guide location.",
      },
    ];
    const _MenuModalArgs = {
      Show: true,
      Image: null,
      List: menuList,
      Heading: "Directions Menu",
      Place: null,
    };
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Directions Menu",
      ModalMenuImage: null,
      ModalMenuPlace: null,
    });
  };

  DeleteDirectionMarker = () => {
    if (this.directionsMarker.marker === "fromMarker") {
      this.setState({ FromLocation: null });
    }
    if (this.directionsMarker.marker === "toMarker") {
      this.setState({ ToLocation: null });
    }
    if (this.directionsMarker.marker === "waypointMarker") {
      let way = JSON.parse(JSON.stringify(this.state.WaypointLocations));
      way.splice(this.directionsMarker.index, 1);
      this.setState({ WaypointLocations: way });
    }
  };

  DeleteDirectionsMarkers = () => {
    this.setState({
      FromLocation: null,
      ToLocation: null,
      WaypointLocations: [],
    });
  };
  // getBoundsPoly = () => {

  // };
  // centerMapToPlaces = (places) => {
  //   const maxMins = this.props.Guide.places.getMaxMinLatLon(places, null);
  //   let MapBounds = {
  //     north: maxMins.max_lat + 0.001,
  //     south: maxMins.min_lat - 0.001,
  //     west: maxMins.min_lon - 0.001,
  //     east: maxMins.max_lon + 0.001,
  //   };
  //   return(MapBounds);
  // };

  sortedPlaces = [];
  getPlaceIndex = (marker) => {
    let index = this.sortedPlaces.findIndex((x) => x.ID === marker.ID);
    if (index !== -1) return (index + 1).toString();
    return " ";
  };

  // stopTrackingViewChanges = () => {
  //   this.setState(() => ({
  //     tracksViewChanges: false,
  //   }));
  // };

  render() {
    //console.log("Refresh");
    //this.setState({ tracksViewChanges: true });
    //setTimeout(() => this.setState({ tracksViewChanges: false }, 1000));
    this.sortedPlaces = this.props.Guide.getAllScheduledPlaces(
      this.props.ScheduleName
    );
    this.sortedPlaces.sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
    );

    //console.log(this.props.polylines);
    let placesToDisplay = this.props.MarkersToDisplay;
    //if (this.state.Places != null) placesToDisplay = this.state.Places;
    let MapRegion = {
      latitude: this.props.Guide.attributes.base_location.latitude,
      latitudeDelta: 0.11,
      longitude: this.props.Guide.attributes.base_location.longitude,
      longitudeDelta: 0.071,
    };
    if (this.props.Guide != null && placesToDisplay.length != 0)
      MapRegion = this.props.Guide.places.getMapRegion(
        placesToDisplay,
        null,
        null
      );

    let placesWithoutPaths = placesToDisplay.filter(
      (place) => place.PType == "Icon"
    );
    //console.log("placesToDisplay", placesToDisplay);
    //console.log("MapRegion", MapRegion);

    let polyshapes = [];
    // if (this.state.Places != null) {
    //   this.state.Places.forEach((place) => {
    //     let index = this.props.polylines.findIndex((x) => x.place.ID == place.ID);
    //     if (index != -1) polyshapes.push(this.props.polylines[index]);
    //   });
    //   //placesToDisplay = this.state.Places;
    // } else {
    placesToDisplay = this.props.MarkersToDisplay;
    polyshapes = this.props.polylines;
    // }

    //console.log("marker.getPOIImage(this.props.Guide)", placesWithoutPaths[0].getPOIImage(this.props.Guide));
    //console.log("MapRegion", MapRegion);
    //console.log("Place null?", this.state.Place == null);
    //console.log("placesWithoutPaths", placesWithoutPaths);
    //if (typeof this.props.polylines != "undefined")//console.log(this.props.polylines[0].place.PType);
    return (
      <SafeAreaView
        style={styles.container}
        onLayout={(event) =>
          this.setState(
            {
              Width_Layout: event.nativeEvent.layout.width,
              Height_Layout:
                event.nativeEvent.layout.height -
                (Platform.OS === "ios" ? 15 : 0),
            },
            () => this.DetectOrientation()
          )
        }
      >
        <View style={styles.headerBar}>
          {/* <View style={styles.headerBgLeft}> */}
          {this.state.visibleSearch == false ? (
            <View flex={1} marginLeft={10}>
              <TouchableOpacity
                onPress={() => {
                  this.navigateBack();
                }}
              >
                <View justifyContent={"center"} alignItems={"center"}>
                  <FontAwesome
                    name="long-arrow-left"
                    size={30}
                    style={styles.iconImage}
                  />
                  <Text style={styles.iconText}>BACK</Text>
                </View>
              </TouchableOpacity>
            </View>
          ) : null}
          {this.state.visibleSearch == true ? (
            <View
              style={{
                flex: 4,
                marginLeft: 5,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View flex={3} style={GlobalStyles.roundedViewOutlineSkinny}>
                <TextInput
                  placeholder="Search"
                  value={this.state.searchTextValue}
                  onChangeText={this.onChangeText}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.input}
                ></TextInput>
              </View>

              {/* {this.state.searchTextValue != "" ? ( */}
              <View flex={1} marginLeft={5}>
                <TouchableOpacity onPress={() => this.cancelTextSearch()}>
                  <View justifyContent={"center"} alignItems={"center"}>
                    <MaterialIcons
                      name="cancel"
                      size={30}
                      style={styles.iconImage}
                    />
                    <Text style={styles.iconText}>CANCEL</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}

          {this.state.visibleSearch == false ? (
            <View flex={1} marginLeft={5}>
              <TouchableOpacity onPress={() => this.makeSearchVisible()}>
                <View justifyContent={"center"} alignItems={"center"}>
                  <Ionicons name="search" size={30} style={styles.iconImage} />
                  <Text style={styles.iconText}>FIND</Text>
                </View>
              </TouchableOpacity>
            </View>
          ) : null}
          {/* </View> */}
          {/* <View marginLeft={20} style={styles.headerBgRight}> */}
          {/* <View flex={1} flexDirection="row"> */}
          <View flex={1}>
            <TouchableOpacity onPress={() => this.createSearchMenu()}>
              <View justifyContent={"center"} alignItems={"center"}>
                <Ionicons
                  name="add-circle-outline"
                  size={30}
                  style={styles.iconImage}
                />
                <Text style={styles.iconText}>SEARCH</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View flex={1}>
            <TouchableOpacity onPress={() => this.showFilterMenu()}>
              <View justifyContent={"center"} alignItems={"center"}>
                <FontAwesome
                  name="filter"
                  size={30}
                  color={this.noFiltering() ? "#3598DB" : "#fdcb6e"}
                />
                <Text style={styles.iconText}>FILTER</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View flex={1}>
            <TouchableOpacity onPress={() => this.createMapMenu()}>
              <View justifyContent={"center"} alignItems={"center"}>
                <Ionicons name="menu" size={30} style={styles.iconImage} />
                <Text style={styles.iconText}>MENU</Text>
              </View>
            </TouchableOpacity>
          </View>
          {/* </View> */}
          <View>
            <View>
              <FilterMenu
                isVisible={this.state.visibleFilterMenu}
                nav={this.props.navigation}
                toggleMenu={this.toggleFilterMenu}
                place={this._place}
                menuList={null}
              ></FilterMenu>
            </View>
            <View>
              <ModalMenu
                isVisible={this.state.visibleModalMenu}
                nav={this.state.nav}
                toggleMenu={this.toggleModalMenu}
                ModalMenuPlace={this.state.ModalMenuPlace}
                menuList={this.state.ModalMenuList}
                heading={this.state.ModalMenuHeading}
                menu_image={this.state.ModalMenuImage}
              ></ModalMenu>
            </View>
          </View>
        </View>
        <Prompt
          title={"Enter search string"}
          defaultValue={this.state.defaultSection_title}
          inputPlaceholder=""
          placeholder="Search string"
           submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
          isVisible={this.state.visiblePrompt}
          onChangeText={(text) => {
            this.searchTextChanged(text);
          }}
          onCancel={() => {
            this.setState({
              promptValue: "",
              visiblePrompt: false,
            });
          }}
          onSubmit={() => this.searchStringEntered()}
        />
        <View style={{ height: "100%", width: "100%" }}>
          {this.state.activityIndicator == true ? (
            <View style={styles.activity}>
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          ) : null}
          {/* <View style={{ flex: 100 }}> */}
          <MapView
            provider={PROVIDER_GOOGLE}
            // style={styles.mapStyle}
            style={this.getMapStyle()}
            //style={styles.map}
            mapType={this.state.mapType}
            // showsUserLocation={true}
            // showsMyLocationButton={true}
            ref={(ref) => {
              this.mapRef = ref;
            }}
            moveOnMarkerPress={false}
            initialRegion={MapRegion} //{this.props.MapRegion}
            //region={this.centermapr}
            onRegionChangeComplete={this.onRegionChangeComplete}
            onPanDrag={this.onRegionChangeComplete}
            onPoiClick={this.onPoiClick}
            onMapReady={this.onMapReady}
            onLongPress={this.mapLongPress}
            showsIndoors={false}
            // onLayout={() =>
            //   this.mapRef.fitToCoordinates(>placesToDisplay, {
            //     edgePadding: { top: 50, right: 10, bottom: 10, left: 10 },
            //     animated: false,
            //   })
            // }
          >
            {/* onLayout={this.mapRef.fitToElements(true)} */}
            {/* <Marker
              coordinate={{
                latitude: this.state.CenterOfMap.latitude,
                longitude: this.state.CenterOfMap.longitude,
              }}
              title={"Center"}
              key={"Center"}
            >
              <View justifyContent={"center"} alignItems={"center"}>
                <Image style={styles.image} source={require("../assets/images/reticle.png")}></Image>
              </View>
            </Marker> */}
            {this.state.FromLocation !== null ? (
              <Marker
                zIndex={5000}
                tracksViewChanges={this.state.tracksViewChanges}
                fadeDuration={0}
                coordinate={{
                  latitude: this.state.FromLocation.Lat,
                  longitude: this.state.FromLocation.Longi,
                }}
                // title={"From"}
                key={"From"}
                onPress={() => this.createDirectionsMenu("fromMarker", null)}
              >
                {/* <View justifyContent={"center"} alignItems={"center"}> */}
                <Image
                  //onLoad={this.stopTrackingViewChanges}
                  style={styles.image}
                  source={require("../assets/images/from.png")}
                ></Image>
                {/* </View> */}
              </Marker>
            ) : null}
            {this.state.ToLocation !== null ? (
              <Marker
                zIndex={500}
                tracksViewChanges={this.state.tracksViewChanges}
                fadeDuration={0}
                coordinate={{
                  latitude: this.state.ToLocation.Lat,
                  longitude: this.state.ToLocation.Longi,
                }}
                //title={"To"}
                key={"To"}
                onPress={() => this.createDirectionsMenu("toMarker", null)}
              >
                <View justifyContent={"center"} alignItems={"center"}>
                  <Image
                    //onLoad={this.stopTrackingViewChanges}
                    style={styles.image}
                    source={require("../assets/images/to.png")}
                  ></Image>
                </View>
              </Marker>
            ) : null}
            {this.state.WaypointLocations.map((waypoint, index) => (
              <Marker
                zIndex={5000 + index}
                tracksViewChanges={this.state.tracksViewChanges}
                fadeDuration={0}
                coordinate={{
                  latitude: waypoint.Lat,
                  longitude: waypoint.Longi,
                }}
                //title={`waypoint: ${index}`}
                key={`way${index}`}
                onPress={() =>
                  this.createDirectionsMenu("waypointMarker", index)
                }
              >
                <View justifyContent={"center"} alignItems={"center"}>
                  <Image
                    //onLoad={this.stopTrackingViewChanges}
                    style={styles.image}
                    source={require("../assets/images/waypoint.png")}
                  ></Image>
                </View>
              </Marker>
            ))}
            {this.props.TrackLocation && this.state.TrackedLocation !== null ? (
              <Marker
                tracksViewChanges={this.state.tracksViewChanges}
                fadeDuration={0}
                //draggable
                coordinate={{
                  latitude: this.state.TrackedLocation.coords.latitude,
                  longitude: this.state.TrackedLocation.coords.longitude,
                }}
                //onMarkerDragEnd={this.onMarkerDragEnd(item)}
                title={"Here"}
                key={"Here"}
              >
                <View justifyContent={"center"} alignItems={"center"}>
                  <Image
                    //onLoad={this.stopTrackingViewChanges}
                    style={styles.image}
                    source={require("../assets/images/here.png")}
                  ></Image>
                </View>
              </Marker>
            ) : null}
            {placesWithoutPaths.map((marker, index) => (
              <Marker
                //tracksViewChanges={false}
                fadeDuration={0}
                //draggable
                coordinate={{
                  latitude: parseFloat(marker.Lat),
                  longitude: parseFloat(marker.Longi),
                }}
                //onMarkerDragEnd={this.onMarkerDragEnd()}
                //title={"AAA"}
                key={index} //{marker.ID}
                onPress={(event) => this.handleMarkerPress(marker)}
                // ref={this.markerRef}
                // image={
                //   this.isSearchResult(marker.Source)
                //     ? require("../assets/images/search.png")
                //     : marker.getPOIImage(this.props.Guide)
                // }
                //icon={marker.getPOIImage(this.props.Guide)}
                // icon={{
                //   url: marker.getPOIImage(this.props.Guide),
                //   scaledSize: new this.props.google.maps.Size(25, 25),
                // }}
              >
                {this.isSearchResult(marker.Source) ? (
                  <Image
                    style={styles.icon}
                    source={require("../assets/images/search.png")}
                  ></Image>
                ) : null}

                {typeof marker.getPOIImage(this.props.Guide) != "string" ? (
                  <Image
                    style={styles.icon}
                    source={marker.getPOIImage(this.props.Guide)}
                  ></Image>
                ) : (
                  <Image
                    style={styles.icon}
                    source={{ uri: marker.getPOIImage(this.props.Guide) }}
                  ></Image>
                )}
                {/* {this.props.displayCallout ? (
                  <View>
                    <View width={150} backgroundColor={"#fff"} justifyContent={"center"} alignItems={"center"}>
                      <Text numberOfLines={1} ellipsizeMode="tail">
                        {marker.Name}
                      </Text>
                    </View>
                    <View justifyContent={"center"} alignItems={"center"}>
                      {this.isSearchResult(marker.Source) ? (
                        <Image style={styles.image} source={require("../assets/images/search.png")}></Image>
                      ) : (
                        <Image style={styles.image} source={marker.getPOIImage(this.props.Guide)}></Image>
                      )}
                    </View>
                  </View>
                ) : null} */}
                {/* {Platform.OS !== "ios" ? (
                  <View justifyContent={"center"} alignItems={"center"}>
                    {this.isSearchResult(marker.Source) ? (
                      <Image
                        //onLoad={this.stopTrackingViewChanges}
                        source={require("../assets/images/search.png")}
                      ></Image>
                    ) : null}

                    {typeof marker.getPOIImage(this.props.Guide) != "string" ? (
                      <View>
                        <Text style={{ color: "#ff0000", textAlign: "center" }}>{this.getPlaceIndex(marker)}</Text>
                        <Image
                          //onLoad={this.stopTrackingViewChanges}
                          source={marker.getPOIImage(this.props.Guide)}
                        ></Image>
                      </View>
                    ) : (
                      <View>
                        <Text style={{ color: "#ff0000", textAlign: "center" }}>{this.getPlaceIndex(marker)}</Text>
                        <Image
                          //onLoad={this.stopTrackingViewChanges}
                          style={GlobalStyles.icon}
                          source={{ uri: marker.getPOIImage(this.props.Guide) }}
                        ></Image>
                      </View>
                    )}
                  </View>
                ) : null} */}

                {/* )} */}
                {/* {this.props.displayCallout ? ( */}
                <Callout
                  onPress={(callout) => this.handleCalloutPress(callout)}
                >
                  <View
                    width={150}
                    backgroundColor={"#fff"}
                    justifyContent={"center"}
                    alignItems={"center"}
                  >
                    <Text numberOfLines={1} ellipsizeMode="tail">
                      {marker.Name}
                    </Text>
                  </View>
                </Callout>
                {/* ) : null} */}
              </Marker>
            ))}
            {polyshapes.map((polyline, index) =>
              polyline.place.PType == "PolyLine" ? (
                <Polyline
                  tappable={true}
                  key={index}
                  onPress={(event) => this.handlepolylinePress(polyline)}
                  coordinates={polyline.coordinates}
                  strokeColor={"rgba(255, 0, 0, 0.30)"}
                  lineDashPattern={[50, 10]}
                  strokeWidth={5}
                />
              ) : (
                <Polygon
                  tappable={true}
                  key={index}
                  onPress={(event) => this.handlepolylinePress(polyline)}
                  coordinates={polyline.coordinates}
                  strokeColor={"rgba(0, 0, 255, 0.20)"}
                  strokeWidth={3}
                  fillColor={"rgba(0, 0, 255, 0.05)"}
                />
              )
            )}
            {/* <Polygon
                  tappable={true}
                  key={index}
                  onPress={(event) => this.handlepolylinePress(polyline)}
                  coordinates={getBoundsPoly}
                  strokeColor={"rgba(0, 0, 255, 0.20)"}
                  strokeWidth={3}
                  fillColor={"rgba(0, 0, 255, 0.05)"}
                /> */}
          </MapView>
        </View>
        <View
          style={
            Platform.OS == "ios" ? styles.bottomView_ios : styles.bottomView
          }
        >
          <BottomNavigation
            cur_screen="Places"
            navigation={this.props.navigation}
          ></BottomNavigation>
        </View>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  icon: {
    width: 42,
    height: 42,
    //resizeMode: "contain",
    //borderRadius: 10,
    //overflow: "hidden",
  },
  roundedViewOutline: {
    marginTop: 5,
    paddingTop: 5,
    paddingBottom: 5,
    marginLeft: 5,
    marginRight: 5,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#3598DB",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.VERY_LIGHT_GRAY,
    marginBottom: Platform.OS === "ios" ? 15 : 0,
  },
  mapStyle: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  },
  headerBar: {
    marginTop: 50,
    height: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  headerBgLeft: {
    flex: 6,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: "#ffffff",
    alignItems: "center",
    height: 50,
  },
  headerBgRight: {
    flex: 5,
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#ffffff",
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
    color: "#3598DB",
  },
  iconImage: {
    color: "#3598DB",
  },
  itemPercent: {
    fontSize: 18,
    height: 45,
    color: "#16a085",
  },
  item: {
    fontSize: 20,
    height: 45,
    flex: 1,
  },
  editIcons: {
    padding: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formContainer: {
    flex: 2,
    padding: 30,
    width: 300,
  },
  buttonContainer: {
    backgroundColor: "#2980b9",
    paddingVertical: 15,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
  menu: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3498db",
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000000",
  },
  bottomViewxx: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },
  bottomView: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },
  bottomView_ios: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 70,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },
  image: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
  acivity: {
    flex: 1,
    width: "100%",
    position: "absolute",
    top: 300,
  },
  input: {
    //flex: 1,
    //minWidth: 200,
    fontSize: 16,
    backgroundColor: "rgba(255,255,255,1)",
    //marginBottom: 10,
  },
});
function mapStateToProps(state) {
  return {
    MapToDisplay: state.theGuideReducer.MapToDisplay,
    MarkersToDisplay: state.theGuideReducer.MarkersToDisplay,
    MapRegion: state.theGuideReducer.MapRegion,
    activityIndicator: state.theGuideReducer.activityIndicator,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    FilterFavorites: state.theGuideReducer.FilterFavorites,
    FilterVisited: state.theGuideReducer.FilterVisited,
    FilterNotVisited: state.theGuideReducer.FilterNotVisited,
    FilterNotVisited: state.theGuideReducer.FilterNotVisited,
    DatesFilter: state.theGuideReducer.DatesFilter,
    PlacesFilter: state.theGuideReducer.PlacesFilter,
    ChoosePlacesList: state.theGuideReducer.ChoosePlacesList,
    GroupsFilter: state.theGuideReducer.GroupsFilter,
    GroupsHide: state.theGuideReducer.GroupsHide,
    CategoriesFilter: state.theGuideReducer.CategoriesFilter,
    displayCallout: state.theGuideReducer.displayCallout,
    polylines: state.theGuideReducer.polylines,
    SearchText: state.theGuideReducer.SearchText,
    OpenTripMapPlaces: state.theGuideReducer.OpenTripMapPlaces,
    PlacesSearchMode: state.theGuideReducer.PlacesSearchMode,
    FilterSearched: state.theGuideReducer.FilterSearched,
    GooglePlaces: state.theGuideReducer.GooglePlaces,
    Flickr: state.theGuideReducer.Flickr,
    Attractions: state.theGuideReducer.Attractions,
    Wikipedia: state.theGuideReducer.Wikipedia,
    user_info: state.theGuideReducer.user_info,
    ShowHiddenPlaces: state.theGuideReducer.ShowHiddenPlaces,
    TrackLocation: state.theGuideReducer.TrackLocation,
    ShowLocation: state.theGuideReducer.ShowLocation,
    CurrentLocation: state.theGuideReducer.CurrentLocation,
    FilterMustSee: state.theGuideReducer.FilterMustSee,
    PlacesToDisplay: state.theGuideReducer.PlacesToDisplay,
    ScheduleNames: state.theGuideReducer.ScheduleNames,
    ScheduleName: state.theGuideReducer.ScheduleName,
    SchedulesFilter: state.theGuideReducer.SchedulesFilter,
    Authorization: state.theGuideReducer.Authorization,
    DistanceFilter: state.theGuideReducer.DistanceFilter,
    owner_info: state.theGuideReducer.owner_info,
    creator_info: state.theGuideReducer.creator_info,
    ChooseDatesList: state.theGuideReducer.ChooseDatesList,
    CenterPlace: state.theGuideReducer.CenterPlace,
    PlaceTypeFilter: state.theGuideReducer.PlaceTypeFilter,
    OpenTripMapPlacesList: state.theGuideReducer.OpenTripMapPlacesList,
    GuideSettings: state.theGuideReducer.GuideSettings,
    DirectionsFromLocation: state.theGuideReducer.DirectionsFromLocation,
    DirectionsToLocation: state.theGuideReducer.DirectionsToLocation,
    DirectionsWaypointsLocation:
      state.theGuideReducer.DirectionsWaypointsLocation,
  };
}
Map.defaultProps = {
  children: null,
};

Map.propTypes = {
  children: PropTypes.any,
};
function mapDispatchToProps(dispatch) {
  return {
    onShowPlaceInMap: (place) => dispatch(showPlaceInMap(place)),
    ontogglePlaceAsFavorite: (place) => dispatch(togglePlaceAsFavorite(place)),
    ontogglePlaceAsVisited: (place) => dispatch(togglePlaceAsVisited(place)),
    onSetSortBy: (sortby) => dispatch(setSortBy(sortby)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onDeletePlace: (guide_id) => dispatch(deletePlace(guide_id)),
    onSetSearchText: (searchText) => dispatch(setSearchText(searchText)),
    onToggleFavoritesFilter: (show) => dispatch(toggleFavoritesFilter(show)),
    onToggleVisitedFilter: (show) => dispatch(toggleVisitedFilter(show)),
    onToggleNotVisitedFilter: (show) => dispatch(toggleNotVisitedFilter(show)),

    onSetCurrentLocation: (location) => dispatch(setCurrentLocation(location)),
    onClearAllFilters: () => dispatch(clearAllFilters()),
    ongetChoosePlacesList: () => dispatch(getChoosePlacesList()),
    ongetChooseDatesList: () => dispatch(getChooseDatesList()),
    onSetPlacesFilter: (places) => dispatch(setPlacesFilter(places)),
    onSetCategoriesFilter: (categories) =>
      dispatch(setCategoriesFilter(categories)),
    onSetGroupsFilter: (groups) => dispatch(setGroupsFilter(groups)),
    onSetGroupsHide: (groups) => dispatch(setGroupsHide(groups)),

    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
    onGetScheduleToDisplay: (guide_id) =>
      dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onShowCallout: (_showCallout) => dispatch(showCallout(_showCallout)),
    onSearchOpenTripMapPlacesBB: (bbox, limit, types, rate) =>
      dispatch(searchOpenTripMapPlacesBB(bbox, limit, types, rate)),
    onSetOpenTripMapPlacesBB: (places) =>
      dispatch(setOpenTripMapPlacesBB(places)),
    onsetPlacesSearchMode: (searchMode) =>
      dispatch(setPlacesSearchMode(searchMode)),
    onAddSearchResultToGuide: (place, all) =>
      dispatch(addSearchResultToGuide(place, all)),
    onsetActivityIndicator: (value) => dispatch(setActivityIndicator(value)),
    onSetSearchResultsFilter: (value) =>
      dispatch(setSearchResultsFilter(value)),
    onAddPlace: (place) => dispatch(addPlace(place)),
    onSetShowHiddenPlaces: (show_hidden_places) =>
      dispatch(setShowHiddenPlaces(show_hidden_places)),
    onSetTrackLocation: (value) => dispatch(setTrackLocation(value)),
    onSetShowLocation: (value) => dispatch(setShowLocation(value)),
    onToggleMustSeeFilter: (show) => dispatch(toggleMustSeeFilter(show)),
    onSetSchedulesFilter: (schedule_names) =>
      dispatch(setSchedulesFilter(schedule_names)),
    onGetScheduleNames: () => dispatch(getScheduleNames()),
    onSetDistanceFilter: (distance) => dispatch(setDistanceFilter(distance)),
    onSetCenterPlace: (value) => dispatch(setCenterPlace(value)),
    onSetPlaceTypeFilter: (value) => dispatch(setPlaceTypeFilter(value)),
    onsetDirectionsFromLocation: (value) =>
      dispatch(setDirectionsFromLocation(value)),
    onsetDirectionsToLocation: (value) =>
      dispatch(onsetDirectionsToLocation(value)),
    onsetDirectionsWaypointsLocation: (value) =>
      dispatch(onsetDirectionsWaypointsLocation(value)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Map);
