import { Component } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Alert,
  TouchableOpacity,
  Linking,
  Image,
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
  setShowHiddenPlace,
  setCenterPlace,
} from "../Store/Actions/Actions";
import { Place_Source } from "../Models/Place";
import Guide from "../Models/Guide";
import DataBase from "../dataBase/liquidGuides";
import Modal from "react-native-modal";
import GooglePlaces from "../Models/GooglePlaces";

class PlaceMenu extends Component {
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
    if (this.props.from == "Map") {
      this.centerMapTo(parseFloat(place.Lat), parseFloat(place.Longi));
      return;
    }
    this.props.onSetShowHiddenPlace([place]);
    this.state.nav.navigate('BottomTabs', { screen: 'Map'}, { places: [place] });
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
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
    //this.state.nav.navigate("StreetView", { place: place, title: "Street View" });
  };

  showGoogleMaps = () => {
    const place = this.getPlace();
    if (place == null) return;
    let url = "";
    if (place !== null) if (typeof place !== "undefined");
    url = place.Hlink;
    if (typeof url === "undefined" || url === "") {
      Alert.alert("No URL associated with this place");
      return;
    }
    Linking.openURL(url)
      .catch(err => console.error('An error occurred', err));
  };

  showWebImages = () => {
    const place = this.getPlace();
    if (place == null) return;
    let action = `https://www.google.com/search?tbm=isch&q=${place.Name}`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
  };

  showWebVideos = () => {
    const place = this.getPlace();
    if (place == null) return;
    let action = `https://www.youtube.com/results?search_query=${place.Name}`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
  };

  showWebArticles = () => {
    const place = this.getPlace();
    if (place == null) return;
    let action = `http://www.google.com/search?q=${place.Name}`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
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

  showPlaceAttributes = () => {
    const place = this.getPlace();
    if (place == null) return;
    const text = place.Info;
    const html = place.createPlaceDetailsHTML(
      text,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      this.props.Guide,
      place.scheduledDates
    );

    //console.log("showPlaceAttributes", html);
    this.state.nav.push("HTMLViewer", {
      html: html,
      place: place,
      title: "Place Attributes",
    });
    //this.state.nav.navigate("PlaceDetails", { place: place });
  };

  showPlaceInfo = () => {
    const place = this.getPlace();
    if (place == null) return;
    const html = place.Info;
    this.props.navigation.navigate("HTMLViewer", {
      html: html,
      place: this._place,
      title: "Place Info",
    });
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
      let html = place.createPlaceDetailsHTML(
        text,
        null,
        this.props.Guide,
        place.scheduledDates
      );
      this.state.nav.push("HTMLViewer", {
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
    }, 500);
  };

  toggleModal = (menu) => {
    //console.log("menu: ", menu);
    this.props.toggleMenu();
  };

  weatherForecastPlace = () => {
    const place = this.getPlace();
    if (place == null) return;
    let action = `https://www.wunderground.com/forecast/${place.Lat},${place.Longi}`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
  };

  testURL = (place) => {
    if (typeof place === "undefined" || place === null) return;
    const url = place.Hlink;
    if (typeof url !== "undefined");
    this.props.navigation.navigate("StreetView", {
      place: null,
      mode: "url",
      url_string: url,
      title: "URL link",
    });
  };

  createPlaceMenu = () => {
    //console.log(
    //   "this.props.user_info.edit_mode, this.props.Authorization",
    //   this.props.user_info.edit_mode,
    //   this.props.Authorization
    // );
    const place = this.getPlace();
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
      // { label: "Show Street View", method: this.showStreetView, icon: null, visible: display },
      // {
      //   label: "Show in google Maps",
      //   method: this.showGoogleMaps,
      //   icon: null,
      //   visible: display,
      // },
      // { label: "Show Images from Web", method: this.showWebImages, icon: null, visible: display },
      // { label: "Show Videos from Web", method: this.showWebVideos, icon: null, visible: display },
      // { label: "Show Articles from Web", method: this.showWebArticles, icon: null, visible: display },
      // { label: "Weather Forecast", method: this.weatherForecastPlace, icon: null, visible: true },
      {
        label: "Show Place Info",
        method: this.showPlaceAttributes,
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
        visible: true,
      },
      {
        label: "Add to Guide",
        method: this.addToPlace,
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
        label: "Favorite",
        method: this.togglePlaceAsFavorite,
        icon: favorite ? <Ionicons name="heart" size={20} /> : null,
        visible: !this.isSearchResult(),
      },
      {
        label: "Visited",
        method: this.togglePlaceAsVisited,
        icon: visited ? <FontAwesome name="check" size={20} /> : null,
        visible: !this.isSearchResult(),
      },
    ];

    menuList = menuList.filter((menu) => menu.visible == true);
    return menuList;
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

  isSearchResult = (source) => {
    if (source != null)
      return (
        source == Place_Source.OPENTRIPMAP ||
        source == Place_Source.GOOGLEPLACES ||
        source == Place_Source.FLICKR ||
        source == Place_Source.WIKIPEDIA ||
        source == Place_Source.ATTRACTION
      );
    const place = this.getPlace();
    if (place == null) return false;
    return (
      place.Source == Place_Source.OPENTRIPMAP ||
      place.Source == Place_Source.GOOGLEPLACES ||
      place.Source == Place_Source.FLICKR ||
      place.Source == Place_Source.WIKIPEDIA ||
      place.Source == Place_Source.ATTRACTION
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
    //("photo_uri", photo_uri, local_photo);
    return (
      <View>
        <View>
          <Modal
            isVisible={this.props.isVisible}
            hasBackdrop={true}
            onBackdropPress={this.toggleModal}
            backdropOpacity={0.36}
          >
            <View style={styles.roundedView}>
              {/* <View marginBottom={20}>
                <TouchableOpacity onPress={() => this.toggleModal()}>
                  <FontAwesome name="long-arrow-left" size={30} color="#3498db" />
                </TouchableOpacity>
              </View> */}

              <View style={styles.headerView}>
                <View>
                  <Text style={styles.placeNameText}>{place_name}</Text>
                </View>
                <View>
                  {local_photo ? (
                    <Image style={styles.image} source={photo_uri}></Image>
                  ) : (
                    <Image
                      style={styles.image}
                      source={{ uri: photo_uri }}
                    ></Image>
                  )}
                </View>
              </View>
              <ScrollView>
                {menu_items.map((menu, i) => (
                  <TouchableOpacity
                    key={i.toString()}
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
    DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    Section: state.theGuideReducer.Section,
    guide_info_id: state.theGuideReducer.guide_info_id,
    user_info: state.theGuideReducer.user_info,
    guideAttributes: state.theGuideReducer.guideAttributes,
    Authorization: state.theGuideReducer.Authorization,
    FilterVisited: state.theGuideReducer.FilterVisited,
    FilterNotVisited: state.theGuideReducer.FilterNotVisited,
    FilterMustSee: state.theGuideReducer.FilterMustSee,
    FilterFavorites: state.theGuideReducer.FilterFavorites,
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
    onSetShowHiddenPlace: (value) => dispatch(setShowHiddenPlace(value)),
    onSetCenterPlace: (value) => dispatch(setCenterPlace(value)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(PlaceMenu);
