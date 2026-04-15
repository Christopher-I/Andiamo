import { Component } from "react";
import {
  Platform,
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
import {
  modifySection,
  addSection,
  getCategoriesToDisplay,
  getGroupsToDisplay,
  getMapToDisplay,
  getChaptersToDisplay,
} from "../Store/Actions/Actions";
import Common, { DISTANCES, COLORS } from "../Common/Common";
import Icon from "react-native-vector-icons/Feather";
import RadioForm from "react-native-simple-radio-button";
import SwitchSelector from "react-native-switch-selector";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_Button from "../components/A_Button";
import A_ButtonWithIcon from "../components/A_ButtonWithIcon";
import InputField from "../components/InputField";
import ImageRounded from "../components/ImageRounded";

//import { setKey, shorten, expand } from "react-native-google-shortener";
// const [open, setOpen] = useState(false);
// const [value, setValue] = useState(null);
// const [items, setItems] = useState([
//   { label: "Apple", value: "apple" },
//   { label: "Banana", value: "banana" },
// ]);
class HTMLLinksDialog extends Component {
  constructor(props) {
    super(props);
    const Itineraries = this.props.Guide.schedule.geScheduleNames();
    //console.log("Itineraries", Itineraries);
    let items = [
      {
        label: "Place Info",
        name: "Place Info",
        value: "placelink",
        linkText: "Place ",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Place More Info",
        name: "Place More Info",
        value: "placemoreinfolink",
        linkText: "More place info",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Place Menu",
        name: "Place Menu",
        value: "placemenulink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      // { label: "Places Filter", value: "placeslink", icon: () => <Icon name="link" size={18} color="#900" /> },
      {
        label: "Section",
        name: "Section",
        value: "sectionlink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Schedule",
        name: "Schedule",
        value: "schedulelink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Itinerary",
        name: "Itinerary",
        value: "itinerarylink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },

      {
        label: "Map",
        name: "Map/filter",
        value: "maplink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Street View",
        name: "Street View",
        value: "streetviewlink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Guide",
        name: "Guide",
        value: "guidelink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Video",
        name: "Video",
        value: "videolink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Audio",
        name: "Audio",
        value: "audiolink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "URL",
        name: "URL",
        value: "urllink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Image",
        name: "Image",
        value: "imagelink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Directions",
        name: "Directions",
        value: "directionslink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      {
        label: "Weather",
        name: "Weather",
        value: "weatherlink",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },

      // {
      //   label: "Favorites Filter",
      //   value: "favoriteslink",
      //   icon: () => <Icon name="link" size={18} color="#900" />,
      // },
      // {
      //   label: "Visited Filter",
      //   value: "visitedlink", icon: () => <Icon name="link" size={18} color="#900" />,
      // },
      // { label: "Days Filter", value: "dayslink", icon: () => <Icon name="link" size={18} color="#900" /> },
      // { label: "Home", value: "homelink", icon: () => <Icon name="link" size={18} color="#900" /> },
      // { label: "Edit groups", value: "editgroupsink", icon: () => <Icon name="link" size={18} color="#900" /> },
      // { label: "Edit categories", value: "editcategoriesink", icon: () => <Icon name="link" size={18} color="#900" /> },
    ];
    items = items.sort((a, b) =>
      a.label.toUpperCase() > b.label.toUpperCase() ? 1 : -1
    );
    this.state = {
      linkType: "Place Menu",
      linkName: "placemenulink",
      linkText: "Place Menu",
      url: "",
      PlaceIds: [],
      PlaceNames: [],
      Places: [],
      FromPlaceIds: [],
      FromPlaceNames: [],
      FromPlaces: [],
      GroupIds: [],
      GroupNames: [],
      Groups: [],
      CategoryIds: [],
      CategoryNames: [],
      Categories: [],
      sectionLink: "",
      sectionName: "",
      guideID: "",
      guideName: "",
      guide_info_id: "",
      imageURL: "https://andiamotravelapp.com/Images/App/IllustratedImage.jpg",
      imageUIURL:
        "https://andiamotravelapp.com/Images/App/IllustratedImage.jpg",
      itineraryName: "Main",
      Itineraries: Itineraries,
      scheduleName: "Main",
      ShowOnlyFavorites: false,
      ShowOnlyVisited: false,
      ShowOnlyNotVisited: false,
      ShowOnlyMustSee: false,
      ScheduleFilter: false,
      DayFilter: false,
      day: "",
      distanceFilter: -1,
      DistanceSelected: "",
      imageSource: "Select Image",
      PickerItems: items,
      PickerValue: {
        label: "Place Menu",
        name: "Place Menu",
        value: "placemenulink",
        linkText: "Place Menu ",
        icon: () => <Icon name="link" size={18} color="#900" />,
      },
      linkUI: "Text only",
      testWidth: "99%",
      video_start: "0",
      video_stop: -1,
    };
    this.handleChangeLinkText = this.handleChangeLinkText.bind(this);
    this.handleChangeURL = this.handleChangeURL.bind(this);
    this.handleChangeVideoStart = this.handleChangeVideoStart.bind(this);
  }
  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "HTML Links",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.AddLink(this);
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
    setTimeout(() => {
      this.setState({
        testWidth: this.state.testWidth == "100%" ? "99%" : "100%",
      });
    }, 500);
  }

  handleChangeLinkText = (newText) => {
    //console.log(newText, newText);
    this.setState({ ...this.state, linkText: newText });
  };

  handleChangeURL = (newText) => {
    this.setState({ ...this.state, url: newText });
  };

  handleChangeVideoStart = (newText) => {
    if (newText != "") {
      //if (Number.isInteger(newText))
      var re = /^[0-9]+$/;
      if (!re.test(newText)) return;
    }
    this.setState({ video_start: newText });
  };

  AddLink = (_this) => {
    if (_this.state.linkText == "" && _this.state.linkUI == "Text only") {
      Alert.alert("Must specify link text");
      return;
    }
    //console.log(`PlaceIds: ${_this.state.PlaceIds} Places: ${_this.state.Places}`);
    //console.log(`linkName: ${_this.state.linkName} linkType: ${_this.state.linkType}`);
    let link = `${_this.state.linkName}:`;
    switch (_this.state.linkName) {
      case "placemoreinfolink":
        link += _this.state.PlaceIds[0];
        break;
      case "placemenulink":
        link += _this.state.PlaceIds[0];
        break;
      case "placelink":
        link += _this.state.PlaceIds[0];
        break;
      case "placeslink":
        link += _this.state.PlaceIds.join(",");
        break;
      case "schedulelink":
        link += _this.state.scheduleName;
        break;
      case "itinerarylink":
        link += _this.state.itineraryName;
        break;
      case "homelink":
        link += "home";
        break;
      case "maplink":
        let filters = "";
        if (this.state.ScheduleFilter == true)
          filters += `|schedule=${this.state.scheduleName}`;
        if (this.state.DayFilter == true) {
          const date = new Date(this.state.day);
          const dayTime = date.getTime();
          filters += `|day=${dayTime}`;
        }
        if (this.state.ShowOnlyFavorites == true) filters += "|Favorites";
        if (this.state.ShowOnlyVisited == true) filters += "|Visited";
        if (this.state.ShowOnlyNotVisited == true) filters += "|NotVisited";
        if (this.state.ShowOnlyMustSee == true) filters += "|MustSee";
        if (this.state.distanceFilter != -1)
          filters += `|distance=${this.state.distanceFilter}`;
        link += `${_this.state.PlaceIds.join(",")}|${_this.displayIDList(
          this.state.Groups,
          ","
        )}|${_this.displayIDList(this.state.Categories, ",")}${filters}`;
        //console.log("link", link);
        break;
      case "streetviewlink":
        link += _this.state.PlaceIds[0];
        break;
      case "sectionlink":
        link += _this.state.sectionLink;
        break;
      case "guidelink":
        link += _this.state.guide_info_id;
        break;
      case "imagelink":
        const api_key = "AIzaSyAKxtGIewjOkmnY0FE9jD7hYbsHRVArJJc";
        //setKey(api_key);
        // shorten('https://mgufron.com').then(response => {
        //   // do your thing
        //console.log('shorten url', response.id);
        //console.log('long url', response.longUrl);
        // });
        // expand(_this.state.url)
        //   .then((response) => {
        //     //console.log(response.id);
        //console.log("response.longUrl", response.longUrl);
        //     link += response.longUrl;
        //     //console.log(response.status);
        //   })
        //   .catch((error) => {
        //console.log("Error expanding URL: ", error);
        //   });
        // link +=
        //   "https://images.pexels.com/photos/981686/pexels-photo-981686.jpeg?cs=srgb&dl=pexels-maegan-white-981686.jpg&fm=jpg";
        // include projection or analytics
        // expand('https://goo.gl/alkaslk').then(response => {
        //console.log(response.id);
        //console.log(response.longUrl);
        //console.log(response.status);
        //console.log(response.analytics);
        // })
        if (this.state.imageSource == "Paste URL") link += _this.state.url;
        else link += _this.state.imageURL;
        break;
      case "videolink":
        if (
          _this.state.url.includes("https://www.youtu") ||
          _this.state.url.includes("https://youtu")
        )
          link +=
            _this.state.url +
            `?start=${_this.state.video_start}&autoplay=1&mute=1`;
        else link += _this.state.url;
        break;
      case "audiolink":
        link += _this.state.url;
        break;
      case "urllink":
        if (_this.state.url == "") {
          Alert.alert("Must specify url");
          return;
        }
        link += _this.state.url;
        break;
      case "directionslink":
        if (_this.state.FromPlaceIds.length == 0) {
          Alert.alert("Must specify from place");
          return;
        }
        if (_this.state.PlaceIds.length == 0) {
          Alert.alert("Must specify to place");
          return;
        }
        link += this.state.FromPlaceIds[0] + "|" + _this.state.PlaceIds[0];
        break;
      case "weatherlink":
        link += _this.state.PlaceIds[0];
        break;
    }
    //console.log("AddLink", `${_this.state.linkText}: ${link}}`);
    const callback = _this.props.route?.params?.callback;
    if (callback == null) {
      //console.log("No callback from LinkdDialog");
      return;
    }
    callback({
      text: _this.state.linkText,
      url: link,
      linkUI: this.state.linkUI,
      imgURL: this.state.imageUIURL,
      imageWidth: "300",
    });
    _this.props.navigation.goBack();
  };

  selectCategories = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.CategoriesToDisplay,
      selectedItems: this.state.Categories,
      callBack: this.selectCategoriesCallBack,
      edit_type: "category",
      title: "Categories",
      selectText: "Select Categories",
    });
  };

  selectCategoriesCallBack = (Categories) => {
    if (Categories.length > 0) this.setState({ linkText: Categories[0].label });
    this.setState({ Categories: Categories });
  };

  selectLinkType = () => {
    //console.log("selectLinkType");
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.state.PickerItems,
      selectedItems: this.state.PickerValue,
      callBack: this.selectLinkTypeCallBack,
      edit_type: "Link",
      title: "Link Type",
      selectText: "Select Link",
      mode: "uni",
    });
  };

  selectLinkTypeCallBack = (links) => {
    //console.log(links);
    if (links.length > 0)
      this.setState({
        PickerValue: links[0],
        linkText: links[0].label,
        linkName: links[0].value,
        linkType: links[0].label,
      });
    setTimeout(() => {
      this.setState({
        testWidth: this.state.testWidth == "100%" ? "99%" : "100%",
      });
      //console.log("this.state.testWidth", this.state.testWidth);
    }, 500);
  };

  filterByDistance = () => {
    distancesList = [];
    id = 0;
    DISTANCES.forEach((distance) => {
      distancesList.push({
        label: `${distance.toString()} km/${(distance * 0.621371).toFixed(
          2
        )} mi`,
        value: distance,
        id: (id++).toString(),
      });
    });
    let selectedDistance = [];
    if (this.state.distanceFilter != -1)
      selectedDistance = [
        {
          label: `${this.state.distanceFilter.toString()} km ${(
            distance * 0.621371
          ).toFixed(2)} mi`,
          value: this.state.distanceFilter,
        },
      ];
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: distancesList,
      selectedItems: selectedDistance,
      callBack: this.FilterDistanceCallBack,
      title: "Distance",
      selectText: "Select Distance",
      mode: "uni",
    });
  };

  FilterDistanceCallBack = (ret) => {
    this.setState({
      distanceFilter: ret[0].value,
      DistanceSelected: ret[0].label,
    });
  };

  selectGroups = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.GroupsToDisplay,
      selectedItems: this.state.Groups,
      callBack: this.selectGroupsCallBack,
      edit_type: "group",
      title: "Groups",
      selectText: "Select Groups",
    });
  };

  selectGroupsCallBack = (Groups) => {
    // let groups = [];
    // for (let i = 0; i < Groups.length; i++) {
    //   groups.push(Groups[i].label);
    // }
    if (Groups.length > 0) this.setState({ linkText: Groups[0].label });
    this.setState({ Groups: Groups });
  };

  selectSchedule = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.state.Itineraries,
      selectedItems: [
        { label: this.state.scheduleName, value: this.state.scheduleName },
      ],
      mode: "uni",
      callBack: this.selectScheduleCallBack,
      title: "Schedule",
      selectText: "Select Schedule",
    });
  };

  selectScheduleCallBack = (schedules) => {
    //console.log("selectScheduleCallBack", itineraries[0].label);
    if (schedules.length > 0)
      this.setState({
        scheduleName: schedules[0].label,
        linkText: schedules[0].label,
      });
  };

  selectDay = () => {
    const days = this.props.Guide.getChooseDatesList(this.state.ScheduleName);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: days,
      selectedItems: [{ label: this.state.day, value: this.state.day }],
      callBack: this.selectDayCallBack,
      title: "Day",
      selectText: "Select day",
      mode: "uni",
    });
  };

  selectDayCallBack = (days) => {
    //console.log("FilterDatesCallBack", days);
    if (days.length > 0) this.setState({ day: days[0].label });
  };

  selectItinerary = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.state.Itineraries,
      selectedItems: [
        { label: this.state.itineraryName, value: this.state.itineraryName },
      ],
      mode: "uni",
      callBack: this.selectItineraryCallBack,
      title: "Itinerary",
      selectText: "Select Itinerary",
    });
  };

  selectItineraryCallBack = (itineraries) => {
    //console.log("selectScheduleCallBack", itineraries[0].label);
    if (itineraries.length > 0)
      this.setState({
        itineraryName: itineraries[0].label,
        linkText: itineraries[0].label,
      });
  };

  displayIDList(arr, sep) {
    if (sep == null) sep = ", ";
    let str = "";
    for (let i = 0; i < arr.length; i++) {
      if (str != "") str += sep;
      str += arr[i].value.id;
    }
    //console.log("displayIDList", arr, str);
    return str;
  }

  displayValueList(arr, sep) {
    if (sep == null) sep = ", ";
    let str = "";
    for (let i = 0; i < arr.length; i++) {
      if (str != "") str += sep;
      str += arr[i].label;
    }
    //console.log("displayValueList", arr, str);
    return str;
  }

  selectPlacesUni = () => {
    this._fromPlace = false;
    this.selectPlaces("uni");
  };

  selectPlacesMulti = () => {
    this._fromPlace = false;
    this.selectPlaces("multi");
  };

  _fromPlace = false;

  selectPlacesUniFrom = () => {
    this._fromPlace = true;
    this.selectPlaces("uni");
  };

  selectPlaces = (mode) => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.Guide.places.getPlacesToDisplay(null),
      selectedItems: this.state.Places,
      mode: mode,
      callBack: this.selectPlacesCallBack,
      title: "Places",
      selectText: "Select Places",
    });
  };

  selectPlacesCallBack = (Places) => {
    //console.log(Places);
    let placeIds = [];
    let placeNames = [];
    Places.forEach((place) => {
      placeIds.push(place.value);
      placeNames.push(place.label);
    });
    //console.log("placeIds", placeIds);
    if (this._fromPlace == true) {
      this._fromPlace = false;
      this.setState({
        FromPlaces: Places,
        FromPlaceIds: placeIds,
        FromPlaceNames: placeNames,
      });
      if (Places.length > 0 && this.state.PlaceNames.length > 0)
        this.setState({
          linkText: `From ${Places[0].label} to ${this.state.PlaceNames[0]}`,
        });
    } else {
      this.setState({
        Places: Places,
        PlaceIds: placeIds,
        PlaceNames: placeNames,
      });
      if (Places.length > 0 && this.state.FromPlaceNames.length > 0)
        this.setState({
          linkText: `From ${this.state.FromPlaceNames[0]} to ${Places[0].label}`,
        });
      else this.setState({ linkText: Places[0].label });
    }
  };

  _imageType = "link";

  selectImageUI = () => {
    this.selectImage("ui");
  };

  selectImageLink = () => {
    this.selectImage("link");
  };

  selectImage = (type) => {
    this._imageType = type;
    this.props.navigation.navigate("ImageDialog", {
      mode: "select",
      size: "medium",
      multi: false,
      updateImage: this.updateImageCallBack,
    });
  };

  updateImageCallBack = (imageInfo) => {
    //console.log(imageInfo, this._imageType);
    if (imageInfo.length === 0) return;
    if (this._imageType == "link")
      this.setState({ imageURL: imageInfo[0].url_m });
    else this.setState({ imageUIURL: imageInfo[0].url });
  };

  getImageURLString = (str) => {
    const url = Common.getImageURL(str, null, true);
    //console.log(url);
    return url;
  };

  selectAudio = () => {
    //console.log("selectAudio");
  };

  selectVideo = () => {
    //console.log("selectVideo");
  };

  selectGuide = () => {
    //console.log("selectGuide");
    //this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.navigation.navigate("GuideDownloadS", {
      mode: "link",
      callback: this.selectGuideCallback,
    });
  };

  selectGuideCallback = (guide_info) => {
    //console.log("selectGuideCallback", guide_id);
    this.setState({
      guideID: guide_info.guide_id,
      guideName: guide_info.guide_name,
      guide_info_id: guide_info.guide_info_id,
    });
  };

  //_section = "";
  selectSection = () => {
    //console.log("selectSection");
    this.props.navigation.navigate("SectionSelect", {
      callback: this.selectSectionCallback,
    });
  };

  selectSectionCallback = (sectionLink, sectionName) => {
    //console.log("selectSectionCallback", sectionLink, sectionName);
    //this._section = sectionLink;
    let _sectionName = this.state.sectionName;
    if (_sectionName == "") _sectionName = sectionName;
    this.setState({
      sectionLink: sectionLink,
      sectionName: _sectionName,
      linkText: _sectionName,
    });
  };

  updateShowOnlyFavorites = (value) => {
    this.setState({ ShowOnlyFavorites: value });
  };

  updateShowOnlyVisited = (value) => {
    this.setState({ ShowOnlyVisited: value });
  };

  updateShowOnlyNotVisited = (value) => {
    this.setState({ ShowOnlyNotVisited: value });
  };

  updateShowOnlyMustSee = (value) => {
    this.setState({ ShowOnlyMustSee: value });
  };

  updateScheduleFilter = (value) => {
    this.setState({ ScheduleFilter: value });
  };

  updateDayFilter = (value) => {
    this.setState({ DayFilter: value });
  };

  yes_no_props = [
    { label: "Yes  ", value: true },
    { label: "No  ", value: false },
  ];

  imageSourceMode = (value) => {
    this.setState({ imageSource: value });
  };

  selectLinkUI = (value) => {
    //console.log("selectLinkUI", value);
    this.setState({ linkUI: value });
  };

  openClosePicker = () => {
    this.setState({ DisplayPicker: !this.state.DisplayPicker });
  };

  setPickerValue = (value) => {
    //console.log("setPickerValue", value);
    this.setState({ PickerValue: value });
  };

  setPickerItems = (value) => {
    //console.log("setPickerItems", value);
    this.setState({ PickerItems: value });
  };

  render() {
    //console.log(this.state.Places);
    const section = this.props.route?.params?.section;
    return (
      <View style={GlobalStyles.container} marginLeft={10} marginRight={10}>
        <KeyboardAvoidingView
          keyboardVerticalOffset={80}
          behavior={Platform.OS === "ios" ? "padding" : null}
          style={GlobalStyles.container}
        >
          <ScrollView>
            <A_ButtonWithIcon
              method={this.selectLinkType}
              icon={null}
              text={`Type: ${this.state.linkType}...`}
            ></A_ButtonWithIcon>

            <InputField
              title="Enter link text"
              value={this.state.linkText}
              handleChange={this.handleChangeLinkText}
              placeholder="Link text"
            ></InputField>
            <View margin={10}>
              <SwitchSelector
                initial={
                  this.state.linkUI == "Text only"
                    ? 0
                    : this.state.linkUI == "With Image"
                    ? 1
                    : 2
                }
                onPress={(value) => this.selectLinkUI(value)}
                value={
                  this.state.linkUI == "Text only"
                    ? 0
                    : this.state.linkUI == "With Image"
                    ? 1
                    : 2
                }
                height={30}
                buttonColor={COLORS.BLACK}
                borderColor={COLORS.BLACK}
                bold={true}
                options={[
                  { label: "Text only", value: "Text only" },
                  { label: "With Image", value: "With Image" },
                  { label: "With Button", value: "With Button" },
                ]}
              />
            </View>
            {this.state.linkUI == "With Image" ? (
              <View>
                {/* {this.state.imageSource == "Select Image" ? ( */}
                <View marginTop={10}>
                  <A_Button
                    method={this.selectImageUI}
                    text="Select UI Image"
                  ></A_Button>
                  <View flex={1} flexDirection="row" justifyContent="center">
                    <ImageRounded
                      image_src={this.state.imageUIURL}
                    ></ImageRounded>
                  </View>
                </View>
                {/* ) : null} */}
              </View>
            ) : null}
            {["Image"].includes(this.state.linkType) ? (
              <View>
                <View marginTop={10}>
                  <A_Button
                    method={this.selectImageLink}
                    text="Select Link Image"
                  ></A_Button>
                  <View flex={1} flexDirection="row" justifyContent="center">
                    <ImageRounded
                      image_src={this.state.imageURL}
                    ></ImageRounded>
                  </View>
                </View>
              </View>
            ) : null}
            {["Video", "Audio", "URL"].includes(this.state.linkType) ? (
              <InputField
                title="Enter URL"
                value={this.state.url}
                handleChange={this.handleChangeURL}
                placeholder="URL (required)"
                numberOfLines={10}
                width={this.state.testWidth}
                //autoFocus={true}
                // onChangeText={this.handleChangeURL}
                //placeholdeTextColor="rgba(255,2555,255,0.7)"
                //style={GlobalStyles.input}
                //multiline={true}
                //textAlignVertical="top"
              ></InputField>
            ) : null}
            {["Video"].includes(this.state.linkType) &&
            (this.state.url.includes("https://www.youtu") ||
              this.state.url.includes("https://youtu")) ? (
              <InputField
                title="Enter Video Start (seconds)"
                value={this.state.video_start}
                handleChange={this.handleChangeVideoStart}
                placeholder="Start time (defaults to 0)"
                numberOfLines={1}
                width={this.state.testWidth}
              ></InputField>
            ) : null}
            {["Directions"].includes(this.state.linkType) ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectPlacesUniFrom}
                  text="Select From Place"
                ></A_Button>
                <View>
                  <Text>{`${this.displayValueList(
                    this.state.FromPlaces
                  )}`}</Text>
                </View>
              </View>
            ) : null}
            {[
              "Place Info",
              "Place More Info",
              "Place Menu",
              "Street View",
              "Directions",
              "Weather",
            ].includes(this.state.linkType) ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectPlacesUni}
                  text="Select Place"
                ></A_Button>
                <View>
                  <Text>{`${this.displayValueList(this.state.Places)}`}</Text>
                </View>
              </View>
            ) : null}
            {["Map", "Places Filter"].includes(this.state.linkType) ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectPlacesMulti}
                  text="Select Places"
                ></A_Button>
                <View>
                  <Text>{`${this.displayValueList(this.state.Places)}`}</Text>
                </View>
                <View marginTop={10}>
                  <A_Button
                    method={this.selectGroups}
                    text="Select Groups"
                  ></A_Button>
                  <View>
                    <Text>{`${this.displayValueList(this.state.Groups)}`}</Text>
                  </View>
                </View>
                <View marginTop={10}>
                  <A_Button
                    method={this.selectCategories}
                    text="Select Categories"
                  ></A_Button>
                  <View>
                    <Text>{`${this.displayValueList(
                      this.state.Categories
                    )}`}</Text>
                  </View>
                </View>
                <View marginTop={10}>
                  <A_Button
                    method={this.filterByDistance}
                    text="Filter by Distance"
                  ></A_Button>
                  <View>
                    <Text>{this.state.DistanceSelected}</Text>
                  </View>
                </View>
                <View>
                  <Text style={GlobalStyles.text_label_blue}>
                    Show Only Favorites
                  </Text>
                  <RadioForm
                    radio_props={this.yes_no_props}
                    labelColor={COLORS.BLACK}
                    buttonColor={COLORS.BLACK}
                    selectedButtonColor={COLORS.BLACK}
                    buttonInnerColor={COLORS.BLACK}
                    buttonOuterColor={COLORS.BLACK}
                    buttonSize={10}
                    initial={this.state.ShowOnlyFavorites == true ? 0 : 1}
                    onPress={(value) => {
                      this.updateShowOnlyFavorites(value);
                    }}
                    formHorizontal={true}
                  />
                </View>
                {!this.state.ShowOnlyNotVisited ? (
                  <View>
                    <Text style={GlobalStyles.text_label_blue}>
                      Show Only Visited
                    </Text>
                    <RadioForm
                      radio_props={this.yes_no_props}
                      labelColor={COLORS.BLACK}
                      buttonColor={COLORS.BLACK}
                      selectedButtonColor={COLORS.BLACK}
                      buttonInnerColor={COLORS.BLACK}
                      buttonOuterColor={COLORS.BLACK}
                      buttonSize={10}
                      initial={this.state.ShowOnlyVisited == true ? 0 : 1}
                      onPress={(value) => {
                        this.updateShowOnlyVisited(value);
                      }}
                      formHorizontal={true}
                    />
                  </View>
                ) : null}

                {!this.state.ShowOnlyVisited ? (
                  <View>
                    <Text style={GlobalStyles.text_label_blue}>
                      Show Only Not Visisted
                    </Text>
                    <RadioForm
                      radio_props={this.yes_no_props}
                      labelColor={COLORS.BLACK}
                      buttonColor={COLORS.BLACK}
                      selectedButtonColor={COLORS.BLACK}
                      buttonInnerColor={COLORS.BLACK}
                      buttonOuterColor={COLORS.BLACK}
                      buttonSize={10}
                      initial={this.state.ShowOnlyNotVisited == true ? 0 : 1}
                      onPress={(value) => {
                        this.updateShowOnlyNotVisited(value);
                      }}
                      formHorizontal={true}
                    />
                  </View>
                ) : null}

                <View>
                  <Text style={GlobalStyles.text_label_blue}>
                    Show Only Must See
                  </Text>
                  <RadioForm
                    radio_props={this.yes_no_props}
                    labelColor={COLORS.BLACK}
                    buttonColor={COLORS.BLACK}
                    selectedButtonColor={COLORS.BLACK}
                    buttonInnerColor={COLORS.BLACK}
                    buttonOuterColor={COLORS.BLACK}
                    buttonSize={10}
                    initial={this.state.ShowOnlyMustSee == true ? 0 : 1}
                    onPress={(value) => {
                      this.updateShowOnlyMustSee(value);
                    }}
                    formHorizontal={true}
                  />
                </View>

                {this.state.DayFilter == false ? (
                  <View>
                    <Text style={GlobalStyles.text_label_blue}>
                      Filter by Schedule
                    </Text>
                    <RadioForm
                      radio_props={this.yes_no_props}
                      labelColor={COLORS.BLACK}
                      buttonColor={COLORS.BLACK}
                      selectedButtonColor={COLORS.BLACK}
                      buttonInnerColor={COLORS.BLACK}
                      buttonOuterColor={COLORS.BLACK}
                      buttonSize={10}
                      initial={this.state.ScheduleFilter == true ? 0 : 1}
                      onPress={(value) => {
                        this.updateScheduleFilter(value);
                      }}
                      formHorizontal={true}
                    />
                  </View>
                ) : null}

                {this.state.ScheduleFilter == false ? (
                  <View>
                    <Text style={GlobalStyles.text_label_blue}>
                      Filter by Day
                    </Text>
                    <RadioForm
                      radio_props={this.yes_no_props}
                      labelColor={COLORS.BLACK}
                      buttonColor={COLORS.BLACK}
                      selectedButtonColor={COLORS.BLACK}
                      buttonInnerColor={COLORS.BLACK}
                      buttonOuterColor={COLORS.BLACK}
                      buttonSize={10}
                      initial={this.state.DayFilter == true ? 0 : 1}
                      onPress={(value) => {
                        this.updateDayFilter(value);
                      }}
                      formHorizontal={true}
                    />
                  </View>
                ) : null}
              </View>
            ) : null}
            {this.state.linkType == "Guide" ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectGuide}
                  text="Select Guide"
                ></A_Button>
                <View>
                  <Text>{this.state.guideName}</Text>
                  <Text>{this.state.guide_info_id}</Text>
                </View>
              </View>
            ) : null}
            {this.state.linkType == "Section" ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectSection}
                  text="Select Section"
                ></A_Button>
                <View>
                  <Text>{this.state.sectionName}</Text>
                </View>
              </View>
            ) : null}

            {/* {this.state.linkType == "Schedule" ? ( */}
            {["Map", "Schedule"].includes(this.state.linkType) &&
            this.state.ScheduleFilter == true ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectSchedule}
                  text="Select Schedule"
                ></A_Button>
                <View>
                  <Text>{this.state.scheduleName}</Text>
                </View>
              </View>
            ) : null}
            {["Map"].includes(this.state.linkType) &&
            this.state.DayFilter == true ? (
              <View marginTop={10}>
                <A_Button method={this.selectDay} text="Select Day"></A_Button>
                <View>
                  <Text>{this.state.day}</Text>
                </View>
              </View>
            ) : null}

            {this.state.linkType == "Itinerary" ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectItinerary}
                  text="Select Itinerary"
                ></A_Button>
                <View>
                  <Text>{this.state.itineraryName}</Text>
                </View>
              </View>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }
}

const styles = StyleSheet.create({});
function mapStateToProps(state) {
  return {
    CategoriesToDisplay: state.theGuideReducer.CategoriesToDisplay,
    GroupsToDisplay: state.theGuideReducer.GroupsToDisplay,
    guide_id: state.theGuideReducer.guide_id,
    Guide: state.theGuideReducer.Guide,
    ChaptersToDisplay: state.theGuideReducer.ChaptersToDisplay,
    user_info: state.theGuideReducer.user_info,
    ChooseDatesList: state.theGuideReducer.ChooseDatesList,
    DatesFilter: state.theGuideReducer.DatesFilter,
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
export default connect(mapStateToProps, mapDispatchToProps)(HTMLLinksDialog);
