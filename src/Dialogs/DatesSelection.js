import { Component } from "react";
import { StyleSheet, View, TouchableOpacity } from "react-native";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { setDatesFilter } from "../Store/Actions/Actions";
import { MultipleSelectPicker } from "react-native-multi-select-picker";
import { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { SafeAreaView } from "react-native-safe-area-context";
// import { YellowBox } from "react-native";

// YellowBox.ignoreWarnings([
//   "VirtualizedLists should never be nested", // TODO: Remove when fixed
// ]);

class DatesSelection extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectectedItems: this.props.DatesFilter,
    };
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Dates",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.ok(this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
            </View>
          </TouchableOpacity>
        </View>
      ),
    });
  }

  // selectionChanged = (dates) => {
  //console.log(dates);
  //   //this.setState({ selectectedItems: dates });
  //   this.props.onSetDatesFilter(dates);
  // };

  selectionChanged = (dates) => {
    this.setState({ selectectedItems: dates });
  };

  cancel = () => {
    this.props.navigation.goBack();
  };

  ok = (_this) => {
    const setProp = _this.props.route?.params?.setProp;
    const callBack = _this.props.route?.params?.callBack;
    setProp(_this.state.selectectedItems);
    //console.log("this.state.selectectedDates", _this.state.selectectedItems);
    callBack();
    //console.log(_this.props.PlacesFilter);
    //_this.props.onGetPlacesToDisplay(_this.props.guide_id);
    _this.props.navigation.goBack();
  };

  allNone = () => {
    if (this.state.selectectedItems.length == 0)
      this.setState({ selectectedItems: this.props.ChooseDatesList });
    else this.setState({ selectectedItems: [] });
  };

  render() {
    return (
      <SafeAreaView style={GlobalStyles.container}>
        {/* <View style={styles.headerBar}>
          <View flex={2}>
            <TouchableOpacity style={styles.formContainer}>
              <View style={styles.buttonContainer}>
                <Text style={styles.buttonText} onPress={() => this.cancel()}>
                  CANCEL
                </Text>
              </View>
            </TouchableOpacity>
          </View>
          <View flex={2}>
            <TouchableOpacity style={styles.formContainer}>
              <View style={styles.buttonContainer}>
                <Text style={styles.buttonText} onPress={() => this.ok()}>
                  OK
                </Text>
              </View>
            </TouchableOpacity>
          </View>
          <View flex={1} paddingLeft={20}>
            <TouchableOpacity
              onPress={() => {
                this.allNone();
              }}
            >
              <Ionicons name="checkmark-circle-outline" size={30} />
            </TouchableOpacity>
          </View>
        </View> */}
        <View>
          <MultipleSelectPicker
            items={this.props.ChooseDatesList}
            onSelectionsChange={(ele) => this.selectionChanged(ele)}
            selectedItems={this.state.selectectedItems}
            buttonStyle={{
              height: 100,
              justifyContent: "center",
              alignItems: "center",
            }}
            buttonText="hello"
            checkboxStyle={{ height: 20, width: 20 }}
          />
        </View>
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
    justifyContent: "flex-start",
    alignItems: "flex-start",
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
    //paddingTop: 40,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  headerBar: {
    height: 80,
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
    fontWeight: "bold",
    fontSize: 20,
    height: 25,
  },
  info: {
    paddingLeft: 15,
    fontSize: 15,
    height: 60,
  },
  editIcons: {
    padding: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formContainer: {
    flex: 1,
    padding: 10,
    width: 150,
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
  image: {
    width: 80,
    height: 80,
    resizeMode: "contain",
  },
});
function mapStateToProps(state) {
  return {
    ChooseDatesList: state.theGuideReducer.ChooseDatesList,
    DatesFilter: state.theGuideReducer.DatesFilter,
    DatesToDisplay: state.theGuideReducer.DatesToDisplay,
    guide_id: state.theGuideReducer.guide_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(DatesSelection);
