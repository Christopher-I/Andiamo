import { Component } from "react";
import { StyleSheet, View } from "react-native";
import { connect } from "react-redux";
import { WebView } from "react-native-webview";

class BirdsEyeView extends Component {
  webview = null;
  constructor(props) {
    super(props);
    //console.log(`CategoriesScreen, manufacturer: ${this.props.manufacturer}, model: ${this.props.model}`);
  }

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

  createHTML = () => {
    const _place = this.props.route?.params?.place;
    let html_string = `<!DOCTYPE html>
    <html>
        <head>
            <title>birdseyev2setviewHTML</title>
            <meta http-equiv='Content-Type' content='text/html; charset=utf-8'/>
            <style type='text/css'>body{margin:0;padding:0;overflow:hidden;font-family:'Segoe UI',Helvetica,Arial,Sans-Serif}</style>
        </head>
        <body>
            <div id='printoutPanel'></div>
            
            <div id='myMap' style='width: 100vw; height: 100vh;'></div>
            <script type='text/javascript'>
                function loadMapScenario() {
                    var map = new Microsoft.Maps.Map(document.getElementById('myMap'), {
                        /* No need to set credentials if already passed in URL */
                        center: new Microsoft.Maps.Location(${_place.Lat}, ${_place.Longi})
                    });
                    map.setView({ mapTypeId: Microsoft.Maps.MapTypeId.birdseye, heading: 90 });
                    
                }
                /* setTimeout(function(){ loadMapScenario(); }, 5000); */
            </script>
            <script type='text/javascript' src='https://www.bing.com/api/maps/mapcontrol?q&key=AmpmNdB3l5TARV_dt4c35N45IYa53mmg2cM8ZkuaiZDm1PEI41TrfKLAWdF72lXP&callback=loadMapScenario' async defer></script>
        </body>
    </html>`;
    //console.log(html_string);
    return html_string;
  };
  render() {
    return (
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
          style={{ marginTop: 20 }}
        />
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
    DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
  };
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(BirdsEyeView);
