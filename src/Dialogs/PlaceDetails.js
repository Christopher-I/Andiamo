import { Component } from "react";
import { StyleSheet, View } from "react-native";
import { connect } from "react-redux";
import Common from "../Common/Common";
import { showPlaceInMap, setPlacesFilter } from "../Store/Actions/Actions";
import HTMLReader from "../components/HTMLReader";
import { SafeAreaView } from "react-native-safe-area-context";

class PlaceDetails extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    //console.log("PlaceDetails1");
    const _place = this.props.route?.params?.place;
    //console.log("_place", _place);
    const text = _place.Info;
    //const text = Common.createTextFromHTML(_place.Info);
    //console.log("PlaceDetails3");
    const html = _place.createPlaceDetailsHTML(
      text,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      this.props.Guide,
      _place.scheduledDates
    );
    //console.log("html", html);
    return (
      <SafeAreaView style={{ height: "100%", width: "100%" }}>
        <HTMLReader html={html} nav={this.props.navigation}></HTMLReader>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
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
});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
    guide_id: state.theGuideReducer.guide_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onShowPlaceInMap: (place) => dispatch(showPlaceInMap(place)),
    onSetPlacesFilter: (places) => dispatch(setPlacesFilter(places)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(PlaceDetails);
