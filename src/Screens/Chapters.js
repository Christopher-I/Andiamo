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
  getChaptersToDisplay,
  getSectionsToDisplay,
  replaceChapters,
  updateDocHTML,
} from "../Store/Actions/Actions";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { COLORS } from "../Common/Common";
import {SafeAreaView} from "react-native-safe-area-context";

class Chapters extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visiblePrompt: false,
      chapter: "",
      add: true,
      defaultChapterName: "",
      new_chapter_name: "",
    };
    //console.log(`CategoriesScreen, manufacturer: ${this.props.manufacturer}, model: ${this.props.model}`);
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Chapters",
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

  deleteChapter = (chapter) => {
    //console.log(chapter);
    Alert.alert(
      "Confirmation",
      "Confirm Delete Chapter?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._deleteChapter(chapter.value.ID) },
      ],
      { cancelable: false }
    );
  };

  _deleteChapter = (chapter_id) => {
    //console.log(`Delete chapter: ${chapter_id}`);
    this.props.Guide.deleteChapter(chapter_id);
    this.props.onGetChaptersToDisplay(this.props.guide_id);
    this.props.onUpdateDocHTML();
  };

  _chapter = null;
  showPrompt = (add, chapter, _this) => {
    _this._chapter = chapter;
    //console.log("showPrompt", chapter);
    if (add)
      _this.setState({ visiblePrompt: true, add: add, defaultChapterName: "" });
    else
      _this.setState({
        visiblePrompt: true,
        add: add,
        defaultChapterName: chapter.Title,
      });
  };

  addEditChapter = () => {
    if (this.state.add == true) {
      //console.log(`Add chapter: ${this.state.new_chapter_name}`);
      this.props.Guide.addChapter(this.state.new_chapter_name);
    } else {
      //console.log(`Edit chapter: ${this.state.new_chapter_name}`);

      this.props.Guide.modifyChapter(
        this._chapter,
        this.state.new_chapter_name
      );
    }
    this.props.onGetChaptersToDisplay(this.props.guide_id);
    this.props.onUpdateDocHTML();
    this.setState({ visiblePrompt: false });
  };

  catTextChanged = (text) => {
    this.setState({ new_chapter_name: text });
  };

  editSections = (chapter) => {
    //console.log(chapter.value);
    this.setState({ visiblePrompt: false });
    global.chapter_title = chapter.value.Title;
    global.chapter_id = chapter.value.ID;
    this.props.onGetSectionsToDisplay(chapter.value.ID, this.props.guide_id);
    this.props.navigation.navigate("Sections", { chapter: chapter.value});
  };

  listReOrder = (data) => {
    this.props.onReplaceChapters(data);
    //console.log(data);
  };

  render() {
    return (
      <SafeAreaView style={GlobalStyles.container}>
        <Prompt
          title={this.state.add == true ? "Enter Chapter" : "Rename Chapter"}
          defaultValue={this.state.defaultChapterName}
          inputPlaceholder=""
          submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
          placeholder="Chapter name"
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
          onSubmit={() => this.addEditChapter()}
        />
        <View>
          {this.props.activityIndicator == true ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : (
            <View></View>
          )}
          <FlatList
            data={this.props.ChaptersToDisplay}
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
                    <View justifyContent={"center"} alignItems={"center"}>
                      <TouchableOpacity
                        onPress={() => this.deleteChapter(item)}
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
                      <TouchableOpacity onPress={() => this.editSections(item)}>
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
    ChaptersToDisplay: state.theGuideReducer.ChaptersToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetChaptersToDisplay: (guide_id) =>
      dispatch(getChaptersToDisplay(guide_id)),
    onGetSectionsToDisplay: (chapter_id, guide_id) =>
      dispatch(getSectionsToDisplay(chapter_id, guide_id)),
    onReplaceChapters: (chapters) => dispatch(replaceChapters(chapters)),
    onUpdateDocHTML: () => dispatch(updateDocHTML()),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Chapters);
