import { Component } from "react";
import { Image, ActivityIndicator, StyleSheet, View, Alert, TouchableOpacity } from "react-native";
import { Text } from "native-base";
import DraggableFlatList from "react-native-draggable-flatlist";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import Guide from "../Models/Guide";
import {
  getPlacesToDisplay,
  getScheduleToDisplay,
  getDocumentToDisplay,
  getMapToDisplay,
  getGroupsToDisplay,
  getCategoriesToDisplay,
  deleteGuide,
  downloadGuideFb,
} from "../Store/Actions/Actions";
import Common from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";

class Home extends Component {
  constructor(props) {
    super(props);
    this.state = { opened: false };
  }

  getGuide() {
    let guide_id = 149;
    window.guide_obj = new Guide(guide_id);
    guide_obj.downloadGuide();
  }

  selectGuide = (guide_id) => {
    const guide_json = this.props.GuidesList.get_guide_json(guide_id);
    let GuideObj = new Guide(guide_id);
    var guide_obj = JSON.parse(guide_json);
    //console.log("selectGuide", guide_obj);
    const decoded = GuideObj.decodeGuideFb(guide_obj, null);
    if (decoded == true) {
      GuideObj.schedule.getPlaces_InSchedule();
      this.props.onDownloadGuideFb(
        guide_id,
        guide_json,
        GuideObj,
        GuideObj.attributes
      );
    } else {
      //console.log("decode failed");
    }
    //this.props.onGetPlacesToDisplay(guide_id);
    this.props.navigation.goBack();
  };
  ShowPlaces = (guide_id) => {
    this.props.onGetPlacesToDisplay(guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Places'});
  };

  ShowMap = (guide_id) => {
    //this.props.onGetMapToDisplay(guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
  };

  ShowSchedule = (guide_id) => {
    this.props.onGetScheduleToDisplay(guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Schedule'});
  };

  ShowGroups = (guide_id) => {
    this.props.onGetGroupsToDisplay(guide_id);
    this.props.navigation.navigate("Groups");
  };

  ShowCategories = (guide_id) => {
    this.props.onGetCategoriesToDisplay(guide_id);
    this.props.navigation.navigate("Categories");
  };

  ShowAbout = (guide_id) => {
    this.props.onGetAboutToDisplay(guide_id);
    this.props.navigation.navigate("About");
  };

  ShowGuideDetails = (guideAttributes) => {
    this.props.navigation.navigate("GuideDetails", {
      guideAttributes: guideAttributes,
    });
  };

  editGuide = (guideAttributes) => {
    this.props.navigation.navigate("GuideEdit", {
      mode: "UPDATE",
      guideAttributes: guideAttributes,
    });
  };

  addGuide() {
    this.setState({ opened: false });
    this.props.navigation.navigate("GuideEdit", {
      mode: "ADD",
      guideAttributes: null,
    });
  }

  downloadSelection = () => {
    this.props.navigation.navigate("GuidesOnline");
  };

  onBackdropPress() {
    this.setState({ opened: false });
  }

  onOptionSelect(value) {
    alert(`Selected number: ${value}`);
    this.setState({ opened: false });
  }
  getImageURLString = (str) => {
    return Common.getImageURL(
      str,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      true
    );
  };

  deleteGuide = (guide_id) => {
    Alert.alert(
      "Confirmation",
      "Confirm Delete Place?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this.props.onDeleteGuide(guide_id) },
      ],
      { cancelable: false }
    );
  };

  FlatListItemSeparator = () => {
    return (
      <View style={{ height: 1, width: "100%", backgroundColor: "#607D8B" }} />
    );
  };

  render() {
    return (
      <View style={styles.container}>
        <View style={styles.container}>
          {this.props.activityIndicator == true ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : (
            <View></View>
          )}

          {/* style={{flexDirection: 'column', padding: 30}}>

        <Text>Hello world!</Text> */}

          <DraggableFlatList
            data={this.props.GuidesToDisplay}
            keyExtractor={(item, index) => item.id}
            ItemSeparatorComponent={this.FlatListItemSeparator}
            keyboardShouldPersistTaps="always"
            extraData={this.props.editMode}
            //ListHeaderComponent={this.renderHeader}
            //onDragEnd={({ data }) => this.props.onChecklistReOrder(data)}
            //renderItem={({ item }) =>drag this.renderItem(item)}
            renderItem={({ item, index, drag, isActive }) => (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-start",
                  alignItems: "flex-start",
                  backgroundColor: isActive ? "#3498db" : item.backgroundColor,
                }}
              >
                <View flex={1}>
                  {/* <Menu> */}
                  {/* <MenuTrigger> */}
                  <TouchableOpacity onPress={() => this.selectGuide(item.id)}>
                    <View
                      flex={1}
                      flexDirection={"row"} /* backgroundColor={"#ff0000"} */
                    >
                      <View
                        flex={1}
                        justifyContent={
                          "flex-start"
                        } /* backgroundColor={"#00ff00"} */
                      >
                        {typeof this.getImageURLString(
                          item.attributes["image"]
                        ) != "string" ? (
                          <Image
                            style={styles.image}
                            source={this.getImageURLString(
                              item.attributes["image"]
                            )}
                          ></Image>
                        ) : (
                          <Image
                            style={styles.image}
                            source={{
                              uri: this.getImageURLString(
                                item.attributes["image"]
                              ),
                            }}
                          ></Image>
                        )}
                      </View>
                      <View
                        flex={4}
                        flexDirection={"column"}
                        justifyContent={
                          "flex-start"
                        } /* backgroundColor={"#0000ff"} */
                      >
                        <Text
                          style={GlobalStyles.item_text}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >{`${item.attributes["guide_name"]}`}</Text>
                        {/* <Text style={styles.info}>{`${item.attributes["ratings"]}`}</Text> */}
                        <Text
                          style={GlobalStyles.item_text}
                          numberOfLines={2}
                          ellipsizeMode="tail"
                        >{`${item.attributes["description"]}`}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                  <View
                    flex={1}
                    flexDirection="row"
                    justifyContent="space-between"
                  >
                    <View paddingLeft={50}>
                      <TouchableOpacity
                        onPress={() => this.deleteGuide(item.id)}
                      >
                        <Ionicons name="remove-circle-outline" size={30} />
                      </TouchableOpacity>
                    </View>
                    <View paddingRight={50}>
                      <TouchableOpacity
                        onPress={() => this.selectGuide(item.id)}
                      >
                        <Ionicons name="download" size={30} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  {/* </MenuTrigger>
                    <MenuOptions>
                      <MenuOption onSelect={() => this.selectGuide(item.id)}>
                        <View flex={1} justifyContent="flex-start" flexDirection="row" alignItems={"center"}>
                          <Ionicons name="book" size={30} />
                          <Text style={{ fontSize: 16 }}>Select Guide</Text>
                        </View>
                      </MenuOption>
                      <MenuOption onSelect={() => this.deleteGuide(item.id)}>
                        <View flex={1} justifyContent="flex-start" flexDirection="row" alignItems={"center"}>
                          <Ionicons name="remove-circle-outline" size={30} />
                          <Text style={{ fontSize: 16 }}>Delete Guide</Text>
                        </View>
                      </MenuOption>
                    </MenuOptions> */}
                  {/* </Menu> */}
                </View>
              </View>
            )}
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
  image: {
    width: 80,
    height: 80,
    resizeMode: "contain",
  },
});
function mapStateToProps(state) {
  return {
    GuidesToDisplay: state.theGuideReducer.GuidesToDisplay,
    activityIndicator: state.theGuideReducer.activityIndicator,
    Guide: state.theGuideReducer.Guide,
    GuidesList: state.theGuideReducer.GuidesList,
    user_info: state.theGuideReducer.user_info,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetScheduleToDisplay: (guide_id) =>
      dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetCategoriesToDisplay: (guide_id) =>
      dispatch(getCategoriesToDisplay(guide_id)),
    onDeleteGuide: (guide_id) => dispatch(deleteGuide(guide_id)),
    onDownloadGuideFb: (guide_id, guide_json, guide_obj, attributes) =>
      dispatch(downloadGuideFb(guide_id, guide_json, guide_obj, attributes)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Home);
