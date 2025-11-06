import { Component } from "react";
import { StyleSheet, View, TouchableOpacity, SectionList } from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import GlobalStyles from "../CommonMobile/GlobalStyles";

class SectionsDialog extends Component {
  constructor(props) {
    super(props);
    let chapterSections = [];
    if (window.guide_obj != null)
      chapterSections = window.guide_obj.getChaptersSectionsToDisplay();
    this.state = {
      chapterSections: chapterSections,
      searchText: "",

      AlertModalShow: false,
      AlertModalTitle: "",
      AlertModalMessage: "",
      AlertModalButtons: [],
      ImageDialogShow: false,

      PromptModalShow: false,
      PromptModalTitle: "Enter Value",
      PromptModalMessage: "",
      PromptModalButtons: [],
      PromptModalInputs: [],

      HTMLEditorModalShow: false,
      HTMLEditorModalContent: "",
    };
  }

  MyAlert = (title, message, buttons) => {
    this.setState({
      AlertModalTitle: title,
      AlertModalMessage: message,
      AlertModalButtons: buttons,
      AlertModalShow: true,
    });
  };

  chapterClicked = (chapter) => {
    //console.log("sectionHeaderClicked", chapter.Title);
  };

  sectionClicked = (section) => {
    //console.log("sectionClicked", section.Title);
    if (this.props.mode === "select") {
      this.props.callback(section);
      this.props.onHide();
    }
  };

  handleSearchChanged = (event, text) => {
    let chapterSections = window.guide_obj.getChaptersSectionsToDisplay();
    let temp_list = [];
    const _searchText = event == null ? text : event.target.value.toUpperCase();
    chapterSections.forEach((chapter) => {
      if (chapter.Title.toUpperCase().includes(_searchText)) {
        temp_list.push(chapter);
        return;
      }
      let _chapter = JSON.parse(JSON.stringify(chapter));
      _chapter.data = [];
      chapter.data.forEach((section) => {
        if (section.Title.toUpperCase().includes(_searchText)) {
          _chapter.data.push(section);
        }
      });
      if (_chapter.data.length !== 0) temp_list.push(_chapter);
    });
    this.setState({
      chapterSections: temp_list,
      searchText: event == null ? text : event.target.value,
    });
  };

  deleteChapter = (chapter) => {
    this.MyAlert("Confirmation", "Confirm Delete Chapter?", [
      { Title: "OK", Method: () => this._deleteChapter(chapter) },
      { Title: "CANCEL", Method: null },
    ]);
  };

  _deleteChapter = (chapter) => {
    window.guide_obj.deleteChapter(chapter.ID);
    this.handleSearchChanged(null, this.state.searchText);
    this.props.update_display();
  };

  _chapter = null;
  addModifyChapter = (add, chapter) => {
    this._chapter = chapter;
    this.setState({
      PromptModalShow: true,
      PromptModalTitle: "Chapter",
      PromptModalMessage: add ? "Enter Chapter Name" : "Edit Chapter Name",
      PromptModalButtons: [
        {
          Title: "OK",
          Method: add ? this.AddChapterCallback : this.ModifyChapterCallback,
        },
        { Title: "CANCEL", Method: null },
      ],
      PromptModalInputs: [
        { name: "Group Name", value: add ? "" : chapter.Title },
      ],
    });
  };

  ModifyChapterCallback = (inputs) => {
    window.guide_obj.modifyChapter(this._chapter, inputs[0].value);
    this.handleSearchChanged(null, this.state.searchText);
    this.props.update_display();
  };

  AddChapterCallback = (inputs) => {
    window.guide_obj.addChapter(inputs[0].value);
    this.handleSearchChanged(null, this.state.searchText);
    this.props.update_display();
  };

  deleteSection = (chapter, section) => {
    this.MyAlert("Confirmation", "Confirm Delete Section?", [
      { Title: "OK", Method: () => this._deleteSection(chapter, section) },
      { Title: "CANCEL", Method: null },
    ]);
  };

  _deleteSection = (chapter, section) => {
    window.guide_obj.deleteSection(chapter.ID, section);
    this.handleSearchChanged(null, this.state.searchText);
    this.props.update_display();
  };

  _section = null;
  addModifySection = (add, chapter, section) => {
    this._section = section;
    this._chapter = chapter;
    this.setState({
      PromptModalShow: true,
      PromptModalTitle: "Section",
      PromptModalMessage: add ? "Enter Section Name" : "Edit Section Name",
      PromptModalButtons: [
        {
          Title: "OK",
          Method: add ? this.AddSectionCallback : this.ModifySectionCallback,
        },
        { Title: "CANCEL", Method: null },
      ],
      PromptModalInputs: [
        { name: "Section Name", value: add ? "" : section.Title },
      ],
    });
  };

  ModifySectionCallback = (inputs) => {
    let new_section = JSON.parse(JSON.stringify(this._section));
    new_section.Title = inputs[0].value;
    window.guide_obj.modifySection(
      this._chapter.ID,
      this._section,
      new_section
    );
    this.handleSearchChanged(null, this.state.searchText);
    this.props.update_display();
  };

  AddSectionCallback = (inputs) => {
    let new_section = new Section(window.guide_obj.chapters, inputs[0].value);
    new_section.Title = inputs[0].value;
    new_section.html = "";
    window.guide_obj.addSection(this._chapter.ID, new_section);
    this.handleSearchChanged(null, this.state.searchText);
    this.props.update_display();
  };

  editSection = (chapter, section) => {
    //console.log("editSection", chapter, section);
    this._section = section;
    this._chapter = chapter;
    let html = section.html;
    if (typeof html == "undefined") html = "";
    this.setState({ HTMLEditorModalContent: html, HTMLEditorModalShow: true });
  };

  editSectionCallback = (html) => {
    let new_section = JSON.parse(JSON.stringify(this._section));
    new_section.html = html;
    window.guide_obj.modifySection(
      this._chapter.ID,
      this._section,
      new_section
    );
  };

  render() {
    let selectionList = this.props.route?.params?.selectionList;
    let chapterSections = this.props.ChaptersSectionsToDisplay;
    //console.log(chapterSections);
    if (chapterSections.length == 0) return null;
    for (let i = 0; i < chapterSections.length; i++)
      //console.log("selectionList", selectionList);
      return (
        <View style={GlobalStyles.container}>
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
export default connect(mapStateToProps, mapDispatchToProps)(SectionsDialog);
