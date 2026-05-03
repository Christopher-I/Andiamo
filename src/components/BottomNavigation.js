import { Component } from "react";
import {
  Platform,
  StyleSheet,
  View,
  Alert,
  TouchableOpacity,
} from "react-native";
import { Text } from "native-base";
import { COLORS } from "../Common/Common";
import { connect } from "react-redux";
import {
  Ionicons,
  FontAwesome,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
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
  modifyGuideAttributes,
  updateDocHTML,
  setGuideType,
} from "../Store/Actions/Actions";

class BottomNavigation extends Component {
  constructor(props) {
    super(props);
    //let nav = this.props.nav;
    const cur_screen = this.props.cur_screen;
    this.state = {
      cur_screen: cur_screen,
      //nav: nav,
    };
  }

  ShowHome = () => {
    ///////Mosaic/////
    if (
      this.props.GuideSettings.itinerary.directions === false &&
      this.props.GuideSettings.itinerary.info === false &&
      this.props.GuideSettings.itinerary.photo === true &&
      this.props.GuideSettings.itinerary.place_menu === false
    ) {
      html = this.props.Guide.createHTMLItinerary(
        "Main",
        this.props.GuideSettings.itinerary
      );
      //this.props.Guide.document = html;
      this.props.onUpdateDocHTML(html);
      // if(typeof this.props.callback !== "undefined")
      //   this.props.callback(html);
    }
    ////////////////////
    this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
  };

  ShowGuides = () => {
    // console.log("ShowGuides");
    // if (this.props.navigation.state.routeName == "GuideDownload") this.SetGuideType();
    // else
    this.props.navigation.navigate("GuideDownloadStack");
  };

