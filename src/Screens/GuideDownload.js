import { Component } from "react";
import {
  Image,
  ActivityIndicator,
  Platform,
  StyleSheet,
  FlatList,
  View,
  Alert,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
  setGuideType,
  setGuideInfoArray,
  setScheduleName,
} from "../Store/Actions/Actions";
import BottomNavigation from "../components/BottomNavigation";
import Common, { COLORS } from "../Common/Common";
import DataBase from "../dataBase/liquidGuides";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { DateTime } from "luxon";
import ModalMenu from "../components/ModalMenu";
import * as FileSystem from "expo-file-system/legacy";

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
      visibleModalMenu: false,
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

  ShowGuides = () => {
    if (this.props.GuideType !== "") {
      // && !this.props.route?.params?.same_screen || false)) {
      console.log("ShowGuides");
      this.init(this.props.GuideType);
      return;
    }
    return;
    const guide_types = [
      { label: "View My Guides", value: "Mine" },
      { label: "View Featured Guides", value: "Featured" },
      { label: "View Shared Guides", value: "Shared" },
      { label: "View Offline Guides", value: "Local" },
    ];
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: guide_types,
      selectedItems: [],
      callBack: this.ShowGuidesCallback,
      mode: "uni",
      title: "View Guides",
      selectText: "Select what guides to view",
    });
  };

  ShowGuidesCallback = (guide_types) => {
    if (guide_types.length > 0) {
      this.props.onSetGuideType(guide_types[0].value);
      //console.log("ShowGuidesCallback", guide_types[0].value);
      //this.init(guide_types[0].value);
      setTimeout(() => this.init(guide_types[0].value), 100);
    }
  };

  init(guide_type) {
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

    if (guide_type === "Featured") {
      if (this.props.GuideInfoArray.length > 0) {
        this.setState({ guides_unfiltered: this.props.GuideInfoArray });
        this.processGuideInfo(this.props.GuideInfoArray, null);
        this.setState({ activityIndicator: false });
        //console.log("Guides Cached");
        return;
      }
      //}
    }
    if (guide_type === "Local") {
      this.getLocalGuides();
      return;
    }

    DataBase.getAllGuideInfo(
      this.props.user_info.uid,
      this.readAllGuideInfoReturn,
      guide_type
    );
  }

  componentDidMount() {
    // let Origins = [];
    // ["All", "I Own", "I Shared", "Shared to me", "Community", "Featured"].forEach((access) => {
    //   Origins.push({
    //     label: access,
    //     name: access,
    //     value: access,
    //   });
    // });
    this.ShowGuides();
    //this.props.navigation.addListener("willFocus", this.ShowGuides);
  }

  getLocalGuides = async () => {
    this.setState({ guides_unfiltered: [] });
    this.getAllFilesInDirectory();
    this.setState({ activityIndicator: true });
  };

  // deleteAllLocalGuides = async () => {
  // const directory = FileSystem.documentDirectory + "guides/"
  //   let dir = await FileSystem.readDirectoryAsync(directory + "guide_info/");
  //   dir.forEach((val) => {
  //     FileSystem.deleteAsync(directory + "guide_info/" + val);
  //   });
  //   dir = await FileSystem.readDirectoryAsync(directory + "guide_data/");
  //   dir.forEach((val) => {
  //     FileSystem.deleteAsync(directory + "guide_data/" + val);
  //   });
  //   let guide_info_array = [];
  //   this.setState({ guides_unfiltered: guide_info_array });
  //   this.processGuideInfo(guide_info_array, null);
  //   this.setState({ activityIndicator: false });
  // };

  getAllFilesInDirectory = async () => {
    //console.log("getAllFilesInDirectory1");
    const directory = FileSystem.documentDirectory + "guides/";
    let dir_files = [];
    try {
      dir_files = await FileSystem.readDirectoryAsync(directory);
    } catch {
      await FileSystem.makeDirectoryAsync(directory);
      //dir_files = await FileSystem.readDirectoryAsync(directory);
    }
    let guide_info_array = [];
    for (let i = 0; i < dir_files.length; i++) {
      try {
        //await FileSystem.deleteAsync(directory + dir_files[i]);
        //continue;
        const fileData = await FileSystem.readAsStringAsync(
          directory + dir_files[i]
        );
        const guide_obj_read = JSON.parse(fileData);
        let guide_info = guide_obj_read.infoDoc;
        if (typeof guide_info === "undefined") continue;
        guide_info.guide_uri = directory + dir_files[i];
        guide_info_array.push({ data: guide_info });
      } catch (e) {
        //console.log("Error reading local guide directory", e.message);
      }
    }
    this.setState({ guides_unfiltered: guide_info_array });
    guide_info_array = this.props.Guide.classifyAuthorization(
      guide_info_array,
      this.props.user_info.uid
    );
    this.processGuideInfo(guide_info_array, null);
    this.setState({ activityIndicator: false });
  };

  readFileFromDirectory = async (file) => {
    const response = await FileSystem.readAsStringAsync(file).catch((error) => {
      //console.error(error);
      return null;
    });
    //const guide_info = response.json();
    //console.log("readFileFromDirectory", response);
    return response;
  };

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
      if (this.props.GuideType === "Featured")
        this.props.onSetGuideInfoArray(_guides);
      this.processGuideInfo(_guides, null);
    }
  };

  processGuideInfo = (guideInfos, searchText) => {
    let guides = [];
    //console.log("processGuideInfo", guideInfos);
    if (searchText == null) searchText = this.state.searchText;
    const searchTextCap = searchText.toUpperCase();
    guideInfos.forEach((guide_info) => {
      //console.log("processGuideInfo", guide_info);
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
      if (typeof guide_info.data.categories !== "undefined") {
        if (
          !guide_info.data.categories.some(
            (r) => this._AccessRights.indexOf(r) >= 0
          ) &&
          !this._AccessRights.includes("All")
        )
          return;
      }
      if (this.props.GuideType !== "Featured") {
        if (guide_info.data.type === "Featured") return;
      }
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

  selectGuide = async (item) => {
    //console.log("selectGuide", item);
    if (item == null) {
      //console.log("item == null");
      this.props.navigation.goBack();
      return;
    }
    if (this.props.GuideType === "Local") {
      this.setState({ activityIndicator: true });
      const fileData = await this.readFileFromDirectory(item.data.guide_uri);
      try {
        const guide_obj_read = JSON.parse(fileData);
        let data = JSON.stringify(guide_obj_read.res);
        let guide_part = { data: data };
        const params = {
          pass: true,
          error: "",
          guide_id: guide_obj_read.guide_id,
          res: guide_part,
          infoDoc: guide_obj_read.infoDoc,
          guide_info_id: guide_obj_read.guide_info_id,
          owner_info: guide_obj_read.owner_info,
          creator_info: guide_obj_read.creator_info,
        };
        this._attributes = item.data;
        this._guide_id = guide_obj_read.guide_id;
        this.props.onSetGuideinfoId(guide_obj_read.guide_info_id);
        this.readGuideDataReturn(params);
      } catch (e) {
        Alert.alert("Error reading guide");
        console.log("Error reading guide", e.message);
      }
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
        //console.log("decoded");
        GuideObj.schedule.getPlaces_InSchedule();
        //console.log("readGuideDataReturn1", res.guide_id, GuideObj.attributes, this._attributes);
        this.props.onDownloadGuideFb(
          res.guide_id,
          GuideObj.attributes,
          GuideObj,
          this._attributes
        );
        let html = "";
        this.props.onModifyGuideAttributes(this._attributes);
        //console.log("readGuideDataReturn2");
        this.props.onUpdateDocHTML();
        //console.log("readGuideDataReturn3");
        this.props.onSetOwnerInfo(res.owner_info);
        //console.log("readGuideDataReturn4");
        this.props.onSetCreatorInfo(res.creator_info);
        //console.log("readGuideDataReturn5");
        let temp = this.props.GuideStack;
        temp.push(res.guide_info_id);
        this.props.onSetGuideStack(temp);
        //console.log("readGuideDataReturn6");
        //remember last guide read
        if (this.props.GuideType !== "Local")
          this.recordLastGuideRead(this._guide_id);
        //console.log("onSetGuideStack");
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
        { text: "OK", onPress: () => this.onDeleteGuide(item) },
      ],
      { cancelable: false }
    );
  };

  _deleteGuideID = "";
  onDeleteGuide = (item) => {
    console.log("onDeleteGuide", this.props.GuideType);
    if (this.props.GuideType === "Local") this.onDeleteLocalGuide(item);
    else this.onDeleteOnlineGuide(item);
  };

  onDeleteOnlineGuide = (item) => {
    this._deleteGuideID = item.data.guide_id;
    DataBase.deleteGuideInfo(item.id, this.deleteGuideInfoCallback);
  };

  onDeleteLocalGuide = async (item) => {
    console.log("onDeleteLocalGuide");
    let fileDataUri = item.data.guide_uri;
    console.log("fileDataUri", item.data.guide_uri);
    try {
      await FileSystem.deleteAsync(fileDataUri);
    } catch (e) {
      console.log("onDeleteLocalGuide Error deleting file", e);
    }
    this.getLocalGuides();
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
      this.readAllGuideInfoReturn,
      this.props.GuideType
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

  CopyGuideID = null;
  _item = null;
  CopyFromGuide = (item) => {
    //console.log(item);
    this._item = item;
    this.CopyGuideID = item.id;
    const copy_modes = [
      { label: "Schedule", value: "Schedule" },
      { label: "Places", value: "Places" },
    ];
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: copy_modes,
      selectedItems: [],
      callBack: this.CopyFromGuideCallback,
      mode: "uni",
      title: "Copy from Guide",
      selectText: "Select what to copy",
    });
  };

  CopyFromGuideCallback = async (copy_modes) => {
    if (copy_modes.length > 0) {
      this.copyMode = copy_modes[0].label;
      this.setState({ activityIndicator: true });
      //setTimeout(timeoutFunc, 5000);

      if (this.props.GuideType === "Local") {
        this.setState({ activityIndicator: true });
        const fileData = await this.readFileFromDirectory(
          this._item.data.guide_uri
        );
        try {
          const guide_obj_read = JSON.parse(fileData);
          let data = JSON.stringify(guide_obj_read.res);
          let guide_part = { data: data };
          const params = {
            pass: true,
            error: "",
            guide_id: guide_obj_read.guide_id,
            res: guide_part,
            infoDoc: guide_obj_read.infoDoc,
            guide_info_id: guide_obj_read.guide_info_id,
            owner_info: guide_obj_read.owner_info,
            creator_info: guide_obj_read.creator_info,
          };
          this._attributes = this._item.data;
          this._guide_id = guide_obj_read.guide_id;
          this.props.onSetGuideinfoId(guide_obj_read.guide_info_id);
          this.readGuideDataReturnCopy(params);
        } catch (e) {
          Alert.alert("Error reading guide");
          console.log("Error reading guide", e.message);
        }
        return;
      }
      DataBase.readGuideTransaction(
        this.CopyGuideID,
        this.readGuideDataReturnCopy,
        this.props.user_info.uid
      );
    }
  };

  guide_obj_copy = null;
  copyMode = "Schedule";

  readGuideDataReturnCopy = (res) => {
    if (res.pass == true) {
      let GuideObj = new Guide(this.state.new_guide_id);
      const guide_json = res.res.data;
      var guide_obj = JSON.parse(guide_json);
      const decoded = GuideObj.decodeGuideFb(guide_obj, this._attributes);
      if (decoded == true) {
        GuideObj.schedule.getPlaces_InSchedule();
        this.guide_obj_copy = GuideObj;
        if (this.copyMode === "Schedule") {
          this.handleChooseSchedule();
        } else {
          this.handleChoosePlaces();
        }
        // this.props.onDownloadGuideFb(res.guide_id, GuideObj.attributes, GuideObj, this._attributes);
        // let html = "";
        // this.props.onModifyGuideAttributes(this._attributes);
        // this.props.onUpdateDocHTML();
        // this.props.onSetOwnerInfo(res.owner_info);
        // this.props.onSetCreatorInfo(res.creator_info);
        // let temp = this.props.GuideStack;
        // temp.push(res.guide_info_id);
        // this.props.onSetGuideStack(temp);

        // this.recordLastGuideRead(this._guide_id);

        //this.setState({ activityIndicator: false });
      } else {
        this.setState({ activityIndicator: false });
        //console.log("decode failed");
      }
    } else {
      this.setState({ activityIndicator: false });
      // //console.log(res.res);
    }

    this.setState({ activityIndicator: false });
  };

  handleChooseSchedule = () => {
    const schedulenames = this.guide_obj_copy.schedule.geScheduleNames();
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: schedulenames,
      selectedItems: [],
      callBack: this.chooseScheduleCallBack,
      mode: "uni",
      title: "Select Schedule",
      selectText: "Select Schedule",
    });
  };

  chooseScheduleCallBack = (schedules) => {
    if (schedules.length > 0) {
      //console.log("schedules[0].label", schedules[0].label);
      this.copySchedule(schedules[0].label);
    }
  };

  copySchedule = (schedule_name) => {
    let events =
      this.guide_obj_copy.schedule.getEventsFromSchedule(schedule_name);
    for (let i = 0; i < events.length; i++) {
      let new_place_ids = [];
      let event_place_ids = events[i].Places;
      event_place_ids = event_place_ids.split(",");
      for (let j = 0; j < event_place_ids.length; j++) {
        const event_place = this.guide_obj_copy.places.getPlace(
          event_place_ids[j].trim()
        );
        if (event_place === null) continue;
        let new_id = "";
        const similar_place =
          this.props.Guide.places.getSimilarPlaceInGuide(event_place);
        if (similar_place !== null) new_id = similar_place.ID;
        else {
          const _place = this.props.Guide.places.addPlace(event_place);
          new_id = _place.ID;
        }
        new_place_ids.push(new_id);
      }
      events[i].Places = new_place_ids.join(",");
      this.props.Guide.schedule.addEvent(events[i]);
    }
    this.props.onSetScheduleName(schedule_name);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.props.navigation.goBack();
    // setTimeout(() => {
    //   refreshGuide();
    // }, 100);
  };

  handleChoosePlaces = () => {
    const places = this.guide_obj_copy.places.getPlaces();
    let placesList = [];
    for (let i = 0; i < places.length; i++) {
      placesList.push({ label: places[i].Name, value: places[i] });
    }
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: placesList,
      selectedItems: [],
      callBack: this.choosePlacesCallBack,
      mode: "multi",
      title: "Select Places",
      selectText: "Select Places",
    });
  };

  choosePlacesCallBack = (places) => {
    if (places.length > 0) {
      for (let i = 0; i < places.length; i++) {
        const similar_place = this.props.Guide.places.getSimilarPlaceInGuide(
          places[i].value
        );
        if (similar_place === null) {
          const place = this.guide_obj_copy.places.getPlace(places[i].value.ID);
          if (place !== null) this.props.Guide.places.addPlace(place);
        }
      }
      this.props.onGetPlacesToDisplay(this.props.guide_id);
      this.props.onGetScheduleToDisplay(this.props.guide_id);
      this.props.onGetMapToDisplay(this.props.guide_id);
      this.props.navigation.goBack();
      // setTimeout(() => {
      //   refreshGuide();
      // }, 100);
    }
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
    //if (cities.length > 25) cities = cities.substring(0, 25) + "...";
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

    this.processGuideInfo(this.state.guides_unfiltered, null);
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
    this.processGuideInfo(this.state.guides_unfiltered, null);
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
    this.processGuideInfo(this.state.guides_unfiltered, null);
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
    this.processGuideInfo(this.state.guides_unfiltered, null);
  };

  selectGuideType = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      //selectionList: ["Mine", "Featured", "Shared"],
      selectionList: ["Mine", "Featured", "Shared", "Local"],
      selectedItems: this.props.GuideType,
      callBack: this.selectGuideTypesCallback,
      mode: "uni",
      title: "Guide Types",
      selectText: "Select Guide Type",
    });
  };

  selectGuideTypesCallback = (types) => {
    let type = this.props.GuideType;
    if (types.length >= 0) {
      type = types[0].label;
      if (type !== this.props.GuideType) {
        this.props.onSetGuideType(type);
        this.setState({ activityIndicator: true });
        DataBase.getAllGuideInfo(
          this.props.user_info.uid,
          this.readAllGuideInfoReturn,
          type
        );
      }
    }
  };

  chooseGuideType = (type) => {
    if (type === "Local") {
      this.props.onSetGuideType(type);
      this.setState({ guides_unfiltered: [] });
      this.getAllFilesInDirectory();
      this.setState({ activityIndicator: true });
      return;
    }
    if (type !== this.props.GuideType) {
      this.props.onSetGuideType(type);
      this.setState({ activityIndicator: true });
      DataBase.getAllGuideInfo(
        this.props.user_info.uid,
        this.readAllGuideInfoReturn,
        type
      );
    }
  };

  selectAccessRights = () => {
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
    this.processGuideInfo(this.state.guides_unfiltered, null);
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

  createFilterMenu = () => {
    let menuList = [
      {
        key: "0",
        label: "Show My Guides",
        method: () => this.chooseGuideType("Mine"),
        icon:
          this.props.GuideType === "Mine" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "1",
        label: "Show Featured Guides",
        method: () => this.chooseGuideType("Featured"),
        icon:
          this.props.GuideType === "Featured" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "2",
        label: "Show Shared Guides",
        method: () => this.chooseGuideType("Shared"),
        icon:
          this.props.GuideType === "Shared" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "2b",
        label: "Show Guides on Device",
        method: () => this.chooseGuideType("Local"),
        icon:
          this.props.GuideType === "Local" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "3",
        label: "Language",
        method: this.selectLanguage,
        icon:
          this.state.Language !== "All" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "4",
        label: "Country",
        method: this.selectCountry,
        icon:
          this.state.Country !== "All" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "5",
        label: "City/Destination",
        method: this.selectCity,
        icon:
          this.state.City !== "All" ? (
            <Ionicons name="checkmark-circle-outline" size={20} />
          ) : null,
        visible: true,
      },
      {
        key: "5",
        label: "Clear All",
        method: this.clearAll,
        icon: null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Filter Menu",
      ModalMenuImage: (
        <Ionicons
          name="search"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
      ModalMenuPlace: null,
    });
  };

  noFiltering = () => {
    return true;
  };

  toggleModalMenu = () => {
    this.setState({ visibleModalMenu: false });
  };

  clearAll = () => {
    this.setState({ City: "All", Country: "All", Language: "All" });
    this._City = "All";
    this._Country = "All";
    this._Language = "All";
    this.processGuideInfo(this.state.guides_unfiltered, null);
  };
  render() {
    //console.log(this.state.guides);
    return (
      <SafeAreaView style={GlobalStyles.container} edges={['top']}>
        <View style={GlobalStyles.headerBarGray}>
          <View
            style={{
              flex: 1,
              marginLeft: 5,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <View flex={2} style={GlobalStyles.roundedViewOutlineSkinnyGray}>
              <TextInput
                placeholder="Find"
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

            <View
              style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
            >
              <View flex={1}>
                {/* <Text style={GlobalStyles.text_label_blue}>{`${this.props.GuideType}:`}</Text> */}
                <Text
                  style={GlobalStyles.text_label_gray}
                >{`${this.state.guides.length}`}</Text>
              </View>
            </View>
            {/* </View> */}
            <TouchableOpacity onPress={() => this.createFilterMenu()}>
              <View
                justifyContent={"center"}
                alignItems={"center"}
                backgroundColor={"#f0f0f0"}
                marginRight={10}
              >
                <FontAwesome
                  name="filter"
                  size={30}
                  color={this.noFiltering() ? COLORS.GRAY : COLORS.YELLOW}
                />
                <Text style={GlobalStyles.iconTextGray}>FILTER</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => this.sortBy()}>
              <View
                justifyContent={"center"}
                alignItems={"center"}
                backgroundColor={"#f0f0f0"}
                marginRight={10}
              >
                <FontAwesome
                  name="sort-amount-asc"
                  size={30}
                  color={COLORS.GRAY}
                />
                <Text style={GlobalStyles.iconTextGray}>SORT</Text>
              </View>
            </TouchableOpacity>
            {this.state.visibleModalMenu == true ? (
              <ModalMenu
                isVisible={this.state.visibleModalMenu}
                nav={this.state.nav}
                toggleMenu={this.toggleModalMenu}
                place={this._place}
                menuList={this.state.ModalMenuList}
                heading={this.state.ModalMenuHeading}
                menu_image={this.state.ModalMenuImage}
              ></ModalMenu>
            ) : null}
          </View>
        </View>
        <View flex={100} paddingBottom={Platform.OS == "ios" ? 0 : 0}>
          {this.state.guides.length === 0 ? (
            <Text style={[styles.black, { padding: 30, textAlign: "left" }]}>
              No guides to display, select type from filter icon.
            </Text>
          ) : null}
          {this.state.activityIndicator == true ? (
            <ActivityIndicator size="large" color={COLORS.BLUE} />
          ) : null}
          <FlatList
            data={this.state.guides}
            keyExtractor={(item, index) => index}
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
                        <TouchableOpacity
                          onPress={() => this.showReviews(item)}
                        >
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
                        {/* <View flexDirection="row">
                          <View>
                            <Text
                              style={[styles.guide_info_label, { textAlign: "left" }]}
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
                        </View> */}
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
                        <View flexDirection="row" justifyContent="flex-start">
                          <Text
                            style={styles.text_bold}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            Countries:{" "}
                            <Text
                              style={styles.text_info}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {`${this.showCountries(item)}`}
                            </Text>
                          </Text>
                        </View>
                        <View flexDirection="row" justifyContent="flex-start">
                          <Text
                            style={styles.text_bold}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            Cities:{" "}
                            <Text
                              style={styles.text_info}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {`${this.showCities(item)}`}
                            </Text>
                          </Text>
                        </View>
                        {this.props.GuideType !== "Featured" ? (
                          <View flexDirection="row" justifyContent="flex-start">
                            <Text
                              style={styles.text_bold}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              Access:{" "}
                              <Text
                                style={styles.text_info}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                              >
                                {`${item.data["access_summary"]}`}
                              </Text>
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <View
                        flexDirection={"row"}
                        justifyContent="space-between"
                        paddingLeft={10}
                        paddingRight={10}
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
                        {this.state.mode != "link" ? (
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
                        {item.data["access_summary"].includes("Read") ? null : (
                          <View>
                            <TouchableOpacity
                              onPress={() => this.CopyFromGuide(item)}
                            >
                              <FontAwesome
                                name="copy"
                                size={40}
                                color={COLORS.BLUE}
                              />
                            </TouchableOpacity>
                          </View>
                        )}

                        <View>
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
                      </View>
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

const styles = StyleSheet.create({
  bottomView: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    //position: "absolute",
    //bottom: 0,
  },
  bottomViewios: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 70,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },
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
  // bottomView: {
  //   flex: 1,
  //   flexDirection: "row",
  //   width: "100%",
  //   height: 50,
  //   justifyContent: "space-between",
  //   //position: "absolute",
  //   bottom: 0,
  // },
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
  text_bold: {
    flex: 1,
    textAlign: "left",
    fontWeight: "bold",
    fontSize: 12,
  },
  text_info: {
    flex: 1,
    textAlign: "left",
    fontSize: 12,
    fontWeight: "normal",
  },
  guide_info: {
    flex: 1,
    fontSize: 12,
    textAlign: "left",
    //flexShrink: 1,
    //flexWrap: "nowrap",
  },
  guide_info_label: {
    flex: 1,
    fontWeight: "bold",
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
    GuideType: state.theGuideReducer.GuideType,
    GuideInfoArray: state.theGuideReducer.GuideInfoArray,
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
    onSetGuideType: (type) => dispatch(setGuideType(type)),
    onSetGuideInfoArray: (array) => dispatch(setGuideInfoArray(array)),
    onSetScheduleName: (schedule_name) =>
      dispatch(setScheduleName(schedule_name)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(GuideDownload);
