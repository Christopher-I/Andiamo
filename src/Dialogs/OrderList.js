import { Component } from "react";
import { StyleSheet, View, Alert, TouchableOpacity } from "react-native";
import { Text } from "native-base";
import DraggableFlatList from "react-native-draggable-flatlist";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import {
  getSectionsToDisplay,
  modifySection,
  addSection,
  replaceSections,
  updateDocHTML,
} from "../Store/Actions/Actions";

class OrderList extends Component {
  static _list_items = [];
  constructor(props) {
    super(props);
    const chapter = this.props.route?.params?.chapter;
    const list_items = this.props.route?.params?.list_items || [];
    this.state = {
      visiblePrompt: false,
      add: true,
      chapter: chapter,
      defaultSection_title: "",
      list_items: list_items,
    };
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: route?.params?.title || "Content",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.returnList(this);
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

  returnList = (_this) => {
    const callBack = _this.props.route?.params?.callBack;
    if (callBack != null) callBack(OrderList._list_items);
    _this.props.navigation.goBack();
  };

  deleteSection = (section) => {
    //console.log(`deleteSection: ${section}`);
    Alert.alert(
      "Confirmation",
      "Confirm Delete Item?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._deleteSection(section) },
      ],
      { cancelable: false }
    );
  };

  _section = null;
  showPrompt = (add, section) => {
    if (add) {
      //console.log("showPrompt");
      this.setState({
        visiblePrompt: true,
        add: add,
        defaultSection_title: "",
      });
    } else {
      this._section = section;
      this.setState({
        visiblePrompt: true,
        add: add,
        defaultSection_title: section.Title,
      });
    }
  };

  addSection = (mode, section) => {
    //console.log(`addSection: ${section}`);
    this.props.navigation.navigate("SectionEdit", {
      mode: mode,
      section: section,
      callback: this.addSectionCallback,
    });
  };

  addSectionCallback = () => {
    //console.log("addSectionCallback");
    this.props.onGetSectionsToDisplay(
      this.state.chapter.ID,
      this.props.guide_id
    );
  };

  _deleteSection = (section) => {
    //console.log(`_deleteSection: ${section}`);
    this.props.Guide.deleteSection(this.state.chapter.ID, section);
    this.props.onGetSectionsToDisplay(
      this.state.chapter.ID,
      this.props.guide_id
    );
    this.props.onUpdateDocHTML();
  };

  catTextChanged = (text) => {
    this.setState({ section: text });
  };

  listReOrder = (data) => {
    //this.props.onReplaceSections(this.state.chapter.ID, data);
    this.setState({ list_items: data });
    OrderList._list_items = data;
    //console.log(data);
  };

  editHTML = (section) => {
    this._section = section;
    //global.HTMLContentName = "Itinerary";
    let html = section.html;
    if (typeof html == "undefined") html = "";
    this.props.navigation.navigate("HTMLEditor", {
      html: section.html,
      callback: this.editInfoCallback,
    });
  };

  editInfoCallback = (html) => {
    //console.log("editInfoCallback", html);
    this._section.html = html;
    let new_section = JSON.parse(JSON.stringify(this._section));
    new_section.html = html;
    this.props.onModifySection(
      this.state.chapter.ID,
      this._section,
      new_section
    );
    //console.log(html);
  };

  FlatListItemSeparator = () => {
    return (
      <View style={{ height: 1, width: "100%", backgroundColor: "#607D8B" }} />
    );
  };

  render() {
    //console.log("this.props.SectionsToDisplay", this.props.SectionsToDisplay);
    return (
      <View style={styles.container}>
        {/* <View style={styles.headerBar}>
          <View style={styles.headerBgLeft}></View>
          <View flex={1} style={styles.headerBgRight}>
            <View flex={1} paddingRight={40}>
              <TouchableOpacity
                onPress={() => {
                  this.showPrompt(true);
                }}
              >
                <View>
                  <Ionicons name="add-circle-outline" size={30} />
                </View>
              </TouchableOpacity>
            </View>
          </View>
          <Prompt
            title={this.state.add == true ? "Enter Section Name" : "Edit Section Name"}
            defaultValue={this.state.defaultSection_title}
            inputPlaceholder=""
            placeholder="Section name"
            isVisible={this.state.visiblePrompt}
             submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
            onChangeText={(text) => {
              this.catTextChanged(text);
            }}
            onCancel={() => {
              this.setState({
                promptValue: "",
                visiblePrompt: false,
              });
            }}
            onSubmit={() => this.addEditSection()}
          />
        </View> */}

        <View style={styles.container}>
          {this.props.activityIndicator == true ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : (
            <View></View>
          )}
          <DraggableFlatList
            data={this.state.list_items}
            keyExtractor={(item, index) => item.id}
            ItemSeparatorComponent={this.FlatListItemSeparator}
            keyboardShouldPersistTaps="always"
            extraData={this.props.editMode}
            //ListHeaderComponent={this.renderHeader}
            onDragEnd={({ data }) => this.listReOrder(data)}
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
                <View flex={1} flexDirection="column">
                  <View flex={1} flexDirection="row">
                    <View flex={10}>
                      <Text
                        style={styles.item}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >{`${item.name}`}</Text>
                    </View>
                    <View flex={2}>
                      <TouchableOpacity onLongPress={drag}>
                        <View>
                          <Ionicons
                            name="md-list" //"md-move"
                            size={30}
                          />
                        </View>
                      </TouchableOpacity>
                    </View>
                    <View paddingLeft={20}>
                      <TouchableOpacity
                        onPress={() => this.deleteSection(item.value)}
                      >
                        <Ionicons name="remove-circle-outline" size={30} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  {/* <View flex={1} flexDirection="row" justifyContent="flex-start"></View>
                  <View flex={1}>
                    <Text> </Text>
                  </View> */}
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
  chapter: {
    fontSize: 20,
    height: 45,
    flex: 1,
    textAlign: "center",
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
    color: "#000000",
    //fontWeight: "700",
  },
});
function mapStateToProps(state) {
  return {
    SectionsToDisplay: state.theGuideReducer.SectionsToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetSectionsToDisplay: (chapter_id, guide_id) =>
      dispatch(getSectionsToDisplay(chapter_id, guide_id)),
    onAddSection: (chapter_id, section) =>
      dispatch(addSection(chapter_id, section)),
    onModifySection: (chapter_id, old_section, new_section) =>
      dispatch(modifySection(chapter_id, old_section, new_section)),
    onReplaceSections: (chapter_id, sections) =>
      dispatch(replaceSections(chapter_id, sections)),
    onUpdateDocHTML: () => dispatch(updateDocHTML()),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(OrderList);
