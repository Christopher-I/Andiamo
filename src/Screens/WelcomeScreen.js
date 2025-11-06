import { Component } from "react";
import { StyleSheet, View, Alert, TouchableOpacity, Image, ActivityIndicator } from "react-native";
import { Text } from "native-base";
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
  getCategoriesToDisplay,
  setUserInfo,
} from "../Store/Actions/Actions";
import DataBase from "../dataBase/liquidGuides";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import Constants from "expo-constants";

class WelcomeScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      ready: false,
    };
  }

  componentDidMount() {
    if (this.props.user_info.uid == null) DataBase.onAuthStateChangedMethod(this.onAuthStateChanged);
    setTimeout(this.timeoutFunc, 5000);
  }

  timeoutFunc = () => {
    this.setState({ ready: true });
  };

  onAuthStateChanged = (user) => {
    //console.log("user", user);

    if (user) {
      DataBase.findUserByUID(user.uid, this.readUserCallback);
    } else this.props.onSetUserInfo({ uid: null, email: null });
    this.setState({ ready: true });
  };

  readUserCallback = (res) => {
    if (res.pass != true) {
      Alert.alert(`Error reading user info: ${user.user}`);
      this.setState({ ready: true });
      return;
    }
    const user_info = {
      distance_unit: res.res.distance_unit,
      date_format: res.res.date_format,
      edit_mode: res.res.edit_mode,
      advanced_mode: res.res.advanced_mode,
      email: res.res.email,
      first_name: res.res.first_name,
      last_name: res.res.last_name,
      uid: res.res.uid,
      create_date: res.res.create_date,
      travel_payouts_marker: typeof res.res.travel_payouts_marker == "undefined" ? "" : res.res.travel_payouts_marker,
    };
    //console.log("user_info", user_info);
    this.props.onSetUserInfo(user_info);
    this.setState({ ready: true });
    //if (this.props.Guide == null) DataBase.readGuideInfo(this.state.guide_info_id, this.readGuideInfoCallback);
  };

  logout = () => {
    DataBase.Logout(this.logoutCallback);
  };

  logoutCallback = (res) => {
    //console.log(res);
    if (res.pass == true) {
      this.props.onSetUserInfo({ uid: null, email: null });
    }
  };

  downloadFromFireBase = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    //this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'GuideDownload'}, { callback: this.GuideDownloadCallback });
  };

  GuideDownloadCallback = () => {
    //console.log("GuideDownloadCallbackxx");
    // this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
    // this.props.navigation.replace("MainScreen");
    // if (typeof this.props.Guide.document != "undefined") {
    //   this.setState({ document_html: this.props.Guide.document });
    //   this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
    // }
  };

  showMoreInfo = () => {
    let html = this.props.AppSettings.about;
    //html = "Version " + Constants.expoConfig.version + "<br>" + html;
    //console.log("Version", Constants.expoConfig.version);
    this.props.navigation.navigate("HTMLViewer", {
      html: html,
      title: `Andiamo V. ${Constants.expoConfig.version}`,
    });

    // this.props.navigation.navigate("HTMLViewer", {
    //   html: Common.purchaseTicketsHTML(this.props.user_info, this.props.owner_info),
    //   title: "How it works",
    // })
  };
  render() {
    //const html = this.helpDocumentHTML();
    if (this.state.ready != true)
      return (
        <View flex={1} marginTop={100} style={GlobalStyles.container}>
          <Text style={styles.textSmall} marginBottom={30}>
            Waiting for response...
          </Text>
          <View style={styles.activity}>
            <ActivityIndicator size="large" color="#0000ff" />
          </View>
        </View>
      );
    return (
      <View flex={1} marginTop={10} style={GlobalStyles.container}>
        {/* <View style={styles.pageStyle}> */}
        <View flex={2} style={styles.pageStyle}>
          <Image style={styles.image} source={require("../assets/icon.png")}></Image>
        </View>
        {/* </View> */}
        <View flex={1}>
          <Text style={styles.textLarge}>Andiamo</Text>
          <Text style={styles.textSmall} marginBottom={30}>
            Places
          </Text>
          <Text style={styles.textSmall} marginBottom={30}>
            AndiamoTravelApp.com
          </Text>
        </View> 
        <View flex={4} style={styles.pageStyle}>
          <Text style={styles.textMedium}>Create Travel Guides</Text>
          <Text style={styles.textMedium}>& Journals For Free</Text>
          {/* <Text style={styles.textMedium}>For Free</Text> */}
          {/* <Text style={styles.textMedium}>Monetize free Guides</Text> */}
          {/* <Text style={styles.textSmall}>Using TravelPayout Affiliate Network</Text> */}
          <TouchableOpacity>
            <View style={GlobalStyles.buttonStyle}>
              <Text style={styles.buttonText} onPress={this.showMoreInfo}>
                More Info
              </Text>
            </View>
          </TouchableOpacity>
          {/* <View style={styles.buttonModContainer}>
            <A_Button text="More Info" method={this.showMoreInfo}></A_Button>
          </View> */}
          {/* <TouchableOpacity>
            <View style={styles.buttonModContainer}>
              <Text style={styles.buttonText} onPress={() => this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'})}>
                View Default Guide
              </Text>
            </View>
          </TouchableOpacity> */}
          {this.props.user_info.uid != null ? (
            <TouchableOpacity>
              <View style={GlobalStyles.buttonStyle}>
                <Text style={styles.buttonText} onPress={() => this.downloadFromFireBase()}>
                  Choose Guide
                </Text>
              </View>
            </TouchableOpacity>
          ) : null}
          {this.props.user_info.uid == null ? (
            <TouchableOpacity>
              <View style={GlobalStyles.buttonStyle}>
                <Text style={styles.buttonText} onPress={() => this.props.navigation.navigate("Login")}>
                  Login / Register
                </Text>
              </View>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity>
              <View style={GlobalStyles.buttonStyle}>
                <Text style={styles.buttonText} onPress={() => this.logout()}>
                  Logout
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
        {/* <View style={styles.pageStyle}></View> */}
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
  textLarge: {
    fontSize: 30,
    textAlign: "center",
    //margin: 10,
    fontWeight: "bold",
  },
  textMedium: {
    fontSize: 25,
    textAlign: "center",
    //margin: 10,
    fontWeight: "bold",
  },
  textSmall: {
    fontSize: 16,
    textAlign: "center",
    //margin: 10,
    //fontWeight: "bold",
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
  image: {
    flex: 1,
    width: 125,
    resizeMode: "contain",
  },
  pageStyle: {
    //flex: 1,
    //padding: 5,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  buttonModContainer: {
    backgroundColor: "#2980b9",
    padding: 15,
    marginTop: 30,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
    paddingRight: 20,
    paddingLeft: 20,
  },
});
function mapStateToProps(state) {
  return {
    DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    user_info: state.theGuideReducer.user_info,
    owner_info: state.theGuideReducer.owner_info,
    creator_info: state.theGuideReducer.creator_info,
    AppSettings: state.theGuideReducer.AppSettings,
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
    onGetScheduleToDisplay: (guide_id) => dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) => dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onGetCategoriesToDisplay: (guide_id) => dispatch(getCategoriesToDisplay(guide_id)),
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(WelcomeScreen);
