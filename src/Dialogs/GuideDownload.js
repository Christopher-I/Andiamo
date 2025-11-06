import { Component } from "react";
import {
  Image,
  ActivityIndicator,
  StyleSheet,
  FlatList,
  View,
  Alert,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import { Ionicons, FontAwesome, MaterialIcons } from "@expo/vector-icons";
import Guide from "../Models/Guide";
import {
  getPlacesToDisplay,
  getScheduleToDisplay,
  getDocumentToDisplay,
  getMapToDisplay,
  getGroupsToDisplay,
  getCategoriesToDisplay,
  deleteGuide,
  setActivityIndicator,
  downloadGuideFb,
  setGuideinfoId,
  updateDocHTML,
  modifyGuideAttributes,
  setOwnerInfo,
  setCreatorInfo,
  setGuideSortOption,
  setUserInfo,
  setGuideStack,
} from "../Store/Actions/Actions";
import Common, { COLORS } from "../Common/Common";
import DataBase from "../dataBase/liquidGuides";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { DateTime } from "luxon";

class GuideDownload extends Component {
  constructor(props) {
    super(props);
    let mode = this.props.route?.params?.mode || "download";
    let modify_only = this.props.route?.params?.modify_only || false;
    const AccessRights = [
      "Featured",
      "Mine",
      "I shared to a few: Read",
      "I shared to a few: Copy",
      "I shared to a few: Modify",
      "I shared to community: Read",
      "I shared to community: Copy",
      "I shared to community: Modify",
      "Shared to me: Read",
      "Shared to me: Copy",
      "Shared to me: Modify",
      "Shared by community: Read",
      "Shared by community: Copy",
      "Shared by community: Modify",
    ];
    let initialAccessRights = [];
    AccessRights.forEach((access) => {
      initialAccessRights.push({
        label: access,
        name: access,
        value: access,
      });
    });
    this.state = {
      visiblePrompt: false,
      category: "",
      add: true,
      defaultCategory: "",
      guides: [],
      guides_unfiltered: [],
      activityIndicator: false,
      Countries: [],
      Cities: [],
      AccessRights: [],
      Country: "All",
      City: "All",
      Access: "All",
      Origin: "All",
      //Origins: [],
      AccessTypes: [],
      SelectedAccess: initialAccessRights,
      mode: mode,
      Language: "All",
      searchText: "",
      modify_only: modify_only,
      AllLanguages: [],
    };
    //console.log(`CategoriesScreen, manufacturer: ${this.props.manufacturer}, model: ${this.props.model}`);
  }

  _Country = "All";
  _City = "All";
  //_Access = "Featured";
  _AccessRights = ["All"];
  //07/26
  //_Language = [];
  _Language = "All";

  AccessChosen = () => {
    if (this.state.SelectedAccess.length == this.state.AccessRights.length)
      return false;
    return true;
    // if (this.state.SelectedAccess.length > 1) return true;
    // if (this.state.SelectedAccess.findIndex((x) => x.label == "All") == -1) return true;
    // return false;
  };

  LanguageChosen = () => {
    if (this.state.Language.length != this.state.AllLanguages.length)
      return false;
    return true;
    // if (this.state.Language != "All") return true;
    // return false;
  };

  CountryChosen = () => {
    if (this.state.Country != "All") return true;
    return false;
  };

  CityChosen = () => {
    if (this.state.City != "All") return true;
    return false;
  };

  componentDidMount() {
    // let Origins = [];
    // ["All", "I Own", "I Shared", "Shared to me", "Community", "Featured"].forEach((access) => {
    //   Origins.push({
    //     label: access,
    //     name: access,
    //     value: access,
    //   });
    // });
    let accessRights = [];

    [
      "Featured",
      "Mine",
      "I shared to a few: Read",
      "I shared to a few: Copy",
      "I shared to a few: Modify",
      "I shared to community: Read",
      "I shared to community: Copy",
      "I shared to community: Modify",
      "Shared to me: Read",
      "Shared to me: Copy",
      "Shared to me: Modify",
      "Shared by community: Read",
      "Shared by community: Copy",
      "Shared by community: Modify",
    ].forEach((access) => {
      accessRights.push({
        label: access,
        name: access,
        value: access,
      });
    });
    this.setState({ activityIndicator: true, AccessRights: accessRights });
    //console.log("this.props.user_info", this.props.user_info);
    DataBase.getAllGuideInfo(
      this.props.user_info.uid,
      this.readAllGuideInfoReturn,
      false
    );
  }

  readAllGuideInfoReturn = (res) => {
    //console.log("readAllGuideInfoReturn", res);
    if (res.pass == false) return;
    let _guides = this.props.Guide.classifyAuthorization(
      res.res,
      this.props.user_info.uid
    );
    //console.log("_guides", _guides);guideInfos.forEach((guide_info) => {
    this.setState({ activityIndicator: false, guides_unfiltered: _guides });
    if (res.pass == true) {
      this.processGuideInfo(_guides);
    }
  };

  processGuideInfo = (guideInfos, searchText) => {
    let guides = [];
    //console.log("processGuideInfo", guideInfos);
    if (searchText == null) searchText = this.state.searchText;
    const searchTextCap = searchText.toUpperCase();
    guideInfos.forEach((guide_info) => {
      //console.log("guide_info.data.categories", guide_info.data.categories);
      //console.log("guide_info.data.language, this._Language", guide_info.data.language, this._Language);
      //console.log("guide_info.data.countries, this._Country", guide_info.data.countries, this._Country);
      if (!Array.isArray(guide_info.data.countries))
        guide_info.data.countries = [];
      if (!Array.isArray(guide_info.data.cities)) guide_info.data.cities = [];
      if (this.state.modify_only == true) {
        let found = false;
        for (let i = 0; i < guide_info.data.categories.length; i++) {
          if (
            guide_info.data.categories[i].includes("Modify") ||
            guide_info.data.categories[i].includes("Mine")
          ) {
            found = true;
            break;
          }
        }
        if (found == false) return;
      }
      if (searchTextCap != "") {
        if (
          !(
            guide_info.data.guide_name.toUpperCase().includes(searchTextCap) ||
            guide_info.data.description.toUpperCase().includes(searchTextCap) ||
            guide_info.data.owner_name.toUpperCase().includes(searchTextCap) ||
            guide_info.data.guide_id.toUpperCase().includes(searchTextCap) ||
            guide_info.data.user_id.toUpperCase().includes(searchTextCap)
          )
        )
          return;
      }
      //07/26/
      //if (this._Language.length != 0) if (!this._Language.includes(guide_info.data.language)) return;
      if (guide_info.data.language != this._Language && this._Language != "All")
        return;
      if (
        !guide_info.data.countries.includes(this._Country) &&
        this._Country != "All"
      )
        return;
      if (!guide_info.data.cities.includes(this._City) && this._City != "All")
        return;
      if (
        !guide_info.data.categories.some(
          (r) => this._AccessRights.indexOf(r) >= 0
        ) &&
        !this._AccessRights.includes("All")
      )
        return;
      guides.push(guide_info);
    });

    //("this._sort_option", this._sort_option);
    if (this._sort_option == "Name")
      guides = guides.sort((a, b) =>
        a.data.guide_name.toUpperCase() > b.data.guide_name.toUpperCase()
          ? 1
          : -1
      );
    else if (this._sort_option == "Rating")
      guides = guides.sort((a, b) => (a.data.rating < b.data.rating ? 1 : -1));
    else if (this._sort_option == "Times Reviewed")
      guides = guides.sort((a, b) =>
        a.data.num_ratings < b.data.num_ratings ? 1 : -1
      );
    else if (this._sort_option == "Times Read")
      guides = guides.sort((a, b) =>
        a.data.times_read < b.data.times_read ? 1 : -1
      );
    else if (this._sort_option == "Times Copied")
      guides = guides.sort((a, b) =>
        a.data.times_copied < b.data.times_copied ? 1 : -1
      );
    else if (this._sort_option == "Modified date")
      guides = guides.sort((a, b) => (a.data.mod < b.data.mod ? 1 : -1));
    else if (this._sort_option == "Created date")
      guides = guides.sort((a, b) =>
        a.data.created < b.data.created ? 1 : -1
      );
    let _countries = [];
    let _cities = [];
    let _languages = [];
    guides.forEach((guide_info) => {
      //console.log("guide_info.data.language", guide_info.data.language);
      if (typeof guide_info.data.language != "undefined")
        if (!_languages.includes(guide_info.data.language))
          _languages.push(guide_info.data.language);
      if (typeof guide_info.data.countries != "undefined")
        _countries = _countries.concat(guide_info.data.countries);
      if (typeof guide_info.data.cities != "undefined")
        _cities = _cities.concat(guide_info.data.cities);
    });
    _languages = _languages.sort();
    var languages_set = new Set(_languages);
    _languages = [...languages_set].sort();
    //07/26
    _languages.unshift("All");
    //console.log("_languages", _languages);
    let languages = [];
    _languages.forEach((language) => {
      languages.push({
        label: language,
        name: language,
        value: language,
      });
    });
    var countries_set = new Set(_countries);
    _countries = [...countries_set].sort();
    _countries.unshift("All");
    let countries = [];
    _countries.forEach((country) => {
      countries.push({
        label: country,
        name: country,
        value: country,
      });
    });
    var cities_set = new Set(_cities);
    _cities = [...cities_set].sort();
    _cities.unshift("All");

    let cities = [];
    _cities.forEach((city) => {
      cities.push({
        label: city,
        name: city,
        value: city,
      });
    });

    //console.log("processGuideInfo", guides);
    this.setState({
      guides: guides,
      Languages: languages,
      AllLanguages: languages,
      Countries: countries,
      Cities: cities,
    });
  };

  onChangeText = (searchText) => {
    this.setState({ searchText: searchText });
    this.processGuideInfo(this.state.guides_unfiltered, searchText);
  };

  cancelTextSearch = () => {
    this.setState({ searchText: "" });
    this.processGuideInfo(this.state.guides_unfiltered, "");
  };

  _attributes = null;
  _guide_id = null;

  selectGuide = (item) => {
    //console.log("selectGuide", item);
    if (item == null) {
      //console.log("item == null");
      this.props.navigation.goBack();
      return;
    }
    if (this.state.mode == "link") {
      //console.log("item.id", item.id);
      let callback = this.props.route?.params?.callback;
      //console.log("callback", callback);
      if (callback != null)
        callback({
          guide_info_id: item.id,
          guide_id: item.data.guide_id,
          guide_name: item.guide_name,
        });
      this.props.navigation.goBack();
      return;
    }
    this._attributes = item.data;
    this._guide_id = item.id;
    this.props.onSetGuideinfoId(item.id);
    //DataBase.readGuideData(item.data.guide_id, this.readGuideDataReturn);
    this.setState({ activityIndicator: true });
    DataBase.readGuideTransaction(
      item.id,
      this.readGuideDataReturn,
      this.props.user_info.uid
    );
  };

  // readGuideDataReturnOLD = (res) => {
  //   this.props.onsetActivityIndicator(false);
  //   if (res.pass == true) {
  //     let GuideObj = new Guide(this.state.new_guide_id);
  //     const guide_json = res.res.data;
  //     var guide_obj = JSON.parse(guide_json);
  //     const decoded = GuideObj.decodeGuideFb(guide_obj, this._attributes);
  //     if (decoded == true) {
  //       GuideObj.schedule.getPlaces_InSchedule();
  //       //selectedAccess("guide_obj.attributes", guide_obj.attributes);
  //       //selectedAccess("res.guide_id", res.guide_id);
  //       //selectedAccess("this._attributes", this._attributes);
  //       this.props.onDownloadGuideFb(res.guide_id, guide_json, GuideObj, this._attributes);
  //     } else {
  //console.log("decode failed");
  //     }
  //   } else {
  //     // //console.log(res.res);
  //     this.props.navigation.goBack();
  //   }
  //   const callback = this.props.navigation.props("callback", null);
  //   if (callback != null) callback();
  //   this.props.navigation.goBack();
  // };

  readGuideDataReturn = (res) => {
    //console.log("readGuideDataReturn", res.guide_id);
    //this.props.onsetActivityIndicator(false);
    if (res.pass == true) {
      let GuideObj = new Guide(this.state.new_guide_id);
      const guide_json = res.res.data;
      var guide_obj = JSON.parse(guide_json);
      //console.log("FB guide size is:", guide_json.length);
      //console.log(
      //   "guide_name, guide_id, guide_name, user_id:",
      //   this._attributes.guide_name,
      //   this._attributes.guide_id,
      //   this._attributes.user_id
      // );
      //console.log("readGuideDataReturn2");
      const decoded = GuideObj.decodeGuideFb(guide_obj, this._attributes);
      if (decoded == true) {
        GuideObj.schedule.getPlaces_InSchedule();
        this.props.onDownloadGuideFb(
          res.guide_id,
          GuideObj.attributes,
          GuideObj,
          this._attributes
        );
        let html = "";
        this.props.onModifyGuideAttributes(this._attributes);
        this.props.onUpdateDocHTML();
        this.props.onSetOwnerInfo(res.owner_info);
        this.props.onSetCreatorInfo(res.creator_info);
        let temp = this.props.GuideStack;
        temp.push(res.guide_info_id);
        this.props.onSetGuideStack(temp);
        //remember last guide read
        this.recordLastGuideRead(this._guide_id);
        // let user_info = JSON.parse(JSON.stringify(this.props.user_info));
        // user_info.last_guide_id = this._guide_id;
        // user_info.last_guide_time = DateTime.now().toISO({ zone: "utc" });
        // this.props.onSetUserInfo(user_info);
        // console.log("readGuideDataReturn", user_info);
        // DataBase.updateUser(user_info, this.props.user_info.uid, this.updateUserCallback);
        ///////
        this.setState({ activityIndicator: false });
      } else {
        this.setState({ activityIndicator: false });
        //console.log("decode failed");
      }
    } else {
      this.setState({ activityIndicator: false });
      // //console.log(res.res);
    }
    const callback = this.props.route?.params?.callback;
    if (callback != null) callback(this._guide_id);
    this.setState({ activityIndicator: false });
    this.props.navigation.replace("MainScreen");
    this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
    if (
      this.props.GuideSettings.itinerary.directions === false &&
      this.props.GuideSettings.itinerary.info === false &&
      this.props.GuideSettings.itinerary.photo === true &&
      this.props.GuideSettings.itinerary.place_menu === false
    ) {
      setTimeout(() => {
        this.props.onUpdateDocHTML();
      }, 500);
    }
    //else this.props.navigation.goBack();
  };

  recordLastGuideRead = (guide_info_id) => {
    let user_info = JSON.parse(JSON.stringify(this.props.user_info));
    user_info.last_guide_id = guide_info_id;
    user_info.last_guide_time = DateTime.now().toISO({ zone: "utc" });
    this.props.onSetUserInfo(user_info);
    DataBase.updateUser(
      user_info,
      this.props.user_info.uid,
      this.updateUserCallback
    );
  };

  updateUserCallback = (res) => {
    console.log("updateUserCallback", res.pass);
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

  deleteGuide = (item) => {
    //console.log(item.id, this.props.guide_info_id);
    if (item.id === this.props.guide_info_id) {
      alert(`Cannot delete guide that you are viewing`);
      return;
    }
    Alert.alert(
      "Confirmation",
      "Confirm Delete guide from cloud?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this.onDeleteOnlineGuide(item) },
      ],
      { cancelable: false }
    );
  };

  _deleteGuideID = "";
  onDeleteOnlineGuide = (item) => {
    //selectedAccess("onDeleteOnlineGuide", item);
    this._deleteGuideID = item.data.guide_id;
    DataBase.deleteGuideInfo(item.id, this.deleteGuideInfoCallback);
  };

  deleteGuideInfoCallback = (res) => {
    if (res.pass == true) {
      DataBase.deleteGuideData(
        this._deleteGuideID,
        this.deleteGuideDataCallback
      );
    }
  };

  deleteGuideDataCallback = () => {
    this._deleteGuideID = null;
    DataBase.getAllGuideInfo(
      this.props.user_info.uid,
      this.readAllGuideInfoReturn
    );
  };

  guideDetails = (item) => {
    this.props.navigation.navigate("GuideEdit", {
      mode: "VIEW",
      guideAttributes: item.data,
      guide_info_id: item.id,
    });
    // this.props.navigation.navigate("GuideEdit", { guideAttributes: item.data, guide_info_id: item.id });
  };

  showReviews = (item) => {
    //console.log("showReviews", item.id);
    if (item.data.num_ratings == 0) return;
    this.props.navigation.navigate("ReviewsDialog", { guide_info_id: item.id });
  };

  showCountries = (item) => {
    const guideAttributes = item.data;
    let countries = "";
    if (typeof guideAttributes["countries"] != "undefined")
      countries = guideAttributes["countries"].join(", ");
    return countries;
  };

  showCities = (item) => {
    const guideAttributes = item.data;
    let cities = "";
    if (typeof guideAttributes["cities"] != "undefined")
      cities = guideAttributes["cities"].join(", ");
    return cities;
  };
  selectLanguage = () => {
    //console.log("this.state.Languages", this.state.Languages);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.state.Languages,
      //07/26
      //selectedItems: this._Language,
      selectedItems: [this._Language],
      callBack: this.selectedLanguage,
      mode: "uni",
      title: "Language",
      selectText: "Select Language",
    });
  };

  selectedLanguage = (language) => {
    //7/26let languages = [];
    // language.foreach((lang) => {
    //   languages.push(lang.label);
    // });
    // this.setState({ Language: languages });
    // this._Language = languages;

    if (language.length < 1) {
      this.setState({ Language: "All" });
      this._Language = "All";
    } else {
      this.setState({ Language: language[0].label });
      this._Language = language[0].label;
    }
    //console.log("selectedLanguage", this._Language);

    this.processGuideInfo(this.state.guides_unfiltered);
  };

  selectCountry = () => {
    //console.log("this.state.Countries", this.state.Countries);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.state.Countries,
      selectedItems: [this._Country],
      callBack: this.selectedCountry,
      mode: "uni",
      title: "Country",
      selectText: "Select Country",
    });
  };

  selectedCountry = (country) => {
    if (country.length < 1) {
      this.setState({ Country: "All" });
      this._Country = "All";
    } else {
      this.setState({ Country: country[0].label });
      this._Country = country[0].label;
    }
    //console.log("selectedCountry", this._Country);
    this.processGuideInfo(this.state.guides_unfiltered);
  };

  selectCity = () => {
    //console.log("this.state.Cities", this.state.Cities);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.state.Cities,
      selectedItems: [this._City],
      callBack: this.selectedCity,
      mode: "uni",
      title: "City or Place",
      selectText: "Select City or Place",
    });
  };

  selectedCity = (city) => {
    if (city.length < 1) {
      this.setState({ City: "All" });
      this._City = "All";
    } else {
      this.setState({ City: city[0].label });
      this._City = city[0].label;
    }
    this.processGuideInfo(this.state.guides_unfiltered);
  };

  _sort_option = this.props.GuideSortOption;
  sortBy = () => {
    //console.log("this.state.Cities", this.state.Cities);
    const sort_options = [
      "Name",
      "Rating",
      "Times Reviewed",
      "Times Read",
      //"Times Copied",
      "Modified date",
      "Created date",
    ];
    let sort_options_list = [];
    sort_options.forEach((option) => {
      sort_options_list.push({
        label: option,
        value: option,
      });
    });
    const _selectedItems = [
      { label: this._sort_option, value: this._sort_option },
    ];
    //console.log("_selectedItems", _selectedItems);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: sort_options_list,
      selectedItems: _selectedItems,
      callBack: this.selectedSortOption,
      mode: "uni",
      title: "Sort Option",
      selectText: "Select Sort Option",
    });
  };

  selectedSortOption = (sort_option) => {
    //console.log("sort_option", sort_option);
    if (sort_option.length > 0) this._sort_option = sort_option[0].label;
    this.props.onSetGuideSortOption(this._sort_option);
    this.processGuideInfo(this.state.guides_unfiltered);
  };

  selectAccessRights = () => {
    //console.log("selectAccessRights", this.state.AccessRights);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.state.AccessRights,
      selectedItems: this.state.SelectedAccess,
      callBack: this.selectedAccess,
      mode: "multi",
      title: "Access Rights",
      selectText: "Select Access Rights",
    });
  };

  selectedAccess = (access) => {
    //console.log("selectedAccess", access);
    let _access = [];
    this._AccessRights = [];
    access.forEach((ac) => {
      _access.push(ac.label);
      this._AccessRights.push(ac.label);
    });
    //if (_access.includes("All")) _access = ["All"];
    //const Access = access.length == 1 ? access[0].label : "Multiple";
    this.setState({ SelectedAccess: _access });
    //this._AccessRights = _access;
    this.processGuideInfo(this.state.guides_unfiltered);
  };

  // selectOrigins = () => {
  //   //selectedAccess("selectOrigins");
  //   this.props.navigation.navigate("MultiSelectDialog", {
  //     selectionList: this.state.Origins,
  //     selectedItems: [this.state.Origin],
  //     callBack: this.selectedOrigin,
  //     mode: "uni",
  //   });
  // };

  // selectedOrigin = (origin) => {
  //   this.setState({ Origin: origin[0].label });
  //   global.Origins = origin[0].label;
  // };

  FlatListItemSeparator = () => {
    return (
      <View
        style={{
          height: 5,
          width: "100%",
          backgroundColor: COLORS.VERY_LIGHT_GRAY,
        }}
      />
    );
  };

  render() {
    //console.log(this.state.guides);
    return (
      // </View>
      <View style={GlobalStyles.container}>
        <View style={GlobalStyles.headerBar}>
          {this.state.modify_only != true ? (
            <TouchableOpacity onPress={() => this.selectAccessRights()}>
              <View
                justifyContent={"center"}
                alignItems={"center"}
                marginLeft={10}
              >
                <FontAwesome
                  name="font"
                  size={30}
                  color={!this.AccessChosen() ? COLORS.BLUE : "#fdcb6e"}
                />
                <Text style={GlobalStyles.iconText}>ACCESS</Text>
              </View>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity onPress={() => this.selectLanguage()}>
            <View justifyContent={"center"} alignItems={"center"}>
              <FontAwesome
                name="language"
                size={30}
                color={!this.LanguageChosen() ? COLORS.BLUE : "#fdcb6e"}
              />
              <Text style={GlobalStyles.iconText}>LANGUAGE</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => this.selectCountry()}>
            <View justifyContent={"center"} alignItems={"center"}>
              <FontAwesome
                name="globe"
                size={30}
                color={!this.CountryChosen() ? COLORS.BLUE : "#fdcb6e"}
              />
              <Text style={GlobalStyles.iconText}>COUNTRY</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => this.selectCity()}>
            <View
              justifyContent={"center"}
              alignItems={"center"}
              marginRight={10}
            >
              <FontAwesome
                name="map-marker"
                size={30}
                color={!this.CityChosen() ? COLORS.BLUE : "#fdcb6e"}
              />
              <Text style={GlobalStyles.iconText}>CITY</Text>
            </View>
          </TouchableOpacity>
        </View>
        <View style={GlobalStyles.headerBar}>
          <View
            style={{
              flex: 1,
              marginLeft: 5,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <View flex={3} style={GlobalStyles.roundedViewOutline}>
              <TextInput
                placeholder="Search"
                value={this.state.searchText}
                onChangeText={this.onChangeText}
                placeholdeTextColor="rgba(255,2555,255,0.7)"
                style={styles.input}
              ></TextInput>
            </View>

            {this.state.searchText != "" ? (
              <View flex={1} marginLeft={10}>
                <TouchableOpacity onPress={() => this.cancelTextSearch()}>
                  <MaterialIcons name="cancel" size={30} color={COLORS.BLUE} />
                </TouchableOpacity>
              </View>
            ) : null}
            <View flex={1} marginLeft={10}>
              <TouchableOpacity onPress={() => this.sortBy()}>
                <View justifyContent={"center"} alignItems={"center"}>
                  <FontAwesome
                    name="sort-amount-asc"
                    size={30}
                    color={COLORS.BLUE}
                  />
                  <Text style={GlobalStyles.iconText}>SORT</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        {this.state.activityIndicator == true ? (
          <ActivityIndicator size="large" color={COLORS.BLUE} />
        ) : (
          <View></View>
        )}

        {/* style={{flexDirection: 'column', padding: 30}}>

        <Text>Hello world!</Text> */}

        <FlatList
          data={this.state.guides}
          keyExtractor={(item, index) => item.id}
          //ItemSeparatorComponent={this.FlatListItemSeparator}
          keyboardShouldPersistTaps="always"
          extraData={this.props.editMode}
          backgroundColor={COLORS.VERY_LIGHT_GRAY}
          //ListHeaderComponent={this.renderHeader}
          //onDragEnd={({ data }) => this.props.onChecklistReOrder(data)}
          //renderItem={({ item }) =>drag this.renderItem(item)}
          //backgroundColor={COLORS.GREEN}
          renderItem={({ item, index, drag, isActive }) => (
            <View style={GlobalStyles.roundedView}>
              <View flex={1}>
                {/* <Menu>
                    <MenuTrigger> */}
                <View flex={1} flexDirection={"row"}>
                  <View
                    flexDirection={"column"}
                    style={GlobalStyles.roundedView}
                  >
                    <View
                      flex={1}
                      justifyContent={
                        "flex-start"
                      } /* backgroundColor={"#00ff00"} */
                    >
                      {typeof this.getImageURLString(item.data["image"]) !==
                      "string" ? (
                        <Image
                          style={GlobalStyles.rounded_image}
                          source={this.getImageURLString(item.data["image"])}
                        ></Image>
                      ) : (
                        <Image
                          style={GlobalStyles.rounded_image}
                          source={{
                            uri: this.getImageURLString(item.data["image"]),
                          }}
                        ></Image>
                      )}
                    </View>
                    <View flex={1} justifyContent="flex-start">
                      <View flexDirection="row">
                        <View>
                          <Text
                            style={[
                              styles.text_label_blue,
                              { textAlign: "left" },
                            ]}
                            ellipsizeMode="tail"
                          >
                            Rating:{" "}
                          </Text>
                        </View>
                        <View>
                          <Text
                            style={[
                              styles.text_info_black,
                              { textAlign: "left" },
                            ]}
                            ellipsizeMode="tail"
                          >{`${item.data.rating.toFixed(2)}`}</Text>
                        </View>
                      </View>
                      <TouchableOpacity onPress={() => this.showReviews(item)}>
                        <View flexDirection="row">
                          <View>
                            <Text
                              style={[
                                styles.text_label_blue,
                                { textAlign: "left" },
                                {
                                  color:
                                    item.data.num_ratings > 0
                                      ? COLORS.DARKER_BLUE
                                      : COLORS.BLUE,
                                },
                              ]}
                              ellipsizeMode="tail"
                            >
                              Reviews:{" "}
                            </Text>
                          </View>
                          <View>
                            <Text
                              style={[
                                styles.text_info_black,
                                { textAlign: "left" },
                              ]}
                              ellipsizeMode="tail"
                            >{`${item.data.num_ratings
                              .toString()
                              .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`}</Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                      <View flexDirection="row">
                        <View>
                          <Text
                            style={[
                              styles.text_label_blue,
                              { textAlign: "left" },
                            ]}
                            ellipsizeMode="tail"
                          >
                            Read:{" "}
                          </Text>
                        </View>
                        <View>
                          <Text
                            style={[
                              styles.text_info_black,
                              { textAlign: "left" },
                            ]}
                            ellipsizeMode="tail"
                          >{`${item.data.times_read
                            .toString()
                            .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`}</Text>
                        </View>
                      </View>
                      {/* <Text style={styles.text_info_black} ellipsizeMode="tail">
                        Rating: {`${item.data.rating.toFixed(2)}`}
                      </Text>
                      <TouchableOpacity onPress={() => this.showReviews(item)}>
                        <Text style={item.data.num_ratings > 0 ? styles.link : styles.text_info_black}>
                          Reviews: {`${item.data.num_ratings.toLocaleString("en-US")}`}
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.text_info_black} ellipsizeMode="tail">
                        Read: {`${item.data.times_read.toLocaleString("en-US")}`}
                      </Text> */}
                    </View>
                  </View>
                  <View
                    flex={4}
                    flexDirection={"column"}
                    justifyContent={"flex-start"}
                  >
                    <View>
                      <Text
                        style={styles.item}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >{`${item.data["guide_name"]}`}</Text>
                    </View>
                    <View flex={1} justifyContent="flex-start">
                      <View flexDirection="row">
                        <View>
                          <Text
                            style={[
                              styles.guide_info_label,
                              { textAlign: "left" },
                            ]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            ID:{" "}
                          </Text>
                        </View>
                        <View>
                          <Text
                            style={[styles.guide_info, { textAlign: "left" }]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >{`${item.id}`}</Text>
                        </View>
                      </View>
                      <View flexDirection="row">
                        <View>
                          <Text
                            style={[
                              styles.guide_info_label,
                              { textAlign: "left" },
                            ]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            Language:{" "}
                          </Text>
                        </View>
                        <View>
                          <Text
                            style={[styles.guide_info, { textAlign: "left" }]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >{`${item.data["language"]}`}</Text>
                        </View>
                      </View>
                      <View justifyContent="flex-start">
                        <View flexDirection="row">
                          <View>
                            <Text
                              style={styles.guide_info_label}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              Countries:{" "}
                            </Text>
                          </View>
                          <View>
                            <Text
                              style={styles.guide_info}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {`${this.showCountries(item)}`}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View justifyContent="flex-start">
                        <View flexDirection="row">
                          <View>
                            <Text
                              style={styles.guide_info_label}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              Cities:{" "}
                            </Text>
                          </View>
                          <View>
                            <Text
                              style={styles.guide_info}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {`${this.showCities(item)}`}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View justifyContent="flex-start">
                        <View flexDirection="row">
                          <View>
                            <Text
                              style={styles.guide_info_label}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              Access:{" "}
                            </Text>
                          </View>
                          <View>
                            <Text
                              style={styles.guide_info}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {`${item.data["access_summary"]}`}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                    {/* <Text style={styles.info}>{`${item.data["ratings"]}`}</Text> */}
                    {/* <Text
                            style={styles.info}
                            numberOfLines={2}
                            ellipsizeMode="tail"
                          >{`${item.data["description"]}`}</Text> */}
                    <View
                      flexDirection={"row"}
                      justifyContent="space-between"
                      paddingLeft={20}
                    >
                      <View>
                        <TouchableOpacity
                          onPress={() => this.selectGuide(item)}
                        >
                          {this.state.mode == "link" ? (
                            <Ionicons
                              name="checkmark"
                              size={40}
                              color={COLORS.BLUE}
                            />
                          ) : (
                            <Ionicons
                              name="download"
                              size={40}
                              color={COLORS.BLUE}
                            />
                          )}
                        </TouchableOpacity>
                      </View>
                      {item.data.categories.includes("Mine") &&
                      this.state.mode != "link" ? (
                        <View>
                          <TouchableOpacity
                            onPress={() => this.deleteGuide(item)}
                          >
                            <Ionicons
                              name="remove-circle-outline"
                              size={40}
                              color={COLORS.BLUE}
                            />
                          </TouchableOpacity>
                        </View>
                      ) : null}
                      <View paddingRight={20}>
                        <TouchableOpacity
                          onPress={() => this.guideDetails(item)}
                        >
                          <FontAwesome
                            name="info"
                            size={40}
                            color={COLORS.BLUE}
                          />
                        </TouchableOpacity>
                      </View>

                      {/* <View>
                          <TouchableOpacity onPress={() => this.showReviews(item)}>
                            <Ionicons name="star" size={40} />
                          </TouchableOpacity>
                        </View> */}
                    </View>
                  </View>
                </View>
              </View>
            </View>
          )}
        />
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
    justifyContent: "center",
    alignContent: "center",
    alignContent: "center",
    backgroundColor: "#e5e5e5",
  },
  headerBar: {
    height: 50,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#3498db",
  },
  headerBgLeft: {
    flex: 5,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: "#3498db",
    alignItems: "center",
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
    textAlign: "left",
  },
  item: {
    flex: 1,
    fontWeight: "bold",
    fontSize: 16,
  },
  info: {
    paddingLeft: 15,
    fontSize: 15,
    height: 60,
  },
  guide_info_label: {
    flex: 1,
    fontWeight: "bold",
    fontSize: 12,
    textAlign: "left",
  },

  text_label_blue: {
    flex: 1,
    fontWeight: "bold",
    fontSize: 12,
    textAlign: "left",
    color: COLORS.BLUE,
  },

  text_info_black: {
    flex: 1,
    fontSize: 12,
    textAlign: "left",
    color: COLORS.BLACK,
  },
  guide_info: {
    flex: 1,
    fontSize: 12,
    textAlign: "left",
  },
  link: {
    fontSize: 15,
    color: "#0000FF",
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
  input: {
    //flex: 1,
    //minWidth: 200,
    fontSize: 16,
    backgroundColor: "rgba(255,255,255,1)",
    //marginBottom: 10,
  },
});
function mapStateToProps(state) {
  return {
    activityIndicator: state.theGuideReducer.activityIndicator,
    CategoriesToDisplay: state.theGuideReducer.CategoriesToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    guide_info_id: state.theGuideReducer.guide_info_id,
    user_info: state.theGuideReducer.user_info,
    GuideSortOption: state.theGuideReducer.GuideSortOption,
    GuideStack: state.theGuideReducer.GuideStack,
    GuideSettings: state.theGuideReducer.GuideSettings,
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
    onGetChaptersToDisplay: (guide_id) =>
      dispatch(getChaptersToDisplay(guide_id)),
    onGetSectionsToDisplay: (chapter, guide_id) =>
      dispatch(getSectionsToDisplay(chapter, guide_id)),

    onDeleteGuide: (guide_id) => dispatch(deleteGuide(guide_id)),
    onsetActivityIndicator: (value) => dispatch(setActivityIndicator(value)),
    onDownloadGuide: (guide_id) => dispatch(DownloadGuide(guide_id)),
    onDownloadGuideFb: (guide_id, guide_json, guide_obj, guide_attributes) =>
      dispatch(
        downloadGuideFb(guide_id, guide_json, guide_obj, guide_attributes)
      ),
    onSelectSection: (section) => dispatch(selectSection(section)),
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
    onSetGuideinfoId: (guide_info_id) =>
      dispatch(setGuideinfoId(guide_info_id)),
    onUpdateDocHTML: () => dispatch(updateDocHTML()),
    onModifyGuideAttributes: (guide_attributes) =>
      dispatch(modifyGuideAttributes(guide_attributes)),
    onSetOwnerInfo: (owner_info) => dispatch(setOwnerInfo(owner_info)),
    onSetGuideSortOption: (guide_sort_option) =>
      dispatch(setGuideSortOption(guide_sort_option)),
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
    onSetCreatorInfo: (creator_info) => dispatch(setCreatorInfo(creator_info)),
    onSetGuideStack: (guide_stack) => dispatch(setGuideStack(guide_stack)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(GuideDownload);
