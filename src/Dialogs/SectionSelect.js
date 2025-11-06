import { Component } from "react";
import { StyleSheet, View, TouchableOpacity, SectionList } from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { SafeAreaView } from "react-native-safe-area-context";
// import { YellowBox } from "react-native";

// YellowBox.ignoreWarnings([
//   "VirtualizedLists should never be nested", // TODO: Remove when fixed
// ]);

class SectionSelect extends Component {
  constructor(props) {
    super(props);
    let _selectectedItems = this.props.route?.params?.selectedItems || [];
    let mode = this.props.route?.params?.mode || "multi";
    //console.log("_selectectedItems", _selectectedItems);
    this.state = {
      selectectedItems: _selectectedItems,
      mode: mode,
    };
  }

  selectionChanged = (items) => {
    //console.log("selectionChanged", items);
    if (this.state.mode == "multi") this.setState({ selectectedItems: items });
    else {
      if (items.length != 2) this.setState({ selectectedItems: items });
      else {
        let sel = [];
        sel[0] = items[1];
        this.setState({ selectectedItems: sel });
        //console.log(sel);
      }
    }
  };

  cancel = () => {
    this.props.navigation.goBack();
  };

  ok = () => {
    //const setProp = this.props.route?.params?.setProp", null);
    const callBack = this.props.route?.params?.callBack;
    //setProp(this.state.selectectedItems);
    callBack(this.state.selectectedItems);
    this.props.navigation.goBack();
  };

  allNone = () => {
    const selectionList = this.props.route?.params?.selectionList;
    if (this.state.selectectedItems.length == 0)
      this.setState({ selectectedItems: selectionList });
    else this.setState({ selectectedItems: [] });
  };

  sectionSelected = (item) => {
    //console.log(item);
    //const setProp = this.props.route?.params?.setProp", null);
    const callback = this.props.route?.params?.callback;
    //setProp(this.state.selectectedItems);
    //console.log("sectionSelected", item.ID, item.Title);
    if (callback != null) callback(item.ID, item.Title);
    this.props.navigation.goBack();
  };

  render() {
    let selectionList = this.props.route?.params?.selectionList;
    let chapterSections = this.props.ChaptersSectionsToDisplay;
    //console.log(chapterSections);
    if (chapterSections.length == 0) return null;
    for (let i = 0; i < chapterSections.length; i++)
      //console.log("selectionList", selectionList);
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
          </View> */}
          <View flex={1}>
            <SectionList
              sections={this.props.ChaptersSectionsToDisplay}
              extraData={this.state.selectedSection}
              renderItem={({ item }) => (
                <View flex={1} style={GlobalStyles.roundedViewThin}>
                  <TouchableOpacity
                    onPress={this.sectionSelected.bind(this, item)}
                  >
                    <View>
                      <Text style={styles.SectionListItem}>{item.Title}</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )}
              renderSectionHeader={({ section }) => (
                // <TouchableOpacity onPress={this.sectionSelected(section)}>
                <View styles={styles.titleContainer}>
                  <Text style={styles.title}>
                    {section.index} {section.Title}
                  </Text>
                </View>
                // </TouchableOpacity>
              )}
              keyExtractor={(item, index) => index}
            />
          </View>
        </SafeAreaView>
      );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    paddingTop: 30,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  inputViews: {
    alignItems: "stretch",
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 20,
    width: "100%",
  },
  input: {
    flex: 1,
    //minWidth: 200,
    fontSize: 20,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  info: {
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 5,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  formContainer: {
    flex: 1,
    padding: 10,
    //width: 200,
  },
  buttonContainer: {
    backgroundColor: "#3498db",
    padding: 10,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
  headerBar: {
    height: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#3498db",
  },
  item: {
    fontWeight: "bold",
    fontSize: 20,
    height: 25,
  },
  buttonModContainer: {
    backgroundColor: "#2980b9",
    padding: 15,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
  image: {
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
  SectionListcontainer: {
    flex: 1,
    paddingTop: 22,
  },
  sectionHeader: {
    paddingTop: 2,
    paddingLeft: 10,
    paddingBottom: 2,
    fontSize: 18,
    fontWeight: "bold",
    backgroundColor: "#fdcb6e", //"#3498db",
  },
  SectionListItem: {
    paddingTop: 5,
    paddingLeft: 30,
    paddingBottom: 5,
    fontSize: 18,
  },
  titleContainer: {
    shadowColor: "#00000021",
    backgroundColor: "#E5E5E5",
    // shadowOffset: {
    //   width: 2,
    // },
    // shadowOpacity: 0.5,
    // shadowRadius: 4,
    // marginVertical: 8,
    backgroundColor: "#E5E5E5",
    padding: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3598DB",
    backgroundColor: "#E5E5E5",
    marginLeft: 10,
  },
});
function mapStateToProps(state) {
  return {
    ChaptersSectionsToDisplay: state.theGuideReducer.ChaptersSectionsToDisplay,
  };
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(SectionSelect);
