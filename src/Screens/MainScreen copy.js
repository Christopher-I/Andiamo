import { Component } from "react";
import {
  Platform,
  StyleSheet,
  View,
  Alert,
  TouchableOpacity,
  Linking,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { Text } from "native-base";
import { SafeAreaView } from "react-native-safe-area-context";
import { connect } from "react-redux";
import { FontAwesome } from "@expo/vector-icons";
import {
  getPlacesToDisplay,
  getScheduleToDisplay,
  getDocumentToDisplay,
  getMapToDisplay,
  setActivityIndicator,
  DownloadGuide,
  getGroupsToDisplay,
  getCategoriesToDisplay,
  getChaptersToDisplay,
  getSectionsToDisplay,
  downloadGuideFb,
  selectSection,
  setUserInfo,
  getChaptersSections,
  modifyGuide,
  setGuideinfoId,
  updateDocHTML,
  modifyGuideAttributes,
  getScheduleNames,
  setScheduleName,
  setAuthorization,
  setOwnerInfo,
  setCreatorInfo,
  setAppSettings,
  setPlacesAttribute,
  setGuideStack,
  setContentFontZoom,
  setGuideType,
  setShowHiddenPlace,
  clearAllFilters,
  setSchedulesFilter,
} from "../Store/Actions/Actions";
import Common, { AUTHORIZATION_LEVEL, COLORS } from "../Common/Common";
import DataBase from "../dataBase/liquidGuides";
import LocalStorage from "../dataBase/LocalStorage";

import Guide, { GuideAttributes } from "../Models/Guide";
import Place from "../Models/Place";
import Appointment from "../Models/Event";

import Prompt from "react-native-prompt-crossplatform";
import HTMLReader from "../components/HTMLReader";
import BottomNavigation from "../components/BottomNavigation";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import ModalMenu from "../components/ModalMenu"; 
import User from "../Models/User";
import { DateTime } from "luxon";
import Constants from "expo-constants";
import * as FileSystem from "expo-file-system/legacy";

const MyStatusBar = ({ backgroundColor, ...props }) => (
  <View style={[styles.statusBar, { backgroundColor }]}>
    <SafeAreaView>
      <StatusBar translucent backgroundColor={backgroundColor} {...props} />
    </SafeAreaView>
  </View>
);

class MainScreen extends Component {
  constructor(props) {
    super(props);
    let read_last_guide = true;
    let guide_info_id = this.props.route?.params?.guide_info_id;
    if (guide_info_id == null) guide_info_id = "IQrZiedo7oJWa9GgLR6L";
    //"YfG6ZahZWwlYUBzu64yV"; // "jTkEoe7II3pGWZIvXk01"; /guide_info/IQrZiedo7oJWa9GgLR6L
    else read_last_guide = false;
    this.state = {
      selectedSection: null,
      guide_info_id: guide_info_id,
      default_guide_info_id: guide_info_id,
      read_last_guide: read_last_guide,
      new_guide_id: "", //"6H407LD1PAgbSaKaL6r3", //uPKKZPaJzmpyoohs5YuA", //"32lW4QOsdT9VuANaQQhy", //  // "fr9B6WP0Z9IXcrA3m2G9", 6H407LD1PAgbSaKaL6r3
      visiblePrompt: false,
      defaultChapter: "",
      chapter_title: "",
      document_html: this.props.Guide.document,
      ready: false,
      visibleModalMenu: false,
      ModalMenuList: [],
      ModalMenuHeading: null,
      ModalMenuImage: null,
      first_time: true,
      EnteredGuideId: "",
      announce: "",
      //activityMessage: "Downloading guide...",
      //ShowActivityIndicator: false,
    };
  }

  componentDidMount() {
    DataBase.readSettings(this.readSettingsCallback);

    setTimeout(this.timeoutFunc, 5000);
    if (this.props.user_info.uid == null)
      DataBase.onAuthStateChangedMethod(this.onAuthStateChanged);
    // DataBase.deleteAuthUser("FeISpOPtrEbprFShZ9YfDBw6gUf2", null);

    this.load();
    this.props.navigation.addListener("willFocus", this.load);
  }

  timeoutFunc = () => {
    this.setState({ ready: true });
  };

  load = () => {
    //let load_guide_info_id = this.props.route?.params?.load_guide_info_id
    // console.log("load_guide_info_id", load_guide_info_id);
    // if (load_guide_info_id != null) {
    //   this.props.onsetActivityIndicator(true);
    //   setTimeout(this.TurnOffActivityIndicator, 5000);
    //   DataBase.readGuideTransaction(load_guide_info_id, this.readGuideDataReturnNew, this.props.user_info.uid);
    //   return;
    // }
    // console.log("MainScreen displayed", load_guide_info_id);
    if (!this.props.Guide.document.endsWith("<!-- Comment -->"))
      this.props.Guide.document += "<!-- Comment -->";
    else
      this.props.Guide.document = this.props.Guide.document.replace(
        "<!-- Comment -->",
        ""
      );
    this.setState({ document_html: this.props.Guide.document });
  };

  // _guest_user_info = {
  //   distance_unit: "kilometers",
  //   date_format: "Month first",
  //   edit_mode: true,
  //   email: "guest@gmail.com",
  //   first_name: "guest",
  //   last_name: "user",
  //   uid: "guest",
  //   create_date: "",
  //   travel_payouts_marker: "",
  // };

  //_first_AuthStateChanged = true;

  onAuthStateChanged = async (user) => {
    // Registration call: skip the first call with a flag.
    // User signed in: user from parameter is != null.
    // User signed out: user from parameter is == null.
    // Current user changes: user from parameter is != null and last user id is != user id from parameter
    // User token refresh: user from parameter is != null and last user id is == user id from parameter
    // if (this._first_AuthStateChanged == true) {
    //console.log()
    //   this._first_AuthStateChanged = false;
    //   return;
    // }
    if (user) {
      //console.log("onAuthStateChanged user", user.uid);
      //const userRecord = { uid: user.uid, email: user.email };
      //this.props.onSetUserInfo(userRecord);
      //console.log("userRecord:", userRecord);
      // if (user.isAnonymous != true)
      if (this._fb_user_id != null) {
        User.readUser(this._fb_user_id, this.findUserByUIDCallback);
        this._fb_user_id == null;
      } else User.findUserByUID(user.uid, this.findUserByUIDCallback);
    } else {
      //console.log("onAuthStateChanged default_guide_info_id", this.state.default_guide_info_id);
      // const auth = await Facebook.getAuthenticationCredentialAsync();
      // if (!auth) {
      //if (this.props.user_info.uid == null) {
      const _guest_user_info = new User();
      const user_info = _guest_user_info.data;
      this.props.onSetUserInfo(user_info);
      if (this.state.first_time == true)
        DataBase.readGuideTransaction(
          this.state.default_guide_info_id,
          this.readGuideDataReturnNew,
          "guest"
        );
      else
        this.props.onSetAuthorization(
          this.props.guideAttributes,
          user_info.uid
        );
      //}
    }
    this.setState({ first_time: false });
  };

  readSettingsCallback = (res) => {
    //console.log("readSettingsCallback", res.res);
    if (res.pass == true) {
      if (typeof res.res.announce !== "undefined" && res.res.announce !== "") {
        this.setState({ announce: res.res.announce });
      }
      this.props.onSetAppSettings(res.res);
    }
  };

  _last_guide_id = "";

  findUserByUIDCallback = async (res) => {
    //let user_info = this._guest_user_info;
    const _guest_user_info = new User();
    let user_info = _guest_user_info.data;
    //console.log("findUserByUIDCallback", res.res);
    if (res.pass == true) {
      user_info = res.res;
      //console.log("findUserByUIDCallback, user_info", user_info);
    }
    if (
      this.props.user_info.uid == null ||
      this.props.user_info.uid == "guest"
    ) {
      //console.log("onSetUserInfo 2", this.props.user_info);
      this.props.onSetUserInfo(user_info);
    }
    if (user_info.last_guide_id != "" && this.state.read_last_guide == true) {
      //console.log(" go to doesGuideInfoExist", user_info.last_guide_id);
      this._last_guide_id = user_info.last_guide_id;
      DataBase.doesGuideInfoExist(
        user_info.last_guide_id,
        this.doesGuideInfoExistCallback
      );
      return;
    }
    //console.log("Don't go to doesGuideInfoExist");
    DataBase.readGuideTransaction(
      this.state.default_guide_info_id,
      this.readGuideDataReturnNew,
      user_info.uid
    );
  };

  doesGuideInfoExistCallback = (res) => {
    let guide_info_id = this.state.default_guide_info_id;
    //console.log("doesGuideInfoExistCallback", res.pass);
    if (res.pass == true) {
      //console.log("Guide exists");
      guide_info_id = this._last_guide_id;
    }
    //console.log("doesGuideInfoExistCallback", guide_info_id, this.props.user_info.uid);
    DataBase.readGuideTransaction(
      guide_info_id,
      this.readGuideDataReturnNew,
      this.props.user_info.uid
    );
  };
  record_last_guide_read = false;

  readGuideDataReturnNew = (res) => {
    console.log("readGuideDataReturnNew Mainscreen", res.guide_id);
    if (res.pass == true) {
      let GuideObj = new Guide(res.guide_id);
      const guide_json = res.res.data;
      var guide_obj = JSON.parse(guide_json);
      if (this._last_guide_id != "" && this.state.read_last_guide == true) {
        this.setState({ guide_info_id: this._last_guide_id });
        this.props.onSetGuideinfoId(this._last_guide_id);
      } else this.props.onSetGuideinfoId(this.state.guide_info_id);
      console.log("FB guide size is:", guide_json.length);
      const decoded = GuideObj.decodeGuideFb(guide_obj, res.infoDoc);
      if (decoded == true) {
        GuideObj.schedule.getPlaces_InSchedule();
        this.props.onDownloadGuideFb(
          res.guide_id,
          GuideObj.attributes,
          GuideObj,
          res.infoDoc
        );
        let html = "";
        this.props.onModifyGuideAttributes(res.infoDoc);
        this.props.onUpdateDocHTML();
        this.props.onSetOwnerInfo(res.owner_info);
        this.props.onSetCreatorInfo(res.creator_info);
        this.props.onSetGuideinfoId(res.guide_info_id);
        let temp = this.props.GuideStack;
        temp.push(res.guide_info_id);
        this.props.onSetGuideStack(temp);

        console.log(this.props.Guide.attributes);
        if (this.state.announce !== "") {
          const announce = this.state.announce;
          this.setState({ announce: "" });
          setTimeout(
            () =>
              this.props.navigation.navigate("HTMLDisplay", {
                html: announce,
                place: null,
                title: "Announcement",
              }),
            1000
          );
        }
        if (this.record_last_guide_read === true) {
          this.record_last_guide_read = false;
          this.recordLastGuideRead(res.guide_info_id);
        }
        //console.log("res.creator_info", res.creator_info)
      } else {
        console.log("decode failed");
      }
    } else {
      // //console.log(res.res);
    }
    this.setState({
      ready: true,
      document_html: this.props.Guide.document,
      guide_info_id: res.guide_info_id,
    });
    this.record_last_guide_read = false;
    //this.setState({ ready: true, activityMessage: "Downloading Guide..." });
    this.props.onsetActivityIndicator(false);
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

  _attributes = null;
  readGuideInfoCallback = (res) => {
    //selectedAccess("selectGuide", item);
    this._attributes = res.res;
    //console.log("this._attributes", this._attributes);
    this.props.onSetGuideinfoId(this.state.guide_info_id);
    //console.log("res.res.guide_id", res.res.guide_id);
    //DataBase.readGuideData(res.res.guide_id, this.readGuideDataReturnNew);
    DataBase.readGuideTransaction(
      this.state.guide_info_id,
      this.readGuideDataReturnNew,
      this.props.user_info.uid
    );
  };

  updateUserCallback = (res) => {
    //console.log("updateUserCallback", res.pass);
  };

  ShowHome = () => {
    this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
  };

  ShowPlaces = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Places'});
  };

  ShowMap = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    //this.props.onGetMapToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
  };

  ShowSchedule = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.onGetScheduleNames();
    this.props.navigation.navigate('BottomTabs', { screen: 'Schedule'});
  };

  // ShowDocument = () => {
  //   if (this.props.user_info.uid == null) {
  //     Alert.alert("Must be logged in");
  //     return;
  //   }
  //   this.props.onGetPlacesToDisplay(this.props.guide_id);
  //   this.props.onGetDocumentToDisplay(this.props.guide_id);
  //   //global.HTMLContentName = "Itinerary";
  //   this.props.navigation.navigate("HTMLViewer", { html: this.props.Guide.createHTMLItinerary(), title: "Itinerary" });
  // };

  // Not used?
  selectGuide = () => {
    this.props.navigation.navigate("Guides");
  };

  EditGroups = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    this.props.onGetGroupsToDisplay(this.props.guide_id);
    this.props.navigation.navigate("Groups");
  };

  EditCategories = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.GUEST
      ) == false
    ) {
      Alert.alert("Not authorized to change this guide");
      return;
    }
    this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.navigation.navigate("Categories");
  };

  EditDocument = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.GUEST
      ) == false
    ) {
      Alert.alert("Not authorized to change this guide");
      return;
    }
    let html = this.state.document_html; //this.props.document_html;
    if (html == null || html == "" || html == "<!-- Comment -->") {
      html = this.props.Guide.createGuideHTML();
    }
    this.props.navigation.navigate("HTMLEditor", {
      html: html,
      callback: this.editHtmlCallback,
    });
  };

  editHtmlCallback = (html) => {
    //console.log("html1;;;;;;", html);
    //if (!html.includes("<meta http-equiv=")) {
    if (html.startsWith("<style type=")) {
      let html_parts = html.split("</style> ");
      //html_parts = html_parts[1].split("</body></html>");
      html = html_parts[1];
      //console.log("html3;;;;;;", html);
    }
    if (html.includes("<style type=")) {
      let html_parts = html.split("<style type=");
      //html_parts = html_parts[1].split("</body></html>");
      html = html_parts[0];
      //console.log("html2;;;;;;", html);
    }
    //} else console.log("editHtmlCallback: <meta http-equiv=");
    //this.props.onUpdateDocHTML();
    //this.props.Guide.document = html;
    this.props.Guide.document = html;
    this.setState({ document_html: html });
    //this.saveHTML();
  };

  EditChapters = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.GUEST
      ) == false
    ) {
      Alert.alert("Not authorized to change this guide");
      return;
    }
    this.props.onGetChaptersToDisplay(this.props.guide_id);
    this.props.navigation.navigate("Chapters");
    //this.props.navigation.navigate("SectionsDialog");
  };

  ShowSections = () => {
    this.props.onGetSectionsToDisplay(this.props.guide_id);
    this.props.navigation.navigate("Sections");
  };

  showUserDetails = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in to view or change settings");
      return;
    }
    this.props.navigation.navigate("UserDetails");
  };

  editUserDetails = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in to view or change settings");
      return;
    }
    this.props.navigation.navigate("UserEdit");
  };

  showSettings = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in to view or change settings");
      return;
    }
    this.props.navigation.navigate("Settings");
  };

  onSelectSection = (section) => {
    //console.log("onSelectSection", JSON.stringify(this.state.selectedSection), JSON.stringify(section));
    if (JSON.stringify(this.state.selectedSection) == JSON.stringify(section)) {
      this.setState({ selectedSection: null });
      this.props.onSelectSection(null);
      // //console.log("unselected");
      return;
    }
    this.setState({ selectedSection: section });
    this.props.onSelectSection(section);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetDocumentToDisplay(this.props.guide_id);
    //global.HTMLContentName = "Section";
    this.props.navigation.navigate("HTMLViewer", {
      html: this.props.Guide.getsectionHTML(section),
      title: section.Title,
    });
    //console.log(section);
  };

  onSelectChapter = (item) => {
    //console.log(item);
  };

  purchaseTickets = (item) => {
    //global.HTMLContentName = "Purchase Tickets";
    this.props.navigation.navigate("HTMLViewer", {
      html: Common.purchaseTicketsHTML(this.props.creator_info),
      title: "Purchase tickets",
    });
  };

  ShowGuideDetails = () => {
    //this.props.navigation.navigate("GuideDetails", { guideAttributes: this.props.Guide.attributes });

    this.props.navigation.navigate("GuideEdit", {
      mode: "VIEW",
      guideAttributes: this.props.Guide.attributes,
      guide_info_id: this.props.guide_info_id,
    });
  };

  WhatsAppGuideLink = () => {
    let whatsapp = `whatsapp://send?text=Use this link for the web version: https://andiamoplaces.com?id=${this.props.guide_info_id} or download the mobile app`;
    Linking.openURL(whatsapp);
  };

  EmailGuideLink = () => {
    let mailto =
      Platform.OS === "android"
        ? `mailto:?cc=&subject=Link to guide&body=Use this link for the web version: https://andiamoplaces.com?id=${this.props.guide_info_id} or download the mobile app`
        : `mailto:?cc=&subject=Link to guide&body=Use this link for the web version: https://andiamoplaces.com?id=${this.props.guide_info_id} or download the mobile app`;
    Linking.openURL(mailto);
  };

  DisplayGuideLink = () => {
    Alert.alert(`https://andiamoplaces.com?id=${this.props.guide_info_id}`);
  };

  LaunchInWebApp = () => {
    let webApp = `https://andiamoplaces.com?id=${this.props.guide_info_id}`;
    Linking.openURL(webApp);
  };

  rateGuide = () => {
    this.props.navigation.navigate("ReviewDialog");
  };

  downloadFromFireBase = (guide_type) => {
    this.props.onSetGuideType(guide_type);
    this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'GuideDownload'}, {
      callback: this.GuideDownloadCallback,
    });
  };

  GuideDownloadCallback = (guide_info_id) => {
    //console.log("GuideDownloadCallback");
    //this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
    //this.props.navigation.replace("MainScreen");
    if (typeof this.props.Guide.document != "undefined")
      this.setState({
        document_html: this.props.Guide.document,
        guide_info_id: guide_info_id,
      });
  };

  downloadLegacyguides = () => {
    this.props.navigation.navigate("GuidesOnline", {
      callback: this.downloadLegacyguidesCallback,
    });
  };

  downloadLegacyguidesCallback = () => {
    if (typeof this.props.Guide.document != "undefined")
      this.setState({ document_html: this.props.Guide.document });
  };

  loadLocalGuide = () => {
    const local_guide = LocalStorage.getData("Andiamo_Guide", local_guide);
    if (local_guide == null) return;
  };

  saveGuide = () => {
    this.createSaveMenu();
  };

  createSaveMenu = () => {
    let menuList = [
      {
        label: "Save Guide To Cloud",
        method: this._saveGuide,
        icon: null,
        visible: true,
      },
      {
        label: "Save Guide To Device",
        method: this.writeGuideToDirectory,
        icon: null,
        visible: true,
      },
      {
        label: "New Guide",
        method: this.newGuide,
        icon: null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        label: "Copy Guide",
        method: this.copyGuide,
        icon: null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        label: "Clear Guide Content",
        method: this.deleteGuideContent,
        icon: null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      // {
      //   label: "Overwrite Guide",
      //   method: this.overWriteGuide,
      //   icon: null,
      //   visible: this.props.user_info.edit_mode != "Off",
      // },
      {
        label: "Open Guide using ID",
        method: this.OpenGuideUsingId,
        icon: null,
        visible: true,
      },
      {
        label: "Import Places from KML/KMZ",
        method: this.importKML,
        icon: null,
        visible: true,
      },
      // {
      //   label: "Export Places to KML",
      //   method: this.exportKML,
      //   icon: null,
      //   visible: true,
      // },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "File Menu",
      ModalMenuImage: (
        <FontAwesome
          name="save"
          size={30}
          color={COLORS.GRAY}
          marginRight={10}
        />
      ),
    });
    // this.props.navigation.navigate("MenuList", {
    //   selectionList: menuList,
    //   selectedItems: [],
    //   callBack: this.selectZoomCallBack,
    //   edit_type: "Zoom Level",
    //   title: "Guide Menu",
    //   selectText: "Select zoom",
    //   mode: "uni",
    // });
  };

  exportKML = () => {
    // let whatsapp = `data:text/html,Hello World!`;
    // Linking.openURL(whatsapp);

    // return;
    this.props.navigation.navigate("GuideExport", {
      callback: this.GuideExportCallback,
    });
  };

  GuideExportCallback = () => {};

  importKML = () => {
    this.props.navigation.navigate("KMLInput", {
      callback: this.importKMLCallback,
      add_place_to_map: this.addPlaceToMap,
    });
  };

  importKMLCallback = () => {
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    //this.fitAllPlaces();
  };

  saveGuideToCloud = () => {
    // const local_guide = new GuideLocal(this.props.Guide, this.props.guide_info, this.props.user_info, this.props.owner_info)
    // LocalStorage.storeData("Andiamo_Guide", local_guide);
    if (this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert("In GUEST mode. Must be logged in to save guides.");
      return;
    }
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.MODIFY
      ) == false
    ) {
      Alert.alert("Not authorized to save this guide");
      return;
    }
    //max is 1,024,000
    if (JSON.stringify(this.props.Guide).length > 1000000) {
      Alert.alert(
        "Guide is too big (> 1,000,000 bytes). Try making it smaller or splitting it into multiple smaller guides)."
      );
      return;
    }

    Alert.alert(
      "Confirmation",
      "Save this Guide to cloud?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._saveGuide() },
      ],
      { cancelable: false }
    );
  };

  _saveGuide = () => {
    if (this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert("In GUEST mode. Must be logged in to save guides.");
      return;
    }
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.MODIFY
      ) == false
    ) {
      Alert.alert("Not authorized to save this guide");
      return;
    }
    //max is 1,024,000
    if (JSON.stringify(this.props.Guide).length > 1000000) {
      Alert.alert(
        "Guide is too big (> 1,000,000 bytes). Try making it smaller or splitting it into multiple smaller guides)."
      );
      return;
    }
    this.props.onsetActivityIndicator(true);
    setTimeout(this.TurnOffActivityIndicator, 5000);
    DataBase.batchedWriteGuide(
      this.props.Guide,
      this.props.guide_id,
      this.props.guide_info_id,
      this.props.user_info,
      "modify",
      this.batchSaveGuideCallback
    );
  };

  // batchSaveGuideCallback = (res) => {
  //   this.setState({ ShowActivityIndicator: false });
  //   if (res.pass != true) {
  //     ///this.props.onsetActivityIndicator(false);
  //     //console.log("batchSaveGuideCallback: Error saving guide", res);
  //     Alert.alert("Error saving guide");
  //     return;
  //   }
  //   //console.log("batchSaveGuideCallback: Success", res.pass);
  //   //this.props.onsetActivityIndicator(false);
  //   this.props.onModifyGuide(this.props.Guide);
  //   Alert.alert("Guide saved");
  // };

  batchSaveGuideCallback = (res) => {
    this.props.onsetActivityIndicator(false);
    if (res.pass != true) {
      //console.log("batchSaveGuideCallback: Error saving guide", res);
      Alert.alert("Error saving guide");
      return;
    }
    //console.log("batchSaveGuideCallback: Success", res.pass);
    this.props.onModifyGuide(this.props.Guide);
    Alert.alert(
      `Guide saved in cloud. ${JSON.stringify(this.props.Guide).length}`
    );
  };

  deleteGuideContent = () => {
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.COPY
      ) == false
    ) {
      Alert.alert("Not authorized to copy or write this guide");
      return;
    }

    Alert.alert(
      "Confirmation",
      "This will delete ALL content in this guide. Continue?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this.props.onDeleteGuideContent() },
      ],
      { cancelable: false }
    );
  };

  overWriteGuide = () => {
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.COPY
      ) == false
    ) {
      Alert.alert("Not authorized to copy or write this guide");
      return;
    }
    if (this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert(
        "Cannot overwrite guides in guest mode. You must be registered and logged in"
      );
      return;
    }

    Alert.alert(
      "Confirmation",
      "This will update content of another guide with this guide. Continue?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this.selectGuideToOverWrite() },
      ],
      { cancelable: false }
    );
  };

  selectGuideToOverWrite = () => {
    //console.log("selectGuide");
    //this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'GuideDownload'}, {
      mode: "link",
      modify_only: true,
      callback: this.selectGuideCallback,
    });
  };

  selectGuideCallback = (guide_info) => {
    //console.log("selectGuideCallback", guide_info.guide_id);
    this._overWriteGuide(guide_info.guide_id, guide_info.guide_info_id);
    //this.setState({ guideID: guide_info.guide_id, guideName: guide_info.guide_name });
  };

  _overWriteGuide = (guide_id, guide_info_id) => {
    //console.log("overwriting guide_id:", guide_id);
    this.props.onsetActivityIndicator(true);
    setTimeout(this.TurnOffActivityIndicator, 5000);
    DataBase.batchedWriteGuide(
      this.props.Guide,
      this.props.guide_id,
      this.props.guide_info_id,
      this.props.user_info,
      "overwrite",
      this.overWriteGuideCallback,
      guide_id,
      guide_info_id
    );
  };

  overWriteGuideCallback = (res) => {
    console.log("overWriteGuideCallback", res);
    if (res.pass != true) {
      this.props.onsetActivityIndicator(false);
      //console.log("batchSaveGuideCallback: Error saving guide", res);
      return;
    }
    this.props.onsetActivityIndicator(false);
    //console.log("batchSaveGuideCallback: Success", res.pass);
    //this.props.onModifyGuide(this.props.Guide);
    Alert.alert("Guide overwritten");
  };

  copyGuide = () => {
    if (this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert(
        "Cannot copy guides in guest mode. You must be registered and logged in"
      );
      return;
    }
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.COPY
      ) == false
    ) {
      Alert.alert("You are not authorized to copy this guide");
      return;
    }
    //this.props.user_info.edit_mode != "Off" && this.props.Authorization >= AUTHORIZATION_LEVEL.COPY;
    Alert.alert(
      "Confirmation",
      "Make a copy of this Guide?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._batchedCopyGuide() },
      ],
      { cancelable: false }
    );
  };

  _copiedGuideID = null;

  _batchedCopyGuide = () => {
    this.props.onsetActivityIndicator(true);
    setTimeout(this.TurnOffActivityIndicator, 5000);
    //this.props.Guide.user_id = this.props.user_info.uid;
    this._copiedGuideID = this.props.Guide.guid_id;
    DataBase.batchedWriteGuide(
      this.props.Guide,
      null,
      null,
      this.props.user_info,
      "copy",
      this.batchCopyGuideCallback
    );
  };

  batchCopyGuideCallback = (res) => {
    this.props.onsetActivityIndicator(false);
    if (res.pass != true) {
      return;
    }
    this.setState({
      new_guide_id: res.new_doc_ref.id,
      new_guide_info: res.new_info_ref.id,
      guide_info_id: res.new_info_ref.id,
    });
    this.record_last_guide_read = true;
    DataBase.readGuideTransaction(
      res.new_info_ref.id,
      this.readGuideDataReturnNew,
      this.props.user_info.uid
    );
    DataBase.incrementCopiesTransaction(
      this._copiedGuideID,
      this.incrementCopiesTransaction
    );
  };

  incrementCopiesTransaction = () => {};

  addGuideInfoCallback = (res) => {
    if (res.pass != true) {
      return;
    }
    this.setState({ new_guide_info: res.res });
    DataBase.readGuideInfo(res.res, this.readGuideInfoCallback);
  };

  uploadImage = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Not authorized to upload images for this guide");
      return;
    }
    this.props.navigation.navigate("ImageDialog", {
      mode: "upload",
      multi: true,
    });
  };

  highlishtSection = (section) => {
    // //console.log("highlishtSection");
    if (this.state.selectedSection == null) return "transparent";
    if (JSON.stringify(this.state.selectedSection) == JSON.stringify(section)) {
      // //console.log("highlishtSection found");
      return `#ccff99`;
    }
    return "transparent";
    //this.props.onSelectSection(null);
  };

  editGuideInfo = () => {
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.GUEST
      ) == false
    ) {
      Alert.alert("Not authorized to change this guide");
      return;
    }
    //console.log("this.props.Guide.attributes ", this.props.Guide.attributes);
    this.props.navigation.navigate("GuideEdit", {
      mode: "UPDATE",
      guideAttributes: this.props.Guide.attributes,
      callback: this.editguideInfoCallback,
    });
  };

  editguideInfoCallback = (guideAttributes) => {
    //console.log("editguideInfoCallback", guideAttribute);
    //this.props.Guide.modifyAttributes(guideAttributes);
    //console.log("editguideInfoCallback");
    this.props.onUpdateDocHTML();
  };

  showAbout = (guide_id) => {
    let html = this.props.AppSettings.about;
    //html = "Version " + Constants.expoConfig.version + "<br>" + html;
    //console.log("Version", Constants.expoConfig.version);
    this.props.navigation.navigate("HTMLViewer", {
      html: html,
      title: `Andiamo V. ${Constants.expoConfig.version}`,
    });
  };

  showVideos = () => {
    this.props.navigation.navigate("HTMLViewer", {
      html: this.props.AppSettings.help_videos,
      title: "Videos",
    });
  };

  showFAQs = () => {
    this.props.navigation.navigate("HTMLViewer", {
      html: this.props.AppSettings.faqs,
      title: "FAQs",
    });
  };

  showGuidelines = () => {
    this.props.navigation.navigate("HTMLViewer", {
      html: this.props.AppSettings.guidelines,
      title: "Guidelines",
    });
  };

  showDocs = () => {
    this.props.navigation.navigate("HTMLViewer", {
      html: this.props.AppSettings.help_document,
      title: "Create a Guide",
    });
  };

  contactUs = () => {
    let mailto =
      Platform.OS === "android"
        ? "mailto:andiamotravelapp@gmail.com?cc=&subject=Feedback&body="
        : "mailto:andiamotravelapp@gmail.com?cc=&subject=Feedback&body=";
    Linking.openURL(mailto);
    //this.props.navigation.navigate("Help", { type: "email" });
  };

  dataSecurity = () => {
    const ds = `<!DOCTYPE html>
    <html>
      <head>
        <meta http-equiv="content-type" content="text/html; charset=UTF-8">
        <title></title>
      </head>
      <body>
        <h2>Who we are</h2>
        <p>Our website address is: http://andiamotravelapp.com/</p>
        <p>Our web app address is: https://andiamoplaces.com/</p>
        <h2>General</h2>
        <p>We do not share any of your data.</p>
        <p>We only store data that you explicitly ask us to store, e.g. images and
          travel guides/journals.</p>
        <h2>Media</h2>
        <p>If you upload images, they will be stored on our server, and they are
          only available for you to add to your travel guides and journals.</p>
        <p>You can choose to keep those travel guides and journals private or share
          them with others.</p>
        <h2>Email and Password</h2>
        <p>If you register, we store your email and password (encrypted), so that we
          can authenticate you when you log in.</p>
        <p>We also use the email when you request a password reset e.g. forgot
          password. You can optionally give us you first and last name, which we
          store, but do not share.</p>
        <h2>Delete Account</h2>
        <p>You can delete your account at any time. All of your data will be
          permanently deleted</p>
        <h2>Data Leaving the Device<br>
        </h2>
        <p>All data that leaves the device is encrypted e.g. email address and
          password</p>
        <h2>Reviews</h2>
        <p>Reviews that you leave on travel guides can be seen by anyone that is
          registered.</p>
        <h2>Location</h2>
        <p>Your location is not shared. You can ask the app to show your location on
          the map.</p>
      </body>
    </html>
    `;
    this.props.navigation.navigate("HTMLViewer", {
      html: ds,
      title: "Data Security",
    });
  };

  WebSite = () => {
    const web_site = "https://andiamotravelapp.com/";
    Linking.openURL(web_site);
  };

  login = () => {
    this._fb_user_id = null;
    this.props.navigation.navigate("Login", {
      mode: "Login",
      callback: this.loginCallback,
      callback2: this.loginCallback2,
    });
  };

  loginCallback = () => {
    //if (this.props.Guide != null) {
    //const authorization = this.props.Guide.setAuthorization(this.props.guideAttributes, this.props.user_info.uid);
    //this._fb_user_id = null;
    this.props.onSetAuthorization(
      this.props.guideAttributes,
      this.props.user_info.uid
    );
    //}
    //console.log(
    //   "loginCallback this.props.guideAttributes***",
    //   this.props.guideAttributes,
    //   "this.props.user_info.uid^^^",
    //   this.props.user_info.uid
    // );
    //this.setState({ ready:  });
  };

  _fb_user_id = null;
  loginCallback2 = (fb_user_id) => {
    //console.log("loginCallback2", fb_user_id);
    this._fb_user_id = fb_user_id;
  };

  logout = () => {
    Alert.alert(
      "Confirmation",
      "Do you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._logout() },
      ],
      { cancelable: false }
    );
  };

  _logout = () => {
    this.props.onsetActivityIndicator(true);
    setTimeout(this.TurnOffActivityIndicator, 5000);
    //if (this.props.FBCredentials != null) this.FBlogOut();
    DataBase.Logout(this.logoutCallback);
  };

  cancelAccount = () => {
    Alert.alert(
      "Confirmation",
      "Do you want to delete your account? Note: all of your guides and images will be deleted!",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this.getUserGuideDocIDs() },
      ],
      { cancelable: false }
    );
  };

  getUserGuideDocIDs = () => {
    this.props.onsetActivityIndicator(true);
    setTimeout(this.TurnOffActivityIndicator, 8000);
    DataBase.getUserGuideDocIDs(
      this.props.user_info.uid,
      this.getUserGuideDocIDsCallback
    );
  };

  getUserGuideDocIDsCallback = (res) => {
    if (res.pass == true) {
      console.log("getUserGuideDocIDsCallback");
      DataBase.removeGuidesFromIDs(
        res.guide_info_ids,
        res.guide_data_ids,
        this.deleGuidesCallback
      );
    } else {
      this.props.onsetActivityIndicator(false);
      console.log("getUserGuideDocIDsCallback error");
      Alert.alert("Error Deleting Account, check internet and try again");
    }
  };

  deleGuidesCallback = (res) => {
    if (res.pass == true) {
      console.log("deleGuidesCallback");
      DataBase.getUserImages(
        this.props.user_info.uid,
        this.getFileMetadataCallback
      );
    } else {
      this.props.onsetActivityIndicator(false);
      console.log("deleGuidesCallback error");
      Alert.alert("Error Deleting Account, check internet and try again");
    }
  };

  metaIDs = [];
  getFileMetadataCallback = (res) => {
    if (res.pass == false) {
      this.props.onsetActivityIndicator(false);
      console.log("getFileMetadataCallback error");
      Alert.alert("Error Deleting Account, check internet and try again");
      return;
    }
    console.log("getFileMetadataCallback");
    let storageURLs = [];
    res.res.forEach((image) => {
      this.metaIDs.push(image.id);
      storageURLs.push(image.data.url_m);
      storageURLs.push(image.data.url);
    });
    console.log("Images", storageURLs);
    DataBase.deleteFromStorage(storageURLs, this.deleteFromStorageCallback);
  };

  error_received = false;
  deleteFromStorageCallback = (res) => {
    this.error_received = false;
    if (res.pass) {
      console.log("deleteFromStorageCallback");
      DataBase.deleteImageMeta(this.metaIDs, this.deleteImageMetaCallback);
    } else if (this.error_received === false) {
      this.error_received = true;
      //Alert.alert("Error Deleting Account, check internet and try again");
      DataBase.deleteImageMeta(this.metaIDs, this.deleteImageMetaCallback);
    }
  };

  deleteImageMetaCallback = (res) => {
    if (res.pass) {
      console.log("deleteImageMetaCallback");
      DataBase.DeleteUser(this.props.user_info.uid, this.DeleteUserCallback);
    } else if (this.error_received === false) {
      this.error_received = true;
      this.props.onsetActivityIndicator(false);
      console.log("deleteImageMetaCallback");
      Alert.alert("Error Deleting Account, check internet and try again");
    }
  };

  // getUserImages = () => {
  //   DataBase.getUserImages(this.props.user_info.uid, this.getFileMetadataCallback);
  // };

  DeleteUserCallback = (res) => {
    if (res.pass == true) {
      console.log("DeleteUserCallback");
      DataBase.DeleteAuthUser(this.DeleteAuthUserCallback);
    } else {
      console.log("DeleteUserCallback error: ", res.error);
      DataBase.DeleteAuthUser(this.DeleteAuthUserCallback);
      // this.props.onsetActivityIndicator(false);
      // Alert.alert("Error Deleting Account, check internet and try again");
    }
  };

  // DeleteAuthUserCallback = (res) => {
  //   this.props.onsetActivityIndicator(false);
  //   if (res.pass == true) {
  //     Alert.alert("Account deleted");
  //   } else {
  //     Alert.alert("Error Deleting Account, check internet and try again");
  //   }
  // };

  DeleteAuthUserCallback = (res) => {
    if (res.pass == true) {
      console.log("DeleteAuthUserCallback");
      const user_info = {
        distance_unit: "kilometers",
        date_format: "Month first",
        edit_mode: false,
        email: "guest@gmail.com",
        first_name: "guest",
        last_name: "user",
        uid: "guest",
        create_date: "",
        travel_payouts_marker: "",
      };
      this.props.onSetUserInfo(user_info);
      this.props.onsetActivityIndicator(false);
      Alert.alert("Account deleted");
    } else {
      this.props.onsetActivityIndicator(false);
      console.log("DeleteAuthUserCallback error");
      if (res.error.includes("authentication"))
        Alert.alert(
          "This operation requires recent authentication. Log in again before retrying this request."
        );
      else Alert.alert("Error Deleting Account, check internet and try again");
    }
  };

  // FBlogOut = async () => {
  //   const auth = await Facebook.getAuthenticationCredentialAsync();
  //   if (auth) await Facebook.logOutAsync();
  //   this.props.onsetActivityIndicator(false);
  //   //console.log(await logout.json());
  // };

  register = () => {
    this.props.navigation.navigate("Login", {
      mode: "Register",
      callback: this.loginCallback,
      callback2: this.loginCallback2,
    });
  };

  resetPassword = () => {
    this.props.navigation.navigate("Login", { mode: "Forgot Password" });
  };

  logoutCallback = (res) => {
    //console.log(res);
    this.props.onsetActivityIndicator(false);
    if (res.pass == true) {
      const user_info = {
        distance_unit: "kilometers",
        date_format: "Month first",
        edit_mode: false,
        email: "guest@gmail.com",
        first_name: "guest",
        last_name: "user",
        uid: "guest",
        create_date: "",
        travel_payouts_marker: "",
      };
      this.props.onSetUserInfo(user_info);
    }
  };

  newGuide = () => {
    if (this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert(
        "Message",
        "Cannot create new guides in guest mode. You must be registered and logged in"
      );
      return;
    }
    Alert.alert(
      "Confirmation",
      "This will erase any unsaved changes to the current guide. Continue?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._newGuide() },
      ],
      { cancelable: false }
    );
    //this._newGuide();
  };

  _newGuide = () => {
    //this.setState({ ready: false, activityMessage: "Ceating New Guide..." });
    this.props.onsetActivityIndicator(true);
    setTimeout(this.TurnOffActivityIndicator, 5000);
    let new_guide_attributes = new GuideAttributes(
      "New Guide",
      "",
      null,
      "English",
      0,
      [],
      []
    );
    //console.log(new_guide_attributes);
    this.newGuideCallback(new_guide_attributes);
    // this.props.navigation.navigate("GuideEdit", {
    //   mode: "ADD",
    //   guideAttributes: null,
    //   callback: this.newGuideCallback,
    // });
  };

  newGuideCallback = (guideAttributes) => {
    //console.log("newGuideCallback");
    this._attributes = guideAttributes;
    let GuideObj = new Guide("new");
    //console.log("newGuideCallback", JSON.stringify(this._attributes));
    let decoded = GuideObj.decodeGuideFb(GuideObj, this._attributes);
    GuideObj.user_id = this.props.user_info.uid;
    //DataBase.addGuideData(GuideObj, this.addGuideDataCallbackNewGuide);
    DataBase.batchedWriteGuide(
      GuideObj,
      null,
      null,
      this.props.user_info,
      "new",
      this.addGuideDataCallbackNewGuide
    );
  };

  addGuideDataCallbackNewGuide = (res) => {
    //console.log("addGuideDataCallbackNewGuide");
    if (res.pass != true) {
      this.props.onsetActivityIndicator(false);
      return;
    }
    this.record_last_guide_read = true;
    DataBase.readGuideTransaction(
      res.new_info_ref.id,
      this.readGuideDataReturnNew,
      this.props.user_info.uid
    );
  };

  GuideIdChanged = (text) => {
    this.setState({ EnteredGuideId: text });
  };

  _place_operation = "Favorite";

  EditFavorite = () => {
    this._place_operation = "Favorite";
    this.selectPlaces();
  };

  EditVisited = () => {
    this._place_operation = "Visited";
    this.selectPlaces();
  };

  EditMustSee = () => {
    this._place_operation = "MustSee";
    this.selectPlaces();
  };

  EditHidden = () => {
    this._place_operation = "Hidden";
    this.selectPlaces();
  };

  selectPlaces = () => {
    let selectedPlaces = [];
    let places = this.props.Guide.places.getPlacesToDisplay(null);
    //console.log("places", places);
    //console.log("this._place_operation", this._place_operation);
    let count = 0;
    places.forEach((place) => {
      if (
        (this._place_operation === "Favorite" && place.Favorite === true) ||
        (this._place_operation === "Visited" && place.Visited === true) ||
        (this._place_operation === "MustSee" && place.MustSee === true) ||
        (this._place_operation === "Hidden" && place.Hidden === true)
      ) {
        selectedPlaces.push({
          label: place.name,
          name: place.name,
          value: place.value,
        });
        count++;
      }
    });
    //console.log("selectedPlaces, count", selectedPlaces, count);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: places,
      selectedItems: selectedPlaces,
      callBack: this.selectPlacesCallBack,
      title: "Places",
      selectText: "Select Places",
    });
  };

  selectPlacesCallBack = (Places) => {
    if (Places == null) return;
    this.props.onSetPlacesAttribute(Places, this._place_operation);
  };

  bookColor = () => {
    //console.log("this.props.Authorization", this.props.Authorization);
    if (this.props.Authorization == AUTHORIZATION_LEVEL.MODIFY)
      return COLORS.GREEN;
    else if (this.props.Authorization == AUTHORIZATION_LEVEL.COPY)
      return COLORS.YELLOW;
    else if (this.props.Authorization == AUTHORIZATION_LEVEL.READ)
      return COLORS.ORANGE;
    else if (this.props.Authorization == AUTHORIZATION_LEVEL.GUEST)
      return COLORS.GRAY;
    else return COLORS.RED;
  };

  createUserMenu = () => {
    let menuList = [
      {
        label: "Login",
        method: this.login,
        icon: null,
        visible:
          this.props.user_info.uid == null ||
          this.props.Authorization == AUTHORIZATION_LEVEL.GUEST,
      },
      {
        label: "Logout",
        method: this.logout,
        icon: null,
        visible:
          this.props.user_info.uid != null &&
          this.props.Authorization != AUTHORIZATION_LEVEL.GUEST,
      },
      {
        label: "Register",
        method: this.register,
        icon: null,
        visible:
          this.props.user_info.uid == null ||
          this.props.Authorization == AUTHORIZATION_LEVEL.GUEST,
      },
      {
        label: "Delete Account",
        method: this.cancelAccount,
        icon: null,
        visible:
          this.props.user_info.uid != null &&
          this.props.Authorization != AUTHORIZATION_LEVEL.GUEST,
      },
      {
        label: "Reset Password",
        method: this.resetPassword,
        icon: null,
        visible: true,
      },
      {
        label: "User details",
        method: this.editUserDetails,
        icon: null,
        visible: this.props.Authorization > AUTHORIZATION_LEVEL.NONE,
      },
      {
        label: "Settings",
        method: this.showSettings,
        icon: null,
        visible: this.props.Authorization > AUTHORIZATION_LEVEL.GUEST,
      },
      {
        label: "Content Font Zoom",
        method: this.selectZoom,
        icon: null,
        visible: true,
      },
      {
        label: "Upload Images",
        method: this.uploadImage,
        icon: null,
        visible:
          this.props.user_info.edit_mode != "Off" &&
          this.props.Authorization != AUTHORIZATION_LEVEL.GUEST,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "User Menu",
      ModalMenuImage: (
        <FontAwesome
          name="user"
          size={30}
          color={COLORS.GRAY}
          marginRight={10}
        />
      ),
    });
  };

  PreviousGuide = () => {
    if (this.props.GuideStack.length < 1) {
      this.props.onSetGuideStack([]);
      return;
    }
    //console.log(this.props.GuideStack);
    if (this.props.GuideStack.length < 2) return;
    let guide_info_id = this.props.GuideStack[this.props.GuideStack.length - 2];
    let temp = this.props.GuideStack;
    temp.pop();
    temp.pop();
    this.props.onSetGuideStack(temp);
    this.props.onsetActivityIndicator(true);
    setTimeout(this.TurnOffActivityIndicator, 5000);
    DataBase.readGuideTransaction(
      guide_info_id,
      this.readGuideDataReturnNew,
      this.props.user_info.uid
    );
  };

  createGuideMenu = () => {
    let menuList = [
      {
        label: "Refresh Guide",
        method: this.RefreshGuide,
        icon: null,
        visible: true,
      },
      // {
      //   label: "Search My Guides",
      //   method: () => this.downloadFromFireBase("Mine"),
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Search Featured Guides",
      //   method: () => this.downloadFromFireBase("Featured"),
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Search Shared Guides",
      //   method: () => this.downloadFromFireBase("Shared"),
      //   icon: null,
      //   visible: true,
      // },
      {
        label: "Travel Wizard",
        method: this.showTravelWizard,
        icon: null,
        visible: true,
      },
      {
        label: "Guide Creator",
        method: this.showGuideCreator,
        icon: null,
        visible: true,
      },
      // {
      //   label: "Open Guide using ID",
      //   method: this.OpenGuideUsingId,
      //   icon: null,
      //   visible: true,
      // },
      {
        label: "Previous Guide",
        method: this.PreviousGuide,
        icon: null,
        visible: this.props.GuideStack.length > 1,
      },
      // {
      //   label: "Old guides",
      //   method: this.downloadLegacyguides,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "New Guide",
      //   method: this.newGuide,
      //   icon: null,
      //   visible: this.props.user_info.edit_mode != "Off",
      // },
      // {
      //   label: "Copy Guide",
      //   method: this.copyGuide,
      //   icon: null,
      //   visible: this.props.user_info.edit_mode != "Off",
      // },
      // {
      //   label: "Overwrite Guide",
      //   method: this.overWriteGuide,
      //   icon: null,
      //   visible: this.props.user_info.edit_mode != "Off",
      // },
      // {
      //   label: "Import/Export Guide",
      //   method: this.importExportGuide,
      //   icon: null,
      //   visible: this.props.user_info.edit_mode != "Off",
      // },
      // {
      //   label: "Read Guide Locally",
      //   method: this.readGuideFromDirectory,
      //   icon: null,
      //   visible: this.props.user_info.edit_mode != "Off",
      // },
      {
        label: "Create Journal from Photos",
        method: this.CreateJournalFromPhotos,
        icon: null,
        visible: true,
      },
      {
        label: "Rate this Guide",
        method: this.rateGuide,
        icon: null,
        visible: this.props.Authorization >= AUTHORIZATION_LEVEL.READ,
      },
      {
        label: "Guide Info",
        method: this.ShowGuideDetails,
        icon: null,
        visible: true,
      },
      {
        label: "WhatsApp Guide Link",
        method: this.WhatsAppGuideLink,
        icon: null,
        visible: true,
      },
      {
        label: "Email Guide Link",
        method: this.EmailGuideLink,
        icon: null,
        visible: true,
      },
      // {
      //   label: "Import from KML",
      //   method: this.readFile,
      //   icon: null,
      //   visible: true,
      // },
      {
        label: "Launch In Web App",
        method: this.LaunchInWebApp,
        icon: null,
        visible: true,
      },
      {
        label: "Guide Settings",
        method: this.LaunchGuideSettings,
        icon: null,
        visible: true,
      },
      {
        label: "Translate Guide",
        method: () => this.props.navigation.navigate("GuideTranslate"),
        icon: null,
        visible: true,
      },
    ];
    // this.props.navigation.navigate("MenuList", {
    //   selectionList: menuList,
    //   selectedItems: [],
    //   callBack: this.selectZoomCallBack,
    //   edit_type: "Zoom Level",
    //   title: "Guide Menu",
    //   selectText: "Select zoom",
    //   mode: "uni",
    // });
    // this.props.navigation.navigate("MenuDialog", {
    //   ModalMenuList: menuList,
    //   ModalMenuHeading: "Guide Menu",
    //   ModalMenuImage: <FontAwesome name="book" size={30} color={COLORS.GRAY} marginRight={10} />,
    // });
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Guide Menu",
      ModalMenuImage: (
        <FontAwesome
          name="save"
          size={30}
          color={COLORS.GRAY}
          marginRight={10}
        />
      ),
    });

    // this.setState({
    //   visibleModalMenu: true,
    //   ModalMenuList: menuList,
    //   ModalMenuHeading: "Guide Menu",
    //   ModalMenuImage: <FontAwesome name="book" size={30} color={COLORS.GRAY} marginRight={10} />,
    // });
  };

  // readFile = () => {
  //   const rootPath = RNFS.DocumentDirectoryPath;
  //   readFile = async () => {
  //     const path = rootPath + "/rn.txt";
  //     var content = await RNFS.readFile(path, "utf8");
  //     return content;
  //   };
  // };

  CreateJournalFromPhotos = () => {
    this.props.navigation.navigate("ImageDialog", {
      mode: "select",
      multi: true,
      Exif: true,
      updateImage: this.CreateJournalFromPhotosCallBack,
    });
  };

  CreateJournalFromPhotosCallBack = (images) => {
    //console.log(images);
    let schedule = "";
    let scheds = this.props.Guide.schedule.geScheduleNames();
    for (let s = 1; s < 99999; s++) {
      schedule = `Photo${s}`;
      let found = false;
      for (let x = 1; x < scheds.length; x++) {
        if (schedule === scheds[x].label) found = true;
      }
      if (found === false) break;
    }
    let num_exif = 0;
    let exif_images = [];
    for (let i = 0; i < images.length; i++) {
      if (typeof images[i].exif_data === "undefined") continue;

      if (
        typeof images[i].exif_data.date === "undefined" ||
        typeof images[i].exif_data.longitude === "undefined" ||
        typeof images[i].exif_data.latitude === "undefined"
      )
        continue;
      exif_images.push(images[i]);
      num_exif++;
    }
    exif_images.sort((a, b) => {
      const at = DateTime.fromISO(a.exif_data.date);
      const bt = DateTime.fromISO(b.exif_data.date);
      return at < bt ? -1 : at > bt ? 1 : 0;
    });
    for (let i = 0; i < exif_images.length; i++) {
      // Add Place
      let _name =
        exif_images[i].name === "" ? "New Place" : exif_images[i].name;
      if (_name.toUpperCase().includes(".JPG")) _name = _name.slice(0, -4);
      let place = this.addPlaceToMap(
        "Icon",
        {
          Lat: exif_images[i].exif_data.latitude,
          Longi: exif_images[i].exif_data.longitude,
        },
        null,
        {
          name: _name,
          info: "",
          imgURL: exif_images[i].url_m,
          imgURL_t: exif_images[i].url,
          poi_img: "208",
          // Group: "21",
          // Category: "117",
        }
      );
      //let image_date = DateTime.fromISO(exif_images[i].exif_data.date);
      let _date = exif_images[i].exif_data.date;
      //console.log("CreateJournalFromPhotosCallBack1", _date);
      let _date_parts = _date.split(":");
      //console.log("CreateJournalFromPhotosCallBack1", _date, _date_parts);
      if (
        _date_parts[_date_parts.length - 2].includes("+") ||
        _date_parts[_date_parts.length - 2].includes("-")
      ) {
        _date = _date.substring(0, _date.length - 5);
        _date = _date + "00:00";
      }
      //_date = "2022-10-18T10:03:16.000+00:00";
      //let image_date = DateTime.fromISO(exif_images[i].exif_data.date, { setZone: false });
      let image_date = DateTime.fromISO(_date);
      //console.log("CreateJournalFromPhotosCallBack2", _date, image_date);
      let n = i + 1;
      if (i === exif_images.length - 1) n = i;
      //let next_image_date = DateTime.fromISO(exif_images[i].exif_data.date);
      _date = exif_images[i].exif_data.date;
      _date_parts = _date.split(":");
      if (
        _date_parts[_date_parts.length - 2].includes("+") ||
        _date_parts[_date_parts.length - 2].includes("-")
      ) {
        _date = _date.substring(0, _date.length - 5);
        _date = _date + "00:00";
      }
      let next_image_date = DateTime.fromISO(_date);
      let diff = next_image_date.diff(image_date);
      let diff_mill = diff.valueOf();
      //console.log("diff < 0", i, diff_mill, image_date, next_image_date);
      let event = new Appointment(this.props.Guide.schedule);
      event.Subject = _name;
      event.Body = "";
      event.Itinerary = schedule;
      event.Start = image_date.toISO();
      event.End = image_date.plus({ milliseconds: diff_mill }).toISO();
      if (!event.Places.includes(place.ID)) event.Places = place.ID;
      this.props.Guide.schedule.addEvent(event);
    }
    if (num_exif === 0) {
      Alert.alert("No photos had location and date info");
      return;
    } else if (num_exif !== exif_images.length)
      Alert.alert("Some photos had no location or date info");

    const main_events = this.props.Guide.schedule.getEventsFromSchedule("Main");
    if (main_events.length === 0)
      this.props.Guide.schedule.copySchedule(schedule, "Main");

    let itin = false;
    let html = this.state.document_html;

    if (html == "" || html == null || html == "<!-- Comment -->") {
      const html = this.props.Guide.createHTMLItinerary(
        schedule,
        this.props.GuideSettings.itinerary
      );
      //console.log(html, html);
      itin = true;
      this.props.Guide.document = html;
      this.props.onUpdateDocHTML();
      //console.log("before setState");
      this.setState({ document_html: html });
      //console.log(html.length);
      //setTimeout(() => this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'}), 1000);
    }

    this.props.onClearAllFilters();
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.onSetScheduleName(schedule);
    this.props.onSetSchedulesFilter([{ label: schedule, value: schedule }]);

    //const html = this.props.Guide.createHTMLItinerary(schedule, this.props.GuideSettings.itinerary);

    //this.props.navigation.navigate("HTMLViewer", { html: html, title: "Itinerary" });
    //if (!itin)
    setTimeout(() => this.props.navigation.navigate('BottomTabs', { screen: 'Map'}), 1000);
  };

  addPlaceToMap = (PType, Point, Points, params) => {
    let shape = "New Place";
    if (PType === "Polygon") shape = "New Area";
    else if (PType === "PolyLine") shape = "New Path";
    let new_place = new Place(this.props.Guide.places);
    new_place.Name = `${shape}`;
    if (params != null) {
      new_place.Name = params.name;
      new_place.Info = params.info;
      new_place.Photo_m = params.imgURL;
      if (typeof params.imgURL_t !== "undefined")
        new_place.Photo = params.imgURL_t;
      if (typeof params.poi_img !== "undefined")
        new_place.poi_img = params.poi_img;
      // if (typeof params.Group !== "undefined") new_place.Group = [params.Group];
      // if (typeof params.Category !== "undefined") new_place.Category = [params.Category];
    }
    // console.log("_mapCoordinate", _mapCoordinate);
    new_place.Lat = Point.Lat; //_mapCoordinate.Lat;
    new_place.Longi = Point.Longi; //_mapCoordinate.Longi;
    new_place.PType = PType;
    new_place.Points = Points;
    if (PType === "Icon") new_place.Points = null;
    // console.log(new_place);
    //this.props.onAddPlace(new_place);
    this.props.Guide.places.addPlace(new_place);

    let _ShowHiddenPlace = JSON.parse(
      JSON.stringify(this.props.showHiddenPlace)
    );
    _ShowHiddenPlace.push(new_place);
    this.props.onSetShowHiddenPlace(_ShowHiddenPlace);

    //dispatch(slice1Actions.setShowHiddenPlace({ value: [new_place] }));
    //dispatch(slice1Actions.setGuide({ guide: null }));
    return new_place;
  };

  ExportGuide = () => {
    if (
      this.props.Guide.isAuthorized(
        Authorization,
        AUTHORIZATION_LEVEL.MODIFY
      ) === false
    ) {
      Alert.alert("Not authorized to export this guide");
      return;
    }
    const guide_obj_write = {
      pass: true,
      error: "",
      guide_id: this.props.guide_id,
      res: this.props.Guide,
      infoDoc: this.props.guideAttributes,
      guide_info_id: this.props.guide_info_id,
      owner_info: this.props.owner_info,
      creator_info: this.props.creator_info,
    };
    const file = JSON.stringify(guide_obj_write);
    this.props.navigation.navigate("KMLInput", {
      data: file,
      callback: this.ExportGuideCallback,
      add_place_to_map: this.addPlaceToMap,
    });
  };

  ExportGuideCallback = () => {
    //this.fitAllPlaces();
  };

  ImportGuide = () => {
    this.props.navigation.navigate("KMLInput", {
      data: file,
      callback: this.ImportGuideCallback,
      add_place_to_map: this.addPlaceToMap,
    });
  };

  ImportGuideCallback = () => {};

  // readGuideFromDirectory = async () => {
  //   try {
  //     await FileSystem.readDirectoryAsync(directory + "guides");
  //   } catch {
  //     await FileSystem.makeDirectoryAsync(directory + "guides");
  //   }
  //   let dir = await FileSystem.readDirectoryAsync(directory);
  //   // dir.forEach((val) => {
  //   //   Alert.alert(`File: ${val}`);
  //   let fileUri = `${directory}/${dir[0]}`;
  //   const fileData = await FileSystem.readAsStringAsync(fileUri);
  //   //console.log(fileInfo);

  //   try {
  //     const guide_obj_read = JSON.parse(fileData);
  //     let data = JSON.stringify(guide_obj_read.res);
  //     let guide_part = { data: data };
  //     const params = {
  //       pass: true,
  //       error: "",
  //       guide_id: guide_obj_read.guide_id,
  //       res: guide_part,
  //       infoDoc: guide_obj_read.infoDoc,
  //       guide_info_id: guide_obj_read.guide_info_id,
  //       owner_info: guide_obj_read.owner_info,
  //       creator_info: guide_obj_read.creator_info,
  //     };
  //     this.readGuideDataReturnNew(params);
  //   } catch (e) {
  //     Alert.alert("Error reading guide");
  //   }
  // };

  writeGuideToDirectory = async () => {
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.COPY
      ) == false
    ) {
      Alert.alert("You are not authorized to write this guide");
      return;
    }
    const directory = FileSystem.documentDirectory + "guides/";
    const guide_obj_write = {
      pass: true,
      error: "",
      guide_id: this.props.guide_id,
      res: this.props.Guide,
      infoDoc: this.props.guideAttributes,
      guide_info_id: this.props.guide_info_id,
      owner_info: this.props.owner_info,
      creator_info: this.props.creator_info,
    };
    const guide_info_json_text = JSON.stringify(guide_obj_write);
    let fileUri = `${directory}/${this.props.guide_info_id}.json`;
    try {
      await FileSystem.writeAsStringAsync(fileUri, guide_info_json_text, {
        encoding: FileSystem.EncodingType.UTF8,
      }).catch((error) => {
        console.error("Error writing file", error);
        Alert.alert("Error exporting guide");
        return;
      });
    } catch (e) {
      console.log("writeAsStringAsync failed: ", e);
      Alert.alert("Error exporting guide");
      return;
    }
    Alert.alert(
      `Guide saved to device. ${JSON.stringify(this.props.Guide).length}`
    );
  };

  // writeGuideToDirectoryOLD = async () => {
  //   if (this.props.Guide.isAuthorized(this.props.Authorization, AUTHORIZATION_LEVEL.COPY) == false) {
  //     Alert.alert("You are not authorized to copy this guide");
  //     return;
  //   }
  //   const directory = FileSystem.documentDirectory + "guides/"
  //   try {
  //     await FileSystem.readDirectoryAsync(directory + "guide_info/");
  //   } catch {
  //     await FileSystem.makeDirectoryAsync(directory + "guide_info/");
  //   }
  //   try {
  //     await FileSystem.readDirectoryAsync(directory + "guide_data/");
  //   } catch {
  //     await FileSystem.makeDirectoryAsync(directory + "guide_data/");
  //   }
  //   let fileInfoUri = `${directory}guide_info/${this.props.guide_info_id}.json`;
  //   console.log("fileInfoUri", fileInfoUri);
  //   let fileDataUri = `${directory}guide_data/${this.props.guide_id}.json`;
  //   console.log("fileDataUri", fileDataUri);
  //   let attributes = this.props.guideAttributes;
  //   attributes.user_id = this.props.user_info.uid;
  //   attributes.owner_name = `${this.props.user_info.first_name} ${this.props.user_info.last_name}`;
  //   attributes.access = [this.props.user_info.uid];
  //   attributes.mod = DateTime.now().toISO({ zone: "utc" });
  //   attributes.created = attributes.mod;
  //   attributes.read = attributes.mod;
  //   attributes.copy = attributes.mod;
  //   attributes.type = "Local";
  //   attributes.guide_id = this.props.guide_id;

  //   const guide_info_json_text = JSON.stringify({ data: attributes, id: this.props.guide_info_id });
  //   const guide_data_json_text = JSON.stringify({ data: this.props.Guide, id: this.props.guide_info_id });
  //   try {
  //     await FileSystem.writeAsStringAsync(fileInfoUri, guide_info_json_text, {
  //       encoding: FileSystem.EncodingType.UTF8,
  //     }).catch((error) => {
  //       console.error("Error writing file Info", error);
  //     });
  //     await FileSystem.writeAsStringAsync(fileDataUri, guide_data_json_text, {
  //       encoding: FileSystem.EncodingType.UTF8,
  //     }).catch((error) => {
  //       console.error("Error writing file data", error);
  //     });
  //   } catch (e) {
  //     console.log("writeAsStringAsync failed: ", e);
  //   }
  // };

  showTravelWizard = () => {
    this.props.navigation.navigate("AiDialog");
  };
  showGuideCreator = () => {
    this.props.navigation.navigate("TripAI");
  };
  LaunchGuideSettings = () => {
    this.props.navigation.navigate("GuideSettings");
  };

  selectZoom = () => {
    let zoomList = [];
    for (let i = 50; i <= 300; i += 10) {
      zoomList.push({
        id: i.toString(),
        label: i.toString(),
        value: i,
        name: i.toString(),
      });
    }
    const currentZoom = [
      { label: this.props.ContentFontZoom, value: this.props.ContentFontZoom },
    ];
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: zoomList,
      selectedItems: currentZoom,
      callBack: this.selectZoomCallBack,
      edit_type: "Zoom Level",
      title: "Select zoom",
      selectText: "Select zoom",
      mode: "uni",
    });
  };

  selectZoomCallBack = (zoom) => {
    this.props.onSetContentFontZoom(zoom[0].label);
  };

  RefreshGuide = () => {
    Alert.alert(
      "Confirmation",
      "Reload this Guide from cloud? This will overwrite any changes.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._RefreshGuide() },
      ],
      { cancelable: false }
    );
  };

  _RefreshGuide = () => {
    //this.loadGuide(this.props.GuideStack[0]);
    if (this.props.GuideStack.length > 0) {
      const guide_id = this.props.GuideStack[this.props.GuideStack.length - 1];
      let temp = this.props.GuideStack;
      temp.pop();
      this.props.onSetGuideStack(temp);
      this.props.onsetActivityIndicator(true);
      setTimeout(this.TurnOffActivityIndicator, 5000);
      DataBase.readGuideTransaction(
        guide_id,
        this.readGuideDataReturnNew,
        this.props.user_info.uid
      );
    }
  };

  loadGuide = (guide_id) => {
    this.props.onSetGuideStack(temp);
    this.props.onsetActivityIndicator(true);
    setTimeout(this.TurnOffActivityIndicator, 5000);
    DataBase.readGuideTransaction(
      guide_id,
      this.readGuideDataReturnNew,
      this.props.user_info.uid
    );
  };

  OpenGuideUsingId = (add, category, _this) => {
    this.setState({ visiblePrompt: true });
  };

  _OpenGuideUsingId = () => {
    this.setState({ visiblePrompt: false });
    this.props.onsetActivityIndicator(true);
    setTimeout(this.TurnOffActivityIndicator, 5000);
    let guide_id = this.state.EnteredGuideId;
    if (guide_id.includes("id=")) {
      const parts = guide_id.split("=");
      guide_id = parts[1];
    }
    DataBase.readGuideTransaction(
      guide_id,
      this.readGuideDataReturnNew,
      this.props.user_info.uid
    );
  };

  TurnOffActivityIndicator = () => {
    this.props.onsetActivityIndicator(false);
  };

  createEditMenu = () => {
    let menuList = [
      {
        label: "Edit Home Content",
        method: this.EditDocument,
        icon: null,
        visible: true,
      },
      {
        label: "Edit Chapters/Sections",
        method: this.EditChapters,
        icon: null,
        visible: true,
      },
      {
        label: "Edit Groups",
        method: this.EditGroups,
        icon: null,
        visible: true,
      },
      {
        label: "Edit Categories",
        method: this.EditCategories,
        icon: null,
        visible: true,
      },
      // {
      //   label: "Set Favorites",
      //   method: this.EditFavorite,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Set Visited",
      //   method: this.EditVisited,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Set Must See",
      //   method: this.EditMustSee,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Set Hidden",
      //   method: this.EditHidden,
      //   icon: null,
      //   visible: true,
      // },
      {
        label: "Edit Guide Info",
        method: this.editGuideInfo,
        icon: null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Edit Menu",
      ModalMenuImage: (
        <FontAwesome
          name="edit"
          size={30}
          color={COLORS.GRAY}
          marginRight={10}
        />
      ),
    });
  };

  createInfoMenu = () => {
    let menuList = [
      {
        label: "About",
        method: this.showAbout,
        icon: null,
        visible: true,
      },
      {
        label: "Help Videos",
        method: this.showVideos,
        icon: null,
        visible: true,
      },
      {
        label: "FAQs",
        method: this.showFAQs,
        icon: null,
        visible: true,
      },
      {
        label: "Help",
        method: this.showDocs,
        icon: null,
        visible: true,
      },
      // {
      //   label: "Create a Guide",
      //   method: this.showDocs,
      //   icon: null,
      //   visible: true,
      // },
      {
        label: "Guidelines",
        method: this.showGuidelines,
        icon: null,
        visible: true,
      },
      {
        label: "Data Security",
        method: this.dataSecurity,
        icon: null,
        visible: true,
      },
      {
        label: "Web Site",
        method: this.WebSite,
        icon: null,
        visible: true,
      },
      {
        label: "Contact Us",
        method: this.contactUs,
        icon: null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Info Menu",
      ModalMenuImage: (
        <FontAwesome
          name="info"
          size={30}
          color={COLORS.GRAY}
          marginRight={10}
        />
      ),
    });
  };

  toggleModalMenu = () => {
    this.setState({ visibleModalMenu: false });
  };

  render() {
    if (this.state.ready != true)
      return (
        <View flex={1} marginTop={200}>
          <View style={styles.activity}>
            <ActivityIndicator size="large" color="#0000ff" />
          </View>
          <Text style={styles.textSmall} marginBottom={30}>
            Downloading guide...
          </Text>
        </View>
      );
    let renderHTML = false;
    let html = this.state.document_html;
    //console.log("renderHTML", html);
    if (html == "" || html == null || html == "<!-- Comment -->") {
      if (this.props.Guide != null) {
        html = this.props.Guide.createGuideHTML();
        renderHTML = true;
      }
    } else renderHTML = true;
    //console.log(html);
    return (
      <SafeAreaView style={GlobalStyles.container}>
        <MyStatusBar backgroundColor="#ffffff" barStyle="dark-content" />
        {/* <View style={styles.appBar} /> */}
        <View style={styles.appBar}>
          <View flex={1} marginLeft={0}>
            <TouchableOpacity onPress={() => this.createUserMenu()}>
              {/* this.handleUserMenu()}> */}
              <View justifyContent={"center"} alignItems={"center"}>
                <FontAwesome
                  name="user"
                  size={30}
                  color={
                    this.props.user_info.uid == null
                      ? COLORS.RED
                      : this.props.Authorization == AUTHORIZATION_LEVEL.GUEST
                      ? COLORS.GRAY
                      : COLORS.GREEN
                  }
                />
                <Text style={styles.iconText}>USER</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View flex={1} marginLeft={0}>
            <TouchableOpacity onPress={() => this.createGuideMenu()}>
              <View justifyContent={"center"} alignItems={"center"}>
                <FontAwesome name="book" size={30} color={this.bookColor()} />
                {/* <Text style={styles.iconText}>{this.props.Authorization.toString()}</Text> */}
                <Text style={styles.iconText}>GUIDE</Text>
              </View>
            </TouchableOpacity>
          </View>

          {this.props.user_info.edit_mode != "Off" ? (
            <View flex={1} marginLeft={0}>
              <TouchableOpacity onPress={() => this.createEditMenu()}>
                <View justifyContent={"center"} alignItems={"center"}>
                  <FontAwesome name="edit" size={30} color={`${COLORS.GRAY}`} />
                  <Text style={styles.iconText}>EDIT</Text>
                </View>
              </TouchableOpacity>
            </View>
          ) : null}
          {/* <View flex={1} marginLeft={0}>
              <TouchableOpacity onPress={() => this.purchaseTickets()}>
                <View>
                  <FontAwesome name="ticket" size={30} />
                </View>
              </TouchableOpacity>
            </View> */}
          {/* {this.props.user_info.edit_mode != "Off" && this.props.Authorization == AUTHORIZATION_LEVEL.MODIFY ? ( */}
          <View flex={1}>
            <TouchableOpacity onPress={() => this.saveGuide()}>
              <View justifyContent={"center"} alignItems={"center"}>
                <FontAwesome name="save" size={30} color={`${COLORS.GRAY}`} />
                <Text style={styles.iconText}>FILE</Text>
              </View>
            </TouchableOpacity>
          </View>
          {/* ) : null} */}
          <View flex={1}>
            <TouchableOpacity onPress={() => this.createInfoMenu()}>
              <View justifyContent={"center"} alignItems={"center"}>
                <FontAwesome name="info" size={30} color={`${COLORS.GRAY}`} />
                <Text style={styles.iconText}>INFO</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View>
            <ModalMenu
              isVisible={this.state.visibleModalMenu}
              nav={this.state.nav}
              toggleMenu={this.toggleModalMenu}
              place={this._place}
              menuList={this.state.ModalMenuList}
              heading={this.state.ModalMenuHeading}
              menu_image={this.state.ModalMenuImage}
            ></ModalMenu>
          </View>

          <Prompt
            title={"Enter Guide ID"}
            defaultValue={""}
            inputPlaceholder=""
            placeholder="Guide ID"
             submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
            isVisible={this.state.visiblePrompt}
            onChangeText={(text) => {
              this.GuideIdChanged(text);
            }}
            onCancel={() => {
              this.setState({
                promptValue: "",
                visiblePrompt: false,
              });
            }}
            onSubmit={() => this._OpenGuideUsingId()}
          />
        </View>
        {this.props.activityIndicator == true ? (
          <View backgroundColor={COLORS.WHITE}>
            <ActivityIndicator
              animating={this.props.activityIndicator}
              size="large"
              color="#0000ff"
              backgroundColor={COLORS.WHITE}
            />
          </View>
        ) : null}
        <View flex={100} paddingBottom={Platform.OS == "ios" ? 0 : 40}>
          <HTMLReader html={html} nav={this.props.navigation}></HTMLReader>
        </View>
        <View
          style={
            Platform.OS == "ios" ? styles.bottomView_ios : styles.bottomView
          }
        >
          <BottomNavigation
            navigation={this.props.navigation}
          ></BottomNavigation>
        </View>
      </SafeAreaView>
    );
  }
}

