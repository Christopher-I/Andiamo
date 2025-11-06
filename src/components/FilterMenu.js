import { Component } from "react";
import {
  Platform,
  StyleSheet,
  View,
  ScrollView,
  Alert,
  TouchableOpacity,
  Linking,
} from "react-native";
import { Text } from "native-base";
import Common from "../Common/Common";
import { connect } from "react-redux";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import {
  showPlaceInMap,
  togglePlaceAsFavorite,
  togglePlaceAsVisited,
  getPlacesToDisplay,
  deletePlace,
  setSortBy,
  toggleFavoritesFilter,
  toggleVisitedFilter,
  toggleNotVisitedFilter,
  toggleMustSeeFilter,
  setCurrentLocation,
  clearAllFilters,
  getChooseDatesList,
  getChoosePlacesList,
  setPlacesFilter,
  //getDatesToDisplay,
  setDatesFilter,
  getScheduleToDisplay,
  getDocumentToDisplay,
  getMapToDisplay,
  setGuideinfoId,
  downloadGuideFb,
  setActivityIndicator,
  setScheduleName,
  setSchedulesFilter,
  setGroupsFilter,
  setCategoriesFilter,
  setDistanceFilter,
  setShowHiddenPlaces,
  setCenterPlace,
} from "../Store/Actions/Actions";
import Guide from "../Models/Guide";
import DataBase from "../dataBase/liquidGuides";
import Modal from "react-native-modal";
import GooglePlaces from "../Models/GooglePlaces";

class FilterMenu extends Component {
  webview = null;
  constructor(props) {
    super(props);
    let nav = this.props.nav;

    this.state = {
      Mode: "readHtml",
      nav: nav,
    };
  }
  _place = null;
  _section = null;

  _attributes = null;
  loadGuide = (guide_info_id) => {
    DataBase.readGuideInfo(guide_info_id, this.readGuideInfoCallback);
  };

  readGuideInfoCallback = (res) => {
    this._attributes = res.res;
    this.props.onSetGuideinfoId(res.res.id);
    DataBase.readGuideData(res.res.guide_id, this.readGuideDataReturn);
  };

  readGuideDataReturn = (res) => {
    this.props.onsetActivityIndicator(false);
    if (res.pass == true) {
      let GuideObj = new Guide(this.state.new_guide_id);
      const guide_json = res.res.data;
      var guide_obj = JSON.parse(guide_json);
      const decoded = GuideObj.decodeGuideFb(guide_obj, this._attributes);
      if (decoded == true) {
        GuideObj.schedule.getPlaces_InSchedule();
        this.props.onDownloadGuideFb(
          res.guide_id,
          GuideObj.attributes,
          GuideObj,
          this._attributes
        );
      } else {
        //console.log("decode failed");
      }
    } else {
      ////console.log(res.res);
    }
    this.state.nav.navigate('BottomTabs', { screen: 'MainScreen'});
  };

  getPlace = () => {
    const place = this.props.place;
    return place;
  };

  showPlaceInMap = () => {
    const place = this.getPlace();
    if (place == null) return;
    this.props.onSetCenterPlace(place);
    //this.props.onSetPlacesFilter([place]);
    //this.props.onGetMapToDisplay(this.props.guide_id);
    this.state.nav.navigate('BottomTabs', { screen: 'Map'});
  };

