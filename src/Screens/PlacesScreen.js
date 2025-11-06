import { Component } from "react";
import {
  Platform,
  StyleSheet,
  ActivityIndicator,
  View,
  Alert,
  TouchableOpacity,
  Image,
  SectionList,
  TextInput,
  Linking,
  Dimensions,
  StatusBar,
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
  searchOpenTripMapPlacesBB,
  setOpenTripMapPlacesBB,
  setPlacesSearchMode,
  addSearchResultToGuide,
  setActivityIndicator,
  setSearchResultsFilter,
  setShowHiddenPlaces,
  toggleMustSeeFilter,
  setSchedulesFilter,
  getScheduleNames,
  setDistanceFilter,
  setShowHiddenPlace,
  setCenterPlace,
  setPlaceTypeFilter,
  setDirectionsFromLocation,
  setDirectionsToLocation,
  setDirectionsWaypointsLocation,
  setScheduleName,
} from "../Store/Actions/Actions";
import Common, { SortByEnum, DISTANCES, COLORS } from "../Common/Common";
import { otm_categories } from "../Data/OTMCategories";
import Prompt from "react-native-prompt-crossplatform";
import Place, { Place_Source } from "../Models/Place";
import GooglePlaces from "../Models/GooglePlaces";

import BottomNavigation from "../components/BottomNavigation";
// import PlaceMenu from "../components/PlaceMenu";
import FilterMenu from "../components/FilterMenu";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import ModalMenu from "../components/ModalMenu";
import { DateTime } from "luxon";
import Appointment from "../Models/Event";
import Places from "../Models/Places";

const SCREEN_HEIGHT = Dimensions.get("screen").height; // device height
const STATUS_BAR_HEIGHT = StatusBar.currentHeight || 24;
const WINDOW_HEIGHT = Dimensions.get("window").height;
const NAV_BAR_HEIGHT = Math.floor(
  SCREEN_HEIGHT - WINDOW_HEIGHT - STATUS_BAR_HEIGHT
);

const linkIcon = require("../assets/insert.png");
class PlacesScreen extends Component {
  constructor(props) {
    super(props);
    //let places = this.props.route?.params?.places
    const nav = this.props.navigation;
    this.props.ongetChoosePlacesList();
    this.state = {
      placeVisited: false,
      placeFavorite: false,
      activityIndicator: false,
      searchText: "",
      searchTextValue: "",
      visiblePrompt: false,
      visibleSearch: false,
      visiblePlaceMenu: false,
      visibleFilterMenu: false,
      visibleModalMenu: false,
      ModalMenuList: [],
      nav: nav,
      ModalMenuHeading: null,
      ModalMenuImage: null,
      // Places: places,
      //searchMode: false
      PanelHtml: "",
      SheetIndex: -1,
      valText: 1,
    };
    //const guide = JSON.stringify(this.props.Guide);
    //console.log("Guide size is:", guide.length);
    this.handleSheetChange = this.handleSheetChange.bind(this);
  }

  componentDidMount() {
    //this.props.onGetScheduleNames();
    this.load();
    this.props.navigation.addListener("willFocus", this.load);
  }

  load = () => {
    //console.log("PlacesScreen loaded");
    this.props.onGetScheduleNames();
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.ongetChooseDatesList();
    this.setState({ searchTextValue: this.props.SearchText });
  };

  showPlaceInMap = () => {
    //this.props.onSetCenterPlace(this._place);
    //this.props.onSetShowHiddenPlace([this._place]);
    //console.log("showPlaceInMap", this._place);
    this.props.onSetShowHiddenPlace([this._place]);
    this.props.navigation.navigate("BottomTabs", { screen: 'Map', params: {places: [this._place] }});
  }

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
    //   title: "Google Maps",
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

  goToYelp = () => {
    this.props.navigation.navigate("StreetView", {
      place: this._place,
      mode: "yelp",
      title: "Yelp",
    });
  };

  goToFourSquare = () => {
    this.props.navigation.navigate("StreetView", {
      place: this._place,
      mode: "four_square",
      title: "Four Square",
    });
  };