  SetGuideType = () => {
    const guide_types = [
      { label: "View My Guides", value: "Mine" },
      { label: "View Featured Guides", value: "Featured" },
      { label: "View Shared Guides", value: "Shared" },
      { label: "View Offline Guides", value: "Local" },
    ];
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: guide_types,
      selectedItems: [],
      callBack: this.ShowGuidesCallback,
      mode: "uni",
      title: "View Guides",
      selectText: "Select what guides to view",
    });
  };

  ShowGuidesCallback = (guide_types) => {
    if (guide_types.length > 0) {
      this.props.onSetGuideType(guide_types[0].value);
      setTimeout(
        () =>
          this.props.navigation.navigate("GuideDownloadStack", {
            same_screen: true,
          }),
        400
      );
    }
  };

  ShowPlaces = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    //this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.navigation.navigate("PlacesStack");
  };

  ShowMap = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    //this.props.onGetMapToDisplay(this.props.guide_id);
    this.props.navigation.navigate("MapStack");
  };

  ShowSchedule = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    //this.props.onGetScheduleToDisplay(this.props.guide_id);
    //this.props.onGetScheduleNames();
    this.props.navigation.navigate("ScheduleStack");
  };

  ShowDocument = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    //this.props.onGetPlacesToDisplay(this.props.guide_id);
    //this.props.onGetDocumentToDisplay(this.props.guide_id);
    //global.HTMLContentName = "Itinerary";
    this.props.navigation.navigate("HTMLViewer", {
      html: this.props.Guide.createHTMLItinerary(),
      title: "Itinerary",
    });
  };

  purchaseTickets = (item) => {
    this.props.navigation.navigate("BottomTabs", { screen: "Tickets" });
    // const html = Common.purchaseTicketsHTML(
    //   this.props.AppSettings,
    //   this.props.creator_info,
    //   this.props.owner_info,
    //   this.props.user_info
    // );
    // this.props.navigation.navigate("HTMLViewer", {
    //   html: html,
    //   title: "Purchase tickets",
    // });
  };

  render() {
    //(this.props.navigation.state.routeName);
    return (
      <View
        style={Platform.OS == "ios" ? styles.bottomView_ios : styles.bottomView}
      >
        <View flex={1}>
          <TouchableOpacity
            onPress={() => {
              this.ShowHome();
            }}
          >
            <View
              height={50}
              justifyContent={"center"}
              alignItems={"center"}
              backgroundColor={"#f0f0f0"}
            >
              <FontAwesome
                name="home"
                size={30}
                color={
                  this.props.route?.name == "MainScreen"
                    ? COLORS.ORANGE
                    : COLORS.GRAY
                }
              />
              <Text
                style={
                  this.props.route?.name == "MainScreen"
                    ? styles.iconTextBottom
                    : styles.iconTextBottomDisabled
                }
              >
                HOME
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        <View flex={1}>
          <TouchableOpacity
            onPress={() => {
              this.ShowGuides();
            }}
          >
            <View
              height={50}
              justifyContent={"center"}
              alignItems={"center"}
              backgroundColor={"#f0f0f0"}
            >
              <MaterialCommunityIcons
                name="bookshelf"
                size={30}
                color={
                  this.props.route?.name == "GuideDownload"
                    ? COLORS.ORANGE
                    : COLORS.GRAY
                }
              />
              <Text
                style={
                  this.props.route?.name == "GuideDownload"
                    ? styles.iconTextBottom
                    : styles.iconTextBottomDisabled
                }
              >
                GUIDES
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        <View flex={1}>
          <TouchableOpacity
            onPress={() => {
              this.ShowPlaces();
            }}
          >
            <View
              height={50}
              justifyContent={"center"}
              alignItems={"center"}
              backgroundColor={"#f0f0f0"}
            >
              <FontAwesome
                name="map-marker"
                size={30}
                color={
                  this.props.route?.name == "Places"
                    ? COLORS.ORANGE
                    : COLORS.GRAY
                }
              />
              <Text
                style={
                  this.props.route?.name == "Places"
                    ? styles.iconTextBottom
                    : styles.iconTextBottomDisabled
                }
              >
                PLACES
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        <View flex={1}>
          <TouchableOpacity
            onPress={() => {
              this.ShowMap();
            }}
          >
            <View
              height={50}
              justifyContent={"center"}
              alignItems={"center"}
              backgroundColor={"#f0f0f0"}
            >
              <Ionicons
                name="map"
                size={30}
                color={
                  this.props.route?.name == "Map" ? COLORS.ORANGE : COLORS.GRAY
                }
              />
              <Text
                style={
                  this.props.route?.name == "Map"
                    ? styles.iconTextBottom
                    : styles.iconTextBottomDisabled
                }
              >
                MAP
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        <View flex={1}>
          <TouchableOpacity
            onPress={() => {
              this.ShowSchedule();
            }}
          >
            <View
              height={50}
              justifyContent={"center"}
              alignItems={"center"}
              backgroundColor="#f0f0f0"
            >
              <View flex={1} justifyContent="center" alignItems="center">
                <Ionicons
                  name="calendar-sharp"
                  size={30}
                  color={
                    this.props.route?.name == "Schedule"
                      ? COLORS.ORANGE
                      : COLORS.GRAY
                  }
                />
                <Text
                  style={
                    this.props.route?.name == "Schedule"
                      ? styles.iconTextBottom
                      : styles.iconTextBottomDisabled
                  }
                >
                  SCHED
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
        <View flex={1}>
          <TouchableOpacity
            onPress={() => {
              this.purchaseTickets();
            }}
          >
            <View
              height={50}
              justifyContent={"center"}
              alignItems={"center"}
              backgroundColor={"#f0f0f0"}
            >
              <FontAwesome
                name="ticket"
                size={30}
                color={
                  this.props.route?.name == "Purchase"
                    ? COLORS.ORANGE
                    : COLORS.GRAY
                }
              />
              <Text
                style={
                  this.props.route?.name == "Purchase"
                    ? styles.iconTextBottom
                    : styles.iconTextBottomDisabled
                }
              >
                TICKETS
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        {/* <View flex={1}>
            <TouchableOpacity
              onPress={() => {
                this.ShowJournal();
              }}
            >
              <View height={50} justifyContent={"center"} alignItems={"center"} backgroundColor="#f0f0f0">
                <View flex={1} justifyContent="center" alignItems="center">
                  <Ionicons name="book" size={30} />
                  <Text style={styles.iconText}>JOURNAL</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View> */}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  iconTextBottom: {
    fontSize: 10,
    textAlign: "center",
    color: COLORS.ORANGE,
  },
  iconTextBottomDisabled: {
    fontSize: 10,
    textAlign: "center",
    color: COLORS.GRAY,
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
  bottomView: {
    backgroundColor: "#f0f0f0",
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    //position: "absolute",
    bottom: 0,
  },
  bottomView_ios: {
    backgroundColor: "#f0f0f0",
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },
  iconText: {
    fontSize: 10,
    textAlign: "center",
    color: "#9A9A9A",
  },
  image: {
    width: 150,
    height: 150,
    resizeMode: "contain",
  },
  SectionListcontainer: {
    flex: 1,
    paddingTop: 22,
  },
  sectionHeader: {
    paddingTop: 2,
    paddingLeft: 10,
    paddingBottom: 2,
    fontSize: 18,
    fontWeight: "bold",
    backgroundColor: COLORS.ORANGE, //"#3498db",
  },
  SectionListItem: {
    paddingTop: 5,
    paddingLeft: 30,
    paddingBottom: 5,
    fontSize: 18,
  },
  menu: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3498db",
  },
  link: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0000ff",
  },
  textSmall: {
    fontSize: 16,
    textAlign: "center",
    //margin: 10,
    //fontWeight: "bold",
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
    owner_info: state.theGuideReducer.owner_info,
    creator_info: state.theGuideReducer.creator_info,
    AppSettings: state.theGuideReducer.AppSettings,
    GuideType: state.theGuideReducer.GuideType,
    GuideSettings: state.theGuideReducer.GuideSettings,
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
    onModifyGuideAttributes: (guide_attributes) =>
      dispatch(modifyGuideAttributes(guide_attributes)),
    onUpdateDocHTML: () => dispatch(updateDocHTML()),
    onSetGuideType: (type) => dispatch(setGuideType(type)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(BottomNavigation);
