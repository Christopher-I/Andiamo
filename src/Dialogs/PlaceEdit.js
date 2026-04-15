import { Component } from "react";
import {
  Platform,
  Image,
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import Place from "../Models/Place";
import {
  modifyPlace,
  addPlace,
  getCategoriesToDisplay,
  getGroupsToDisplay,
  getMapToDisplay,
} from "../Store/Actions/Actions";
import Common, { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_Button from "../components/A_Button";
import InputField from "../components/InputField";
import ImageRounded from "../components/ImageRounded";
import CheckItem from "../components/CheckItem";
import Prompt from "react-native-prompt-crossplatform";
import ModalMenu from "../components/ModalMenu";
import { countries } from "../Data/Countries";

class PlaceEdit extends Component {
  constructor(props) {
    super(props);
    const place = this.props.route?.params?.place;
    const mode = this.props.route?.params?.mode || "ADD";
    const callback = this.props.route?.params?.callback;
    let type = this.props.route?.params?.type || "Icon";
    let initialValueName = "";
    let initialValueInfo = "";
    let initialValueLat = "";
    let initialValueLongi = "";
    let initialValueAddress = "";
    let initialValueCity = "";
    let initialValueState = "";
    let initialValueCountry = "";
    let initialValuePhone = "";
    let initialValueEmail = "";
    let initialValueRating = "";
    let initialValueHlink = "";
    let initialCategory = [];
    let initialGroup = [];
    let initialPhoto = "";
    let initialPhoto_m = "";
    let initialPoints = null;
    let initialHidden = false;
    let initialFavorite = false;
    let initialMustSee = false;
    let initialVisited = false;
    let poi_img = "0";
    let initialDuration = "30";
    let Link = { type: "none", value: "", offset: "0" };
    let LinkName = `no link: ${Link.value}`;
    // if (mode == "ADD") {
    //   const text = this.readTextFromClipboard();
    //   if (typeof text == "string") {
    //     if (text.includes("https://www.happycow.net/reviews/")) {
    //       const text_parts = text.split("/");
    //       const name_parts = text_parts[text_parts.length - 1].split("-");
    //       let name = "";
    //       for (let i = 0; i < name_parts.length - 2; i++) name = name + (i == 0) ? name_parts[i] : name_parts[i] + " ";
    //       initialValueName = name;
    //       initialValueHlink = `Happpy Cow|${text}`;
    //       this.copyTextToClipboard("");
    //     }
    //   }
    // }
    type;
    if (mode != "ADD") {
      initialValueName = place.Name;
      initialValueInfo = Common.createTextFromHTML(place.Info);
      initialValueLat = place.Lat;
      if (typeof initialValueLat != "string")
        initialValueLat = initialValueLat.toFixed(6);
      if (place.PType == "PolyLine" || place.PType == "Polygon")
        Place.getLatlongForPoly(place);
      //console.log("PlaceEdit", place.Lat, place.Longi);
      initialValueLongi = place.Longi;
      if (typeof initialValueLongi != "string")
        initialValueLongi = initialValueLongi.toFixed(6);
      initialValueAddress = place.Address === null ? "" : place.Address;
      initialValueCity = place.City;
      initialValueState = place.State;
      initialValueCountry = place.Country;
      initialValuePhone = place.Phone;
      initialValueEmail = place.Email;
      initialValueRating = place.Rating.toString();
      initialValueHlink = place.Hlink;
      initialCategory = place.Category;
      initialGroup = place.Group;
      initialPhoto = place.Photo;
      initialPhoto_m = place.Photo_m;
      initialPoints = place.Points;
      initialFavorite = place.Favorite;
      initialVisited = place.Visited;
      type = place.PType;
      initialDuration = "30";
      if (typeof place.Duration == "undefined") initialDuration = "30";
      else initialDuration = place.Duration;
      if (typeof place.Hidden == "undefined") initialHidden = false;
      else initialHidden = place.Hidden;
      if (typeof place.MustSee == "undefined") initialMustSee = false;
      else initialMustSee = place.MustSee;
      poi_img = place.poi_img;

      if (typeof place.Link == "undefined")
        Link = { type: "none", value: "", offset: "0" };
      else Link = place.Link;
      if (Link.type === "path") {
        const path_place = this.props.Guide.places.getPlace(Link.value);
        if (path_place !== null)
          LinkName = `${place.Link.type} link: ${path_place.Name}`;
      } else if (Link.type === "section") {
        const section = this.props.Guide.findSection(place.Link.value);
        if (section !== null)
          LinkName = `${place.Link.type} link: ${section.Title}`;
      } else if (Link.type === "none"){
        
        Link = { type: "none", value: "", offset: "0" };
        LinkName = `no link`;
      }
        // this.setState({
        //   Link: { type: "none", value: "", offset: "0" },
        //   LinkName: `no link:`,
        // });
      else LinkName = `${Link.type} link: ${Link.value}`;
    }
    this.state = {
      textValueName: initialValueName,
      textValueInfo: initialValueInfo,
      textValueLat: initialValueLat,
      textValueLongi: initialValueLongi,
      textValueAddress: initialValueAddress,
      textValueCity: initialValueCity,
      textValueState: initialValueState,
      textValueCountry: initialValueCountry,
      textValuePhone: initialValuePhone,
      textValueEmail: initialValueEmail,
      textValueRating: initialValueRating,
      textValueDuration: initialDuration,
      Categories: initialCategory,
      Groups: initialGroup,
      textValueHlink: initialValueHlink,
      Photo: initialPhoto,
      Photo_m: initialPhoto_m,
      type: type,
      Points: initialPoints,
      Favorite: initialFavorite,
      Visited: initialVisited,
      MustSee: initialMustSee,
      Hidden: initialHidden,
      poi_img: poi_img,
      callback: callback,
      place: place,
      Link: Link,
      LinkName: LinkName,
      valText: "",
      visiblePrompt: false,
      visibleModalMenu: false,
      ModalMenuList: [],
      ModalMenuHeading: null,
      ModalMenuImage: null,
      ModalMenuPlace: null,
      selectedCountry: "",
    };
    this.handleChangeTextName = this.handleChangeTextName.bind(this);
    this.handleChangeTextInfo = this.handleChangeTextInfo.bind(this);
    this.handleChangeTextLat = this.handleChangeTextLat.bind(this);
    this.handleChangeTextLongi = this.handleChangeTextLongi.bind(this);
    this.handleChangeTextAddress = this.handleChangeTextAddress.bind(this);
    this.handleChangeTextCity = this.handleChangeTextCity.bind(this);
    this.handleChangeTextState = this.handleChangeTextState.bind(this);
    this.handleChangeTextCountry = this.handleChangeTextCountry.bind(this);
    this.handleChangeTextPhone = this.handleChangeTextPhone.bind(this);
    this.handleChangeTextPhone = this.handleChangeTextPhone.bind(this);
    this.handleChangeTextEmail = this.handleChangeTextEmail.bind(this);
    this.handleChangeTextRating = this.handleChangeTextRating.bind(this);
    this.handleChangeTextHlink = this.handleChangeTextHlink.bind(this);
    this.handleChangeTextPhoto = this.handleChangeTextPhoto.bind(this);
    this.handleChangeTextDuration = this.handleChangeTextDuration.bind(this);
    this.handleChangeVideoLinkOffset =
      this.handleChangeVideoLinkOffset.bind(this);
    //https://www.happycow.net/reviews/a-casa-ca-fe-florence-150794
  }
  componentDidMount() {
    //console.log("textValueLat, textValueLongi", this.state.textValueLat, this.state.textValueLongi);
    //this.NameTextInput.focus();
    this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.onGetGroupsToDisplay(this.props.guide_id);
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Place Edit",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.AddPlace(this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons
                name="checkmark"
                size={30}
                style={GlobalStyles.iconStyle}
              />
            </View>
          </TouchableOpacity>
        </View>
      ),
    });
  }
  handleChangeTextName = (newText) => {
    this.setState({ ...this.state, textValueName: newText });
  };
  handleChangeTextInfo = (newText) => {
    this.setState({ ...this.state, textValueInfo: newText });
  };
  handleChangeTextLat = (newText) => {
    this.setState({ ...this.state, textValueLat: newText });
  };
  handleChangeTextLongi = (newText) => {
    this.setState({ ...this.state, textValueLongi: newText });
  };
  handleChangeTextAddress = (newText) => {
    this.setState({ ...this.state, textValueAddress: newText });
  };
  handleChangeTextCity = (newText) => {
    this.setState({ ...this.state, textValueCity: newText });
  };
  handleChangeTextState = (newText) => {
    this.setState({ ...this.state, textValueState: newText });
  };
  handleChangeTextCountry = (newText) => {
    this.setState({ ...this.state, textValueCountry: newText });
  };
  handleChangeTextPhone = (newText) => {
    this.setState({ ...this.state, textValuePhone: newText });
  };
  handleChangeTextEmail = (newText) => {
    this.setState({ ...this.state, textValueEmail: newText });
  };
  handleChangeTextRating = (newText) => {
    if (isNaN(newText)) {
      if (newText != "") newText = "";
    }
    const rating = parseInt(newText);
    if (rating < 0 || rating > 5) newText = "";
    this.setState({ ...this.state, textValueRating: newText });
  };
  handleChangeTextHlink = (newText) => {
    this.setState({ ...this.state, textValueHlink: newText });
  };
  handleChangeTextPhoto = (newText) => {
    //console.log("handleChangeTextPhoto", newText);
    this.setState({ Photo: newText });
  };
  handleChangeTextDuration = (newText) => {
    //console.log('newText1', newText);
    if (isNaN(newText)) {
      if (newText !== "") newText = "";
    }
    //console.log('newText2', newText);
    this.setState({ textValueDuration: newText });
  };

  handleChangeVideoLinkOffset = (newText) => {
    if (isNaN(newText)) {
      if (newText !== "") newText = "";
    }
    let link = this.state.Link;
    link.offset = newText;
    this.setState({ ...this.state, Link: link });
  };

  // copyTextToClipboard = (text) => {
  //   Clipboard.setString(text);
  // };

  // readTextFromClipboard = async () => {
  //   const text = await Clipboard.getString();
  //   return text;
  // };

  AddPlace = (_this) => {
    //console.log(this.props.navigation);
    //_this.props.navigation.goBack();
    //return;
    if (_this.state.textValueName == "") {
      Alert.alert("Must specify Name");
      return;
    }
    if (
      (_this.state.textValueLat == "" || isNaN(_this.state.textValueLat)) &&
      _this.state.Points == null
    ) {
      Alert.alert("Must specify Latitude and Longitude");
      return;
    }
    if (
      (_this.state.textValueLongi == "" || isNaN(_this.state.textValueLongi)) &&
      _this.state.Points == null
    ) {
      Alert.alert("Must specify Latitude and Longitude");
      return;
    }
    if (
      _this.state.textValueRating != "" &&
      isNaN(_this.state.textValueRating)
    ) {
      Alert.alert("Rating must be blank or a number");
      return;
    }
    const mode = _this.props.route?.params?.mode;
    const old_place = _this.props.route?.params?.place;
    //console.log("AddPlace", mode);
    let new_place = new Place(this.props.Guide.places);
    if (mode == "ADD") {
      new_place.Name = _this.state.textValueName;
      new_place.Info = _this.state.textValueInfo;
      new_place.Lat = parseFloat(_this.state.textValueLat);
      new_place.Longi = parseFloat(_this.state.textValueLongi);
      new_place.Address = _this.state.textValueAddress;
      new_place.City = _this.state.textValueCity;
      new_place.State = _this.state.textValueState;
      new_place.Country = _this.state.textValueCountry;
      new_place.Phone = _this.state.textValuePhone;
      new_place.Email = _this.state.textValueEmail;
      new_place.Rating =
        _this.state.textValueRating == ""
          ? ""
          : parseFloat(_this.state.textValueRating);
      new_place.Hlink = _this.state.textValueHlink;
      new_place.Category = _this.state.Categories;
      new_place.Group = _this.state.Groups;
      new_place.Photo = _this.state.Photo;
      new_place.Photo_m = _this.state.Photo_m;
      new_place.PType = _this.state.type;
      new_place.Points = _this.state.Points;
      new_place.Hidden = _this.state.Hidden;
      new_place.MustSee = _this.state.MustSee;
      new_place.Favorite = _this.state.Favorite;
      new_place.Visited = _this.state.Visited;
      new_place.poi_img = _this.state.poi_img;
      new_place.Duration =
        this.state.textValueDuration === ""
          ? 30
          : parseInt(this.state.textValueDuration);

      new_place.Link = this.state.Link;

      //console.log("new_place", new_place);
      _this.props.onAddPlace(new_place);
      if (this.state.callback != null)
        this.state.callback(new_place, this.props.Guide);
    } else {
      old_place.Name = _this.state.textValueName;
      old_place.Info = _this.state.textValueInfo;
      old_place.Lat = parseFloat(_this.state.textValueLat);
      old_place.Longi = parseFloat(_this.state.textValueLongi);
      old_place.Address = _this.state.textValueAddress;
      old_place.City = _this.state.textValueCity;
      old_place.State = _this.state.textValueState;
      old_place.Country = _this.state.textValueCountry;
      old_place.Phone = _this.state.textValuePhone;
      old_place.Email = _this.state.textValueEmail;
      old_place.Rating =
        _this.state.textValueRating == ""
          ? ""
          : parseFloat(_this.state.textValueRating);
      old_place.Hlink = _this.state.textValueHlink;
      old_place.Category = _this.state.Categories;
      old_place.Group = _this.state.Groups;
      old_place.Photo = _this.state.Photo;
      old_place.Photo_m = _this.state.Photo_m;
      old_place.PType = _this.state.type;
      old_place.Points = _this.state.Points;
      old_place.Hidden = _this.state.Hidden;
      old_place.MustSee = _this.state.MustSee;
      old_place.Favorite = _this.state.Favorite;
      old_place.Visited = _this.state.Visited;
      old_place.poi_img = _this.state.poi_img;
      old_place.Duration =
        this.state.textValueDuration === ""
          ? 30
          : parseInt(this.state.textValueDuration);

      old_place.Link = this.state.Link;
      //console.log(old_place);
      _this.props.onModifyPlace(old_place);
    }
    _this.props.navigation.goBack();
  };

  selectCategories = () => {
    //console.log("selectCategories");
    let selectedCategories = [];
    let cats = this.props.Guide.categoryObjectArrayFromIDArray(
      this.state.Categories
    );
    cats.forEach((cat) =>
      selectedCategories.push({
        label: cat.name,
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
    Categories.forEach((Category) => {
      cats.push(Category.value.id);
    });
    this.setState({ ...this.state, Categories: cats });
  };

  selectGroups = () => {
    let selectedGroups = [];
    let groups = this.props.Guide.groupObjectArrayFromIDArray(
      this.state.Groups
    );
    groups.forEach((group) =>
      selectedGroups.push({
        label: group.name,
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

  selectGroupsCallBack = (Groups) => {
    //console.log(Groups);
    let groups = [];
    Groups.forEach((Group) => {
      groups.push(Group.value.id);
    });
    this.setState({ ...this.state, Groups: groups });
  };

  showMapDialog = () => {
    const mode = this.props.route?.params?.mode;
    let initialCoordinate = {
      latitude: parseFloat(this.state.textValueLat),
      longitude: parseFloat(this.state.textValueLongi),
    };
    if (mode == "ADD") initialCoordinate = null;
    ////console.log(
    //   "this.state.textValueLat, this.state.textValueLongi",
    //   this.state.textValueLat,
    //   this.state.textValueLongi
    // );
    // if (
    //   !isNaN(this.state.textValueLat) &&
    //   !isNaN(this.state.textValueLongi) &&
    //   this.state.textValueLat != "" &&
    //   this.state.textValueLongi != ""
    // ) {
    //   initialCoordinate = {
    //     latitude: parseFloat(this.state.textValueLat),
    //     longitude: parseFloat(this.state.textValueLongi),
    //   };
    // }
    //console.log("initialCoordinate", initialCoordinate);
    this.props.onGetMapToDisplay(this.props.guide_id);
    //console.log(initialCoordinate);
    //console.log("showMapDialog", this.state.type);
    if (this.state.Points !== null)
      if (this.state.Points.split(",").length > 100) {
        Alert.alert("This path has too many points to edit");
        return;
      }
    this.props.navigation.navigate("MapDialog", {
      updateCoordinate: this.updateCoordinate,
      initialCoordinate: initialCoordinate,
      type: this.state.type,
      initialPoints: this.state.Points,
    });
  };

  updateCoordinate = (coordinate, path) => {
    if (path == null)
      this.setState({
        textValueLat: coordinate.latitude.toFixed(6),
        textValueLongi: coordinate.longitude.toFixed(6),
      });
    else {
      this.setState({ Points: path });
    }
  };

  changeImage = () => {
    //console.log("changeImage", this.state.textValueName);
    this.props.navigation.navigate("ImageDialog", {
      mode: "select",
      size: "medium",
      multi: false,
      name: this.state.textValueName,
      Photo: this.state.Photo,
      Photo_m: this.state.Photo_m,
      updateImage: this.updateImageCallBack,
    });
  };

  updateImageCallBack = (imageInfo) => {
    //console.log(imageInfo.url_);
    if (imageInfo.length === 0) return;
    this.setState({ Photo: imageInfo[0].url, Photo_m: imageInfo[0].url_m });
  };
  editInfo = () => {
    //this.props.onGetPlacesToDisplay(this.props.guide_id);
    //this.props.onGetDocumentToDisplay(this.props.guide_id);
    this.props.navigation.navigate("HTMLEditor", {
      html: this.state.textValueInfo,
      callback: this.editInfoCallback,
    });
  };
  editInfoCallback = (html) => {
    this.setState({ textValueInfo: html });
  };

  formatLatLong = (textValue) => {
    if (textValue == "") return "";
    return `${parseFloat(textValue).toFixed(6)}`;
  };

  updateFavorite = () => {
    this.setState({ Favorite: !this.state.Favorite });
  };

  updateVisited = () => {
    this.setState({ Visited: !this.state.Visited });
  };

  updateMustSee = () => {
    this.setState({ MustSee: !this.state.MustSee });
  };

  updateHidden = () => {
    this.setState({ Hidden: !this.state.Hidden });
  };

  changeIcon = (group) => {
    //BackHandler.removeEventListener("hardwareBackPress", this.handleBackButton);
    this.props.navigation.navigate("IconsDialog", {
      callback: this.changeIconCallback,
    });
  };

  changeIconCallback = (poi_img) => {
    //console.log(poi_img);
    let _poi_img = poi_img.id;
    if (typeof poi_img.obj !== "undefined")
      if (typeof poi_img.obj.url !== "undefined") _poi_img = poi_img.obj.url;
    this.setState({ poi_img: _poi_img });
  };

  // getImageURLString = (str) => {
  //   console.log("BEFORE", str);
  //   const url = Common.getImageURL(str);
  //   console.log("AFTER", url);
  //   return url;
  // };

  getImageURLString = (str) => {
    // console.log("BEFORE", str);
    const img = Common.getImageURL(
      str,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      true
    );
    // console.log("AFTER", img);
    return img;
  };

  createPlaceLinkMenu = () => {
    let menuList = [
      {
        label: "Remove link",
        method: this.removeLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Remove link from place",
      },
      {
        label: "Link to Path",
        method: this.setPathLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Get link to a path which has time location info and associated video",
      },
      {
        label: "Link to Video",
        method: this.setVideoLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Set a link to a video.",
      },
      {
        label: "Link to Audio",
        method: this.setAudioLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Set a link to a audio.",
      },
      {
        label: "Link to Section (HTML)",
        method: this.selectSection,
        icon: null,
        visible: true,
        checked: false,
        info: "Set a link to a section which contains user customized HTML.",
      },
      {
        label: "Link to URL",
        method: this.setURLLink,
        icon: null,
        visible: true,
        checked: false,
        info: "Set a link to a URL i.e. web page e.g. https://google.com",
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Link Menu",
      ModalMenuImage: null,
      ModalMenuPlace: null,
    });
  };

  removeLink = () => {
    this.setState({
      Link: { type: "none", value: "", offset: "0" },
      LinkName: `no link:`,
    });
  };

  setPathLink = () => {
    const places = this.props.Guide.places.getPlacesToDisplay(null, "PolyLine");
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: places,
      selectedItems: [],
      callBack: this.setPathLinkCallBack,
      edit_type: "category",
      title: "Path",
      selectText: "Select path",
      mode: "uni",
    });
  };

  setPathLinkCallBack = (Places) => {
    if (Places.length < 1) return;
    const place = Places[0];
    console.log("pathLink", place.value, place.name);
    this.setState({
      Link: { type: "path", value: place.value, offset: "0" },
      LinkName: `path link: ${place.name}`,
    });
  };

  setVideoLink = () => {
    this.setState({ visiblePrompt: true, linkType: "video" });
  };

  setVideoLinkCallBack = () => {
    this.setState({
      Link: { type: "video", value: this.state.valText, offset: "0" },
      LinkName: `video link: ${this.state.valText}`,
    });
  };

  setAudioLink = () => {
    this.setState({ visiblePrompt: true, linkType: "audio" });
  };

  setAudioLinkCallBack = () => {
    this.setState({
      Link: { type: "audio", value: this.state.valText, offset: "0" },
      LinkName: `audio link: ${this.state.valText}`,
    });
  };

  setURLLink = () => {
    this.setState({ visiblePrompt: true, linkType: "url" });
  };

  setURLLinkCallBack = () => {
    this.setState({
      Link: { type: "url", value: this.state.valText, offset: "0" },
      LinkName: `url link: ${this.state.valText}`,
    });
  };
  selectSection = () => {
    this.props.navigation.navigate("SectionSelect", {
      callback: this.selectSectionCallback,
    });
  };

  selectSectionCallback = (sectionLink, sectionName) => {
    this.setState({
      Link: { type: "section", value: sectionLink, offset: "0" },
      sectionLinkName: sectionName,
    });
  };

  valTextChanged = (text) => {
    this.setState({ valText: text });
  };

  setValue = () => {
    if (this.state.linkType === "video") this.setVideoLinkCallBack();
    else if (this.state.linkType === "audio") this.setAudioLinkCallBack();
    else if (this.state.linkType === "url") this.setURLLinkCallBack();
    this.setState({ visiblePrompt: false });
  };

  toggleModalMenu = () => {
    this.setState({ visibleModalMenu: false });
  };

  selectCountry = () => {
    let _countries = [];
    const values = countries.sort();
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.textValueCountry,
      callBack: this.selectCountryCallback,
      edit_type: "category",
      title: "Country",
      selectText: "Select Country",
      mode: "uni",
    });
  };

  selectCountryCallback = (values) => {
    if (values.length > 0)
      this.setState({
        selectedCountry: values[0].label,
        textValueCountry: values[0].label,
      });
  };

  render() {
    var true_false = [
      { label: "false  ", value: "false  " },
      { label: "true  ", value: "true  " },
    ];
    const place = this.props.route?.params?.place;
    //console.log("place", this.state.place);
    return (
      <View
        style={GlobalStyles.container}
        paddingBottom={Platform.OS == "ios" ? 0 : 40}
      >
        <KeyboardAvoidingView
          keyboardVerticalOffset={80}
          behavior={Platform.OS === "ios" ? "padding" : null}
          style={GlobalStyles.container}
        >
          <Prompt
            title={`Enter ${this.state.linkType}`}
            defaultValue={""}
            inputPlaceholder=""
             submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
            placeholder={`${this.state.linkType}`}
            isVisible={this.state.visiblePrompt}
            onChangeText={(text) => {
              this.valTextChanged(text);
            }}
            onCancel={() => {
              this.setState({
                promptValue: "",
                visiblePrompt: false,
              });
            }}
            onSubmit={() => this.setValue()}
          />
          <ModalMenu
            isVisible={this.state.visibleModalMenu}
            nav={this.props.navigation}
            toggleMenu={this.toggleModalMenu}
            ModalMenuPlace={this.state.ModalMenuPlace}
            menuList={this.state.ModalMenuList}
            heading={this.state.ModalMenuHeading}
            menu_image={this.state.ModalMenuImage}
          ></ModalMenu>
          <ScrollView>
            <View style={GlobalStyles.formContainer}>
              <InputField
                title="Name"
                value={this.state.textValueName}
                handleChange={this.handleChangeTextName}
                placeholder="Enter name"
              ></InputField>
              {/* <Text style={GlobalStyles.text_label_blue}>Name:</Text>
              <View style={GlobalStyles.roundedViewOutline}>
                <TextInput
                  ref={(ref) => (this.NameTextInput = ref)}
                  //ref="NameTextInput"
                  placeholder="Name (req)"
                  value={this.state.textValueName}
                  //autoFocus={true}
                  onChangeText={this.handleChangeTextName}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={GlobalStyles.input}
                ></TextInput>
              </View> */}
              {/* </View> */}
              <View>
                <View
                  flexDirection="column"
                  justifyContent="flex-start"
                  alignItems="center"
                ></View>
                {/* <View flexDirection="column" alignItems="center"> */}

                <CheckItem
                  text="Favorite"
                  type="check"
                  value={this.state.Favorite}
                  onPress={this.updateFavorite}
                />

                <CheckItem
                  text="Visited"
                  type="check"
                  value={this.state.Visited}
                  onPress={this.updateVisited}
                />

                <CheckItem
                  text="Must See"
                  type="check"
                  value={this.state.MustSee}
                  onPress={this.updateMustSee}
                />

                <CheckItem
                  text="Hidden"
                  type="check"
                  value={this.state.Hidden}
                  onPress={this.updateHidden}
                />

                {/* </View> */}
              </View>
              <A_Button
                method={this.showMapDialog}
                text="Update location from map"
              ></A_Button>
              <Text style={GlobalStyles.text_label_blue}>
                Location (lat,long)
              </Text>
              <Text style={GlobalStyles.text_info_gray}>{`${this.formatLatLong(
                this.state.textValueLat
              )},${this.formatLatLong(this.state.textValueLongi)}`}</Text>
              {/* <View flexDirection="row" justifyContent="center">
                <View flexDirection="column" justifyContent="center">
                  <Text style={GlobalStyles.text_label_blue}>Latitude</Text>
                  <Text style={GlobalStyles.text_info_gray}>{`${this.formatLatLong(this.state.textValueLat)}`}</Text>
                </View>
                <View flexDirection="column" justifyContent="center">
                  <Text style={GlobalStyles.text_label_blue}>Longitude</Text>
                  <Text style={GlobalStyles.text_info_gray}>{`${this.formatLatLong(this.state.textValueLongi)}`}</Text>
                </View>
              </View> */}
              <View flexDirection="row" justifyContent="center">
                <ImageRounded
                  image_src={this.getImageURLString(this.state.Photo_m)}
                ></ImageRounded>
              </View>
              <A_Button
                method={this.changeImage}
                text="Change image"
              ></A_Button>
              {/* <View>
                <Image source={POI_IMAGES[this.state.poi_img].req}></Image>
              </View> */}
              {/* <View flex={4}> */}
              <View flexDirection="row" justifyContent="center">
                {typeof Place.getPlacePOIImage(this.state.poi_img) !=
                "string" ? (
                  <Image
                    source={Place.getPlacePOIImage(this.state.poi_img)}
                  ></Image>
                ) : (
                  <Image
                    style={GlobalStyles.icon}
                    source={{ uri: Place.getPlacePOIImage(this.state.poi_img) }}
                  ></Image>
                )}
              </View>

              <A_Button method={this.changeIcon} text="Change icon"></A_Button>
              {/* <A_ButtonWithIcon method={this.changeIcon} icon={null} text="Change icon"></A_ButtonWithIcon> */}

              {/* <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.changeIcon()}>
                      Change Icon
                    </Text>
                  </View>
                </TouchableOpacity> */}
              {/* </View> */}

              <InputField
                title="Address"
                value={this.state.textValueAddress}
                handleChange={this.handleChangeTextAddress}
                placeholder="Address"
              ></InputField>
              {/* <Text style={GlobalStyles.text_label_blue}>Address</Text>
              <View style={GlobalStyles.roundedViewOutline}>
                <TextInput
                  placeholder="Address"
                  value={this.state.textValueAddress}
                  onChangeText={this.handleChangeTextAddress}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.input}
                ></TextInput>
              </View> */}
              {/* <Text style={GlobalStyles.text_label_blue}>City:</Text>
              <View flex={1} flexDirection={"row"} alignItems={"center"} style={styles.inputViews}> */}
              <InputField
                title="City"
                value={this.state.textValueCity}
                handleChange={this.handleChangeTextCity}
                placeholder="City"
              ></InputField>
              {/* <Text style={GlobalStyles.text_label_blue}>City</Text>
              <View style={GlobalStyles.roundedViewOutline}>
                <TextInput
                  placeholder="City"
                  value={this.state.textValueCity}
                  onChangeText={this.handleChangeTextCity}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={GlobalStyles.input}
                ></TextInput>
              </View> */}
              <InputField
                title="State"
                value={this.state.textValueState}
                handleChange={this.handleChangeTextState}
                placeholder="State"
              ></InputField>
              {/* <Text style={GlobalStyles.text_label_blue}>State</Text>
              <View flex={1} flexDirection={"row"} alignItems={"center"} style={styles.inputViews}>
                <TextInput
                  placeholder="State"
                  value={this.state.textValueState}
                  onChangeText={this.handleChangeTextState}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.input}
                ></TextInput>
              </View> */}
              {/* <InputField
                title="Country"
                value={this.state.textValueCountry}
                handleChange={this.handleChangeTextCountry}
                placeholder="Country"
              ></InputField> */}

              {/* <View flexDirection="column" alignItems="center"> */}
              <View padding={2}>
                <A_Button
                  method={this.selectCountry}
                  text="Select Country"
                ></A_Button>
              </View>
              <View padding={2}>
                <Text>{this.state.textValueCountry}</Text>
              </View>
              {/* </View> */}

              {/* <Text style={GlobalStyles.text_label_blue}>Country</Text>
              <View flex={1} flexDirection={"row"} alignItems={"center"} style={styles.inputViews}>
                <TextInput
                  placeholder="Country"
                  value={this.state.textValueCountry}
                  onChangeText={this.handleChangeTextCountry}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.input}
                ></TextInput>
              </View> */}
              {/* <Text style={styles.inputLabel}>Categories:</Text> */}
              <A_Button
                method={this.selectGroups}
                text="Select Groups"
              ></A_Button>
              <View>
                <Text>{`${this.props.Guide.groupNamesFromIDs(
                  this.state.Groups
                )}`}</Text>
              </View>
              {/* <View flex={1} flexDirection={"column"} alignItems={"center"} style={styles.inputViews}>
                <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectGroups()}>
                      Select Groups
                    </Text>
                  </View>
                </TouchableOpacity>
                <View>
                  <Text>{`${this.props.Guide.groupNamesFromIDs(this.state.Groups)}`}</Text>
                </View>
              </View> */}
              <A_Button
                method={this.selectCategories}
                text="Select Categories"
              ></A_Button>
              <View>
                <Text>{`${this.props.Guide.categoryNamesFromIDs(
                  this.state.Categories
                )}`}</Text>
              </View>
              {/* <View flex={1} flexDirection={"column"} alignItems={"center"} style={styles.inputViews}>
                <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectCategories()}>
                      Select Categories
                    </Text>
                  </View>
                </TouchableOpacity>
                <View>
                  <Text>{`${this.props.Guide.categoryNamesFromIDs(this.state.Categories)}`}</Text>
                </View>
              </View> */}
              {/* <Text style={styles.inputLabel}>Groups:</Text> */}
              <InputField
                title="Phone"
                value={this.state.textValuePhone}
                handleChange={this.handleChangeTextPhone}
                placeholder="Phone"
              ></InputField>
              {/* <Text style={GlobalStyles.text_label_blue}>Phone:</Text>
              <View flex={1} flexDirection={"row"} alignItems={"center"} style={styles.inputViews}>
                <TextInput
                  placeholder="Phone"
                  value={this.state.textValuePhone}
                  onChangeText={this.handleChangeTextPhone}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.input}
                ></TextInput>
              </View> */}
              <InputField
                title="Email"
                value={this.state.textValueEmail}
                handleChange={this.handleChangeTextEmail}
                placeholder="Email"
              ></InputField>
              {/* <Text style={GlobalStyles.text_label_blue}>Email:</Text>
              <View flex={1} flexDirection={"row"} alignItems={"center"} style={styles.inputViews}>
                <TextInput
                  placeholder="Email"
                  value={this.state.textValueEmail}
                  onChangeText={this.handleChangeTextEmail}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.input}
                ></TextInput>
              </View> */}
              <InputField
                title="URLs"
                value={this.state.textValueHlink}
                handleChange={this.handleChangeTextHlink}
                placeholder="URLs"
                numberOfLines={4}
                multiline={true}
              ></InputField>
              {/* <Text style={GlobalStyles.text_label_blue}>URLs:</Text>
              <View flex={1} flexDirection={"row"} alignItems={"center"} style={styles.inputViews}>
                <TextInput
                  placeholder="URL"
                  multiline={true}
                  numberOfLines={4}
                  value={this.state.textValueHlink}
                  onChangeText={this.handleChangeTextHlink}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.input}
                ></TextInput>
              </View> */}
              <A_Button
                method={this.createPlaceLinkMenu}
                text="Select Place Link"
              ></A_Button>
              <View>
                <Text>{this.state.LinkName}</Text>
              </View>
              {this.state.Link.type === "video" ? (
                <InputField
                  title="Video Offset (sec)"
                  value={this.state.Link.offset}
                  handleChange={this.handleChangeVideoLinkOffset}
                  placeholder="Offset"
                ></InputField>
              ) : null}

              <InputField
                title="Rating (0-5 e.g. 4.2)"
                value={this.state.textValueRating}
                handleChange={this.handleChangeTextRating}
                placeholder="Rating"
              ></InputField>
              <InputField
                title="Duration (minutes)"
                value={`${this.state.textValueDuration}`}
                handleChange={this.handleChangeTextDuration}
                placeholder="Duration"
              ></InputField>
              {/* <Text style={GlobalStyles.text_label_blue}>Rating:</Text>
              <View flex={1} flexDirection={"row"} alignItems={"center"} style={styles.inputViews}>
                <TextInput
                  placeholder="Rating"
                  value={this.state.textValueRating}
                  onChangeText={this.handleChangeTextRating}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.input}
                ></TextInput>
              </View> */}
              <A_Button method={this.editInfo} text="Edit Info"></A_Button>
              {/* <Text style={GlobalStyles.text_label_blue}>Info</Text> */}
              {/* <View flex={1}>
                <View height={900} style={GlobalStyles.roundedViewOutline}>
                  <HTMLReader html={this.state.textValueInfo} nav={this.props.navigation}></HTMLReader>
                </View>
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
    //paddingTop: 30,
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
    //height: 25,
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
    width: 200,
    height: 200,
    resizeMode: "contain",
  },
});
function mapStateToProps(state) {
  return {
    CategoriesToDisplay: state.theGuideReducer.CategoriesToDisplay,
    GroupsToDisplay: state.theGuideReducer.GroupsToDisplay,
    guide_id: state.theGuideReducer.guide_id,
    user_info: state.theGuideReducer.user_info,
    Guide: state.theGuideReducer.Guide,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onAddPlace: (place) => dispatch(addPlace(place)),
    onModifyPlace: (place) => dispatch(modifyPlace(place)),
    onGetCategoriesToDisplay: (guide_id) =>
      dispatch(getCategoriesToDisplay(guide_id)),
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(PlaceEdit);
