import { Component } from "react";
import {
  Platform,
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import Section from "../Models/Section";
import {
  modifySection,
  addSection,
  getCategoriesToDisplay,
  getGroupsToDisplay,
  getMapToDisplay,
  getChaptersToDisplay,
} from "../Store/Actions/Actions";
import { COLORS } from "../Common/Common";

class SectionEdit extends Component {
  constructor(props) {
    super(props);
    const section = this.props.route?.params?.section;
    const mode = this.props.route?.params?.mode || "ADD";
    //console.log(section);
    let initialTitle = "";
    let initialPlaceIds = [];
    let initialGroups = [];
    let initialCategories = [];
    let initialInfo = "";
    let initialPlaces = [];
    if (mode != "ADD") {
      initialTitle = section.Title;
      initialPlaceIds = section.PlaceIds;
      initialGroups = section.Groups;
      initialCategories = section.Categories;
      initialInfo = section.Info;
      const places = this.props.Guide.places.getPlacesFromIDs(section.PlaceIds);
      places.forEach((place) =>
        initialPlaces.push({
          label: place.Name,
          //name: place.Name,
          value: place.ID,
        })
      );
    }
    this.state = {
      Title: initialTitle,
      PlaceIds: initialPlaceIds,
      Groups: initialGroups,
      Categories: initialCategories,
      Places: initialPlaces,
      Info: initialInfo,
    };
    this.handleChangeTitle = this.handleChangeTitle.bind(this);
    this.handleChangeInfo = this.handleChangeInfo.bind(this);
  }
  componentDidMount() {
    this.TitleTextInput.focus();
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "HTML Content",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View>
          <TouchableOpacity
            style={styles.formContainer}
            onPress={() => {
              this.AddSection(this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
            </View>
          </TouchableOpacity>
        </View>
      ),
    });
    this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.onGetGroupsToDisplay(this.props.guide_id);
  }

  handleChangeTitle = (newText) => {
    if (newText != "") {
      var re = /^[a-zA-Z0-9 +(),-_]+$/;
      //console.log(re.test(newText));
      if (!re.test(newText)) return;
    }
    this.setState({ ...this.state, Title: newText });
  };

  handleChangeInfo = (newText) => {
    this.setState({ ...this.state, Info: newText });
  };

  AddSection = (_this) => {
    if (_this.state.Title == "") {
      Alert.alert("Must specify Title");
      return;
    }
    const mode = _this.props.route?.params?.mode;
    const old_section = _this.props.route?.params?.section;
    const callback = _this.props.route?.params?.callback;
    //console.log("AddSection", mode);
    let new_section = new Section(
      _this.props.Guide.chapters,
      _this.state.Title
    );
    new_section.Title = _this.state.Title;
    new_section.Info = _this.state.Info;
    new_section.Groups = _this.state.Groups.filter((e) => e);
    new_section.Categories = _this.state.Categories.filter((e) => e);
    let _placeIds = [];
    for (let i = 0; i < _this.state.Places.length; i++) {
      _placeIds.push(_this.state.Places[i].value);
    }
    new_section.PlaceIds = _placeIds;
    //console.log("new_section", new_section);
    if (mode == "ADD") {
      _this.props.onAddSection(global.chapter_ID, new_section);
    } else {
      _this.props.onModifySection(global.chapter_id, old_section, new_section);
    }
    if (callback != null) callback();
    _this.props.navigation.goBack();
  };

  selectCategories = () => {
    //console.log("selectCategories");
    let selectedCategories = [];
    let cats = this.state.Categories;
    cats.forEach((cat) =>
      selectedCategories.push({
        label: cat,
        value: cat,
      })
    );
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.CategoriesToDisplay,
      selectedItems: selectedCategories,
      callBack: this.selectCategoriesCallBack,
      edit_type: "category",
      title: "Categories",
      selectText: "Select Categories",
    });
  };

  selectCategoriesCallBack = (Categories) => {
    let cats = [];
    //Categories.forEach((item) => (cats == "" ? item.label : "|" + item.label));
    for (let i = 0; i < Categories.length; i++) {
      //console.log("selectCategoriesCallBack", i, cats, Categories[i].label);
      //if (cats != "") cats += "|";
      cats.push(Categories[i].label);
    }
    //  cats = cats + (cats == "" ? Categories[i].label : "|" + Categories[i].label);
    this.setState({ ...this.state, Categories: cats });
    //console.log("selectCategoriesCallBack", cats, Categories[0].label);
  };

  selectGroups = () => {
    let selectedGroups = [];
    let groups = this.state.Groups;
    groups.forEach((group) =>
      selectedGroups.push({
        label: group,
        value: group,
      })
    );
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.GroupsToDisplay,
      selectedItems: selectedGroups,
      callBack: this.selectGroupsCallBack,
      edit_type: "group",
      title: "Groups",
      selectText: "Select Groups",
    });
  };

  displayList(arr) {
    let str = "";
    for (let i = 0; i < arr.length; i++) {
      if (str != "") str += ", ";
      str += arr[i];
    }
    return str;
  }

  displayValueList(arr) {
    let str = "";
    for (let i = 0; i < arr.length; i++) {
      if (str != "") str += ", ";
      str += arr[i].label;
    }
    return str;
  }

  selectGroupsCallBack = (Groups) => {
    let groups = [];
    for (let i = 0; i < Groups.length; i++) {
      //if (groups != "") groups += "|";
      groups.push(Groups[i].id);
    }
    this.setState({ ...this.state, Groups: groups });
  };

  selectPlaces = () => {
    // let selectedPlaces = [];
    // const places = this.props.Guide.places.getPlacesFromIDs(this.state.section.PlaceIds);
    // places.forEach((place) =>
    // selectedPlaces.push({
    //     label: place.Name,
    //     name: place.Name,
    //     value: place.ID,
    //   })
    // );
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.Guide.places.getPlacesToDisplay(null),
      selectedItems: this.state.Places,
      callBack: this.selectPlacesCallBack,
      title: "Places",
      selectText: "Select Places",
    });
  };

  selectPlacesCallBack = (Places) => {
    // let _places = [];
    // Places.forEach((place) =>
    //   _places.push({
    //     Name: place.label,
    //     ID: place.value,
    //   })
    // );
    this.setState({ ...this.state, Places: Places });
  };

  // displayPlaces = () => {
  //   let _places = "";
  //   this.state.Places.forEach((place) => {
  //     _places += _places != "" ? ", " + place.label : place.label;
  //   });
  //   return _places;
  // };

  // selectChapter = () => {
  //   let selectedChapter = [
  //     {
  //       label: this.state.Chapter,
  //       value: this.state.Chapter,
  //     },
  //   ];
  //   this.props.navigation.navigate("MultiSelectDialog", {
  //     selectionList: this.props.ChaptersToDisplay,
  //     selectedItems: selectedChapter,
  //     callBack: this.selectChapterCallBack,
  //     mode: "uni",
  //   });
  // };

  // selectChapterCallBack = (Chapter) => {
  //   let chap = "";
  //   if (Chapter.length > 0) chap = Chapter[0].label;
  //   this.setState({ ...this.state, Chapter: chap });
  // };

  render() {
    //console.log(this.state.Places);
    const section = this.props.route?.params?.section;
    return (
      <View style={styles.container}>
        {/* <View style={styles.headerBar}>
          <View flex={2}>
            <TouchableOpacity style={styles.formContainer}>
              <View style={styles.buttonContainer}>
                <Text style={styles.buttonText} onPress={() => this.props.navigation.goBack()}>
                  CANCEL
                </Text>
              </View>
            </TouchableOpacity>
          </View>
          <View flex={2}>
            <TouchableOpacity style={styles.formContainer}>
              <View style={styles.buttonContainer}>
                <Text style={styles.buttonText} onPress={() => this.AddSection()}>
                  UPDATE
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View> */}
        <KeyboardAvoidingView
          keyboardVerticalOffset={80}
          behavior={Platform.OS === "ios" ? "padding" : null}
          style={styles.container}
        >
          <ScrollView>
            <View style={styles.formContainer}>
              <Text
                style={styles.inputLabel}
              >{`Chapter: ${global.chapter_title}`}</Text>
              <Text style={styles.inputLabel}>Title:</Text>
              <View
                flex={1}
                flexDirection={"row"}
                alignItems={"center"}
                style={styles.inputViews}
              >
                <TextInput
                  ref={(ref) => (this.TitleTextInput = ref)}
                  placeholder="Name (req)"
                  value={this.state.Title}
                  autoFocus={true}
                  onChangeText={this.handleChangeTitle}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.input}
                ></TextInput>
              </View>
              {/* <View flex={1} flexDirection={"column"} alignItems={"center"} style={styles.inputViews}>
                <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectPlaces()}>
                      Select Places
                    </Text>
                  </View>
                </TouchableOpacity>
                <View>
                  <Text>{`${this.displayValueList(this.state.Places)}`}</Text>
                </View>
              </View>
              <View flex={1} flexDirection={"column"} alignItems={"center"} style={styles.inputViews}>
                <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectGroups()}>
                      Select Groups
                    </Text>
                  </View>
                </TouchableOpacity>
                <View>
                  <Text>{`${this.displayList(this.state.Groups)}`}</Text>
                </View>
              </View>
              <Text style={styles.inputLabel}>Categories:</Text>
              <View flex={1} flexDirection={"column"} alignItems={"center"} style={styles.inputViews}>
                <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectCategories()}>
                      Select Categories
                    </Text>
                  </View>
                </TouchableOpacity>
                <View>
                  <Text>{`${this.displayList(this.state.Categories)}`}</Text>
                </View>
              </View>

              <Text style={styles.inputLabel}>Info:</Text>
              <View flex={6}>
                <TextInput
                  multiline={true}
                  numberOfLines={20}
                  placeholder="Info"
                  value={this.state.Info}
                  onChangeText={this.handleChangeInfo}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.info}
                ></TextInput>
              </View> */}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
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
    fontWeight: "bold",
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
});
function mapStateToProps(state) {
  return {
    CategoriesToDisplay: state.theGuideReducer.CategoriesToDisplay,
    GroupsToDisplay: state.theGuideReducer.GroupsToDisplay,
    guide_id: state.theGuideReducer.guide_id,
    Guide: state.theGuideReducer.Guide,
    ChaptersToDisplay: state.theGuideReducer.ChaptersToDisplay,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onAddSection: (chapter_id, section) =>
      dispatch(addSection(chapter_id, section)),
    onModifySection: (chapter_id, oldSection, newSection) =>
      dispatch(modifySection(chapter_id, oldSection, newSection)),
    onGetCategoriesToDisplay: (guide_id) =>
      dispatch(getCategoriesToDisplay(guide_id)),
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onGetChaptersToDisplay: (guide_id) =>
      dispatch(getChaptersToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(SectionEdit);
