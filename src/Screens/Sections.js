import { Component } from "react";
import {
  StyleSheet,
  FlatList,
  View,
  Alert,
  TouchableOpacity,
} from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
//import prompt from "react-native-prompt-android";
import Prompt from "react-native-prompt-crossplatform";
import {
  getSectionsToDisplay,
  modifySection,
  addSection,
  replaceSections,
  updateDocHTML,
} from "../Store/Actions/Actions";
import Section from "../Models/Section";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { COLORS } from "../Common/Common";
import {SafeAreaView} from "react-native-safe-area-context";

class Sections extends Component {
  constructor(props) {
    super(props);
    const chapter = this.props.route?.params?.chapter;
    this.state = {
      visiblePrompt: false,
      add: true,
      chapter: chapter,
      defaultSection_title: "",
      new_section_title: "",
    };
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Sections",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.showPrompt(true, null, this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons
                name="add-circle-outline"
                size={30}
                color={COLORS.BLUE}
              />
            </View>
          </TouchableOpacity>
        </View>
      ),
    });
  }

  deleteSection = (section) => {
    //console.log(`deleteSection: ${section}`);
    Alert.alert(
      "Confirmation",
      "Confirm Delete Section?",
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
  showPrompt = (add, section, _this) => {
    if (add) {
      //console.log("showPrompt");
      _this.setState({
        visiblePrompt: true,
        add: add,
        defaultSection_title: "",
      });
    } else {
      _this._section = section;
      _this.setState({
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

  addEditSection = () => {
    //console.log(`addEditSection: ${this.state.add}`);
    if (this.state.add == true) {
      //console.log(`Add section: ${this.state.section}`);

      let new_section = new Section(
        this.props.Guide.chapters,
        this.state.section
      );
      new_section.Title = this.state.new_section_title;
      new_section.html = "";
      //new_section.Info = "";
      //new_section.Groups = [];
      //new_section.Categories = [];
      //new_section.PlaceIds = [];
      //console.log(`Add section2:`, this.state.chapter.ID, new_section);
      this.props.Guide.addSection(this.state.chapter.ID, new_section);
      //console.log(`Add section3: ${this.state.section}`, this.state.chapter.ID, new_section);
    } else {
      //console.log(`Edit section:`, this._section);
      let new_section = JSON.parse(JSON.stringify(this._section));
      new_section.Title = this.state.new_section_title;
      this.props.Guide.modifySection(
        this.state.chapter.ID,
        this._section,
        new_section
      );
    }
    //console.log("onGetSectionsToDisplay");
    this.props.onGetSectionsToDisplay(
      this.state.chapter.ID,
      this.props.guide_id
    );
    this.setState({ visiblePrompt: false });
    this.props.onUpdateDocHTML();
  };

  catTextChanged = (text) => {
    this.setState({ new_section_title: text });
  };

  listReOrder = (data) => {
    this.props.onReplaceSections(this.state.chapter.ID, data);
    //console.log(data);
  };

  editHTML = (section) => {
    //console.log("editHTML", section);
    this._section = section;
    //global.HTMLContentName = "Itinerary";
    let html = section.html;
    //console.log("editHTML html before:", html);
    if (typeof html == "undefined") html = "";
    this.props.navigation.navigate("HTMLEditor", {
      html: section.html,
      callback: this.editInfoCallback,
    });
  };

  editInfoCallback = (html) => {
    //console.log("editInfoCallback html:", html);
    //console.log("editInfoCallback old_section:", this._section);
    //this._section.html = html;
    let new_section = JSON.parse(JSON.stringify(this._section));
    new_section.html = html;
    //console.log("editInfoCallback new_section:", new_section);
    this.props.onModifySection(
      this.state.chapter.ID,
      this._section,
      new_section
    );
    //console.log(html);
  };

  render() {
    //console.log("this.props.SectionsToDisplay", this.props.SectionsToDisplay);
    return (
      <SafeAreaView style={GlobalStyles.container}>
        <Prompt
          title={
            this.state.add == true ? "Enter Section Name" : "Edit Section Name"
          }
          submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
          defaultValue={this.state.defaultSection_title}
          inputPlaceholder=""
          placeholder="Section name"
          isVisible={this.state.visiblePrompt}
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
        <View>
          {this.props.activityIndicator == true ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : (
            <View></View>
          )}
          <FlatList
            data={this.props.SectionsToDisplay}
            keyExtractor={(item, index) => item.id}
            keyboardShouldPersistTaps="always"
            extraData={this.props.editMode}
            onDragEnd={({ data }) => this.listReOrder(data)}
            renderItem={({ item, index, drag, isActive }) => (
              <View
                style={GlobalStyles.roundedView}
                backgroundColor={isActive ? COLORS.YELLOW : COLORS.WHITE}
              >
                <View
                  flex={1}
                  flexDirection="row"
                  justifyContent="flex-start"
                  alignItems={"center"}
                >
                  {/* <View flex={1} marginLeft={5}>
                    <TouchableOpacity onLongPress={drag}>
                      <View>
                        <Ionicons name="menu" size={30} color={COLORS.BLUE} />
                      </View>
                    </TouchableOpacity>
                  </View> */}
                  <View flex={8} justifyContent="flex-start" marginLeft={10}>
                    <View justifyContent="flex-start" flexDirection="row">
                      <Text
                        style={GlobalStyles.item_text}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >{`${item.name}`}</Text>
                    </View>
                  </View>

                  <View
                    flex={5}
                    flexDirection="row"
                    justifyContent="space-around"
                    alignItems={"flex-start"}
                  >
                    <View>
                      <TouchableOpacity
                        onPress={() => this.deleteSection(item.value)}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={23}
                          color={COLORS.RED}
                        />
                      </TouchableOpacity>
                      {/* <Text style={GlobalStyles.iconText}>Delete</Text> */}
                    </View>
                    <View justifyContent={"center"} alignItems={"center"}>
                      <TouchableOpacity
                        onPress={() => this.showPrompt(false, item.value, this)}
                      >
                        <FontAwesome
                          name="edit"
                          size={23}
                          color={COLORS.BLUE}
                        />
                      </TouchableOpacity>
                      <Text style={GlobalStyles.iconText}>Name</Text>
                    </View>
                    <View justifyContent={"center"} alignItems={"center"}>
                      <TouchableOpacity
                        onPress={() => this.editHTML(item.value)}
                      >
                        <FontAwesome
                          name="edit"
                          size={23}
                          color={COLORS.BLACK}
                        />
                      </TouchableOpacity>
                      <Text style={GlobalStyles.iconText}>Section</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}
          />
        </View>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({});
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
export default connect(mapStateToProps, mapDispatchToProps)(Sections);
