import { Component } from "react";
import { StyleSheet, View } from "react-native";
import { connect } from "react-redux";
import {
  showPlaceInMap,
  togglePlaceAsFavorite,
  togglePlaceAsVisited,
  getPlacesToDisplay,
  deletePlace,
  setSortBy,
  toggleFavoritesFilter,
  toggleVisitedFilter,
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
import { COLORS } from "../Common/Common";

class HTMLDisplay extends Component {
  webview = null;
  constructor(props) {
    super(props);
    let html = this.props.route?.params?.html;
    if (html == null || typeof html == "undefined") html = "";
    this.state = {
      html: this.props.route?.params?.html,
    };
  }
  componentDidMount() {
    const { navigation, route } = this.props;
    const _title = route?.params?.title || "Content";
    navigation.setOptions({
      title: _title,
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",

      // headerRight: () => (
      //   <TouchableOpacity
      //     onPress={() => {
      //       if (edit_callback != null) edit_callback();
      //     }}
      //   >
      //     <View style={{ marginRight: 20 }}>
      //       <FontAwesome name="edit" size={30} />
      //     </View>
      //   </TouchableOpacity>
      // ),
    });
    this.load();
    this.props.navigation.addListener("willFocus", this.load);
  }

  load = () => {
    //console.log("HTMLViewer displayed");
    const section = this.props.route?.params?.section;
    let html = this.state.html;
    if (section != null) html = section.html;
    if (html != null && typeof html != "undefined") {
      if (!html.endsWith("<!-- Comment -->")) html += "<!-- Comment -->";
      else html = html.replace("<!-- Comment -->", "");
    } else html = "";
    this.setState({ html: html });
  };

  render() {
    let html = this.state.html;
    //console.log("HTMLViewer", html);
    return (
      <View style={{ height: "100%", width: "100%" }}>
        <HTMLReader html={html} nav={this.props.navigation}></HTMLReader>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  menu: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#3498db",
  },
  item: {
    fontSize: 20,
    height: 45,
    flex: 1,
  },
  iconText: {
    fontSize: 10,
    textAlign: "center",
  },
  buttonText: {
    fontSize: 18,
    textAlign: "center",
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
});
function mapStateToProps(state) {
  return {
    DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    user_info: state.theGuideReducer.user_info,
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
    onGetScheduleToDisplay: (guide_id) =>
      dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(HTMLDisplay);
