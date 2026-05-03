import { Component } from "react";
import {
  Image,
  Platform,
  StyleSheet,
  View,
  Alert,
  Dimensions,
  ActivityIndicator,
  TextInput,
  Linking,
  KeyboardAvoidingView,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "../components/primitives";
import TripSegmentedControl from "../Navigation/TripSegmentedControl";
import {
  SEMANTIC_COLORS,
  SPACING,
  RADIUS,
  BORDER_WIDTH,
  FONT_SIZE,
} from "../theme";
import { connect } from "react-redux";
import { Ionicons, FontAwesome, MaterialIcons } from "@expo/vector-icons";
import {
  showPlaceInMap,
  togglePlaceAsFavorite,
  togglePlaceAsVisited,
  getPlacesToDisplay,
  getMapToDisplay,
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
  showCallout,
  searchOpenTripMapPlacesBB,
  setOpenTripMapPlacesBB,
  setPlacesSearchMode,
  addSearchResultToGuide,
  setActivityIndicator,
  setSearchResultsFilter,
  addPlace,
  setShowHiddenPlaces,
  setShowHiddenPlace,
  setTrackLocation,
  setRecordLocationPath,
  setTrackLocationLastTime,
  setTrackLocationPath,
  setShowLocation,
  toggleMustSeeFilter,
  setSchedulesFilter,
  getScheduleNames,
  setDistanceFilter,
  setCenterPlace,
  setPlaceTypeFilter,
  setDirectionsFromLocation,
  setDirectionsToLocation,
  setDirectionsWaypointsLocation,
  modifyPlace,
} from "../Store/Actions/Actions";
import MapView, {
  Marker,
  Callout,
  Polyline,
  Polygon,
  PROVIDER_GOOGLE,
  PROVIDER_DEFAULT,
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
//import BottomSheet from "../components/BottomSheet";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import ModalMenu from "../components/ModalMenu";
import ModalDialog from "../components/ModalDialog";
import PropTypes from "prop-types";
import Group from "../Models/Group";

const SCREEN_HEIGHT = Dimensions.get("screen").height; // device height
const STATUS_BAR_HEIGHT = StatusBar.currentHeight || 24;
const WINDOW_HEIGHT = Dimensions.get("window").height;
const NAV_BAR_HEIGHT = Math.floor(
  SCREEN_HEIGHT - WINDOW_HEIGHT - STATUS_BAR_HEIGHT
);

let place_visited = false;
let place_bucketList = false;
class Map extends Component {
  constructor(props) {
    super(props);
    //let place = this.props.route?.params?.place
    let places = this.props.route?.params?.places;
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
      MapRegion: null,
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
      // panelProps: {
      //   fullWidth: true,
      //   openLarge: false,
      //   showCloseButton: true,
      //   allowTouchOutside: true,
      //   onClose: () => this.closePanel(),
      //   onPressCloseButton: () => this.closePanel(),
      // },
      isPanelActive: false,
      PanelHtml: "",
      //SheetIndex: -1,
      modalVisible: false,
    };
    // this.handleSheetChange = this.handleSheetChange.bind(this);
  }

  // closePanel = () => {
  //   setTimeout(() => this.setState({ isPanelActive: false }), 100);
  // };

  // LOCATION_TASK_NAME = "LOCATION_TASK_NAME";
  // foregroundSubscription = null;

  componentDidMount() {
    this.DetectOrientation();
    this._firstTime = true;
    this.load();
    this.props.navigation.addListener("focus", this.load);
    // Define the background task for location tracking
    // TaskManager.defineTask(this.LOCATION_TASK_NAME, async ({ data, error }) => {
    //   if (error) {
    //     console.error(error);
    //     return;
    //   }
    //   if (data) {
    //     // Extract location coordinates from data
    //     const { locations } = data;
    //     const location = locations[0];
    //     if (location) {
    //       console.log("Location in background", location.coords);
    //     }
    //   }
    // });
  }

  //   // Don't track if it is already running in background
  //   const hasStarted = await Location.hasStartedLocationUpdatesAsync(
  //     this.LOCATION_TASK_NAME
  //   )
  //   if (hasStarted) {
  //     console.log("Already started")
  //     return
  //   }

  //   await Location.startLocationUpdatesAsync(this.LOCATION_TASK_NAME, {
  //     // For better logs, we set the accuracy to the most sensitive option
  //     accuracy: Location.Accuracy.BestForNavigation,
  //     // Make sure to enable this notification if you want to consistently track in the background
  //     showsBackgroundLocationIndicator: true,
  //     foregroundService: {
  //       notificationTitle: "Location",
  //       notificationBody: "Location tracking in background",
  //       notificationColor: "#fff",
  //     },
  //   })
  // }

  // // Stop location tracking in background
  // stopBackgroundUpdate = async () => {
  //   const hasStarted = await Location.hasStartedLocationUpdatesAsync(
  //     this.LOCATION_TASK_NAME
  //   )
  //   if (hasStarted) {
  //     await Location.stopLocationUpdatesAsync(this.LOCATION_TASK_NAME)
  //     console.log("Location tacking stopped")
  //   }
  // }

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
    setTimeout(() => this.centerIfPlaces(), 1000);
  };

  centerIfPlaces = () => {
    //console.log("centerIfPlaces", this.state.centeredFlag);
    //if (this.state.centeredFlag !== true) {
    let places = this.props.route?.params?.places;
    let centerAll = this.props.route?.params?.centerAll;
    if (places != null) {
      //console.log("call centerMapToPlaces");
      this.centerMapToPlaces(places);

      //setTim
      // if(eout(() => this.centerMapToPlaces(places), 1000);
    }
    if(centerAll === true)
      setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
    //}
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

  handleMarkerPress(marker, e) {
    //console.log("handleMarkerPress");
    e.stopPropagation();
    this._place = marker;
    // let html = this._place.Info;
    // if (html === "") html = Place.createImageHTML(this._place.Photo_m, null, "medium");

    // this.setState({
    //   PanelHtml: html,
    //   isPanelActive: true,
    //   placeVisited: this._place.Visited,
    //   placeFavorite: this._place.Favorite,
    // });
    // this._BottomSheetRef.snapToIndex(1);
    //this.setState({ placeVisited: this._place.Visited, placeFavorite: this._place.Favorite });
    this.createPlaceMenu(e);
  }

  // _BottomSheetRef = null;
  // handleSheetChange(index) {
  //   this.setState({ SheetIndex: index });
  // }

  handleCalloutPress(e) {
    //console.log("handleCalloutPress");

    // let html = this._place.Info;
    // if (html === "") html = Place.createImageHTML(this._place.Photo_m, null, "medium");

    // console.log("handleCalloutPress", html);
    // this.setState({
    //   PanelHtml: html,
    //   isPanelActive: true,
    //   placeVisited: this._place.Visited,r
    //   placeFavorite: this._place.Favorite,
    // });

    //this.setState({ visiblePlaceMenu: true });
    //if (this.isSearchResult(item.Source)) this.createSearchMenu();
    //else

    this._createPlaceMenu(e);

    return;
  }

  handlepolylinePress = async (polyline, e) => {
    this._place = polyline.place;
    console.log("handlepolylinePress");
    e.stopPropagation();
    // let loc = await this.mapRef.coordinateForPoint(e.nativeEvent.position);
    // console.log("handlepolylinePress", loc);
    // const closest = polyline.place.findClosestPointInPath(loc.latitude, loc.longitude);
    // console.log("closest", closest);
    // if (closest !== null) {
    //   this.testVideo(polyline.place, closest.elapsed_time);
    //   return;
    // }
    this.createPlaceMenu(e);
  };

  showPlaceInMap = (item) => {
    //this.centerMapTo(parseFloat(this._place.Lat), parseFloat(this._place.Longi));
    let hiddenPlacesToShow = this.props.showHiddenPlace;
    hiddenPlacesToShow.push(this._place);
    this.props.onSetShowHiddenPlace(hiddenPlacesToShow);
    this.centerMapToPlaces([this._place]);
  };

  centerMapToPlaces = (places) => {
    //console.log("centerMapToPlaces", places);
    this.setState(() => ({ centeredFlag: true }));
    // if (places.length === 1) {
    //   //console.log("centerMapToPlaces2");
    //   this.centerMapTo(places[0].Lat, places[0].Longi);
    //   return;
    // }
    if (this.mapRef == null) return;
    let mapCorners = this.props.Guide.places.getMapCorners(
      places,
      null,
      null,
      null,
      true
    );
    const DEFAULT_PADDING = { top: 100, right: 50, bottom: 100, left: 50 };
    //console.log("mapCorners", mapCorners);
    try {
      this.mapRef.fitToCoordinates(mapCorners, {
        edgePadding: DEFAULT_PADDING,
        animated: false,
      });
    } catch (e) {
      //console.log("mapCorners", mapCorners);
      return;
    }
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

  regionToBox = () => {
    let region = this.state.MapRegion;
    const markers = [
      {
        latitude: region.latitude - region.latitudeDelta,
        longitude: region.longitude - region.longitudeDelta,
      },
      {
        latitude: region.latitude - region.latitudeDelta,
        longitude: region.longitude + region.longitudeDelta,
      },
      {
        latitude: region.latitude + region.latitudeDelta,
        longitude: region.longitude + region.longitudeDelta,
      },
      {
        latitude: region.latitude + region.latitudeDelta,
        longitude: region.longitude - region.longitudeDelta,
      },
    ];
    return markers;
  };

  centerMapToNewest = (lat, lon) => {
    if (this.mapRef == null) return;
    const mapCorners = this.regionToBox();
    const DEFAULT_PADDING = { top: 100, right: 50, bottom: 100, left: 50 };
    this.mapRef.fitToCoordinates(mapCorners, {
      edgePadding: DEFAULT_PADDING,
      animated: false,
    });
    // let region = JSON.parse(JSON.stringify(this.state.MapRegion));
    // if (region === null) return;
    // region.latitude = lat;
    // region.longitude = lon;
    // this.mapRef.animateToRegion(region);
  };

  centerMapToOld = (lat, lon) => {
    if (this.mapRef == null) return;
    let camera = this.mapRef.getCamera();
    const temp_coordinate = { latitude: lat, longitude: lon };
    this.mapRef.animateCamera(
      {
        center: temp_coordinate,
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
      Linking.openURL(link).catch((er) => {
        Alert.alert("Failed to open Link: " + er.message);
      });
      // this.props.navigation.navigate("StreetView", {
      //   place: null,
      //   mode: "url",
      //   url_string: link,
      //   title: "Place Info",
      // });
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
    const latitude = this._place.Lat;
    const longitude = this._place.Longi;
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    Linking.openURL(url)
      .catch(err => console.error('An error occurred', err));
    // this.props.navigation.navigate("StreetView", {
    //   place: this._place,
    //   mode: "map",
    //   title: "Goggle Maps",
    // });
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
    // this.setState({ ToLocation: { Lat: this._place.Lat, Longi: this._place.Longi } });
    this.props.onsetDirectionsToLocation({
      Lat: this._place.Lat,
      Longi: this._place.Longi,
    });
    setTimeout(() => {
      this.showDirections({ Lat: this._place.Lat, Longi: this._place.Longi });
    }, 100);
  };

  setToLocationPOI = () => {
    this.props.onsetDirectionsToLocation({
      Lat: this._poi.coordinate.latitude,
      Longi: this._poi.coordinate.longitude,
    });
    //this.setState({ ToLocation: { Lat: this._poi.coordinate.latitude, Longi: this._poi.coordinate.longitude } });
    setTimeout(() => {
      this.showDirections({
        Lat: this._poi.coordinate.latitude,
        Longi: this._poi.coordinate.longitude,
      });
    }, 100);
  };

  setToLocationMap = () => {
    this.props.onsetDirectionsToLocation({
      Lat: this._mapCoordinate.latitude,
      Longi: this._mapCoordinate.longitude,
    });
    //this.setState({ ToLocation: { Lat: this._mapCoordinate.latitude, Longi: this._mapCoordinate.longitude } });
    setTimeout(() => {
      this.showDirections({
        Lat: this._mapCoordinate.latitude,
        Longi: this._mapCoordinate.longitude,
      });
    }, 100);
  };

  showDirections = (to_loc) => {
    if (to_loc === null) {
      Alert.alert("Must specify a 'To' location");
      return;
    }
    let waypoints = "";
    if (this.props.DirectionsWaypointsLocation.length !== 0) {
      waypoints = "&waypoints=";
      for (
        let i = this.props.DirectionsWaypointsLocation.length - 1;
        i >= 0;
        i--
      ) {
        waypoints += waypoints === "&waypoints=" ? "" : "|";
        waypoints += `${this.props.DirectionsWaypointsLocation[i].Lat},${this.props.DirectionsWaypointsLocation[i].Longi}`;
      }
    }
    let action = `https://www.google.com/maps/dir/?api=1&destination=${to_loc.Lat},${to_loc.Longi}${waypoints}`;
    if (this.props.DirectionsFromLocation !== null)
      action = `https://www.google.com/maps/dir/?api=1&origin=${this.props.DirectionsFromLocation.Lat},${this.props.DirectionsFromLocation.Longi}&destination=${to_loc.Lat},${to_loc.Longi}${waypoints}`;

    //console.log(action);
    Linking.openURL(action);
    //this._from_loc = null;
    //this.setState({ FromLocation: null });
    //this.setState({ ToLocation: null });
    //this.setState({ WaypointLocations: [] });
    this.props.onsetDirectionsToLocation(null);
    this.props.onsetDirectionsFromLocation(null);
    this.props.onsetDirectionsWaypointsLocation([]);
    // this.props.onsetDirectionsToLocation(null);
    // this.props.onsetDirectionsWaypointsLocation([]);
    //this._waypoints = [];
  };

  fromDirectionsPlace = () => {
    //this._from_loc = { Lat: this._place.Lat, Longi: this._place.Longi };
    //this.setState({ FromLocation: { Lat: this._place.Lat, Longi: this._place.Longi } });
    //this.setState({ WaypointLocations: [] });
    this.props.onsetDirectionsWaypointsLocation([]);
    this.props.onsetDirectionsFromLocation({
      Lat: this._place.Lat,
      Longi: this._place.Longi,
    });
    //this._waypoints = [];
  };

  fromDirectionsPOI = () => {
    //this._from_loc = { Lat: this._poi.coordinate.latitude, Longi: this._poi.coordinate.longitude };
    //this.setState({ FromLocation: { Lat: this._poi.coordinate.latitude, Longi: this._poi.coordinate.longitude } });
    //this.setState({ WaypointLocations: [] });
    this.props.onsetDirectionsWaypointsLocation([]);
    this.props.onsetDirectionsFromLocation({
      Lat: this._poi.coordinate.latitude,
      Longi: this._poi.coordinate.longitude,
    });
    //this._waypoints = [];
  };

  fromDirectionsMap = () => {
    //this._from_loc = { Lat: this._mapCoordinate.latitude, Longi: this._mapCoordinate.longitude };
    //this.setState({ FromLocation: { Lat: this._mapCoordinate.latitude, Longi: this._mapCoordinate.longitude } });
    //this.setState({ WaypointLocations: [] });
    this.props.onsetDirectionsWaypointsLocation([]);
    this.props.onsetDirectionsFromLocation({
      Lat: this._mapCoordinate.latitude,
      Longi: this._mapCoordinate.longitude,
    });
    //this._waypoints = [];
  };

  addWayPointPlace = () => {
    let waypoints = this.props.DirectionsWaypointsLocation;
    waypoints.push({ Lat: this._place.Lat, Longi: this._place.Longi });
    //this.setState({ WaypointLocations: waypoints });
    this.props.onsetDirectionsWaypointsLocation(waypoints);
  };

  addWayPointPOI = () => {
    let waypoints = this.props.DirectionsWaypointsLocation;
    waypoints.push({
      Lat: this._poi.coordinate.latitude,
      Longi: this._poi.coordinate.longitude,
    });
    this.props.onsetDirectionsWaypointsLocation(waypoints);
    //this._waypoints.push({ Lat: this._poi.coordinate.latitude, Longi: this._poi.coordinate.longitude });
  };

  addWayPointMap = () => {
    let waypoints = this.props.DirectionsWaypointsLocation;
    waypoints.push({
      Lat: this._mapCoordinate.latitude,
      Longi: this._mapCoordinate.longitude,
    });
    this.props.onsetDirectionsWaypointsLocation(waypoints);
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

  getRegionFromBoundary = () => {
    let dLat =
      Math.abs(
        Math.min(
          0.25,
          this.state.MapBoundaries.northEast.latitude -
            this.state.MapBoundaries.southWest.latitude
        )
      ) / 2;
    let dLon =
      Math.abs(
        Math.min(
          0.18,
          this.state.MapBoundaries.northEast.longitude -
            this.state.MapBoundaries.southWest.longitude
        )
      ) / 2;

    // if (deltaLat > deltaLon) deltaLat = deltaLon;
    // if (deltaLon > deltaLat) deltaLon = deltaLat;
    let cLat =
      (this.state.MapBoundaries.southWest.latitude +
        this.state.MapBoundaries.northEast.latitude) /
      2;
    let cLon =
      (this.state.MapBoundaries.southWest.longitude +
        this.state.MapBoundaries.northEast.longitude) /
      2;
    const Region = {
      latitude: cLat,
      longitude: cLon,
      latitudeDelta: deLat,
      longitudeDelta: dLon,
    };
    return Region;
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
      callback: this.ReverseGeocode,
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

  promptSearchStringInGoogle = () => {
    this.setState({ visiblePrompt: true, placeProvider: "google_search" });
  };

  promptSearchStringGoogle = () => {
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
    const center = {
      latitude:
        (this.state.MapBoundaries.southWest.latitude +
          this.state.MapBoundaries.northEast.latitude) /
        2,
      longitude:
        (this.state.MapBoundaries.southWest.longitude +
          this.state.MapBoundaries.northEast.longitude) /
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
    this.props.onClearAllFilters();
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
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
  };

  searchStringEntered = () => {
    if (this.state.placeProvider == "otm") this.otmTextSearch();
    else if (this.state.placeProvider == "google") this.googleTextSearch();
    else if (this.state.placeProvider == "wikipedia")
      this.wikipediaTextSearch();
    else if (this.state.placeProvider == "google_search")
      this.SearchInGoogleMaps();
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
    // Don't get details
    let places = this.props.Flickr.parsePhotosNoDetails(flickr_places);
    this.getFlickrDetailsCallback(places);
    //this.props.Flickr.getDetails(flickr_places, this.getFlickrDetailsCallback);
  };

  getFlickrDetailsCallback = (places) => {
    //console.log("getFlickrDetailsCallback", places);
    this.props.onSetOpenTripMapPlacesBB(places);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ activityIndicator: false });
    setTimeout(() => {
      this.fitAllPlaces();
    }, 100);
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
    let distancesList = [];
    let id = 0;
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
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 500);
  };

  CenterMapToMyLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      const location = await Location.getCurrentPositionAsync({
        enableHighAccuracy: false,
      });
      //console.log(location);
      this.centerMapTo(location.coords.latitude, location.coords.longitude);
    }
  };

  displayCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      const location = await Location.getCurrentPositionAsync({
        enableHighAccuracy: false,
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
        enableHighAccuracy: false,
      });
      return location;
    } else return null;
  };

  moveMapWhileTracking = () => {
    this.props.onSetShowLocation(!this.props.ShowLocation);
  };

  recordMyPath = () => {
    this.props.navigation.navigate("UserLocation");
    // this.props.onSetTrackLocationLastTime(0);
    // this.props.onSetRecordLocationPath(true);
    // this.props.onSetTrackLocationPath("");
    // this._trackMyLocation(true);
  };

  trackMyLocation = () => {
    if (this.props.TrackLocation == false) {
      this.props.onSetShowLocation(true);
      this.props.onSetTrackLocation(true);
      this._trackMyLocation(true);
    } else {
      this.setState({ TrackedLocation: null });
      this.props.onSetTrackLocation(false);
      this._trackMyLocation(false);
    }
  };

  _trackMyLocation = (start) => {
    if (start) {
      if (this._removeLocationUpdates == null) {
        this.startUserLocationUpdates();
      }
    } //if (this.props.TrackLocation === true || this.props.RecordLocationPath === true)
    else {
      if (this._removeLocationUpdates != null) {
        this._removeLocationUpdates();
        this._removeLocationUpdates = null;
      }
    }
  };

  _removeLocationUpdates = null;

  base62 = require("base62/lib/ascii");
  geohash = require("ngeohash");

  startUserLocationUpdates = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status != "granted") {
      return;
    }
    const returns = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Highest, //Location.Accuracy.BestForNavigation,
        timeInterval: 1000, //only for Android
        distanceInterval: 1,
      },
      (loc) => {
        // if (this.props.RecordLocationPath === true) {
        //   console.log("loc:", loc);
        //   let elapsedMseconds = 0;
        //   let lastTimeStamp = this.props.TrackLocationLastTime;
        //   if (lastTimeStamp === 0) {
        //     elapsedMseconds = loc.timestamp;
        //     this.props.onSetTrackLocationLastTime(loc.timestamp);
        //   } else elapsedMseconds = loc.timestamp - lastTimeStamp;
        //   console.log("elapsedMseconds", loc.timestamp, lastTimeStamp, elapsedMseconds);
        //   if ((elapsedMseconds > 1000 || lastTimeStamp === 0) && this.props.TrackLocationPath.length < 500000) {
        //     let path =
        //       this.props.TrackLocationPath +
        //       ";" +
        //       this.geohash.encode(loc.coords.latitude.toFixed(5), loc.coords.longitude.toFixed(5)) +
        //       "," +
        //       this.base62.encode(Math.round(elapsedMseconds / 1000));
        //     this.props.onSetTrackLocationLastTime(loc.timestamp);
        //     this.props.onSetTrackLocationPath(path);
        //     console.log("TrackLocationPath", this.props.TrackLocationPath);
        //   }
        // }
        if (this.props.ShowLocation)
          this.centerMapTo(loc.coords.latitude, loc.coords.longitude);
        if (this.props.TrackLocation) {
          this.setState({ TrackedLocation: loc });
          this.props.onSetCurrentLocation({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });
        }
        //this._trackMyLocation();
      }
    );
    this._removeLocationUpdates = returns.remove;
    //console.log(returns);
  };

  saveRecordedPath = () => {
    this.props.onSetRecordLocationPath(false);
    this.props.onSetTrackLocationLastTime(0);
    this._trackMyLocation(false);
    if (this.props.TrackLocationPath.length === 0) return;
    if (
      this.props.TrackLocationPath.length +
        JSON.stringify(this.props.Guide).length >
      900000
    ) {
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
    const DEFAULT_PADDING = { top: 100, right: 60, bottom: 220, left: 60 };
    this.mapRef.fitToCoordinates(mapCorners, {
      edgePadding: DEFAULT_PADDING,
      animated: false,
    });
    //console.log(markers);
  };

  onRegionChangeComplete = async (region) => {
    const MapBoundaries = await this.mapRef.getMapBoundaries();
    //console.log("MapBoundaries", MapBoundaries);
    const center = this.getCenterOfMap();
    //let _region = JSON.parse(JSON.stringify(region));
    this.setState({ MapBoundaries: MapBoundaries, CenterOfMap: center });
    //console.log("MapRegion", region);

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

  mapPress = (event) => {
    //console.log("mapLongPress");
    this._mapCoordinate = event.nativeEvent.coordinate;
    console.log("mapPress");
    this.createPlaceFromMap();
  };

  mapLongPress = (event) => {
    //console.log("mapLongPress");
    this._mapCoordinate = event.nativeEvent.coordinate;
    console.log("mapLongPress");
    this.createPlaceFromMap();
  };

  _mapCoordinate = null;
  createPlaceFromMap = () => {
    let menuList = [
      {
        label: "Add visited place here",
        method: this.addPlaceToMapV,
        icon: null,
        visible: true,
      },
      {
        label: "Add bucket list place here",
        method: this.addPlaceToMapBL,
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
    // this.props.navigation.navigate("MenuList", {
    //   selectionList: menuList,
    //   title: "Map Press Menu",
    //   mode: "uni",
    //   menuImage: <FontAwesome name="map-marker" size={30} style={styles.iconImage} marginRight={10} />,
    // });
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Map Press Menu",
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

  addPlaceToMapV = () => {
    place_visited = true;
    this.addPlaceToMap();
  };

  addPlaceToMapBL = () => {
    place_bucketList = true;
    this.addPlaceToMap();
  };

  addPlaceToMap = (info) => {
    let new_place = new Place(this.props.Guide.places);
    if (info === null || typeof info === "undefined") {
      new_place.Name = "New";
      new_place.Lat = this._mapCoordinate.latitude;
      new_place.Longi = this._mapCoordinate.longitude;
    } else {
      if (typeof info.Name !== "undefined") new_place.Name = info.Name;
      if (typeof info.name !== "undefined") new_place.Name = info.name;
      if (typeof info.Info !== "undefined") new_place.Info = info.Info;
      if (typeof info.info !== "undefined") new_place.Info = info.info;
      if (typeof info.imgURL !== "undefined") new_place.Photo_m = info.imgURL;
      if (typeof info.imgURL_t !== "undefined") new_place.Photo = info.imgURL_t;
      if (typeof info.poi_img !== "undefined") new_place.poi_img = info.poi_img;
      if (typeof info.Hlink !== "undefined") new_place.Hlink = info.Hlink;
      if (typeof info.group !== "undefined") new_place.Group = info.group;
      if (typeof info.visited !== "undefined") new_place.Visited = info.visited;
      if (typeof info.Photo !== "undefined") new_place.Photo = info.Photo;
      if (typeof info.Photo_m !== "undefined") new_place.Photo_m = info.Photo_m;
      if (typeof info.Lat !== "undefined") new_place.Lat = info.Lat;
      if (typeof info.Longi !== "undefined") new_place.Longi = info.Longi;
      if (typeof info.Points !== "undefined") new_place.Points = info.Points;
      if (typeof info.PType !== "undefined") new_place.PType = info.PType;
    }
    if (place_visited === true) {
      new_place.Visited = true;
      place_visited = false;
    }
    if (place_bucketList === true) {
      const bl = this.props.Guide.findGroupFromName("Bucket List_m");
      if (bl !== null) {
        const blID = bl.id;
        new_place.Group = [blID];
      }
      place_bucketList = false;
    }
    this.ReverseGeocode(new_place, this.props.Guide);
    //console.log('new_place');
    this.props.onAddPlace(new_place);
  };

  _poi = null;
  onPoiClick = (poi) => {
    this._poi = poi.nativeEvent;
    //console.log("POI clicked");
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
        label: "Add POI to Guide as visited",
        method: this.addPOIToguideV,
        icon: null,
        visible: true,
      },
      {
        label: "Add POI to Guide as bucket list",
        method: this.addPOIToguideBL,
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

  addPOIToguideV = () => {
    this.setState({ activityIndicator: true });
    //console.log("addPOIToguide", this._poi.placeId);
    place_visited = true;
    this.props.GooglePlaces.getOneDetails(this.addPOIToguideCallback, {
      place_id: this._poi.placeId,
    });
  };

  addPOIToguideBL = () => {
    this.setState({ activityIndicator: true });
    //console.log("addPOIToguide", this._poi.placeId);
    place_bucketList = true;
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
    console.log()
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
      console.log("addPOIToguideCallback details = null");
      Alert.alert("Could not add POI");
      this.setState({ activityIndicator: false });
      return;
    }
    let new_place = this.props.GooglePlaces.parsePOI(this._poi, details, []);
    //console.log("addPOIToguideCallback call onAddPlace");
    // if(place_bucketList === true){
    //   const bl = this.props.Guide.findGroupFromName("Bucket List_m");
    //   if(bl !== null){
    //     blID = bl.id;
    //       new_place.Group = [blID];
    //   }
    //   place_bucketList = false
    // }
    // if(place_visited === true){
    //   new_place.Visited = true;
    //   place_visited = false;
    // }
    const ret = this.props.Guide.places.addPlace(new_place);
    if (ret == null) {
      //console.log("addPOIToguideCallback error in onAddPlace");
      Alert.alert("Could not add POI");
      this.setState({ activityIndicator: false });
      return;
    }
    this.ReverseGeocode(new_place, this.props.Guide);

    let _ShowHiddenPlace = JSON.parse(
      JSON.stringify(this.props.showHiddenPlace)
    );
    _ShowHiddenPlace.push(new_place);
    this.props.onSetShowHiddenPlace(_ShowHiddenPlace);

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
      this.props.SearchText.length == 0 &&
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

  createPlaceMenu(e) {
    var place = this._place;
    //if (this.isSearchResult()) {
    // this._createPlaceMenu(e);
    // return;
    //}
    if (this.props.GuideSettings.mode !== "custom_view") {
      this._createPlaceMenu(e);
      return;
    }
    if (place == null) return;
    if (this.props.GuideSettings.mode === "custom_view") {
      if (this.props.GuideSettings.places_map.menu === true) {
        this._createPlaceMenu(e);
        return;
      }
      if (this.props.GuideSettings.places_map.path_link) {
        this.handleShowPathLink(place);
        return;
      }
      if (this.props.GuideSettings.places_map.attributes === true) {
        // this.showPlaceInfo();
        const text = this._place.Info;
        if (text === "") {
          const html = Place.createImageHTML(
            this._place.Photo_m,
            null,
            "medium"
          );
          this.props.navigation.push("HTMLViewer", {
            html: html,
            place: this._place,
            title: "Place Attributes",
          });
        } else {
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
        }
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
        let html = this._place.Info;
        if (html !== "") {
          this.props.navigation.push("HTMLViewer", {
            html: html,
            place: this._place,
            title: "Place Info",
          });
        } else {
          if (this._place.Photo_m !== "") {
            html = Place.createImageHTML(this._place.Photo_m, null, "medium");
            this.props.navigation.push("HTMLViewer", {
              html: html,
              place: this._place,
              title: "Place Attributes",
            });
          } else
            this.props.navigation.push("HTMLViewer", {
              html: "No info or image available",
              place: this._place,
              title: "Place Attributes",
            });
        }
        return;
      }
    }
  }

  _createPlaceMenu = (e) => {
    //console.log("_createPlaceMenu");
    e.stopPropagation();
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
        visible: !this.isSearchResult(),
      },
      {
        label: "Directions from here",
        method: this.fromDirectionsPlace,
        icon: null,
        visible: !this.isSearchResult() && display,
      },
      {
        label: "Directions add waypoint",
        method: this.addWayPointPlace,
        icon: null,
        visible: !this.isSearchResult() && display,
      },
      {
        label: "Directions to here",
        method: this.setToLocationPlace,
        icon: null,
        visible: !this.isSearchResult() && display,
      },
      // { label: "Show Street View", method: this.showStreetView, icon: null, visible: display },
      {
        label: "Display Directions",
        method: this.setToLocationPlace,
        icon: null,
        visible: this.props.DirectionsFromLocation !== null,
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
      {
        label: "Show Place Link",
        method: this.handleShowPathLink,
        icon: null,
        visible: true,
      },
      // { label: "Show Place Info", method: this.showPlaceInfo, icon: null, visible: true },
      {
        label: "Show Place URL",
        method: () => this.testURL(null, place),
        icon: null,
        visible: true,
      },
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
        visible: !this.isSearchResult() && display,
      },
      {
        label: "Edit place",
        method: this.editPlace,
        icon: null,
        visible:
          !this.isSearchResult() && this.props.user_info.edit_mode != "Off",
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
      ModalMenuHeading: this._place.Name, //"Place Menu",
      ModalMenuImage: null,
      ModalMenuPlace: place,
    });
  };

  handleShowPathLink = () => {
    setTimeout(this._handleShowPathLink, 300);
  };

  _handleShowPathLink = () => {
    //console.log("_handleShowPathLink1");
    let place = this._place;
    if (place == null) return "";
    //console.log("_handleShowPathLink2", place.Link.type);
    if (place.Link.type === "none") {
      Alert.alert("No link associated with this place");
      return;
    }
    if (place.Link.type === "audio") this.testAudio(place.Link.value);
    else if (place.Link.type === "video") this.testVideo(place, 0);
    else if (place.Link.type === "section") this.testSection(place.Link.value);
    else if (place.Link.type === "url") this.testURL(place.Link.value);
    else if (place.Link.type === "path") {
      let pathlink_place = this.props.Guide.places.getPlace(place.Link.value);
      if (pathlink_place === null) {
        Alert.alert("No path associated with this place");
        return;
      }
      if (pathlink_place.Link.type !== "video") {
        Alert.alert("No video link associated with path link");
        return;
      }
      //console.log("pathlink_place", pathlink_place);
      const closest = pathlink_place.findClosestPointInPath(
        place.Lat,
        place.Longi
      );
      //console.log("closest", closest);
      if (closest !== null) {
        this.testVideo(pathlink_place, closest.elapsed_time);
      }
    }
  };

  _pathLinkPlace = null;
  testVideo = (pathlink_place, elapsed_time) => {
    // setYouTubeDialogShow(true);
    // return;
    // if(typeof pathlink_place.Link === "undefined") return;
    if (pathlink_place.Link.type !== "video") return;
    let video_url = pathlink_place.Link.value;
    if (typeof video_url === "undefined") return;
    if (video_url === "") return;
    this._pathLinkPlace = pathlink_place;
    let video_start = 0;
    let videoLinkOffset = 0;
    try {
      videoLinkOffset = pathlink_place.Link.offset;
      video_start = parseInt(videoLinkOffset);
    } catch (e) {}
    //console.log("=========================testVideo", video_start);
    video_start += elapsed_time;
    //console.log("testVideo", video_start, elapsed_time);
    //if (video_url.includes("https://www.youtu") || video_url.includes("https://youtu")) {
    let video_url_parts = video_url.split("/");
    let yvideo = video_url_parts[video_url_parts.length - 1];
    yvideo = yvideo.replace("watch?v=", "");

    // let video_html = `<iframe id=MyYoutubeIframe" style="max-width: 100%; width: 640px; height: 480px;"
    //                       src="https://www.youtube.com/embed/${yvideo}?start=${video_start}&autoplay=1&mute=1" frameborder="0" allowfullscreen="allowfullscreen">
    //                   </iframe>`;

    // let video_html = `<div>This wil be rendered</div>
    //                   <script>
    //                     alert('testing')
    //                   </script>`;
    let random = Math.random().toString();
    let video_html = `<style>.container {
      position: relative;
      width: 100%;
      height: 0;
      padding-bottom: 56.25%;
  }
  .video {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
  }
    </style>
    <div class="container">
    <div id="player${random}" class="video"></div>
    </div>
    <script src="https://www.youtube.com/iframe_api"></script>
    <script id='ytscript${random}'>
          var player;
          if(window.YouTubeIframeAPIReady === true) {
            player = new YT.Player('player${random}', {
            height: '390',
            width: 'auto',
            videoId: '${yvideo}',
        playerVars: { 'autoplay': 1, 'controls': 1, 'start': ${video_start}, 'mute': 1},
            events: {
              'onReady': onPlayerReady,
              'onStateChange': onPlayerStateChange
            }
          });
          }
          function onYouTubeIframeAPIReady() {
            window.YouTubeIframeAPIReady = true;
            player = new YT.Player('player${random}', {
              height: '390',
              width: 'auto',
              videoId: '${yvideo}',
          playerVars: { 'autoplay': 1, 'controls': 1, 'start': ${video_start}, 'mute': 1 },
              events: {
                'onReady': onPlayerReady,
                'onStateChange': onPlayerStateChange
              }
            });
          }
          function onPlayerReady(event) {
            //event.target.playVideo();
            setTimeout(() => getTime(), 1000);
          }

        function getTime() {
            //window.TimeFromYoutube(player.getCurrentTime(), ${pathlink_place.ID}, player.getPlayerState(), ${videoLinkOffset});
            
            var payload = {time: player.getCurrentTime(), id: ${pathlink_place.ID}, state: player.getPlayerState(), offset: ${videoLinkOffset}};
            window.ReactNativeWebView.postMessage(JSON.stringify(payload));
            setTimeout(() => getTime(), 1000);
          }

          function onPlayerStateChange(event) {
            window.StateFromYoutube(event);
          }
    </script>`;
    //this.props.navigation.navigate("HTMLViewer", { html: video_html, place: this._place, title: "Video link" });
    this.setState({ PanelHtml: video_html, modalVisible: true });
    // console.log("View video");
  };

  centerMapToLocation = (latitude, longitude) => {
    this.centerMapTo(latitude, longitude);
  };

  testAudio = (audio_url) => {
    let audioType = "audio/mpeg";
    if (audio_url.toUpperCase().endsWith("WAV")) audioType = "audio/wav";
    else if (audio_url.toUpperCase().endsWith("OGG")) audioType = "audio/ogg";
    else if (audio_url.toUpperCase().endsWith("MP3")) audioType = "audio/mpeg";
    else audioType = "audio/mp4";
    const audio_html = `<audio style="max-width: 100%; width: 600px;" controls="controls" controlsList="nodownload" autoplay>
          <source src="${audio_url}" type="${audioType}">
        Audio format not supported use mp3, wav, m4a or ogg.
        </audio>`;
    this.props.navigation.navigate("HTMLViewer", {
      html: audio_html,
      place: this._place,
      title: "Audio link",
    });

    //this.setState({ PanelHtml: audio_html, modalVisible: true });

    // dispatch(slice1Actions.setHTMLTitle({ value: "Audio" }));
    // dispatch(slice1Actions.setHTMLToSHow({ value: audio_html }));
    // dispatch(slice1Actions.setShowHTMLReader({ value: true }));
    // window.location.href = "#home-start";
    // let homeDiv = document.getElementById("home-content-start");
    // homeDiv.scrollIntoView();
    // setHTMLContent(audio_html);
    // setHTMLReaderModal(true);
  };

  testSection = (section_id) => {
    //console.log("testSection");
    let section = this.props.Guide.findSection(section_id);
    if (section == null) {
      //Alert.alert("section not found");
      return;
    }
    let htmlString = section.html;
    this.props.navigation.navigate("HTMLViewer", {
      html: htmlString,
      place: null,
      title: "Info link",
    });
    //this.setState({ PanelHtml: htmlString, modalVisible: true });
    // dispatch(slice1Actions.setHTMLTitle({ value: section.Title }));
    // dispatch(slice1Actions.setHTMLToSHow({ value: htmlString }));
    // dispatch(slice1Actions.setShowHTMLReader({ value: true }));
    // window.location.href = "#home-start";
    // let homeDiv = document.getElementById("home-content-start");
    // homeDiv.scrollIntoView();
    // props.onHide();

    // setHTMLContent(htmlString);
    // setHTMLReaderModal(true);
  };

  testURL = (_url, place) => {
    let url = _url;
    if (place !== null) if (typeof place !== "undefined");
    url = place.Hlink;
    if (typeof url === "undefined" || url === "") {
      Alert.alert("No URL associated with this place");
      return;
    }

    Linking.openURL(url)
      .catch(err => console.error('An error occurred', err));
    // this.props.navigation.navigate("StreetView", {
    //   place: null,
    //   mode: "url",
    //   url_string: url,
    //   title: "URL link",
    // });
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
    console.log("filterByPlaceTypeCallBack", types);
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
        label: "Text Filter",
        method: this.makeSearchVisible,
        icon: this.props.SearchText ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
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
  };

  createAddMenu = () => {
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
      //   label: "Import KML,KMZ,TCX,GPX",
      //   method: this.importKML,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Create Places from Photos",
      //   method: this.CreatePlacesFromPhotos,
      //   icon: null,
      //   visible: this.props.user_info.edit_mode != "Off",
      // },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Add Menu",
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

  createSearchMenu = () => {
    //console.log("createSearchMenu");
    let menuList = [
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
        label: "Search in Google Maps",
        method: this.promptSearchStringInGoogle,
        icon: null,
        visible: true,
      },
      // {
      //   label: "Wikipedia text search",
      //   method: this.promptSearchStringWikipedia,
      //   icon: null,
      //   visible: true,
      // },
      {
        label: "Flickr text search",
        method: this.promptSearchStringFlickr,
        icon: null,
        visible: true,
      },
      {
        label: "AI Search",
        method: this.AISearch,
        icon: null,
        visible: true,
      },
      {
        label: "Search in Foursquare app",
        method: this.goToFourSquare,
        icon: null,
        visible: true,
      },
      {
        label: "Search in Yelp app",
        method: this.goToYelp,
        icon: null,
        visible: true,
      },
      {
        label: "Search in Happy Cow app",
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
      ModalMenuHeading: "Search Menu",
      ModalMenuImage: (
        <Ionicons
          name="search"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
      ModalMenuPlace: null,
    });
  };

  AISearch = () => {
    this.props.navigation.navigate("AiSearch", {
      callback: this.importKMLCallback,
    });
  };

  ReverseGeocode = async (place, guide) => {
    try {
      console.log("ReverseGeocode");
      fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${place.Lat},${place.Longi}&key=AIzaSyBD6ZYdPXEqtWB6TbtT46J321tUmdlCEE0`
      )
        .then(function (a) {
          return a.json(); // call the json method on the response to get JSON
        })
        .then(function (json) {
          try {
            let city = "";
            let state = "";
            let country = "";
            let street_address = "";
            for (var j = 0; j < json.results.length; j++) {
              for (
                var i = 0;
                i < json.results[j].address_components.length;
                i++
              ) {
                if (
                  json.results[j].address_components[i].types.includes(
                    "locality"
                  )
                )
                  city = json.results[j].address_components[i].long_name;
                if (
                  json.results[j].address_components[i].types.includes(
                    "administrative_area_level_1"
                  )
                )
                  state = json.results[j].address_components[i].long_name;
                if (
                  json.results[j].address_components[i].types.includes(
                    "country"
                  )
                )
                  country = json.results[j].address_components[i].long_name;
                if (typeof json.results[j].formatted_address !== "undefined")
                  //if (json.results[j].address_components[i].types.includes("street_address"))
                  street_address = json.results[j].formatted_address;
                if (city !== "" && state !== "" && country !== "") break;
              }
              if (city !== "" && state !== "" && country !== "") break;
            }
            place.Country = country;
            place.City = city;
            place.State = state;
            place.Address = street_address;

            if (guide === null) return;

            if (place_bucketList === true) {
              const bl = guide.findGroupFromName("Bucket List_m");
              if (bl !== null) {
                blID = bl.id;
                place.Group = [blID];
              }
              place_bucketList = false;
            }
            if (place_visited === true) {
              place.Visited = true;
              place_visited = false;
            }

            // let groups = guide.groups;
            // let found = false;
            // let GroupID = 0;
            // let groupName = "Bucket List_m";
            // for (let x = 1; x < groups.length; x++) {
            //   if (groupName === groups[x].name)
            //     {
            //       found = true;
            //       GroupID = groups[x].id;
            //     }

            // }
            // if(found === false){
            //     GroupID =  guide.addGroup(groupName);
            //     let group = new Group();
            //     group.id = GroupID;
            //     group.name = groupName;
            //     group.poi_img = 16;
            //     guide.modifyGroup(group, group);
            // }
            // place.Group = [GroupID];
          } catch (e) {
            console.log("ReverseGeocode1", e.message);
          }
        });
    } catch (e) {
      console.log("ReverseGeocode2", e.message);
    }
  };

  setBucketList = () => {
    let groups = this.props.Guide.groups;
    let found = false;
    let GroupID = 0;
    let groupName = "Bucket List_m";
    for (let x = 1; x < groups.length; x++) {
      if (groupName === groups[x].name) {
        found = true;
        GroupID = groups[x].id;
      }
    }
    if (found === false) {
      GroupID = this.props.Guide.addGroup(groupName);
      let group = new Group();
      group.id = GroupID;
      group.name = groupName;
      group.poi_img = 16;
      this.props.Guide.modifyGroup(group, group);
    }
    //setBucketList(GroupID);
    // if(json.results[0].length === 7){
  };

  CreatePlacesFromPhotos = () => {
    this.props.navigation.navigate("ImageDialog", {
      mode: "select",
      multi: true,
      Exif: true,
      updateImage: this.updateImageCallBack,
    });
  };

  updateImageCallBack = (images) => {
    //console.log(images);
    let schedule = "Photo1";
    let scheds = this.props.Guide.schedule.geScheduleNames();
    for (let s = 0; s < scheds.length; s++) {
      schedule = "Photo" + s;
      if (!scheds.includes(schedule)) break;
    }
    let num_exif = 0;
    for (let i = 0; i < images.length; i++) {
      if (typeof images[i].exif_data === "undefined") continue;

      if (
        typeof images[i].exif_data.date === "undefined" ||
        typeof images[i].exif_data.longitude === "undefined" ||
        typeof images[i].exif_data.latitude === "undefined"
      )
        continue;
      num_exif++;
      // Add Place
      let place = this.addPlaceToMap({
        Name: images[i].name === "" ? "New Place" : images[i].name,
        Info: "",
        Photo_m: images[i].url_m,
        Photo: images[i].url,
        poi_img: "208",
        Lat: images[i].exif_data.latitude,
        Longi: images[i].exif_data.longitude,
        Points: "",
        PType: "Icon",
      });

      //   let image_date = DateTime.fromISO(images[i].exif_data.date);
      //   let event = new Appointment(this.props.Guide.schedule);
      //   event.Subject = images[i].name;
      //   event.Body = "";
      //   event.Itinerary = schedule;
      //   event.Start = image_date.toISO();
      //   event.End = image_date.toISO();
      //   if (!event.Places.includes(place.ID)) event.Places = place.ID;
      //   this.props.Guide.schedule.addEvent(event);
    }
    if (num_exif === 0) {
      Alert.alert("No photos had location and date info");
      return;
    } else if (num_exif !== images.length)
      Alert.alert("Some photos had no location or date info");
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    // dispatch(slice1Actions.setScheduleName({ value: schedule }));
    //dispatch(slice1Actions.setGuide({ guide: null, fitToBounds: true }));
  };

  SearchInGoogleMaps = (inputs) => {
    this.setState({ visiblePrompt: false, placeProvider: "google_search" });
    const centerRadius = this.getCenterAndRadius();
    //let webApp = `https://www.google.com/maps/search/${this.state.searchText}/@${centerRadius.center.latitude},${centerRadius.center.longitude},12z/data=!3m1!4b1`;
    //Linking.openURL(webApp);
    this.props.navigation.navigate("StreetView", {
      place: this._place,
      mode: "google_search",
      title: "Google Search",
      center: centerRadius.center,
      searchText: this.state.searchText,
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
      //   label: "Record my Path",
      //   method: this.recordMyPath,
      //   icon: null,
      //   visible: this.props.user_info.uid === "E2Fqqu9FWDgTdpOzdKQOKEdo6wA3" && this.props.user_info.edit_mode != "Off",
      // },
      // {
      //   label: "Save recorded Path",
      //   method: this.saveRecordedPath,
      //   icon: null,
      //   visible: this.props.RecordLocationPath === true && this.props.user_info.edit_mode != "Off",
      // },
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

  importKML = () => {
    this.props.navigation.navigate("KMLInput", {
      callback: this.importKMLCallback,
      add_place_to_map: this.addPlaceToMap,
    });
  };

  importKMLCallback = () => {
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    setTimeout(() => {
      this.fitAllPlaces();
    }, 500);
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
      this.props.onsetDirectionsFromLocation(null);
    }
    if (this.directionsMarker.marker === "toMarker") {
      this.props.onsetDirectionsToLocation(null);
    }
    if (this.directionsMarker.marker === "waypointMarker") {
      let waypoints = JSON.parse(
        JSON.stringify(this.props.DirectionsWaypointsLocation)
      );
      waypoints.splice(this.directionsMarker.index, 1);
      this.props.onsetDirectionsWaypointsLocation(waypoints);
    }
  };

  DeleteDirectionsMarkers = () => {
    this.props.onsetDirectionsFromLocation(null);
    this.props.onsetDirectionsWaypointsLocation([]);
    this.props.onsetDirectionsToLocation(null);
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
    if (index !== -1) {
      if (index + 1 < 10) return `    ${index + 1}`;
      if (index + 1 < 100) return `   ${index + 1}`;
      return `  ${index + 1}`;
    }
    return " ";
  };

  stopTrackingViewChanges = (marker) => {
    marker.trackChanges = false;
    // setTimeout(
    //   () =>
    //     this.setState(() => ({
    //       tracksViewChanges: false,
    //     })),
    //   300
    // );
  };

  onDragEnd = (e, marker) => {
    // console.log("loc", e.nativeEvent.coordinate);
    // console.log("marker", marker);
    marker.Lat = e.nativeEvent.coordinate.latitude;
    marker.Longi = e.nativeEvent.coordinate.longitude;
    this.props.onModifyPlace(marker);
  };

  onDragStart = (loc, marker) => {
    //console.log("loc", loc);
    //console.log("marker", marker);
  };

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
    for (let pwp = 0; pwp < placesWithoutPaths.length; pwp++)
      placesWithoutPaths[pwp].trackChanges = true;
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
        // onLayout={(event) =>
        //   this.setState(
        //     {
        //       Width_Layout: event.nativeEvent.layout.width,
        //       Height_Layout: event.nativeEvent.layout.height - (Platform.OS === "ios" ? 15 : 0),
        //     },
        //     () => this.DetectOrientation()
        //   )
        // }
      >
        {/* <MyStatusBar backgroundColor="#f0f0f0" barStyle="dark-content" /> */}
        <KeyboardAvoidingView>
          <ModalDialog
            isVisible={this.state.modalVisible}
            nav={this.state.nav}
            html={this.state.PanelHtml}
            toggleMenu={() => this.setState({ modalVisible: false })}
            place={this._pathLinkPlace}
            callback={this.centerMapToLocation}
          ></ModalDialog>
        </KeyboardAvoidingView>

        <TripSegmentedControl current="map" navigation={this.props.navigation} />
        <View style={mapStyles.toolbar}>
          {this.state.visibleSearch == false &&
          this.props.navigation.canGoBack() ? (
            <TouchableOpacity
              onPress={() => this.navigateBack()}
              style={mapStyles.toolButton}
              accessibilityRole="button"
              accessibilityLabel="Back"
            >
              <FontAwesome
                name="long-arrow-left"
                size={18}
                color={SEMANTIC_COLORS.onSurface}
              />
            </TouchableOpacity>
          ) : null}

          {this.state.visibleSearch == true ? (
            <View style={mapStyles.searchField}>
              <FontAwesome
                name="search"
                size={16}
                color={SEMANTIC_COLORS.onSurfaceMuted}
                style={mapStyles.searchIcon}
              />
              <TextInput
                placeholder="Search map"
                placeholderTextColor={SEMANTIC_COLORS.onSurfaceFaint}
                value={this.state.searchTextValue}
                onChangeText={this.onChangeText}
                style={mapStyles.searchInput}
                accessibilityLabel="Search map"
                returnKeyType="search"
              />
              <TouchableOpacity
                onPress={() => this.cancelTextSearch()}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <MaterialIcons
                  name="cancel"
                  size={18}
                  color={SEMANTIC_COLORS.onSurfaceMuted}
                />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          {this.state.visibleSearch == false ? (
            <TouchableOpacity
              onPress={() => this.createSearchMenu()}
              style={mapStyles.toolButton}
              accessibilityRole="button"
              accessibilityLabel="Search"
            >
              <Ionicons
                name="search"
                size={18}
                color={SEMANTIC_COLORS.onSurface}
              />
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            onPress={() => this.createAddMenu()}
            style={[mapStyles.toolButton, mapStyles.toolButtonPrimary]}
            accessibilityRole="button"
            accessibilityLabel="Add"
          >
            <Ionicons name="add" size={20} color={SEMANTIC_COLORS.onAccent} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => this.showFilterMenu()}
            style={[
              mapStyles.toolButton,
              !this.noFiltering() && mapStyles.toolButtonActive,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Filter"
          >
            <FontAwesome
              name="filter"
              size={16}
              color={
                !this.noFiltering()
                  ? SEMANTIC_COLORS.onAccent
                  : SEMANTIC_COLORS.onSurface
              }
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => this.createMapMenu()}
            style={mapStyles.toolButton}
            accessibilityRole="button"
            accessibilityLabel="Map menu"
          >
            <Ionicons
              name="ellipsis-horizontal"
              size={18}
              color={SEMANTIC_COLORS.onSurface}
            />
          </TouchableOpacity>

          <FilterMenu
            isVisible={this.state.visibleFilterMenu}
            nav={this.props.navigation}
            toggleMenu={this.toggleFilterMenu}
            place={this._place}
            menuList={null}
          />
          <ModalMenu
            isVisible={this.state.visibleModalMenu}
            nav={this.state.nav}
            toggleMenu={this.toggleModalMenu}
            ModalMenuPlace={this.state.ModalMenuPlace}
            menuList={this.state.ModalMenuList}
            heading={this.state.ModalMenuHeading}
            menu_image={this.state.ModalMenuImage}
          />
        </View>
        <Prompt
          title={"Enter search string"}
          defaultValue={this.state.defaultSection_title}
          inputPlaceholder=""
          submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
          placeholder="Search string"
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
        {/* <View style={{ height: "100%", width: "100%" }} > */}
        <View flex={1}>
          {/* paddingBottom={Platform.OS == "ios" ? 40 : NAV_BAR_HEIGHT}> */}
          {/* <Modal
            animationType="slide"
            transparent={true}
            visible={this.state.modalVisible}
            onRequestClose={() => {
              //Alert.alert("Modal has been closed.");
              this.setState({ modalVisible: false });
            }}
          >
            <View style={{ height: "100%", width: "100%" }}>
              <HTMLReader html={this.state.PanelHtml} nav={this.props.navigation}></HTMLReader>
            </View>
          </Modal> */}
          {this.state.activityIndicator == true ? (
            <View style={styles.activity}>
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          ) : null}
          {/* <View style={{ flex: 100 }}> */}
          <MapView
            provider={
              Platform.OS === "android" ? PROVIDER_GOOGLE : PROVIDER_DEFAULT
            }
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
            //onPress={this.mapPress}
            showsIndoors={false}
            //onLayout={this.centerIfPlaces}
            // onLayout={() =>
            //   this.mapRef.fitToCoordinates(>placesToDisplay, {
            //     edgePadding: { top: 50, right: 10, bottom: 10, left: 10 },
            //     animated: false,
            //   })
            // }
          >
            {/* onLayout={this.mapRef.fitToElements(true)} */}
            <Marker
              coordinate={{
                latitude: this.getCenterLatOfMap(),
                longitude: this.getCenterLonOfMap(),
              }}
              anchor={{ x: 0.5, y: 0.5 }}
              //title={"Center"}
              key={"Center"}
            >
              <View justifyContent={"center"} alignItems={"center"}>
                <Image
                  style={styles.image}
                  source={require("../assets/images/reticle2.png")}
                ></Image>
              </View>
            </Marker>
            {this.props.DirectionsFromLocation !== null ? (
              <Marker
                zIndex={5000}
                tracksViewChanges={false}
                fadeDuration={0}
                coordinate={{
                  latitude: this.props.DirectionsFromLocation.Lat,
                  longitude: this.props.DirectionsFromLocation.Longi,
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
            {this.props.DirectionsToLocation !== null ? (
              <Marker
                zIndex={500}
                tracksViewChanges={false}
                fadeDuration={0}
                coordinate={{
                  latitude: this.props.DirectionsToLocation.Lat,
                  longitude: this.props.DirectionsToLocation.Longi,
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
            {this.props.DirectionsWaypointsLocation.map((waypoint, index) => (
              <Marker
                zIndex={5000 + index}
                tracksViewChanges={false}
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
                tracksViewChanges={false}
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
                identifier={marker.ID}
                tracksViewChanges={marker.trackChanges}
                fadeDuration={0}
                draggable
                onDragEnd={(e) => this.onDragEnd(e, marker)}
                coordinate={{
                  latitude: parseFloat(marker.Lat),
                  longitude: parseFloat(marker.Longi),
                }}
                //onMarkerDragEnd={this.onMarkerDragEnd()}
                //title={"AAA"}
                onCalloutPress={(e) => this._createPlaceMenu(e)}
                key={index} //{marker.ID}
                onPress={(event) => this.handleMarkerPress(marker, event)}
                ref={this.markerRef}
                // icon={
                //   typeof Place.getPOIImage(marker, this.props.Guide) != "string"
                //     ? Place.getPOIImage(marker, this.props.Guide)
                //     : { uri: Place.getPOIImage(marker, this.props.Guide) }
                // }
                //style={{ width: 42, height: 42 }}
                //icon={marker.getPOIImage(this.props.Guide)}
                // icon={{
                //   url: marker.getPOIImage(this.props.Guide),
                //   scaledSize: new this.props.google.maps.Size(25, 25),
                // }}
              >
                {/* {this.isSearchResult(marker.Source) ? (
                  <Image style={styles.icon} source={require("../assets/icons/search.png")}></Image>
                ) : null} */}
                {/* {this.props.GuideSettings.places_map.number ? (
                  <Text style={{ color: "#ff0000" }}>{this.getPlaceIndex(marker)}</Text>
                ) : null} */}
                {typeof Place.getPOIImage(marker, this.props.Guide) !=
                "string" ? (
                  <Image
                    onLoad={() => this.stopTrackingViewChanges(marker)}
                    style={styles.image}
                    source={Place.getPOIImage(marker, this.props.Guide)}
                    fadeDuration={0}
                  ></Image>
                ) : (
                  <Image
                    onLoad={() => this.stopTrackingViewChanges(marker)}
                    style={styles.icon}
                    source={{
                      uri: Place.getPOIImage(marker, this.props.Guide),
                    }}
                    fadeDuration={0}
                  ></Image>
                )}
                <Callout
                  key={`c${index}`}
                  onPress={(e) => this._createPlaceMenu(e)}
                >
                  <Text
                    style={styles.infoLabel}
                    numberOfLines={1}
                    ellipsizeMode="clip"
                  >{`${marker.Name}`}</Text>
                </Callout>
              </Marker>
            ))}
            {polyshapes.map((polyline, index) =>
              polyline.place.PType == "PolyLine" ? (
                <Polyline
                  tracksViewChanges={false}
                  tappable={true}
                  key={index}
                  onPress={(event) => this.handlepolylinePress(polyline, event)}
                  coordinates={polyline.coordinates}
                  strokeColor={"rgba(255, 0, 0, 0.30)"}
                  lineDashPattern={[50, 10]}
                  strokeWidth={5}
                />
              ) : (
                <Polygon
                  tracksViewChanges={false}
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
            {/* <Marker
              zIndex={6000}
              tracksViewChanges={false}
              fadeDuration={0}
              coordinate={{
                latitude: this.state.CenterOfMap.latitude,
                longitude: this.state.CenterOfMap.longitude,
              }}
              // title={"From"}
              key={"Reticle"}
            >
              <Image
                //onLoad={this.stopTrackingViewChanges}
                style={styles.image}
                source={require("../assets/images/reticle.png")}
              ></Image>
            </Marker> */}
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
          {/* <SwipeablePanel {...this.state.panelProps} isActive={this.state.isPanelActive}>
            <View style={{ height: "100%", width: "100%" }}> */}
          {/* <HTMLReader html={this.state.PanelHtml} nav={this.props.navigation}></HTMLReader> */}
          {/* <Text>{this.state.PanelHtml}</Text> */}
          {/* <WebView source={{ html: this.state.PanelHtml }} /> */}
          {/* </View>
          </SwipeablePanel> */}
          {/* <SlidingUpPanel
            ref={(c) => (this._panel = c)}
            backdropOpacity={0}
          >
            <View style={{ height: "100%", width: "100%" }}>
              <HTMLReader html={this.state.PanelHtml} nav={this.props.navigation}></HTMLReader>
            </View>
          </SlidingUpPanel> */}
          {/* <BottomSheet isOpen sliderMinHeight={200}>
            <View style={{ height: "100%", width: "100%" }}>
              <HTMLReader html={this.state.PanelHtml} nav={this.props.navigation}></HTMLReader>
            </View>
            <View />
          </BottomSheet> */}
          {/* <BottomSheet ref={(c) => (this._BottomSheetRef = c)}>
            <View style={{ height: "100%", width: "100%" }}>
              <HTMLReader html={this.state.PanelHtml} nav={this.props.navigation}></HTMLReader>
            </View>
          </BottomSheet> */}
          {/* <BottomSheet
            ref={(c) => (this._BottomSheetRef = c)}
            snapPoints={["33%", "50%", "90%"]}
            onChange={this.handleSheetChange}
            enablePanDownToClose={true}
            index={-1}
          >
            <BottomSheetView>
              <View style={{ height: "100%", width: "100%" }}>
                <HTMLReader html={this.state.PanelHtml} nav={this.props.navigation}></HTMLReader>
              </View>
            </BottomSheetView>
          </BottomSheet> */}
          {/* <View style={styles.bottomSheetContainer}>
            <View style={{ height: "100%", width: "100%" }}>
                <HTMLReader html={this.state.PanelHtml} nav={this.props.navigation}></HTMLReader>
              </View>
          </View> */}
        </View>
        {/* {this.state.SheetIndex === -1 ? ( */}
        {/* ) : null} */}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  bottomSheetContainer: {
    height: Dimensions.get("window").height * 0.4,
    width: "100%",
    backgroundColor: "white",
    position: "absolute",
    top: Dimensions.get("window").height * 0.4,
    bottom: 0,
    borderRadius: 25,
  },
  line: {
    width: 75,
    height: 4,
    backgroundColor: "grey",
    alignSelf: "center",
    marginVertical: 15,
    borderRadius: 2,
  },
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
  mapStyle: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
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
    color: COLORS.GRAY,
  },
  iconImage: {
    color: COLORS.GRAY,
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
  container: {
    flexDirection: "column",
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.VERY_LIGHT_GRAY,
    //marginBottom: Platform.OS === "ios" ? 15 : 0,
  },
  headerBar: {
    height: 60,
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    //flex: 15,
  },
  bottomView53: {
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    backgroundColor: "#f0f0f0",
    //flex:15
    //position: "absolute",
    //bottom: 0,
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
    width: 32,
    height: 32,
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
  infoLabel: {
    flex: 1,
    paddingLeft: 2,
    fontSize: 13,
    color: "#3598DB",
    //height: 20,
    textAlign: "left",
    fontWeight: "bold",
    minWidth: 80,
    maxWidth: 100,
  },
});

const mapStyles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
    backgroundColor: SEMANTIC_COLORS.bg,
    borderBottomWidth: BORDER_WIDTH.thin,
    borderBottomColor: SEMANTIC_COLORS.border,
  },
  toolButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: SEMANTIC_COLORS.surface,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: SEMANTIC_COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  toolButtonPrimary: {
    backgroundColor: SEMANTIC_COLORS.accent,
    borderColor: SEMANTIC_COLORS.accent,
  },
  toolButtonActive: {
    backgroundColor: SEMANTIC_COLORS.accent,
    borderColor: SEMANTIC_COLORS.accent,
  },
  searchField: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    height: 40,
  },
  searchIcon: {
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: SEMANTIC_COLORS.onSurface,
    padding: 0,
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
    TrackLocation: state.theGuideReducer.TrackLocation,
    TrackLocationStartTime: state.theGuideReducer.TrackLocationStartTime,
    TrackLocationPath: state.theGuideReducer.TrackLocationPath,
    TrackLocationLastTime: state.theGuideReducer.TrackLocationLastTime,
    RecordLocationPath: state.theGuideReducer.RecordLocationPath,
    showHiddenPlace: state.theGuideReducer.showHiddenPlace,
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
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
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
    onSetShowHiddenPlaces: (show_hidden_places_flag) =>
      dispatch(setShowHiddenPlaces(show_hidden_places_flag)),
    onSetShowHiddenPlace: (show_hidden_places) =>
      dispatch(setShowHiddenPlace(show_hidden_places)),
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
      dispatch(setDirectionsToLocation(value)),
    onsetDirectionsWaypointsLocation: (value) =>
      dispatch(setDirectionsWaypointsLocation(value)),
    onModifyPlace: (place) => dispatch(modifyPlace(place)),
    onSetTrackLocation: (value) => dispatch(setTrackLocation(value)),
    onSetRecordLocationPath: (value) => dispatch(setRecordLocationPath(value)),
    onSetTrackLocationPath: (value) => dispatch(setTrackLocationPath(value)),
    onSetTrackLocationLastTime: (value) =>
      dispatch(setTrackLocationLastTime(value)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Map);
