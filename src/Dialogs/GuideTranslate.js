import React, { Component } from "react";
import { Platform, StyleSheet, FlatList, View, Alert, TouchableOpacity, ActivityIndicator } from "react-native";
import { Container, Header, Content, ListItem, CheckBox, Text, Body } from "native-base";
import DraggableFlatList from "react-native-draggable-flatlist";
import NavigationService from "../Navigation/NavigationService";
import { connect } from "react-redux";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
// import {
//   toggleEditMode
// } from "../store/actions/checkList";
import TouchableIcon from "../components/TouchableIcon";
import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";
import RadioForm, { RadioButton, RadioButtonInput, RadioButtonLabel } from "react-native-simple-radio-button";
import DataBase from "../dataBase/liquidGuides";
import { setUserInfo } from "../Store/Actions/Actions";
import Common, { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import InputField from "../components/InputField";
import CheckItem from "../components/CheckItem";
import { languages, googleLanguages } from "../Data/Languages";
import GoogleTranslate from "../Models/GoogleTranslate";
import A_Button from "../components/A_Button";
import { updateDocHTML } from "../Store/Actions/Actions";

class GuideTranslate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visiblePrompt: false,
      Users: this.props.users,
      uidText: "",
      selectedLanguage: "English",
      selectedLanguageId: "en",
      event_info: true,
      event_subject: false,
      place_info: true,
      home_screen: true,
      sections: true,
      place_name: false,
      activityIndicator: false,

      PromptModalShow: false,
      PromptModalTitle: "Enter Value",
      PromptModalMessage: "",
      PromptModalButtons: [],
      PromptModalInputs: [],

      AlertModalShow: false,
      AlertModalTitle: "",
      AlertModalMessage: "",
      AlertModalButtons: [],

      MultiselectItems: [],
      MultiselectSelectedItems: [],
      MultiselectMode: "uni",
      MultiselectCallback: null,
      MultiselectTitle: "Select",
      MultiselectSearchText: "",
      ShowMultiselect: false,
    };
  }

  componentDidMount() {}

  MyAlert = (title, message, buttons) => {
    this.setState({
      AlertModalTitle: title,
      AlertModalMessage: message,
      AlertModalButtons: buttons,
      AlertModalShow: true,
    });
  };

  uidChanged = (event) => {
    this.setState({ uidText: event.target.value });
  };

  selectLanguage = () => {
    let _languages = [];
    const languages_sorted = googleLanguages.sort((a, b) => (a.language > b.language ? 1 : -1));
    let id = 1;
    languages_sorted.forEach((language) =>
      _languages.push({
        label: language.language,
        name: language.language,
        value: language.id,
        id: (id++).toString(),
      })
    );
    this.MultiSelect(_languages, [], "uni", this.selectedLanguage, "Select Language");
  };

  selectedLanguage = (languages) => {
    let language = "English";
    let language_id = "en";
    if (languages.length > 0) {
      language = languages[0].label;
      language_id = languages[0].value;
    }
    this.setState({ selectedLanguage: language, selectedLanguageId: language_id });
  };

  translate = () => {
    console.log("translate start", this.state.event_info, this.state.selectedLanguageId);
    this.setState({ activityIndicator: true });
    if (this.state.event_info) {
      for (let i = 0; i < this.props.Guide.schedule.events.length; i++) {
        let event = this.props.Guide.schedule.events[i];
        if (typeof event.Body === "undefined" || event.Body === null || event.Body === "") continue;
        console.log("translate:", event.Body, this.state.selectedLanguageId);
        GoogleTranslate.translate(
          event.Body,
          this.state.selectedLanguageId,
          this.translateCallback,
          event,
          "event_info",
          false
        );
      }
    }
    if (this.state.event_subject) {
      for (let i = 0; i < this.props.Guide.schedule.events.length; i++) {
        let event = this.props.Guide.schedule.events[i];
        if (typeof event.Subject === "undefined" || event.Subject === null || event.Subject === "") continue;
        console.log("translate event_subject:", event.Subject, this.state.selectedLanguageId);
        GoogleTranslate.translate(
          event.Subject,
          this.state.selectedLanguageId,
          this.translateCallback,
          event,
          "event_subject",
          false
        );
      }
    }
    if (this.state.places) {
      for (let i = 0; i < this.props.Guide.places.placesList.length; i++) {
        const place = this.props.Guide.places.placesList[i];
        if (typeof place.Info === "undefined" || place.Info === null || place.Info === "") continue;
        GoogleTranslate.translate(
          place.Info,
          this.state.selectedLanguageId,
          this.translateCallback,
          place,
          "place_info",
          false
        );
      }
    }
    if (this.state.place_name) {
      for (let i = 0; i < this.props.Guide.places.placesList.length; i++) {
        const place = this.props.Guide.places.placesList[i];
        if (typeof place.Name === "undefined" || place.Name === null || place.Name === "") continue;
        GoogleTranslate.translate(
          place.Name,
          this.state.selectedLanguageId,
          this.translateCallback,
          place,
          "place_name",
          false
        );
      }
    }
    if (this.state.sections) {
      for (let i = 0; i < this.props.Guide.chapters.length; i++) {
        const section = this.props.Guide.chapters[i];
        if (typeof section.html === "undefined" || section.html === null || section.html === "") continue;
        GoogleTranslate.translate(
          section.html,
          this.state.selectedLanguageId,
          this.translateCallback,
          section,
          "section",
          false
        );
      }
    }
    if (this.state.home_screen) {
      if (
        typeof this.props.Guide.document !== "undefined" &&
        this.props.Guide.document !== null &&
        this.props.Guide.document !== ""
      )
        GoogleTranslate.translate(
          this.props.Guide.document,
          this.state.selectedLanguageId,
          this.translateCallback,
          null,
          "home_screen",
          true
        );
    }
    setTimeout(() => this.finish(), 7000);
  };
  translateCallback = (result, obj, type, last) => {
    try {
      if (typeof result.data.translations === "undefined") return;
      console.log("translateCallback:", result.data.translations[0].translatedText);
      if (type === "event_info") obj.Body = result.data.translations[0].translatedText;
      if (type === "event_subject") obj.Subject = result.data.translations[0].translatedText;
      if (type === "place_info") obj.Info = result.data.translations[0].translatedText;
      if (type === "place_name") obj.Name = result.data.translations[0].translatedText;
      if (type === "section") obj.html = result.data.translations[0].translatedText;
      if (type === "home_screen") {
        this.props.Guide.document = result.data.translations[0].translatedText;
        this.props.onUpdateDocHTML();
      }
    } catch (e) {
      console.log("translateCallback: Error in translation");
    }
  };

  finish = () => {
    let guide_attributes = JSON.parse(JSON.stringify(this.props.Guide.attributes));
    guide_attributes.language = this.state.selectedLanguage;
    this.props.Guide.attributes.modifyGuideAttributes(guide_attributes);
    this.setState({ activityIndicator: false });
    //this.props.update_ui();
    this.props.navigation.goBack();
  };

  eventInfoCheck = () => {
    this.setState({ event_info: !this.state.event_info });
  };

  eventSubjectCheck = () => {
    this.setState({ event_subject: !this.state.event_subject });
  };

  placeInfoCheck = () => {
    this.setState({ place_info: !this.state.place_info });
  };

  placeNameCheck = () => {
    this.setState({ place_name: !this.state.place_name });
  };

  homeScreenCheck = () => {
    this.setState({ home_screen: !this.state.home_screen });
  };

  sectionsCheck = () => {
    this.setState({ sections: !this.state.sections });
  };

  selectLanguage = () => {
    let _languages = [];
    const languages_sorted = googleLanguages.sort((a, b) => (a.language > b.language ? 1 : -1));
    let id = 1;
    languages_sorted.forEach((language) =>
      _languages.push({
        label: language.language,
        name: language.language,
        value: language.id,
        id: (id++).toString(),
      })
    );
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _languages,
      selectedItems: this.state.selectedLanguage,
      callBack: this.selectLanguageCallback,
      edit_type: "category",
      title: "Language",
      selectText: "Select Language",
      mode: "uni",
    });
  };

  selectLanguageCallback = (languages) => {
    let language = "English";
    let language_id = "en";
    if (languages.length > 0) {
      language = languages[0].label;
      language_id = languages[0].value;
    }
    this.setState({ selectedLanguage: language, selectedLanguageId: language_id });
  };

  MultiSelect = (Items, SelectedItems, Mode, Callback, Title) => {
    //console.log("MultiSelect");
    this.setState({
      MultiselectItems: Items,
      MultiselectSelectedItems: SelectedItems,
      MultiselectMode: Mode,
      MultiselectCallback: Callback,
      MultiselectTitle: Title,
      MultiselectSearchText: "",
      ShowMultiselect: true,
    });
  };

  render() {
    return (
      <View style={GlobalStyles.container}>
        <View paddingTop={20} paddingLeft={10}>
          {this.state.activityIndicator == true ? (
            <View backgroundColor={COLORS.WHITE}>
              <ActivityIndicator
                animating={this.state.activityIndicator}
                size="large"
                color="#0000ff"
                backgroundColor={COLORS.WHITE}
              />
            </View>
          ) : null}
          <CheckItem text="Event Info" type="check" value={this.state.event_info} onPress={this.eventInfoCheck} />
          <CheckItem
            text="Event Subject"
            type="check"
            value={this.state.event_subject}
            onPress={this.eventSubjectCheck}
          />
          <CheckItem text="Places Info" type="check" value={this.state.place_info} onPress={this.placeInfoCheck} />
          <CheckItem text="Place Name" type="check" value={this.state.place_name} onPress={this.placeNameCheck} />
          <CheckItem text="Home Screen" type="check" value={this.state.home_screen} onPress={this.homeScreenCheck} />
          <CheckItem text="Sections" type="check" value={this.state.sections} onPress={this.sectionsCheck} />

          <View flexDirection="row" alignItems="center">
            <View minWidth={150}>
              <A_Button method={this.selectLanguage} text="Language"></A_Button>
            </View>
            <View>
              <Text>{this.state.selectedLanguage}</Text>
            </View>
          </View>

          <View flexDirection="row" alignItems="center">
            <View minWidth={150}>
              <A_Button method={this.translate} text="Translate"></A_Button>
            </View>
          </View>
        </View>
      </View>
    );
  }
}

