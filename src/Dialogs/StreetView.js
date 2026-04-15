import { Component } from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Button,
} from "react-native";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import { COLORS } from "../Common/Common";

class StreetView extends Component {
  constructor(props) {
    super(props);
    let place = this.props.route?.params?.place;
    this.state = {
      Place: place,
      loading: false,
    };
  }

  componentDidMount() {
    this.setState({ loading: true });
    const { navigation, route } = this.props;
    const _title = navigation.route?.params?.title || "Street View";
    navigation.setOptions({
      headerTitle: _title,
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
    });
  }

  webview = null;
  _menu = null;
  setMenuRef = (ref) => {
    this._menu = ref;
  };

  hideMenu = () => {
    this._menu.hide();
  };

  showMenu = () => {
    this._menu.show();
  };

  _canGoBack = true;
  _cur_url = "";
  _init_url = "";
  navigateBack = () => {
    let initial = "";
    let current = "";
    if (this._init_url.includes("?")) initial = this._init_url.split("?")[1];
    if (this._cur_url.includes("?")) current = this._cur_url.split("?")[1];
    if (initial.includes("marker=")) {
      initial = this._init_url.split("?")[0];
      current = this._cur_url.split("?")[0];
    }
    //console.log("navigateBack this._init_url: ", this._init_url);
    //console.log("navigateBack this._cur_url: ", this._cur_url);
    //console.log("navigateBack: initial: ", initial, "current: ", current, "this._canGoBack", this._canGoBack);
    // if (this._init_url == this._cur_url) this.props.navigation.goBack();
    // else if (current == initial) this.props.navigation.goBack();
    if (this._canGoBack == false) this.props.navigation.goBack();
    else this.webview.goBack();
  };

  exitScreen = () => {
    this.props.navigation.goBack();
  };

  createHTML = () => {
    const mode = this.props.route?.params?.mode || "street_view";
    const bb = this.props.route?.params?.bb;
    const center = this.props.route?.params?.center;
    const searchText = this.props.route?.params?.searchText;
    let action = "";
    if (mode == "map")
      action = `http://maps.google.com/maps?q=${this.state.Place.Lat},${this.state.Place.Longi}`;
    else if (mode == "directions") {
      action = `https://www.google.com/maps/dir/?api=1&destination=${this.state.Place.Lat},${this.state.Place.Longi}`;
      Linking.openURL(action);
      this.props.navigation.goBack();
    } else if (mode == "yelp")
      action = `https://www.yelp.com/search?find_loc=${this.state.Place.Lat},${this.state.Place.Longi}`;
    else if (mode == "four_square")
      action = `https://foursquare.com/explore?mode=url&ll=${this.state.Place.Lat},${this.state.Place.Longi}&q=Top%20Picks`;
    else if (mode == "happy_cow")
      //action = `https://www.happycow.net/searchmap?s=3&filters=vegan-vegetarian-vegfriendly&metric=mi&limit=81&order=default&lat=${this.state.Place.Lat}&lng=${this.state.Place.Longi}&zoom=15&page=1&bb=43.7644306889992%2C11.234464645385742%2C43.79104777128198%2C11.269140243530275&radius=0.86`;
      action = `https://www.happycow.net/searchmap?s=3&location=&filters=vegan-vegetarian-vegfriendly&metric=mi&limit=81&order=default&lat=${center.latitude}&lng=${center.longitude}&zoom=15&page=1&bb=${bb}`;
    else if (mode == "url") action = this.props.route?.params?.url_string;
    else if (mode == "google_search")
      action = `https://www.google.com/maps/search/${searchText}/@${center.latitude},${center.longitude},12z/data=!3m1!4b1`;
    else
      action = `http://maps.google.com/maps?q=&layer=c&cbll=${this.state.Place.Lat},${this.state.Place.Longi}&cbp=11,0,0,0,0`;
    let html_string = `<!DOCTYPE html>
    <html>
      <head>
        <title>Andiamo Places</title>
        <meta http-equiv='Content-Type' content='text/html; charset=utf-8'/>
      </head>
      <body>
        <script type='text/javascript'>
          window.location.href = "${action}";
        </script>
      </body>
    </html>`;
    console.log("Streetview", html_string);
    return html_string;
  };

  onShouldStartLoadWithRequest = (request) => {
    // const { url } = request;
    // console.log("HTMLReader, url:", url);
    // if (url.startsWith("intent://")) {
    //   try {
    //     let context = view.getContext();
    //     let intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);

    //     if (intent != null) {
    //       //view.stopLoading();

    //       let packageManager = context.getPackageManager();
    //       let info = packageManager.resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY);
    //       if (info != null) {
    //         context.startActivity(intent);
    //       } else {
    //         // let fallbackUrl = intent.getStringExtra("browser_fallback_url");
    //         // view.loadUrl(fallbackUrl);
    //         // or call external broswer
    //         //                    Intent browserIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(fallbackUrl));
    //         //                    context.startActivity(browserIntent);
    //       }

    //       return true;
    //     }
    //   } catch (e) {
    //     console.log("Can't resolve intent://", e);
    //   }
    // }

    return true;
  };

  render() {
    return (
      <View>
        {this.state.loading == true ? (
          <View backgroundColor={COLORS.WHITE}>
            <ActivityIndicator size="large" color="#0000ff" />
          </View>
        ) : null}
        <View style={{ height: "100%", width: "100%" }}>
          <WebView
            textZoom={100}
            originWhitelist={[
              "placelink:*",
              "http://*",
              "file://*",
              "sms://*",
              "*",
            ]}
            ref={(ref) => (this.webview = ref)}
            source={{ html: this.createHTML() }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            allowsBackForwardNavigationGestures
            onLoadEnd={(syntheticEvent) => {
              this.setState({ loading: false });
            }}
            //style={{ marginTop: 20 }}
            onNavigationStateChange={(navState) => {
              //if (navState.loading == true) return;
              //console.log("onNavigationStateChange:", navState);
              this._cur_url = navState.url;
              this._canGoBack = navState.canGoBack;
              if (this._init_url == "" && navState.url.includes("http"))
                this._init_url = navState.url;
            }}
            onShouldStartLoadWithRequest={this.onShouldStartLoadWithRequest}
          />
        </View>
      </View>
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
    paddingTop: 60,
    justifyContent: "center",
    alignContent: "center",
    alignContent: "center",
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
    DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
  };
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(StreetView);
