import { Component } from "react";
import { StyleSheet, View } from "react-native";
import { connect } from "react-redux";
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

class Help extends Component {
  constructor(props) {
    super(props);
  }

  helpDocumentHTML() {
    const type = this.props.route?.params?.type || "document";
    let help_type = type == "document" ? "Help Document" : "Video Tutorial";
    help_type =
      '<a href="urllink:http://andiamotravelapp.com/services/">Andiamo Travel App Web site</a>';
    if (type == "email")
      help_type = `<p class="c1"><a href="mailto:andiamotravelapp@gmail.com?subject=Feedback&body=">email AndiamoTravelApp@gmail.com</a></p>`;
    let html_doc = `<html><head><style type="text/css">.c0 { font-family: &#39;Arial&#39;; text-decoration: none } .c1 { margin: 0px 0px 10px; padding: 10px 0px; font-size: 100%; text-decoration: none } .c2 { font-weight: bold; text-decoration: none } .c3 { text-decoration: none } .c4 { color: Blue; text-decoration: none } .c5 { margin: 0px 0px 10px; text-decoration: none } </style></head><body class="c0">`;
    html_doc += `<p class="c1"><span class="c2">${help_type}</span></p>`;
    html_doc += `</p></body></html>`;
    return html_doc;
  }

  render() {
    const html = this.helpDocumentHTML();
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
export default connect(mapStateToProps, mapDispatchToProps)(Help);
