import { Component } from "react";
import { Platform, View, Dimensions, StatusBar } from "react-native";
import { connect } from "react-redux";
import Common from "../Common/Common";
import {
  showPlaceInMap,
  getPlacesToDisplay,
  deletePlace,
  setSortBy,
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
} from "../Store/Actions/Actions";
import HTMLReader from "../components/HTMLReader";
import { SafeAreaView } from "react-native-safe-area-context";
import GlobalStyles from "../CommonMobile/GlobalStyles";
const SCREEN_HEIGHT = Dimensions.get("screen").height; // device height
const STATUS_BAR_HEIGHT = StatusBar.currentHeight || 24;
const WINDOW_HEIGHT = Dimensions.get("window").height;
const NAV_BAR_HEIGHT = Math.floor(
  SCREEN_HEIGHT - WINDOW_HEIGHT - STATUS_BAR_HEIGHT
);

class Tickets extends Component {
  constructor(props) {
    super(props);
  }

  ticketsHTML() {
    const html = Common.purchaseTicketsHTML(
      this.props.AppSettings,
      this.props.creator_info,
      this.props.owner_info,
      this.props.user_info
    );
    return html;
  }

  render() {
    const html = this.ticketsHTML();
    return (
      <SafeAreaView style={GlobalStyles.container} edges={["top"]}>
        {/* <View style={{ height: "100%", width: "100%" }}> */}
        <View flex={100} paddingBottom={Platform.OS == "ios" ? 0 : 0}>
          <HTMLReader html={html} nav={this.props.navigation}></HTMLReader>
        </View>
      </SafeAreaView>
    );
  }
}
function mapStateToProps(state) {
  return {
    DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    owner_info: state.theGuideReducer.owner_info,
    creator_info: state.theGuideReducer.creator_info,
    AppSettings: state.theGuideReducer.AppSettings,
    user_info: state.theGuideReducer.user_info,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onShowPlaceInMap: (place) => dispatch(showPlaceInMap(place)),
    onSetSortBy: (sortby) => dispatch(setSortBy(sortby)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onDeletePlace: (guide_id) => dispatch(deletePlace(guide_id)),
    onSetCurrentLocation: (location) => dispatch(setCurrentLocation(location)),
    onClearAllFilters: () => dispatch(clearAllFilters()),
    ongetChoosePlacesList: () => dispatch(getChoosePlacesList()),
    ongetChooseDatesList: () => dispatch(getChooseDatesList()),
    onSetPlacesFilter: (places) => dispatch(setPlacesFilter(places)),
    //onGetDatesToDisplay: (dates) => dispatch(getDatesToDisplay(dates)),
    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
    onGetScheduleToDisplay: (guide_id) =>
      dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Tickets);
