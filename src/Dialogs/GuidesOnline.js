import { Component } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { connect } from "react-redux";
import {
  DownloadGuide,
  setActivityIndicator,
  downloadGuideLegacy,
} from "../Store/Actions/Actions";
import { ScrollView } from "react-native-gesture-handler";
import { COLORS } from "../Common/Common";
import DataBase from "../dataBase/liquidGuides";
import Guide from "../Models/Guide";

class GuidesOnline extends Component {
  static navigationOptions = {
    title: "Select Guide",
    headerTintColor: "#2F6FE5",
    headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
  };
  constructor(props) {
    super(props);
    //console.log("manufacturers:" + this.props.manufacturers);
    //console.log("models:" + this.props.models);
    this.state = {
      //   // selectedManufacturer: this.props.templates[0].manufacturer,
      //   // selectedModel: this.props.templates[0].model,
      //   // selectTailNumber: this.props.templates[0].tail_number
    };
  }

  FlatListItemSeparator = () => {
    return (
      <View style={{ height: 1, width: "100%", backgroundColor: "#607D8B" }} />
    );
  };

  //_guide_id = "0";

  getGuide(guide_id) {
    //this._guide_id = guide_id;
    //this.props.onsetActivityIndicator(true);
    //this.props.onDownloadGuide(guide_id);

    const callback = this.props.route?.params?.callback;
    this.props.navigation.goBack();

    DataBase.DownloadOldGuide(
      guide_id,
      this.DownloadOldGuideCallback,
      this.props.onDownloadGuideLegacy,
      callback
    );
  }

  DownloadOldGuideCallback(guide_json, loadGuide, showGuide) {
    if (guide_json == null) {
      //this.props.onsetActivityIndicator(false);
      return;
    }
    //console.log("DownloadOldGuideCallback 1");
    const guide_obj = new Guide(0);
    const decoded = guide_obj.decodeGuide(guide_json);
    if (decoded == true) {
      // console.log("######DownloadOldGuideCallback this._guide_id:", this._guide_id);
      // console.log("######DownloadOldGuideCallback guide_json:", guide_json);
      // console.log("######DownloadOldGuideCallback guide_obj:", guide_obj);
      // console.log("######DownloadOldGuideCallback attributes:", guide_obj.attributes);
      guide_obj.schedule.getPlaces_InSchedule();
      //this.props.onDownloadGuideLegacy(0, guide_json, guide_obj, guide_obj.attributes);
      loadGuide(0, guide_json, guide_obj, guide_obj.attributes);
    }
    if (showGuide != null) showGuide();
    //this.props.onsetActivityIndicator(false);
  }

  render() {
    return (
      <View style={styles.container}>
        <ScrollView>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(205)}
              >
                Ireland
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(157)}
              >
                Europe
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(163)}
              >
                Paris
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(202)}
              >
                Yellowstone
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(198)}
              >
                US Parks
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(147)}
              >
                Cancun
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(206)}
              >
                Tulum
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(180)}
              >
                Sicily
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(105)}
              >
                Italy
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(195)}
              >
                Denver
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.getGuide(204)}
              >
                New York
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text style={styles.buttonText} onPress={() => this.getGuide(93)}>
                London
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.formContainer}>
            <View style={styles.buttonContainer}>
              <Text
                style={styles.buttonText}
                onPress={() => this.props.navigation.goBack()}
              >
                CANCEL
              </Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e5e5e5",
    paddingTop: 80,
  },
  formContainer: {
    padding: 10,
    width: 150,
  },
  buttonContainer: {
    backgroundColor: "#2980b9",
    paddingVertical: 15,
  },
  container2: {
    flex: 5,
    justifyContent: "center",
    backgroundColor: "#e5e5e5",
    padding: 5,
  },
  container3: {
    flex: 5,
    justifyContent: "center",
    backgroundColor: "#e5e5e5",
    padding: 5,
  },
  container4: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#e5e5e5",
    padding: 10,
  },

  headerBar: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#3498db",
  },
  headerBgLeft: {
    flex: 7,
    flexDirection: "row",
    justifyContent: "flex-start",
    backgroundColor: "#3498db",
    height: 50,
  },

  headerBgRight: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: "#3498db",
    alignItems: "center",
    padding: 20,
    height: 50,
  },
  headerText: {
    fontSize: 20,
    textAlign: "center",
    margin: 10,
    fontWeight: "bold",
  },
  item: {
    padding: 10,
    fontSize: 20,
    color: "#0000ff",
    height: 45,
  },
  itemSelected: {
    padding: 10,
    fontSize: 20,
    color: "#ff0000",
    height: 45,
  },
  buttonContainer: {
    backgroundColor: "#2980b9",
    padding: 15,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
});

function mapStateToProps(state) {
  return {
    activityIndicator: state.theGuideReducer.activityIndicator,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onDownloadGuideLegacy: (
      guide_id,
      guide_json,
      guide_obj,
      guide_attributes
    ) =>
      dispatch(
        downloadGuideLegacy(guide_id, guide_json, guide_obj, guide_attributes)
      ),
    onDownloadGuide: (guide_id) => dispatch(DownloadGuide(guide_id)),
    onsetActivityIndicator: (value) => dispatch(setActivityIndicator(value)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(GuidesOnline);
