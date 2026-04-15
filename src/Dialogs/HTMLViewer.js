import { Component } from "react";
import { View, Pressable } from "react-native";
import { connect } from "react-redux";
import { FontAwesome } from "@expo/vector-icons";
import { Screen } from "../components/primitives";
import { SEMANTIC_COLORS, SPACING } from "../theme";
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

class HTMLViewer extends Component {
  webview = null;
  constructor(props) {
    super(props);
    let html = this.props.route.params.html;
    if (html == null || typeof html == "undefined") html = "";
    this.state = {
      html: html,
    };
  }
  componentDidMount() {
    this.load();
    this.props.navigation.addListener("willFocus", this.load);
    const { navigation, route } = this.props;
    const edit_callback = route?.params?.edit_callback ?? null;
    const _title = route?.params?.title ?? "Content";
    console.log("params :", route, _title);
    navigation.setOptions({
      title: _title,
      headerTintColor: SEMANTIC_COLORS.accent,
      headerBackTitle: "",
      headerBackButtonDisplayMode: "minimal",
      headerRight: () =>
        edit_callback ? (
          <Pressable
            onPress={() => edit_callback()}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Edit"
            style={{ marginRight: SPACING.lg }}
          >
            <FontAwesome name="edit" size={22} color={SEMANTIC_COLORS.accent} />
          </Pressable>
        ) : null,
    });

    // Re-run load on focus
    this.unsubscribeFocus = navigation.addListener("focus", this.load);
  }

  load = () => {
    let html = this.props.route?.params?.html;
    if (html == null || typeof html == "undefined") html = "";
    //console.log("HTMLViewer displayed");
    const section = this.props.route?.params.section;
    //let html = this.state.html;
    if (section != null) html = section.html;
    if (html != null && typeof html != "undefined") {
      if (!html.endsWith("<!-- Comment -->")) html += "<!-- Comment -->";
      else html = html.replace("<!-- Comment -->", "");
    } else html = "";
    this.setState({ html: html });
  };

  render() {
    let html = this.state.html;
    return (
      <Screen padded={false} keyboardAvoiding={false} edges={["bottom"]}>
        <HTMLReader html={html} nav={this.props.navigation} />
      </Screen>
    );
  }
}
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
export default connect(mapStateToProps, mapDispatchToProps)(HTMLViewer);