function mapStateToProps(state) {
  return {
    DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    Authorization: state.theGuideReducer.Authorization,
    FilterVisited: state.theGuideReducer.FilterVisited,
    FilterNotVisited: state.theGuideReducer.FilterNotVisited,
    FilterMustSee: state.theGuideReducer.FilterMustSee,
    FilterFavorites: state.theGuideReducer.FilterFavorites,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onShowPlaceInMap: (place) => dispatch(showPlaceInMap(place)),
    ontogglePlaceAsFavorite: (place) => dispatch(togglePlaceAsFavorite(place)),
    ontogglePlaceAsVisited: (place) => dispatch(togglePlaceAsVisited(place)),
    onSetSortBy: (sortby) => dispatch(setSortBy(sortby)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onDeletePlace: (guide_id) => dispatch(deletePlace(guide_id)),
    onToggleFavoritesFilter: (show) => dispatch(toggleFavoritesFilter(show)),
    onToggleVisitedFilter: (show) => dispatch(toggleVisitedFilter(show)),
    onToggleNotVisitedFilter: (show) => dispatch(toggleNotVisitedFilter(show)),
    onToggleMustSeeFilter: (show) => dispatch(toggleMustSeeFilter(show)),
    onSetCurrentLocation: (location) => dispatch(setCurrentLocation(location)),
    onClearAllFilters: () => dispatch(clearAllFilters()),
    ongetChoosePlacesList: () => dispatch(getChoosePlacesList()),
    ongetChooseDatesList: () => dispatch(getChooseDatesList()),
    onSetPlacesFilter: (places) => dispatch(setPlacesFilter(places)),
    //onGetDatesToDisplay: (dates) => dispatch(getDatesToDisplay(dates)),
    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
    onGetScheduleToDisplay: (guide_id) => dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) => dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onUpdateDocHTML: () => dispatch(updateDocHTML()),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(GuideTranslate);