  setCurrentLocation = () => {
    const place = this.getPlace();
    if (place == null) return;
    const location = {
      latitude: parseFloat(place.Lat),
      longitude: parseFloat(place.Longi),
    };
    this.props.onSetCurrentLocation(location);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  showStreetView = () => {
    const place = this.getPlace();
    if (place == null) return;
    let action = `http://maps.google.com/maps?q=&layer=c&cbll=${place.Lat},${place.Longi}&cbp=11,0,0,0,0`;
    Linking.openURL(action);
    //this.state.nav.navigate("StreetView", { place: place, title: "Street View" });
  };

  showGoogleMaps = () => {
    const place = this.getPlace();
    if (place == null) return;
    this.props.nav.navigate("StreetView", {
      place: place,
      mode: "map",
      title: "Goggle Maps",
    });
  };

  goToYelp = () => {
    const place = this.getPlace();
    if (place == null) return;
    this.props.nav.navigate("StreetView", {
      place: place,
      mode: "yelp",
      title: "Yelp",
    });
  };

  goToFourSquare = () => {
    const place = this.getPlace();
    if (place == null) return;
    this.props.nav.navigate("StreetView", {
      place: place,
      mode: "four_square",
      title: "Four Square",
    });
  };

  goToHappyCow = () => {
    const place = this.getPlace();
    if (place == null) return;
    this.state.nav.navigate("StreetView", {
      place: place,
      mode: "happy_cow",
      title: "Happy Cow",
    });
  };

  editPlace = () => {
    const place = this.getPlace();
    if (place == null) return;
    this.state.nav.navigate("PlaceEdit", { place: place, mode: "UPDATE" });
  };

  showBirdsEyeView = () => {
    const place = this.getPlace();
    if (place == null) return;
    this.state.nav.navigate("BirdsEyeView", { place: place });
  };

  showPlaceInfo = () => {
    const place = this.getPlace();
    if (place == null) return;
    const text = place.Info;
    const html = place.createPlaceDetailsHTML(
      text,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      this.props.Guide,
      place.scheduledDates
    );

    this.state.nav.navigate("HTMLViewer", {
      html: html,
      place: place,
      title: "Place Info",
    });
    //this.state.nav.navigate("PlaceDetails", { place: place });
  };

  showPlaceMoreInfo = () => {
    const place = this.getPlace();
    if (place == null) return;
    let link = place.getFirstHLink();
    //console.log("link", link);
    if (link != "") {
      if (link.includes("place_id=")) {
        const parts = link.split("=");
        //console.log("parts", parts);
        GooglePlaces.getMoreDetails(this.getMoreDetailsCallback, parts[1]);
        return;
      }
      this.props.nav.navigate("StreetView", {
        place: null,
        mode: "url",
        url_string: link,
        title: "Place Info",
      });
    } else {
      const text = place.Info;
      let html = place.createPlaceDetailsHTML(text, null, this.props.Guide);
      this.state.nav.navigate("HTMLViewer", {
        html: html,
        place: place,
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

  addToPlace = () => {
    const place = this.getPlace();
    if (place == null) return;
    this.state.nav.navigate("MultiSelectDialog", {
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
    const place = this.getPlace();
    this.props.Guide.places.addToPlace(place, Places[0].value);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  displayMoreInfo = () => {
    const place = this.getPlace();
    if (place == null) return;
    if (place.getFirstHLink() == "") return false;
    else return true;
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
        {
          text: "OK",
          onPress: () => this.props.onDeletePlace(this.getPlace()),
        },
      ],
      { cancelable: false }
    );
  };

  addPlaceToSchedule = () => {
    const place = this.getPlace();
    if (place == null) return;
    this.state.nav.navigate("EventEdit", {
      mode: "ADD",
      event: null,
      place: place,
    });
  };

  showPlaceInSchedule = () => {
    const place = this.getPlace();
    if (place == null) return;
    if (place.scheduledDates.length == 0) {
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
    this.state.nav.navigate('BottomTabs', { screen: 'Schedule'}, { place: place });
  };

  togglePlaceAsFavorite = () => {
    const place = this.getPlace();
    if (place == null) return false;
    this.props.ontogglePlaceAsFavorite(place);
  };
  togglePlaceAsVisited = () => {
    const place = this.getPlace();
    if (place == null) return false;
    this.props.ontogglePlaceAsVisited(place);
  };

  editHtmlCallback = (html) => {
    this.setState({ html: html });
  };

  showText = () => {
    //console.log("HTML: ", this.state.html);
  };

  onNavigationStateChange = (navState) => {
    //console.log("canGoBack", navState.canGoBack);
    this.setState({
      canGoBack: navState.canGoBack,
    });
  };

  handleMenu = (menu) => {
    //console.log("menu: ", menu);
    this.toggleModal();
    setTimeout(() => {
      if (menu.method != null) menu.method();
    }, 1000);
  };

  toggleModal = (menu) => {
    //console.log("menu: ", menu);
    this.props.toggleMenu();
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
          label: `${this.props.DistanceFilter.toString()} km ${(
            this.props.DistanceFilter * 0.621371
          ).toFixed(2)} mi`,
          value: this.props.DistanceFilter,
        },
      ];
    this.state.nav.navigate("MultiSelectDialog", {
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
    this.state.nav.navigate("MultiSelectDialog", {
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
    this.state.nav.navigate("MultiSelectDialog", {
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
    this.state.nav.navigate("MultiSelectDialog", {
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
    this.state.nav.navigate("MultiSelectDialog", {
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
    this.state.nav.navigate("MultiSelectDialog", {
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
    this.state.nav.navigate("MultiSelectDialog", {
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

  createPlaceMenu = () => {
    const place = this.getPlace();
    let favorite = false;
    let visited = false;
    if (place != null) {
      favorite = place.Favorite;
      visited = place.Visited;
    }
    let menuList = [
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
        visible: this.displayMoreInfo(),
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
        key: "8",
        label: "Filter by Groups",
        method: this.filterByGroups,
        icon:
          this.props.GroupsFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: this.isSearchResult(),
      },
      {
        key: "9",
        label: "Filter by Categories",
        method: this.filterByCategories,
        icon:
          this.props.CategoriesFilter.length > 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        key: "10",
        label: "Filter by Distance",
        method: this.filterByDistance,
        icon:
          this.props.DistanceFilter > -1 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        key: "11",
        label: "Hide Search Results",
        method: this.SearchResultsFilter,
        icon:
          this.props.FilterSearched == "no_search" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        key: "12",
        label: "Hide Specific Groups",
        method: this.hideByGroups,
        icon:
          this.props.GroupsHide.length != 0 ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: !this.isSearchResult(),
      },
      {
        key: "13",
        label: "Show hidden places",
        method: this.showHiddenPlaces,
        icon: this.props.ShowHiddenPlaces ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: !this.isSearchResult(),
      },
      {
        key: "14",
        label: "Show All",
        method: this.showAll,
        icon: this.noFiltering() ? (
          <Ionicons name="checkmark-circle-outline" size={20} />
        ) : null,
        visible: !this.isSearchResult(),
      },
    ];

    menuList = menuList.filter((menu) => menu.visible == true);
    return menuList;
  };

  noFiltering = () => {
    if (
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
      this.props.DistanceFilter == -1
    )
      return true;
    else return false;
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

  render() {
    //let menuList = this.props.menuList;
    //if (menuList == null)
    let menu_items = this.createPlaceMenu();
    //console.log("menuList", menuList);
    let local_photo = true;
    let place = this.props.place;
    let photo_uri = null;
    let place_name = "";
    if (place != null) {
      photo_uri = Common.getImageURL(
        place.Photo,
        Common.getFBPath(this.props.guide_id, this.props.user_info),
        true
      );
      if (typeof photo_uri == "string" || photo_uri === null)
        local_photo = false;
      place_name = place.Name;
    }
    //console.log("photo_uri", photo_uri, local_photo);
    return (
      <View paddingBottom={Platform.OS == "ios" ? 0 : 40}>
        <Modal
          isVisible={this.props.isVisible}
          hasBackdrop={true}
          onBackdropPress={this.toggleModal}
          backdropOpacity={0.36}
        >
          {/* <li key={skin.hole}>{`${skin.name} hole #${skin.hole} ${skin.gross}, net ${skin.net}`}</li> */}
          <View style={styles.roundedView}>
            <View flexDirection="row">
              <FontAwesome
                name="filter"
                size={30}
                color={this.noFiltering() ? "#3598DB" : "#fdcb6e"}
              ></FontAwesome>
              <View>
                <Text style={styles.placeNameText}>Filter Menu</Text>
              </View>
            </View>
            {/* <View marginBottom={20}>
                <TouchableOpacity onPress={() => this.toggleModal()}>
                  <FontAwesome name="long-arrow-left" size={30} color="#3498db" />
                </TouchableOpacity>
              </View> */}

            {/* <View style={styles.headerView}>
                <View>
                  <Text style={styles.placeNameText}>{place_name}</Text>
                </View>
                <View>
                  {local_photo ? (
                    <Image style={styles.image} source={require("../assets/images/place.png")}></Image>
                  ) : (
                    <Image style={styles.image} source={{ uri: photo_uri }}></Image>
                  )}
                </View>
              </View> */}
            <ScrollView>
              {menu_items.map((menu) => (
                <TouchableOpacity
                  key={menu.key}
                  onPress={() => {
                    this.handleMenu(menu);
                  }}
                >
                  <View
                    justifyContent={"center"}
                    alignItems={"center"}
                    marginBottom={10}
                  >
                    <View flexDirection="row">
                      {menu.icon}
                      <Text style={styles.menuText}>{menu.label}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* <Button title="Close modal" onPress={this.toggleModal} width={100} /> */}
          </View>
        </Modal>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  roundedView: {
    marginTop: 10,
    paddingTop: 15,
    paddingBottom: 5,
    marginLeft: 10,
    marginRight: 10,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ffffff",
    flexDirection: "column",
    alignItems: "center",
  },
  flatList: {
    flex: 9,
    alignSelf: "stretch",
    flex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e5e5e5",
  },
  headerView: {
    flexDirection: "column",
    alignItems: "center",
  },
  bottomView: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    //position: "absolute",
    bottom: 0,
  },
  container: {
    flex: 1,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  headerBar: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#3498db",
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
  menuText: {
    fontSize: 16,
    //color: "#2980b9",
    color: "#000000",
    textAlign: "center",
  },
  placeNameText: {
    fontSize: 18,
    color: "#2980b9",
    textAlign: "center",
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
  item: {
    backgroundColor: "white",
    flex: 1,
    borderRadius: 5,
    padding: 10,
    marginRight: 10,
    marginTop: 17,
  },
  emptyDate: {
    height: 15,
    flex: 1,
    paddingTop: 30,
  },
  menu: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3498db",
  },
  bottomView: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    minHeight: 50,
    justifyContent: "space-between",
    //position: "absolute",
    bottom: 0,
  },
  image: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    borderRadius: 10,
    overflow: "hidden",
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
    SortBy: state.theGuideReducer.SortBy,
    FilterMustSee: state.theGuideReducer.FilterMustSee,
    ScheduleNames: state.theGuideReducer.ScheduleNames,
    SchedulesFilter: state.theGuideReducer.SchedulesFilter,
    MarkersToDisplay: state.theGuideReducer.MarkersToDisplay,
    Authorization: state.theGuideReducer.Authorization,
    DistanceFilter: state.theGuideReducer.DistanceFilter,
    ChooseDatesList: state.theGuideReducer.ChooseDatesList,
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
    onToggleFavoritesFilter: (show) => dispatch(toggleFavoritesFilter(show)),
    onToggleVisitedFilter: (show) => dispatch(toggleVisitedFilter(show)),
    onToggleNotVisitedFilter: (show) => dispatch(toggleNotVisitedFilter(show)),
    onToggleMustSeeFilter: (show) => dispatch(toggleMustSeeFilter(show)),
    onSetCurrentLocation: (location) => dispatch(setCurrentLocation(location)),
    onClearAllFilters: () => dispatch(clearAllFilters()),
    ongetChoosePlacesList: () => dispatch(getChoosePlacesList()),
    ongetChooseDatesList: () => dispatch(getChooseDatesList()),
    onSetPlacesFilter: (places) => dispatch(setPlacesFilter(places)),
    //onGetDatesToDisplay: (dates) => dispatch(getDatesToDisplay(dates)),
    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
    onGetScheduleToDisplay: (guide_id, scheduleName) =>
      dispatch(getScheduleToDisplay(guide_id, scheduleName)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onsetActivityIndicator: (value) => dispatch(setActivityIndicator(value)),
    onDownloadGuide: (guide_id) => dispatch(DownloadGuide(guide_id)),
    onDownloadGuideFb: (guide_id, guide_json, guide_obj, guide_attributes) =>
      dispatch(
        downloadGuideFb(guide_id, guide_json, guide_obj, guide_attributes)
      ),
    onSetGuideinfoId: (guide_info_id) =>
      dispatch(setGuideinfoId(guide_info_id)),
    onSetScheduleName: (schedule_name) =>
      dispatch(setScheduleName(schedule_name)),
    onSetSchedulesFilter: (schedule_names) =>
      dispatch(setSchedulesFilter(schedule_names)),
    onSetCategoriesFilter: (categories) =>
      dispatch(setCategoriesFilter(categories)),
    onSetGroupsFilter: (groups) => dispatch(setGroupsFilter(groups)),
    onSetDistanceFilter: (distance) => dispatch(setDistanceFilter(distance)),
    onSetShowHiddenPlaces: (show_hidden_places) =>
      dispatch(setShowHiddenPlaces(show_hidden_places)),

    onSetCenterPlace: (value) => dispatch(setCenterPlace(value)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(FilterMenu);