const STATUSBAR_HEIGHT = StatusBar.currentHeight;
const APPBAR_HEIGHT = Platform.OS === "ios" ? 44 : 56;

const styles = StyleSheet.create({
  statusBar: {
    height: STATUSBAR_HEIGHT,
  },
  appBar: {
    height: 50,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: "#ffffff",
    //height: APPBAR_HEIGHT,
  },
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
  // container: {
  //   flex: 1,
  //   marginTop: 30,
  //   justifyContent: "flex-end",
  //   backgroundColor: "#e5e5e5",
  // },
  container: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "#e5e5e5",
  },
  headerBar: {
    height: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  // headerBar: {
  //   height: 50,
  //   flexDirection: "row",
  //   justifyContent: "flex-end",
  //   alignItems: "center",
  //   //backgroundColor: "#3498db",
  // },
  headerBgLeft: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
    //backgroundColor: "#3498db",
    height: 50,
  },
  headerBgRight: {
    flex: 10,
    flexDirection: "row",
    justifyContent: "space-around",
    //backgroundColor: "#3498db",
    alignItems: "center",
    height: 50,
  },
  headerText: {
    fontSize: 20,
    textAlign: "center",
    margin: 10,
    fontWeight: "bold",
  },
  iconTextBottom: {
    fontSize: 10,
    textAlign: "center",
    color: "rgba(53,152,219,1)",
  },
  iconTextBottomDisabled: {
    fontSize: 10,
    textAlign: "center",
    color: "rgba(53,152,219,0.36)",
  },
  itemPercent: {
    fontSize: 18,
    height: 45,
    color: "#16a085",
  },
  item: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 26,
    height: 45,
  },
  info: {
    padding: 10,
    fontSize: 15,
    fontWeight: "bold",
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
  bottomView: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },
  bottomView_ios: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 70,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },

  iconText: {
    fontSize: 10,
    textAlign: "center",
    color: "#9A9A9A",
  },
  image: {
    width: 150,
    height: 150,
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
  menu: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3498db",
  },
  link: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0000ff",
  },
  textSmall: {
    fontSize: 16,
    textAlign: "center",
    //margin: 10,
    //fontWeight: "bold",
  },
});
function mapStateToProps(state) {
  return {
    GuidesToDisplay: state.theGuideReducer.GuidesToDisplay,
    activityIndicator: state.theGuideReducer.activityIndicator,
    guide_id: state.theGuideReducer.guide_id,
    Guide: state.theGuideReducer.Guide,
    guideAttributes: state.theGuideReducer.guideAttributes,
    Section: state.theGuideReducer.Section,
    user_info: state.theGuideReducer.user_info,
    guide_info_id: state.theGuideReducer.guide_info_id,
    Authorization: state.theGuideReducer.Authorization,
    ChaptersSectionsToDisplay: state.theGuideReducer.ChaptersSectionsToDisplay,
    GuidesList: state.theGuideReducer.GuidesList,
    document_html: state.theGuideReducer.document_html,
    owner_info: state.theGuideReducer.owner_info,
    creator_info: state.theGuideReducer.creator_info,
    FBCredentials: state.theGuideReducer.FBCredentials,
    AppSettings: state.theGuideReducer.AppSettings,
    GuideStack: state.theGuideReducer.GuideStack,
    ContentFontZoom: state.theGuideReducer.ContentFontZoom,
    GuideType: state.theGuideReducer.GuideType,
    showHiddenPlace: state.theGuideReducer.showHiddenPlace,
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
    onGetChaptersSections: () => dispatch(getChaptersSections()),
    onModifyGuide: (guide) => dispatch(modifyGuide(guide)),
    onSetGuideinfoId: (guide_info_id) =>
      dispatch(setGuideinfoId(guide_info_id)),
    onUpdateDocHTML: () => dispatch(updateDocHTML()),
    onModifyGuideAttributes: (guide_attributes) =>
      dispatch(modifyGuideAttributes(guide_attributes)),
    onGetScheduleNames: () => dispatch(getScheduleNames()),
    onSetScheduleName: (schedule_name) =>
      dispatch(setScheduleName(schedule_name)),
    onSetAuthorization: (guide_info, uid) =>
      dispatch(setAuthorization(guide_info, uid)),
    onSetOwnerInfo: (owner_info) => dispatch(setOwnerInfo(owner_info)),
    onSetCreatorInfo: (creator_info) => dispatch(setCreatorInfo(creator_info)),
    onSetAppSettings: (app_settings) => dispatch(setAppSettings(app_settings)),
    onSetPlacesAttribute: (places, attribute) =>
      dispatch(setPlacesAttribute(places, attribute)),
    onSetGuideStack: (guide_stack) => dispatch(setGuideStack(guide_stack)),
    onSetContentFontZoom: (zoom) => dispatch(setContentFontZoom(zoom)),
    onSetGuideType: (type) => dispatch(setGuideType(type)),
    onSetShowHiddenPlace: (places) => dispatch(setShowHiddenPlace(places)),
    onClearAllFilters: () => dispatch(clearAllFilters()),
    onSetSchedulesFilter: (schedule_names) =>
      dispatch(setSchedulesFilter(schedule_names)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(MainScreen);