  goToHappyCow = () => {
    this.props.navigation.navigate("StreetView", {
      place: this._place,
      mode: "happy_cow",
      title: "Happy Cow",
    });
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
    //console.log(Places);
    if (Places.length == 0) return;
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

  addPlaceToSchedule = () => {
    //console.log("this._event", this._event);
    this.props.navigation.navigate("EventEdit", {
      mode: "ADD",
      event: null,
      place: this._place,
    });
  };

  togglePlaceAsFavorite = () => {
    this.props.ontogglePlaceAsFavorite(this._place);
  };

  togglePlaceAsVisited = () => {
    this.props.ontogglePlaceAsVisited(this._place);
  };

  editPlace = (_place) => {
    this.props.navigation.navigate("PlaceEdit", {
      place: _place,
      mode: "UPDATE",
    });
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

  addResultToguide = () => {
    this.props.onAddSearchResultToGuide(this._place, false);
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

  promptSearchString = (add, section) => {
    this.setState({ visiblePrompt: true });
  };

  searchTextChanged = (text) => {
    this.setState({ searchText: text });
  };

  searchPlaceByName = () => {
    this.setState({ visiblePrompt: false });
    if (this.state.searchText.length < 3) {
      Alert.alert("Search text must be at least 3 characters");
      return;
    }
    this.setState({ activityIndicator: true });
    let places = this.props.OpenTripMapPlaces.searchPlaces(
      { lon_min: "2.0", lon_max: "2.6", lat_min: "48.6", lat_max: "48.9" },
      "20",
      "",
      "1",
      this.state.searchText,
      this.searchPlaceCallback
    );
  };

  searchPlace = () => {
    //console.log(otm_categories);
    let selectedItems = []; //this.props.Guide.places.sortPlacesByLabelValue(this.props.PlacesFilter);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: otm_categories,
      selectedItems: selectedItems,
      callBack: this.otmCategoriesCallBack,
      title: "Categories",
      selectText: "Select Categories",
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
      { lon_min: "2.0", lon_max: "2.6", lat_min: "48.6", lat_max: "48.9" },
      "20",
      cats,
      "1",
      null,
      this.searchPlaceCallback
    );
  };

  searchPlaceCallback = (otm_places) => {
    if (otm_places == null || otm_places.length == 0) {
      //console.log("otm_places", otm_places);
      return;
    }
    //console.log("otm_places.length", otm_places.length);
    //console.log("otm_places", otm_places);
    this.props.OpenTripMapPlaces.getDetails(
      otm_places,
      this.getDetailsCallback
    );
  };

  getDetailsCallback = (places) => {
    //console.log("getDetailsCallback");
    this.props.onSetOpenTripMapPlacesBB(places);
    this.setMode(true);
    //this.props.onsetActivityIndicator(false);
    this.setState({ activityIndicator: false });
  };

  setMode = (value) => {
    this.props.onsetPlacesSearchMode(value);
    //this.setState({searchMode: value})
    //console.log(this.state.searchMode)
  };

  showBirdsEyeView = () => {
    this.props.navigation.navigate("BirdsEyeView", { place: this._place });
  };
  showPlaceAttributes = () => {
    //this.props.navigation.navigate("PlaceDetails", { place: this._place });
    //global.HTMLContentName = "Place Info";
    //console.log("showPlaceAttributes this._place:", this._place);
    if (this._place == null) {
      console.log("this._place == null");
      return;
    }
    const text = this._place.Info;
    //console.log("showPlaceAttributes text:", text);
    const html = this._place.createPlaceDetailsHTML(
      text,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      this.props.Guide,
      this._place.scheduledDates
    );
    //console.log("showPlaceAttributes html:", html);
    this.props.navigation.navigate("HTMLViewer", {
      html: html,
      place: this._place,
      title: "Place Attributes",
    });
  };

  showPlaceInfo = () => {
    if (this._place == null) {
      console.log("this._place == null");
      return;
    }
    let html = this._place.Info;
    if (html === "") {
      html = Place.createImageHTML(this._place.Photo_m, null, "medium");
      this.props.navigation.push("HTMLViewer", {
        html: html,
        place: this._place,
        title: "Place Attributes",
      });
    } else {
      this.props.navigation.push("HTMLViewer", {
        html: html,
        place: this._place,
        title: "Place Info",
      });
    }
  };

  displayMoreInfo = () => {
    if (this._place == null) return false;
    if (this._place.getFirstHLink() == "") return false;
    else return true;
  };

  showPlaceMoreInfo = () => {
    //index = this.props.SearchPlacesResults.findIndex(X => X.ID == place.ID)
    //if()
    let link = this._place.getFirstHLink();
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
        title: "Place URL",
      });
    } else {
      const text = this._place.Info;
      let html = this._place.createPlaceDetailsHTML(
        text,
        null,
        this.props.Guide,
        this._place.scheduledDates
      );
      //console.log(html);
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
    const sectionItem = this.Guide.schedule.findPlace_InSchedule(
      this.props.SearchText,
      "Main",
      this._place,
      this.props.Guide.places
    );
    if (sectionItem == null) {
      alert("Place not found in Schedule");
      return;
    }
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Schedule'}, {
      sectionItem: sectionItem,
      place: this._place,
    });
  };

  filterPlaces = (item) => {
    this.props.onfilterPlaces();
  };

  getImageURLString = (str) => {
    const img = Common.getImageURL(
      str,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      true
    );
    //console.log(img);
    //IMAGES["image" + num];
    return img;
  };

  _place = null;

  placeSelected(place) {
    //console.log("placeSelected", place);
    this._place = place;
    this.setState({
      ...this.state,
      placeVisited: this._place.Visited,
      placeFavorite: this._place.Favorite,
    });

    if (this.props.GuideSettings.mode !== "custom_view") {
      this.createPlaceMenu(place);
      return;
    }
    if (place == null) return;
    if (this.props.GuideSettings.mode === "custom_view") {
      //("1");
      if (this.props.GuideSettings.places_list.menu === true) {
        this.createPlaceMenu(place);
        return;
      }
      if (this.props.GuideSettings.places_list.path_link) {
        this.handleShowPathLink(place);
        return;
      }
      if (this.props.GuideSettings.places_list.info === true) {
        //console.log("2");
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
        // this.setState({
        //   PanelHtml: html,
        // });
        // this._BottomSheetRef.snapToIndex(1);
        return;
      }
      if (this.props.GuideSettings.places_list.attributes === true) {
        // this.showPlaceAttributes();
        const text = this._place.Info;
        let html = this._place.createPlaceDetailsHTML(
          text,
          null,
          this.props.Guide,
          this._place.scheduledDates
        );
        this.props.navigation.navigate("HTMLViewer", {
          html: html,
          place: this._place,
          title: "Place Attributes",
        });
        return;
      }
      if (this.props.GuideSettings.places_list.center === true) {
        // this.showPlaceInMap();
        this.props.navigation.navigate('BottomTabs', { screen: 'Map'}, { places: [this._place] });
        return;
      }
      if (this.props.GuideSettings.places_list.filter === true) {
        this.props.onClearAllFilters();
        this.props.onSetPlacesFilter([place]);
        this.props.onGetPlacesToDisplay(this.props.guide_id);
        return;
      }
      if (
        this.props.GuideSettings.places_list.url === true &&
        this._place.getFirstHLink() != ""
      ) {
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
    }
  }

  _BottomSheetRef = null;
  handleSheetChange(index) {
    this.setState({ SheetIndex: index });
  }

  togglePlaceMenu = () => {
    this.setState({ visiblePlaceMenu: false });
  };

  toggleFilterMenu = () => {
    this.setState({ visibleFilterMenu: false });
  };

  // _menuList = [];
  // createPlaceMenu = () => {
  //   this._menuList = [
  //     { key: "0", label: "Center in Map", method: null, icon: null, visible: true },
  //     { key: "1", label: "Show Street View", method: null, icon: null, visible: false },
  //     { key: "2", label: "Show in google Maps", method: null, icon: null, visible: true },
  //     { key: "3", label: "Show Place Info", method: null, icon: null, visible: true },

  //     { key: "4", label: "Show Place URL", method: null, icon: null, visible: true },
  //     { key: "5", label: "Go to Yelp", method: null, icon: null, visible: true },
  //     { key: "6", label: "Go to Foursquare", method: null, icon: null, visible: true },
  //     { key: "7", label: "Set as current location", method: null, icon: null, visible: true },
  //     { key: "8", label: "Update Place", method: null, icon: null, visible: true },
  //     { key: "9", label: "Add to Place", method: null, icon: null, visible: true },
  //     { key: "10", label: "Edit place", method: null, icon: null, visible: true },
  //     { key: "11", label: "Add to Schedule", method: null, icon: null, visible: true },
  //     { key: "12", label: "Favorite", method: null, icon: null, visible: true },
  //     { key: "13", label: "Visited", method: null, icon: null, visible: true },
  //   ];
  // };

  showFilterMenu = () => {
    this.createFilterMenu();
  };

  showFavorites = () => {
    this.props.onToggleFavoritesFilter(!this.props.FilterFavorites);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  showVisited = () => {
    this.props.onToggleNotVisitedFilter(false);
    this.props.onToggleVisitedFilter(!this.props.FilterVisited);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  showNotVisited = () => {
    this.props.onToggleVisitedFilter(false);
    this.props.onToggleNotVisitedFilter(!this.props.FilterNotVisited);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  showMustSee = () => {
    this.props.onToggleMustSeeFilter(!this.props.FilterMustSee);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  SearchResultsOnly = () => {
    if (this.props.FilterSearched != "only_search")
      this.props.onSetSearchResultsFilter("only_search");
    else this.props.onSetSearchResultsFilter("all");
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  SearchResultsFilter = () => {
    if (this.props.FilterSearched != "no_search")
      this.props.onSetSearchResultsFilter("no_search");
    else this.props.onSetSearchResultsFilter("all");
    this.props.onGetPlacesToDisplay(this.props.guide_id);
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
    distancesList.unshift({label: "No filter", value: -1, id: id });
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
      else 
      selectedDistance = [
        {label: "No filter", value: -1, id: id }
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
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  filterByDates = () => {
    //console.log("filterByDates");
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
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  FilterBySchedules = () => {
    this.props.onGetScheduleNames();
    let _ChooseSchedulesList = this.props.ScheduleNames;
    //console.log("_ChooseSchedulesList", _ChooseSchedulesList);
    //console.log("this.props.SchedulesFilter", this.props.SchedulesFilter);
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
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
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
    this.props.onGetPlacesToDisplay(this.props.guide_id);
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
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  // FilterPlacesCallBack = (_places) => {
  //console.log("FilterPlacesCallBack");
  //   // let places = [];
  //   // if (_places != null) {
  //   //   _places.forEach((place) => {
  //   //     places.push(place.value);
  //   //   });
  //   // }
  //   this.props.onSetPlacesFilter(_places);
  //   this.props.onGetPlacesToDisplay(this.props.guide_id);
  // };

  showHiddenPlaces = () => {
    this.props.onSetShowHiddenPlaces(!this.props.ShowHiddenPlaces);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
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
    //console.log("this.props.GroupsHide", this.props.GroupsHide);
    //console.log("_selectedItems", _selectedItems);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _ChooseGroupsList,
      selectedItems: _selectedItems,
      callBack: this.HideGroupsCallBack,
      title: "Groups",
      selectText: "Select Groups",
    });
  };

  HideGroupsCallBack = (groups) => {
    //console.log("HideGroupsCallBack", groups);
    let filterList = [];
    groups.forEach((group) => {
      filterList.push(group.value.id);
    });
    //console.log("filterList", filterList);
    this.props.onSetGroupsHide(filterList);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  filterByGroups = () => {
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
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  filterByCategories = () => {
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
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };
  showAll = () => {
    this.props.onClearAllFilters();
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  doSortByName = () => {
    //this.setState({ activityIndicator: true });
    this.props.onSetSortBy(SortByEnum.NAME);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    //this.setState({ activityIndicator: false });
  };
  doSortByGroup = () => {
    //this.setState({ activityIndicator: true });
    this.props.onSetSortBy(SortByEnum.GROUP);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    //this.setState({ activityIndicator: false });
  };
  doSortByCategory = () => {
    //this.setState({ activityIndicator: true });
    this.props.onSetSortBy(SortByEnum.CATEGORY);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    //this.setState({ activityIndicator: false });
  };
  doSortByDistance = () => {
    //this.setState({ activityIndicator: true });
    this.props.onSetSortBy(SortByEnum.DISTANCE);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    // this.setState({ activityIndicator: false });
  };
  doSortByRating = () => {
    //this.setState({ activityIndicator: true });
    this.props.onSetSortBy(SortByEnum.RATING);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    //this.setState({ activityIndicator: false });
  };
  doSortByDate = () => {
    //this.setState({ activityIndicator: true });
    this.props.onSetSortBy(SortByEnum.DATE);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    //this.setState({ activityIndicator: false });
  };

  // onSearch = (searchText) => {
  //   return new Promise((resolve, reject) => {
  //     //console.log(searchText);
  //     this.props.onSetSearchText(searchText);
  //     this.props.onGetPlacesToDisplay(this.props.guide_id);
  //     resolve();
  //   });
  // };

  onChangeText = (searchText) => {
    this.setState({ searchTextValue: searchText });
    this.props.onSetSearchText(searchText);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  cancelTextSearch = () => {
    this.setState({ searchTextValue: "" });
    this.props.onSetSearchText("");
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.setState({ visibleSearch: false });
  };

  makeSearchVisible = () => {
    this.setState({ visibleSearch: true });
  };

  // afterCancel = () => {
  //   //console.log("afterCancel");
  //   return new Promise((resolve, reject) => {
  //     this.props.onSetSearchText("");
  //     this.props.onGetPlacesToDisplay(this.props.guide_id);
  //     resolve();
  //   });
  // };

  visited = () => {
    if (this._place == null) return false;
    return this._place.Visited;

    // if (this._place == null) return "ios-checkmark-circle-outline";
    ////console.log(this._place.Visited);
    // if (this._place.Visited) return "ios-checkmark-circle-outline";
    // else return "ios-heart";
  };
  favorite = () => {
    if (this._place == null) return false;
    return this._place.Favorite;
  };

  FlatListItemSeparator = () => {
    return (
      <View style={{ height: 1, width: "100%", backgroundColor: "#E5E5E5" }} />
    );
  };

  formatDistance = (distance) => {
    let measure = "Km";
    // if (this.props.miles) {
    //   distance = distance * 0.62137119;
    //   measure = "miles";
    // }
    if (this.props.user_info.distance_unit == "miles") {
      distance = distance * 0.62137119;
      measure = "miles";
    }
    return `${parseFloat(distance).toFixed(3)} ${measure}`;
  };

  ShowHome = () => {
    this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
  };

  ShowPlaces = () => {
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Places'});
  };

  ShowMap = () => {
    //this.props.onGetMapToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
  };

  ShowSchedule = () => {
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Schedule'});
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

  // FilterBy = () => {
  //   if (
  //     this.props.SchedulesFilter.length != 0 ||
  //     this.props.DatesFilter.length != 0 ||
  //     this.props.PlacesFilter.length != 0 ||
  //     this.props.GroupsFilter.length != 0 ||
  //     this.props.GroupsHide.length != 0 ||
  //     this.props.CategoriesFilter.length != 0 ||
  //     this.props.DistanceFilter != -1
  //   )
  //     return true;
  //   else return false;
  // };

  // OnlyShow = () => {
  //   if (
  //     this.props.FilterFavorites != false ||
  //     this.props.FilterSearched != "all" ||
  //     this.props.FilterMustSee != false ||
  //     this.props.FilterVisited != false ||
  //     this.props.FilterNotVisited != false
  //   )
  //     return true;
  //   else return false;
  // };

  noFiltering = () => {
    return (
      this.props.FilterFavorites == false &&
      this.props.FilterSearched == "all" &&
      this.props.FilterMustSee == false &&
      this.props.ShowHiddenPlaces == false &&
      this.props.FilterVisited == false &&
      this.props.FilterNotVisited == false &&
      this.props.SchedulesFilter.length == 0 &&
      this.props.DatesFilter.length == 0 &&
      this.props.PlacesFilter.length == 0 &&
      this.props.GroupsFilter.length == 0 &&
      this.props.GroupsHide.length == 0 &&
      this.props.CategoriesFilter.length == 0 &&
      this.props.SearchText.length == 0 &&
      this.props.DistanceFilter == -1 &&
      this.props.PlaceTypeFilter.length == 0
    );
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

  // createPlaceMenu = () => {
  //   const place = this._place;
  //   let favorite = false;
  //   let visited = false;
  //   let display = true;
  //   if (place != null) {
  //     favorite = place.Favorite;
  //     visited = place.Visited;
  //     display = place.PType == "Icon";
  //   }
  //   let menuList = [
  //     { label: "Center in Map", method: this.showPlaceInMap, icon: null, visible: true },
  //     { label: "Show Street View", method: this.showStreetView, icon: null, visible: display },
  //     { label: "Show in google Maps", method: this.showGoogleMaps, icon: null, visible: display },
  //     { label: "Show Place Info", method: this.showPlaceInfo, icon: null, visible: true },

  //     {
  //       label: "Show Place URL",
  //       method: this.showPlaceMoreInfo,
  //       icon: null,
  //       visible: this.displayMoreInfo(),
  //     },
  //     { label: "Go to Yelp", method: this.goToYelp, icon: null, visible: display },
  //     { label: "Go to Foursquare", method: this.goToFourSquare, icon: null, visible: display },
  //     { label: "Set as current location", method: this.setCurrentLocation, icon: null, visible: display },

  //     { label: "Add to Guide", method: this.addResultToguide, icon: null, visible: this.isSearchResult() },
  //     {
  //       label: "Update Place",
  //       method: this.updatePlace,
  //       icon: null,
  //       visible: this.props.user_info.edit_mode != "Off" && this.props.user_info.advanced_mode != "Off",
  //     },
  //     {
  //       label: "Add to Place",
  //       method: this.addToPlace,
  //       icon: null,
  //       visible: this.props.user_info.edit_mode != "Off" && this.props.user_info.advanced_mode != "Off",
  //     },
  //     {
  //       label: "Update Photo",
  //       method: this.updatePhoto,
  //       icon: null,
  //       visible: this.props.user_info.edit_mode != "Off" && this.props.user_info.advanced_mode != "Off",
  //     },
  //     {
  //       label: "Edit place",
  //       method: this.editPlace,
  //       icon: null,
  //       visible: this.props.user_info.edit_mode != "Off",
  //     },
  //     {
  //       label: "Add to Schedule",
  //       method: this.addPlaceToSchedule,
  //       icon: null,
  //       visible: !this.isSearchResult(),
  //     },
  //     {
  //       label: "Delete Place",
  //       method: this.deletePlace,
  //       icon: null,
  //       visible: this.isSearchResult() != true && this.props.user_info.edit_mode != "Off",
  //     },
  //     {
  //       label: "Favorite",
  //       method: this.togglePlaceAsFavorite,
  //       icon: favorite ? <Ionicons name="heart" size={20} /> : null,
  //       visible: !this.isSearchResult(),
  //     },
  //     {
  //       label: "Visited",
  //       method: this.togglePlaceAsVisited,
  //       icon: visited ? <FontAwesome name="check" size={20} /> : null,
  //       visible: !this.isSearchResult(),
  //     },
  //   ];
  //   this.setState({
  //     visibleModalMenu: true,
  //     ModalMenuList: menuList,
  //     ModalMenuHeading: "Place Menu",
  //     ModalMenuImage: <Ionicons name="search" size={30} style={styles.iconImage} marginRight={10} />,
  //     ModalMenuPlace: null,
  //   });
  // };

  _from_loc = null;
  _waypoints = [];

  showDirectionsPlace = () => {
    this.showDirections({ Lat: this._place.Lat, Longi: this._place.Longi });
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
    this.props.onsetDirectionsFromLocation(null);
    //this.props.DirectionsWaypointsLocation = [];
    this.props.onsetDirectionsWaypointsLocation([]);
  };

  fromDirectionsPlace = () => {
    //this._from_loc = { Lat: this._place.Lat, Longi: this._place.Longi };
    this.props.onsetDirectionsFromLocation({
      Lat: this._place.Lat,
      Longi: this._place.Longi,
    });
    //this.props.DirectionsWaypointsLocation = [];
    this.props.onsetDirectionsWaypointsLocation([]);
  };

  addWayPointPlace = () => {
    let waypoints = this.props.DirectionsWaypointsLocation;
    waypoints.push({ Lat: this._place.Lat, Longi: this._place.Longi });
    this.props.onsetDirectionsWaypointsLocation(waypoints);
  };

  weatherForecastPlace = () => {
    let action = `https://www.wunderground.com/forecast/${this._place.Lat},${this._place.Longi}`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
  };

  testURL = (place) => {
    if (typeof place === "undefined" || place === null) return;
    const url = place.Hlink;
    //if (typeof url !== "undefined" && url !== "");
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

  createPlaceMenu = (_place) => {
    const place = _place;
    if (place === null) place = this._place;
    else this._place = place;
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
        method: this.showDirectionsPlace,
        icon: null,
        visible: display,
      },
      // { label: "Show Street View", method: this.showStreetView, icon: null, visible: display },
      // { label: "Weather Forecast", method: this.weatherForecastPlace, icon: null, visible: true },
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
        method: () => this.handleShowPathLink(place),
        icon: null,
        visible: true,
      },
      // { label: "Show Place Info", method: this.showPlaceInfo, icon: null, visible: true },
      {
        label: "Show Place URL",
        method: () => this.testURL(place),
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
        label: "Add to Guide",
        method: this.addResultToguide,
        icon: null,
        visible: this.isSearchResult(),
      },
      {
        label: "Add to Schedule",
        method: this.addPlaceToSchedule,
        icon: null,
        visible: !this.isSearchResult(),
      },
      {
        label: "Web Resources...",
        method: this.createWebMenu,
        icon: null,
        visible: display,
      },
      {
        label: "Edit place",
        method: () => this.editPlace(this._place),
        icon: null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      // {
      //   label: "Combine places",
      //   method: () => this.combinePlaces(),
      //   icon: null,
      //   visible: this.props.user_info.edit_mode != "Off",
      // },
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

  handleShowPathLink = () => {
    setTimeout(this._handleShowPathLink, 300);
  };

  _handleShowPathLink = () => {
    console.log("_handleShowPathLink1");
    let place = this._place;
    if (place == null) return "";
    console.log("_handleShowPathLink2", place.Link.type);
    if (place.Link.type === "none") {
      Alert.alert("No link associated with this place");
      return;
    }
    if (place.Link.type === "video") this.testVideo(place, 0);
    if (place.Link.type === "audio") this.testAudio(place.Link.value);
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

  testVideo = (pathlink_place, elapsed_time) => {
    // setYouTubeDialogShow(true);
    // return;
    // if(typeof pathlink_place.Link === "undefined") return;
    if (pathlink_place.Link.type !== "video") return;
    let video_url = pathlink_place.Link.value;
    if (typeof video_url === "undefined") return;
    if (video_url === "") return;

    let video_start = 0;
    let videoLinkOffset = 0;
    try {
      videoLinkOffset = pathlink_place.Link.offset;
      video_start = parseInt(videoLinkOffset);
    } catch (e) {}
    console.log("=========================testVideo", video_start);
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
        playerVars: { 'autoplay': 1, 'controls': 1, 'start': ${video_start}, 'mute': 1 },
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
            window.TimeFromYoutube(player.getCurrentTime(), ${pathlink_place.ID}, player.getPlayerState(), ${videoLinkOffset});
            setTimeout(() => getTime(), 1000);
          }

          function onPlayerStateChange(event) {
            window.StateFromYoutube(event);
          }
    </script>`;
    this.props.navigation.navigate("HTMLViewer", {
      html: video_html,
      place: this._place,
      title: "Video link",
    });

    // dispatch(slice1Actions.resetHomeScreen({ value: null }));
    // dispatch(slice1Actions.setHTMLTitle({ value: "Video" }));
    // dispatch(slice1Actions.setHTMLToSHow({ value: video_html }));
    // dispatch(slice1Actions.setShowHTMLReader({ value: true }));
    // window.location.href = "#home-start";
    // let homeDiv = document.getElementById("home-content-start");
    // homeDiv.scrollIntoView();

    // setHTMLContent(video_html);
    // setHTMLReaderModal(true);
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
    console.log("testSection");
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

  // testURL = (url) => {
  //   // let win = window.open(url, "_blank");
  //   // win.focus();
  //   this.props.navigation.navigate("StreetView", {
  //     place: null,
  //     mode: "url",
  //     url_string: url,
  //     title: "URL link",
  //   });
  // };

  combinePlaces = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.Guide.places.getPlacesToDisplay(null),
      selectedItems: [],
      callBack: this.combinePlacesCallBack,
      title: "Place",
      selectText: "Select Place",
      mode: "multi",
    });
  };

  combinePlacesCallBack = (places) => {
    if (places.length === 0) return;
    this.props.Guide.places.combineWithPlaces(this._place, places);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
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
      {
        label: "Show URL link",
        method: () => this.testURL(place),
        icon: null,
        visible: display,
      },
      {
        label: "Show Place link",
        method: () => this.handleShowPathLink(place),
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
        method: this.showDirectionsPlace,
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
        key: "a",
        label: "Text Filter",
        method: this.makeSearchVisible,
        icon: this.props.SearchText ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
      {
        key: "0",
        label: "Only Favorites",
        method: this.showFavorites,
        icon: this.props.FilterFavorites ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
      {
        key: "1",
        label: "Only Visited",
        method: this.showVisited,
        icon: this.props.FilterVisited ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
      {
        key: "2",
        label: "Only Not Visited",
        method: this.showNotVisited,
        icon: this.props.FilterNotVisited ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
      {
        key: "3",
        label: "Only Must See",
        method: this.showMustSee,
        icon:
          this.props.FilterMustSee == true ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },

      {
        key: "4",
        label: "Only Search Results",
        method: this.SearchResultsOnly,
        icon:
          this.props.FilterSearched == "only_search" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "5",
        label: "Filter by days",
        method: this.filterByDates,
        icon:
          this.props.DatesFilter.length != 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "6",
        label: "Filter by schedules",
        method: this.FilterBySchedules,
        icon:
          this.props.SchedulesFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "7",
        label: "Filter by Places",
        method: this.filterByPlaces,
        icon:
          this.props.PlacesFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "7b",
        label: "Filter by Place Type",
        method: this.filterByPlaceType,
        icon:
          this.props.PlaceTypeFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },

      {
        key: "8",
        label: "Filter by Groups",
        method: this.filterByGroups,
        icon:
          this.props.GroupsFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "9",
        label: "Filter by Categories",
        method: this.filterByCategories,
        icon:
          this.props.CategoriesFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "10",
        label: "Filter by Distance",
        method: this.filterByDistance,
        icon:
          this.props.DistanceFilter > -1 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "11",
        label: "Hide Search Results",
        method: this.SearchResultsFilter,
        icon:
          this.props.FilterSearched == "no_search" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "12",
        label: "Hide Specific Groups",
        method: this.hideByGroups,
        icon:
          this.props.GroupsHide.length != 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "13",
        label: "Show hidden places",
        method: this.showHiddenPlaces,
        icon: this.props.ShowHiddenPlaces ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: true,
      },
      {
        key: "14",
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

  createEditMenu = () => {
    const menuList = [
      // { label: "Edit Groups", method: EditGroups, icon: null, visible: true },
      // { label: "Edit Categories", method: EditCategories, icon: null, visible: true },
      // { label: "**SEPARATOR***", method: null, icon: null, visible: true },
      {
        label: "Add to Groups",
        method: () => this.selectGroups("Add"),
        icon: null,
        visible: true,
        info: "Add the places in the the places list to one or more groups. Note that the places in the places list can be filtered.",
      },
      {
        label: "Remove from Groups",
        method: () => this.selectGroups("Remove"),
        icon: null,
        visible: true,
        info: "Remove the places in the places list from selected groups. Note that the places in the places list can be filtered.",
      },
      {
        label: "Set to Groups",
        method: () => this.selectGroups("Replace"),
        icon: null,
        visible: true,
        info: "Remove the places in the places list from all groups and then add them only to the selected groups. Note that the places in the places list can be filtered.",
      },
      // { label: "**SEPARATOR***", method: null, icon: null, visible: true },
      {
        label: "Add to Categories",
        method: () => this.selectCategories("Add"),
        icon: null,
        visible: true,
        info: "Add the places in the places list to the selected categories. Note that the places in the places list can be filtered.",
      },
      {
        label: "Remove from Categories",
        method: () => this.selectCategories("Remove"),
        icon: null,
        visible: true,
        info: "Remove the places in the places list from selected categories. Note that the places in the places list can be filtered.",
      },
      {
        label: "Set to Categories",
        method: () => this.selectCategories("Replace"),
        icon: null,
        visible: true,
        info: "Remove the places in the places list from all categories and add them only to the selected categories. Note that the places in the places list can be filtered.",
      },
      // { label: "**SEPARATOR***", method: null, icon: null, visible: true },
      // { label: "Set Places Group", method: SetGroup, icon: null, visible: true },
      {
        label: "Mark Places Favorites",
        method: () => this.selectPlaces("Favorite"),
        icon: null,
        visible: true,
        info: "Set the 'Favorite' attribute for the places in the places list, i.e. Favorite or not Favorite",
      },
      {
        label: "Mark Places Visited",
        method: () => this.selectPlaces("Visited"),
        icon: null,
        visible: true,
        info: "Set the 'Visited' attribute for the places in the places list, i.e. Visited or not Visited",
      },
      {
        label: "Mark Places as 'Must See'",
        method: () => this.selectPlaces("MustSee"),
        icon: null,
        visible: true,
        info: "Set the 'Must See' attribute for the places in the places list, i.e. Must See or not Must See",
      },
      {
        label: "Show/Hide Places",
        method: () => this.selectPlaces("Hidden"),
        icon: null,
        visible: true,
        info: "Set the 'Hidden' attribute for the places in the places list, i.e. Hidden or not Hidden. Hidden places are not shown on map or places list.",
      },
      {
        label: "Create Events From Places",
        method: () => this.selectPlaces("Create Events New"),
        icon: null,
        visible: true,
        info: "Select which places should be turned into events and added to the schedule.",
      },
      {
        label: "Set Place Link",
        method: () => this.createPlaceLinkMenu(),
        icon: null,
        visible: true,
        info: "Set the place link for video, audio etc.",
      },
      {
        label: "Delete Places",
        method: () => this.selectPlaces("Delete Places"),
        icon: null,
        visible: true,
        info: "Select which places should be deleted. Note: once deleted they cannot be recovered.",
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Edit Menu",
      ModalMenuImage: (
        <FontAwesome
          name="edit"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
    });
    // setMenuModalList(menuList);
    // setMenuModalHeading("Edit Places");
    // setMenuModalImage(<i className="fa fa-pencil"></i>);
    // setMenuModalPlace(null);
    // setMenuModalInfo(
    //   "This applies to all filtered places i.e. all places shown in the places list. Apply or remove filters to select desired places."
    // );
    // setMenuModalShow(true);
  };

  createPlaceLinkMenu = () => {
    let menuList = [
      {
        label: "Remove link",
        method: this.removeLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Remove link from place",
      },
      {
        label: "Link to Path",
        method: this.setPathLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Get link to a path which has time location info and associated video",
      },
      {
        label: "Link to Video",
        method: this.setVideoLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Set a link to a video.",
      },
      {
        label: "Link to Audio",
        method: this.setAudioLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Set a link to a audio.",
      },
      {
        label: "Link to Section (HTML)",
        method: this.selectSection,
        icon: null,
        visible: true,
        checked: false,
        info: "Set a link to a section which contains user customized HTML.",
      },
      {
        label: "Link to URL",
        method: this.setURLLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Set a link to a URL i.e. web page e.g. https://google.com",
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Link Menu",
      ModalMenuImage: null,
      ModalMenuPlace: null,
    });
  };

  removeLink = () => {
    this.setState({
      Link: { type: "none", value: "", offset: "0" },
      LinkName: `no link:`,
    });
    this._place_operation = "SetLink";
    setTimeout(() => this.selectPlaces("SetLink"), 200);
  };

  setPathLink = () => {
    const places = this.props.Guide.places.getPlacesToDisplay(null, "PolyLine");
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: places,
      selectedItems: [],
      callBack: this.setPathLinkCallBack,
      edit_type: "category",
      title: "Path",
      selectText: "Select path",
      mode: "uni",
    });
  };

  setPathLinkCallBack = (Places) => {
    if (Places.length < 1) return;
    const place = Places[0];
    this.setState({
      Link: { type: "path", value: place.value, offset: "0" },
      LinkName: `path link: ${place.name}`,
    });
    this._place_operation = "SetLink";
    setTimeout(() => this.selectPlaces("SetLink"), 200);
  };

  setVideoLink = () => {
    this.setState({ visiblePrompt: true, linkType: "video" });
  };

  setVideoLinkCallBack = () => {
    this.setState({
      Link: { type: "video", value: this.state.valText, offset: "0" },
      LinkName: `video link: ${this.state.valText}`,
    });
    this._place_operation = "SetLink";
    setTimeout(() => this.selectPlaces("SetLink"), 200);
  };

  setAudioLink = () => {
    this.setState({ visiblePrompt: true, linkType: "audio" });
  };

  setAudioLinkCallBack = () => {
    this.setState({
      Link: { type: "audio", value: this.state.valText, offset: "0" },
      LinkName: `audio link: ${this.state.valText}`,
    });
    this._place_operation = "SetLink";
    setTimeout(() => this.selectPlaces("SetLink"), 200);
  };

  selectSection = () => {
    this.props.navigation.navigate("SectionSelect", {
      callback: this.selectSectionCallback,
    });
  };

  selectSectionCallback = (sectionLink, sectionName) => {
    this.setState({
      Link: { type: "section", value: sectionLink, offset: "0" },
      sectionLinkName: sectionName,
    });
    this._place_operation = "SetLink";
    setTimeout(() => this.selectPlaces("SetLink"), 200);
  };
  setURLLink = () => {
    this.setState({ visiblePrompt: true, linkType: "url" });
  };

  setURLLinkCallBack = () => {
    this.setState({
      Link: { type: "url", value: this.state.valText, offset: "0" },
      LinkName: `url link: ${this.state.valText}`,
    });
    this._place_operation = "SetLink";
    setTimeout(() => this.selectPlaces("SetLink"), 200);
  };

  setValue = () => {
    if (this.state.linkType === "video") this.setVideoLinkCallBack();
    else if (this.state.linkType === "audio") this.setAudioLinkCallBack();
    else if (this.state.linkType === "url") this.setURLLinkCallBack();
    this.setState({ visiblePrompt: false });
  };

  EditGroups = () => {
    setGroupsDialogShow(true);
  };
  EditCategories = () => {
    setCategoriesDialogShow(true);
  };

  AddReplaceMode = "Add";

  selectCategories = (AddReplaceMode) => {
    this.AddReplaceMode = AddReplaceMode;
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.Guide.getCategoriesToDisplay(),
      selectedItems: [],
      callBack: this.SelectCategoryCallBack,
      title: "Select Categories",
      selectText: "Select Categories",
      mode: "multi",
    });
  };

  SelectCategoryCallBack = (categories) => {
    const filtered_places = this.props.PlacesToDisplay;
    filtered_places.forEach((section) => {
      section.data.forEach((place_m) => {
        let place = this.props.Guide.places.getPlace(place_m.place.ID);
        if (place != null) {
          if (this.AddReplaceMode === "Replace") place.Category = [];
          categories.forEach((category) => {
            if (
              this.AddReplaceMode === "Add" ||
              this.AddReplaceMode === "Replace"
            ) {
              const index = place.Category.indexOf(category.id);
              if (index === -1) place.Category.push(category.id);
            } else if (this.AddReplaceMode === "Remove") {
              const index = place.Category.indexOf(category.id);
              if (index !== -1) place.Category.splice(index, 1);
            }
          });
        }
      });
    });
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  selectGroups = (AddReplaceMode) => {
    this.AddReplaceMode = AddReplaceMode;
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.Guide.getGroupsToDisplay(),
      selectedItems: [],
      callBack: this.SelectGroupsCallBack,
      title: "Select Groups",
      selectText: "Select Groups",
      mode: "multi",
    });
  };

  SelectGroupsCallBack = (groups) => {
    const filtered_places = this.props.PlacesToDisplay;
    filtered_places.forEach((section) => {
      section.data.forEach((place_m) => {
        let place = this.props.Guide.places.getPlace(place_m.place.ID);
        if (place != null) {
          if (this.AddReplaceMode === "Replace") place.Group = [];
          groups.forEach((group) => {
            if (
              this.AddReplaceMode === "Add" ||
              this.AddReplaceMode === "Replace"
            ) {
              const index = place.Group.indexOf(group.id);
              if (index === -1) place.Group.push(group.id);
            } else if (this.AddReplaceMode === "Remove") {
              const index = place.Group.indexOf(group.id);
              if (index !== -1) place.Group.splice(index, 1);
            }
          });
        }
      });
    });
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  AllPlacesSubList = [];
  selectPlaces = (place_operation) => {
    const filtered_places = this.props.PlacesToDisplay;
    this._place_operation = place_operation;
    let selectedPlaces = [];
    let places = [];
    filtered_places.forEach((section) => {
      section.data.forEach((place_m) => {
        let place = this.props.Guide.places.getPlace(place_m.place.ID);
        places.push({
          label: place.Name,
          name: place.Name,
          value: place,
        });
      });
    });
    this.AllPlacesSubList = places;
    places.forEach((place) => {
      if (
        (this._place_operation === "Favorite" &&
          place.value.Favorite === true) ||
        (this._place_operation === "Visited" && place.value.Visited === true) ||
        (this._place_operation === "MustSee" && place.value.MustSee === true) ||
        (this._place_operation === "Hidden" && place.value.Hidden === true)
        // ||
        // this._place_operation === "Delete Places" ||
        // this._place_operation === "Create Events"
      ) {
        selectedPlaces.push({
          label: place.label,
          name: place.name,
          value: place.value,
        });
      }
    });
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: places,
      selectedItems: selectedPlaces,
      callBack: this.selectPlacesCallBack,
      title: "Places",
      selectText: "Select Places",
      mode: "multi",
    });
  };

  places_selected = [];

  _place_operation = "";

  selectPlacesCallBack = (Places) => {
    if (Places == null) return;
    let places_selected = Places;
    if (this._place_operation === "Delete Places") {
      places_selected.forEach((place_id) => {
        this.props.Guide.places.deletePlaceById(place_id.value.ID);

        if (this.props.showHiddenPlace.length > 0) {
          let hidden_places = [];
          for (let i = 0; i < this.props.showHiddenPlace.length; i++) {
            if (this.props.showHiddenPlace[i].ID !== place_id.value.ID) {
              hidden_places.push(this.props.showHiddenPlace[i]);
              break;
            }
          }
          this.props.onSetShowHiddenPlace(hidden_places);
        }
      });
      this.props.onGetPlacesToDisplay(this.props.guide_id);
      return;
    } else if (this._place_operation === "Create Events New") {
      let schedule = "";
      let scheds = this.props.Guide.schedule.geScheduleNames();
      for (let s = 1; s < 99999; s++) {
        schedule = `Itinerary${s}`;
        let found = false;
        for (let x = 1; x < scheds.length; x++) {
          if (schedule === scheds[x].label) found = true;
        }
        if (found === false) break;
      }

      let dateGuide = DateTime.now({ zone: "utc" });
      dateGuide = dateGuide.set({ hour: 11 });
      dateGuide = dateGuide.set({ minutes: 0 });
      let dayDate = dateGuide;
      let thisDay = dayDate;
      let firstEventOfDay = true;
      let last_place = null;
      let rounding_to = this.props.user_info.event_time_rounding;
      if (typeof rounding_to === "undefined") rounding_to = 30;
      let PlaceOrderByDistance = Common.getPlaceOrderByDistance(
        places_selected,
        this.props.Guide
      );
      PlaceOrderByDistance.forEach((place) => {
        if (place === null) return;
        dayDate = this.addEvent(
          place,
          schedule,
          dayDate,
          last_place,
          rounding_to,
          firstEventOfDay
        );
        if (dayDate.day !== thisDay.day) {
          thisDay = dayDate;
          firstEventOfDay = true;
        } else firstEventOfDay = false;
        last_place = place;
      });
      this.props.onSetScheduleName(schedule);
      return;
    } else if (this._place_operation === "Create Events") {
      let schedule = "";
      let scheds = this.props.Guide.schedule.geScheduleNames();
      for (let s = 1; s < 99999; s++) {
        schedule = `Itinerary${s}`;
        let found = false;
        for (let x = 1; x < scheds.length; x++) {
          if (schedule === scheds[x].label) found = true;
        }
        if (found === false) break;
      }

      let dateGuide = DateTime.now({ zone: "utc" });
      dateGuide = dateGuide.set({ hour: 11 });
      dateGuide = dateGuide.set({ minutes: 0 });
      let dayDate = dateGuide;
      let last_place = null;
      let rounding_to = this.props.user_info.event_time_rounding;
      if (typeof rounding_to === "undefined") rounding_to = 5;
      places_selected.forEach((place_id) => {
        let place = this.props.Guide.places.getPlace(place_id.value.ID);
        if (place === null) return;
        dayDate = this.addEvent(
          place,
          schedule,
          dayDate,
          last_place,
          rounding_to
        );
        last_place = place;
      });
      this.props.onSetScheduleName(schedule);
      return;
    } else if (this._place_operation === "SetLink") {
      places_selected.forEach((place_id) => {
        let place = this.props.Guide.places.getPlace(place_id.value.ID);
        if (place === null) return;
        place.Link = this.state.Link;
      });
    }
    this.props.Guide.places.setPlaceAttributes(
      this.AllPlacesSubList,
      Places,
      this._place_operation
    );
  };

  addEvent = (place, Itinerary, dayDate, last_place, rounding_to) => {
    let event = new Appointment(this.props.Guide.schedule);
    event.Subject = place.Name;
    event.Body = "";
    event.Itinerary = Itinerary;
    event.Places = place.ID;
    let travel_time = 0;
    if (last_place !== null) {
      const p1 = { latitude: last_place.Lat, longitude: last_place.Longi };
      const p2 = { latitude: place.Lat, longitude: place.Longi };
      let distance = Places.calculateDistance(p1, p2) * 1.2;
      travel_time = distance * 10;
      if (travel_time > 45) travel_time = distance * 2; //Math.min(distance * 2, 60);
      travel_time =
        Math.min(1, Math.round(travel_time / rounding_to)) * rounding_to;
    }
    //let total_time =
    if (dayDate.hour + travel_time / 60 + place.Duration / 60 > 20) {
      dayDate = dayDate.plus({ hours: 24 });
      dayDate = dayDate.set({ hour: 11 });
      dayDate = dayDate.set({ minutes: 0 });
      event.Start = dayDate.toISO();
      dayDate = dayDate.plus({ minutes: place.Duration });
      event.End = dayDate.toISO();
      this.props.Guide.schedule.addEvent(event);
    } else {
      dayDate = dayDate.plus({ minutes: travel_time });
      event.Start = dayDate.toISO();
      dayDate = dayDate.plus({ minutes: place.Duration });
      event.End = dayDate.toISO();
      this.props.Guide.schedule.addEvent(event);
    }
    if (dayDate.hour >= 19) {
      dayDate = dayDate.plus({ hours: 24 });
      dayDate = dayDate.set({ hour: 11 });
      dayDate = dayDate.set({ minutes: 0 });
    }
    return dayDate;
  };

  createAddMenu = () => {
    let menuList = [
      {
        label: "Add place",
        method: () => this.selectPlaces("Hidden"),
        icon: null,
        visible: true,
      },
      {
        label: "Add path",
        method: () => this.selectPlaces("Hidden"),
        icon: null,
        visible: true,
      },
      {
        label: "Add area",
        method: () => this.selectPlaces("Hidden"),
        icon: null,
        visible: true,
      },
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
    });
  };

  createSortMenu = () => {
    let menuList = [
      {
        label: "Sort by Name",
        method: this.doSortByName,
        icon:
          this.props.SortBy == SortByEnum.NAME ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Sort by Category",
        method: this.doSortByCategory,
        icon:
          this.props.SortBy == SortByEnum.CATEGORY ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Sort by Group",
        method: this.doSortByGroup,
        icon:
          this.props.SortBy == SortByEnum.GROUP ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Sort by Rating",
        method: this.doSortByRating,
        icon:
          this.props.SortBy == SortByEnum.RATING ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Sort by Distance",
        method: this.doSortByDistance,
        icon:
          this.props.SortBy == SortByEnum.DISTANCE ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        label: "Sort by Date",
        method: this.doSortByDate,
        icon:
          this.props.SortBy == SortByEnum.DATE ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Sort Menu",
      ModalMenuImage: (
        <FontAwesome
          name="sort-amount-asc"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
    });
  };
  toggleModalMenu = () => {
    this.setState({ visibleModalMenu: false });
  };

  sectionSelected = (section) => {
    //console.log("section", section);
    let places = [];
    section.data.forEach((data) => {
      places.push(data.place);
    });
    this.props.onSetPlacesFilter(places);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
  };

  valTextChanged = (text) => {
    this.setState({ valText: text });
  };

  render() {
    //let PlacesToDisplay = this.props.PlacesToDisplay;
    //if (this.props.PlacesSearchMode == true) PlacesToDisplay = this.props.SearchPlacesToDisplay;
    //console.log("render PlacesScreen", this.props.Authorization);
    //console.log("noFiltering", this.noFiltering());

    //this.setState({ activityIndicator: false });

    // if (this.state.activityIndicator == true)
    //   return (
    //     <View flex={1} marginTop={200}>
    //       <View style={styles.activity}>
    //         <ActivityIndicator size="large" color="#0000ff" />
    //       </View>
    //     </View>
    //   );
    return (
      <SafeAreaView style={GlobalStyles.container} edges={['top']}>
        <View style={styles.headerBar}>
          {/* <View style={styles.headerBgLeft}> */}
          {this.state.visibleSearch == false ? (
            <View flex={1} marginLeft={10}>
              <TouchableOpacity
                onPress={() => {
                  this.navigateBack();
                }}
              >
                <View
                  justifyContent={"center"}
                  alignItems={"center"}
                  backgroundColor={"#f0f0f0"}
                >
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
                flex: 3,
                marginLeft: 5,
                flexDirection: "row",
                alignItems: "center",
              }}
              backgroundColor={"#f0f0f0"}
            >
              <View flex={2} style={GlobalStyles.roundedViewOutlineSkinnyGray}>
                <TextInput
                  placeholder="Text"
                  value={this.state.searchTextValue}
                  onChangeText={this.onChangeText}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={GlobalStyles.searchText}
                ></TextInput>
              </View>

              {/* {this.state.searchTextValue != "" ? ( */}
              <View flex={1} marginLeft={0}>
                <TouchableOpacity onPress={() => this.cancelTextSearch()}>
                  <View
                    justifyContent={"center"}
                    alignItems={"center"}
                    backgroundColor={"#f0f0f0"}
                  >
                    <MaterialIcons
                      name="cancel"
                      size={30}
                      style={styles.iconImage}
                    />
                    <Text style={styles.iconText}>CANCEL</Text>
                  </View>
                </TouchableOpacity>
              </View>
              {/* ) : null} */}
            </View>
          ) : null}

          {/* {this.state.visibleSearch == false ? (
            <View flex={1} marginLeft={5}>
              <TouchableOpacity onPress={() => this.makeSearchVisible()}>
                <View justifyContent={"center"} alignItems={"center"} backgroundColor={"#ffffff"}>
                  <Ionicons name="search" size={30} style={styles.iconImage} />
                  <Text style={styles.iconText}>FIND</Text>
                </View>
              </TouchableOpacity>
            </View>
          ) : null} */}
          {/* <Text style={styles.headerText} style={styles.headerText} numberOfLines={1} ellipsizeMode="tail">
              {""}
            </Text> */}
          {/* </View> */}
          {/* <View marginLeft={20} style={styles.headerBgRight}> */}
          {this.props.user_info.edit_mode != "Off" ? (
            <View flex={1}>
              <TouchableOpacity onPress={() => this.createEditMenu()}>
                <View
                  justifyContent={"center"}
                  alignItems={"center"}
                  backgroundColor={"#f0f0f0"}
                >
                  {/* <Ionicons name="add-circle-outline" size={30} style={styles.iconImage} /> */}
                  <FontAwesome name="edit" size={30} style={styles.iconImage} />
                  <Text style={styles.iconText}>EDIT</Text>
                </View>
              </TouchableOpacity>
            </View>
          ) : null}
          <View flex={1}>
            <TouchableOpacity onPress={() => this.showFilterMenu()}>
              <View
                justifyContent={"center"}
                alignItems={"center"}
                backgroundColor={"#f0f0f0"}
              >
                <FontAwesome
                  name="filter"
                  size={30}
                  color={this.noFiltering() ? COLORS.Gray : COLORS.YELLOW}
                />
                <Text style={styles.iconText}>FILTER</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View flex={1}>
            <TouchableOpacity onPress={() => this.createSortMenu()}>
              <View
                justifyContent={"center"}
                alignItems={"center"}
                backgroundColor={"#f0f0f0"}
              >
                <FontAwesome
                  name="sort-amount-asc"
                  size={30}
                  style={styles.iconImage}
                />
                <Text style={styles.iconText}>SORT</Text>
              </View>
            </TouchableOpacity>
          </View>
          {/* </View> */}
          <View>
            <ModalMenu
              isVisible={this.state.visibleModalMenu}
              nav={this.state.nav}
              toggleMenu={this.toggleModalMenu}
              place={this._place}
              menuList={this.state.ModalMenuList}
              heading={this.state.ModalMenuHeading}
              menu_image={this.state.ModalMenuImage}
            ></ModalMenu>
            <Prompt
              title={`Enter ${this.state.linkType}`}
              defaultValue={""}
              inputPlaceholder=""
              submitButtonText={"Submit"}
              cancelButtonText={"Cancel"}
              primaryColor={"red"}
              placeholder={`${this.state.linkType}`}
              isVisible={this.state.visiblePrompt}
              onChangeText={(text) => {
                this.valTextChanged(text);
              }}
              onCancel={() => {
                this.setState({
                  promptValue: "",
                  visiblePrompt: false,
                });
              }}
              onSubmit={() => this.setValue()}
            />
            {/* <PlaceMenu
              isVisible={this.state.visiblePlaceMenu}
              nav={this.state.nav}
              toggleMenu={this.togglePlaceMenu}
              place={this._place}
              menuList={null}
            ></PlaceMenu> */}
            <FilterMenu
              isVisible={this.state.visibleFilterMenu}
              nav={this.props.navigation}
              toggleMenu={this.toggleFilterMenu}
              place={this._place}
              menuList={null}
            ></FilterMenu>
          </View>
        </View>
        {this.state.activityIndicator == true ? (
          <ActivityIndicator size="large" color="#0000ff" />
        ) : null}

        {/* <View style={styles.SectionList}> */}
        <View flex={100} paddingBottom={Platform.OS == "ios" ? 0 : 0}>
          <SectionList
            sections={this.props.PlacesToDisplay}
            keyExtractor={(item, index) => item.place.ID + index}
            //ItemSeparatorComponent={this.FlatListItemSeparator}

            renderSectionHeader={({ section }) => {
              return (
                <TouchableOpacity onPress={() => this.sectionSelected(section)}>
                  <View style={styles.titleContainer}>
                    <Text style={styles.title}>{section.Title}</Text>
                  </View>
                </TouchableOpacity>
              );
            }}
            renderItem={({ item }) => {
              return (
                <View flex={1} style={GlobalStyles.roundedView}>
                  <TouchableOpacity
                    onPress={() => this.placeSelected(item.place)}
                  >
                    <View
                      flex={1}
                      flexDirection="row"
                      justifyContent="flex-start"
                    >
                      <View flex={1} maxWidth={80} minWidth={55}>
                        {typeof this.getImageURLString(item.place.Photo) !=
                        "string" ? (
                          <Image
                            style={styles.image}
                            source={this.getImageURLString(item.place.Photo)}
                          ></Image>
                        ) : (
                          <Image
                            style={styles.image}
                            source={{
                              uri: this.getImageURLString(item.place.Photo),
                            }}
                          ></Image>
                        )}
                      </View>
                      <View
                        flex={4}
                        flexDirection="column"
                        justifyContent={"flex-start"}
                        marginLeft={0}
                      >
                        <View
                          flex={1}
                          flexDirection="row"
                          justifyContent={"flex-start"}
                        >
                          <Text
                            style={
                              this.isSearchResult(item.place.Source)
                                ? styles.item_search
                                : styles.item
                            }
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >{`${item.place.Name}`}</Text>
                        </View>
                        <View
                          flex={1}
                          flexDirection="row"
                          justifyContent={"flex-start"}
                        >
                          <Text
                            style={styles.infoLabel}
                            numberOfLines={1}
                            ellipsizeMode="clip"
                          >
                            Categories:
                          </Text>
                          <Text
                            style={styles.info}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            {this.props.Guide.categoryNamesFromIDs(
                              item.place.Category
                            )}
                          </Text>
                        </View>
                        <View
                          flex={1}
                          flexDirection="row"
                          justifyContent={"flex-start"}
                        >
                          <Text style={styles.infoLabel} numberOfLines={1}>
                            Groups:
                          </Text>
                          <Text
                            style={styles.info}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            {this.props.Guide.groupNamesFromIDs(
                              item.place.Group
                            )}
                          </Text>
                        </View>
                        <View
                          flex={1}
                          flexDirection="row"
                          justifyContent={"flex-start"}
                        >
                          <View
                            flex={1}
                            flexDirection="row"
                            justifyContent={"flex-start"}
                            minWidth={140}
                          >
                            <Text style={styles.infoLabel} numberOfLines={1}>
                              Rating:
                            </Text>
                            <Text
                              style={styles.info}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {item.place.Rating === ""
                                ? "N/A "
                                : item.place.Rating.toString()}
                            </Text>
                          </View>
                          <View
                            flex={4}
                            flexDirection="row"
                            justifyContent={"flex-start"}
                          >
                            {item.place.MustSee == true ? (
                              <FontAwesome name="star" size={16} />
                            ) : null}
                            {item.place.Favorite == true ? (
                              <Ionicons name="heart" size={16} />
                            ) : null}
                            {item.place.Visited == true ? (
                              <FontAwesome name="check" size={16} />
                            ) : null}
                            {item.place.scheduledDates.length > 0 ? (
                              <Ionicons name="calendar-sharp" size={16} />
                            ) : null}

                            {/* {item.place.Favorite == true ? <Ionicons name="locate" size={20} /> : null} */}
                          </View>
                        </View>
                        <View
                          flex={1}
                          flexDirection="row"
                          justifyContent={"flex-start"}
                          alignItems={"center"}
                        >
                          <View
                            flex={1}
                            flexDirection="row"
                            justifyContent={"flex-start"}
                            minWidth={140}
                          >
                            <Text style={styles.infoLabel} numberOfLines={1}>
                              Distance:
                            </Text>
                            <Text
                              style={styles.info}
                              numberOfLines={1}
                            >{`${this.formatDistance(
                              item.place.Distance
                            )}`}</Text>
                          </View>
                          <View
                            flex={1}
                            flexDirection="row"
                            justifyContent={"flex-start"}
                            alignItems={"center"}
                          >
                            {item.place.PType === "Icon" ? (
                              <FontAwesome name="map-marker" size={16} />
                            ) : null}
                            {item.place.PType === "PolyLine" ? (
                              <FontAwesome name="long-arrow-up" size={16} />
                            ) : null}
                            {item.place.PType === "Polygon" ? (
                              <Ionicons name="square-outline" size={16} />
                            ) : null}
                            <View marginLeft={5} marginRight={5}>
                              <TouchableOpacity
                                onPress={() => this.createPlaceMenu(item.place)}
                              >
                                <Ionicons
                                  name="menu"
                                  size={25}
                                  color="rgba(53,152,219,1)"
                                />
                                {/* <FontAwesome name="ellipsis-h" size={25} color="rgba(53,152,219,1)" /> */}
                              </TouchableOpacity>
                            </View>

                            {/* {item.place.Favorite == true ? <Ionicons name="mdlocate" size={20} /> : null} */}
                          </View>
                        </View>
                        {/* {typeof item.place.scheduledDates != "undefined" ? (
                          <View flex={1} flexDirection="row" justifyContent={"flex-start"}>
                            <View flexDirection="column" justifyContent={"flex-start"}>
                              {item.place.scheduledDates.map((date, index) => (
                                <Text key={index} style={styles.info}>{`${date}`}</Text>
                              ))}
                            </View>
                          </View>
                        ) : null} */}
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            }}
          />
        </View>
        {/* {this.state.SheetIndex === -1 ? ( */}
        {/* ) : null} */}
        {/* <BottomNavigation cur_screen="Places" navigation={this.props.navigation}></BottomNavigation> */}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  // bottomView: {
  //   //flex: 1,
  //   flexDirection: "row",
  //   width: "100%",
  //   height: 50,
  //   justifyContent: "space-between",
  //   //position: "absolute",
  //   bottom: 0,
  // },
  // bottomView_ios: {
  //   //flex: 1,
  //   flexDirection: "row",
  //   width: "100%",
  //   height: 70,
  //   justifyContent: "space-between",
  //   position: "absolute",
  //   bottom: 0,
  // },
  roundedView: {
    marginTop: 5,
    paddingTop: 10,
    paddingBottom: 5,
    marginLeft: 10,
    marginRight: 10,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ffffff",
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
  roundedViewxx: {
    marginLeft: 10,
    marginRight: 10,
    borderBottomRightRadius: 50,
    borderBottomLeftRadius: 50,
  },
  titleContainer: {
    shadowColor: "#00000021",
    backgroundColor: COLORS.VERY_LIGHT_GRAY,
    padding: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3598DB",
    backgroundColor: COLORS.VERY_LIGHT_GRAY,
    marginLeft: 10,
  },
  // container: {
  //   paddingVertical: 12,
  //   flexDirection: "row",
  //   alignItems: "flex-start",
  //   flexDirection: "row",
  //   alignItems: "flex-start",
  // },
  content: {
    marginLeft: 16,
    flex: 1,
  },
  contentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  separator: {
    height: 1,
    backgroundColor: "#CCCCCC",
    backgroundColor: "#fdcb6e",
  },
  SectionList: {
    //alignSelf: "stretch",
    flex: 100,
    flexDirection: "row",
    //justifyContent: "space-between",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  // bottomView: {
  //   flex: 1,
  //   flexDirection: "row",
  //   width: "100%",
  //   height: 50,
  //   justifyContent: "space-between",
  //   //position: "absolute",
  //   bottom: 0,
  // },
  container: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "#e5e5e5",
  },
  headerBar: {
    height: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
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
    justifyContent: "space-between",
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
  itemPercent: {
    fontSize: 18,
    height: 45,
    color: "#16a085",
  },
  item: {
    flex: 1,
    paddingLeft: 5,
    fontWeight: "bold",
    fontSize: 16,
    //height: 25,
  },
  item_search: {
    flex: 1,
    paddingLeft: 5,
    fontWeight: "bold",
    fontSize: 16,
    //height: 25,
    color: "green",
  },
  infoLabel: {
    flex: 1,
    paddingLeft: 5,
    fontSize: 13,
    color: "#3598DB",
    //height: 20,
    textAlign: "left",
    fontWeight: "bold",
    minWidth: 80,
    maxWidth: 80,
  },
  info: {
    flex: 9,
    paddingLeft: 2,
    fontSize: 13,
    //height: 20,
    textAlign: "left",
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
  image: {
    width: 80,
    height: 80,
    resizeMode: "contain",
    borderRadius: 5,
    overflow: "hidden",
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
  bottomView: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    //position: "absolute",
    //bottom: 0,
  },
  bottomViewios: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 70,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },
  iconText: {
    fontSize: 10,
    textAlign: "center",
    color: COLORS.GRAY,
  },
  iconImage: {
    color: COLORS.GRAY,
  },
  input: {
    //flex: 1,
    //minWidth: 200,
    fontSize: 20,
    backgroundColor: "rgba(255,255,255,1)",
    //marginBottom: 10,
  },
});
function mapStateToProps(state) {
  return {
    PlacesToDisplay: state.theGuideReducer.PlacesToDisplay,
    SearchPlacesResults: state.theGuideReducer.SearchPlacesResults,
    FilterFavorites: state.theGuideReducer.FilterFavorites,
    FilterVisited: state.theGuideReducer.FilterVisited,
    FilterNotVisited: state.theGuideReducer.FilterNotVisited,
    DatesFilter: state.theGuideReducer.DatesFilter,
    PlacesFilter: state.theGuideReducer.PlacesFilter,
    ChoosePlacesList: state.theGuideReducer.ChoosePlacesList,
    miles: state.theGuideReducer.miles,
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
    guide_id: state.theGuideReducer.guide_id,
    CategoriesFilter: state.theGuideReducer.CategoriesFilter,
    GroupsFilter: state.theGuideReducer.GroupsFilter,
    GroupsHide: state.theGuideReducer.GroupsHide,
    SearchText: state.theGuideReducer.SearchText,
    OpenTripMapPlaces: state.theGuideReducer.OpenTripMapPlaces,
    PlacesSearchMode: state.theGuideReducer.PlacesSearchMode,
    FilterSearched: state.theGuideReducer.FilterSearched,
    ShowHiddenPlaces: state.theGuideReducer.ShowHiddenPlaces,
    showHiddenPlace: state.theGuideReducer.showHiddenPlace,
    SortBy: state.theGuideReducer.SortBy,
    FilterMustSee: state.theGuideReducer.FilterMustSee,
    ScheduleNames: state.theGuideReducer.ScheduleNames,
    SchedulesFilter: state.theGuideReducer.SchedulesFilter,
    MarkersToDisplay: state.theGuideReducer.MarkersToDisplay,
    Authorization: state.theGuideReducer.Authorization,
    DistanceFilter: state.theGuideReducer.DistanceFilter,
    ChooseDatesList: state.theGuideReducer.ChooseDatesList,
    owner_info: state.theGuideReducer.owner_info,
    creator_info: state.theGuideReducer.creator_info,
    PlaceTypeFilter: state.theGuideReducer.PlaceTypeFilter,
    GuideSettings: state.theGuideReducer.GuideSettings,
    DirectionsFromLocation: state.theGuideReducer.DirectionsFromLocation,
    DirectionsToLocation: state.theGuideReducer.DirectionsToLocation,
    DirectionsWaypointsLocation:
      state.theGuideReducer.DirectionsWaypointsLocation,
  };
}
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
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetScheduleToDisplay: (guide_id) =>
      dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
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
    onSetShowHiddenPlaces: (show_hidden_places) =>
      dispatch(setShowHiddenPlaces(show_hidden_places)),
    onToggleMustSeeFilter: (show) => dispatch(toggleMustSeeFilter(show)),
    onSetSchedulesFilter: (schedule_names) =>
      dispatch(setSchedulesFilter(schedule_names)),
    onGetScheduleNames: () => dispatch(getScheduleNames()),
    onSetDistanceFilter: (distance) => dispatch(setDistanceFilter(distance)),
    onSetShowHiddenPlace: (value) => dispatch(setShowHiddenPlace(value)),
    onSetCenterPlace: (value) => dispatch(setCenterPlace(value)),
    onSetPlaceTypeFilter: (value) => dispatch(setPlaceTypeFilter(value)),
    onsetDirectionsFromLocation: (value) =>
      dispatch(setDirectionsFromLocation(value)),
    onsetDirectionsToLocation: (value) =>
      dispatch(setDirectionsToLocation(value)),
    onsetDirectionsWaypointsLocation: (value) =>
      dispatch(setDirectionsWaypointsLocation(value)),
    onSetScheduleName: (schedule_name) =>
      dispatch(setScheduleName(schedule_name)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(PlacesScreen);
