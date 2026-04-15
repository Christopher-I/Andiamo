import { Component } from "react";
import {
  Image,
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
import {
  modifySection,
  addSection,
  getCategoriesToDisplay,
  getGroupsToDisplay,
  getMapToDisplay,
  getChaptersToDisplay,
} from "../Store/Actions/Actions";
import Icon from "react-native-vector-icons/Feather";
import Place from "../Models/Place";
import Common, { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_Button from "../components/A_Button";
import A_ButtonWithIcon from "../components/A_ButtonWithIcon";
import InputField from "../components/InputField";
import ImageRounded from "../components/ImageRounded";

// console.ignoredYellowBox = ["Warning: ..."];

class HTMLInserDialog extends Component {
  constructor(props) {
    super(props);
    let items = [
      {
        label: "HTML",
        value: "HTML",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Itinerary",
        value: "Itinerary",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Section",
        value: "Section",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Center",
        value: "Center",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "New line",
        value: "New line",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Strike through",
        value: "Strike through",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Image",
        value: "Image",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Map",
        value: "Map",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Map with Places List",
        value: "Map with Places List",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },

      {
        label: "Places List",
        value: "Places List",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Video",
        value: "Video",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Audio",
        value: "Audio",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Font Size & Color",
        value: "FontSize",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      // {
      //   label: "Background Color",
      //   value: "Background Color",
      //   icon: () => <Icon name="list" size={18} color="#900" />,
      // },
      // {
      //   label: "Background Image",
      //   value: "Background Image",
      //   icon: () => <Icon name="list" size={18} color="#900" />,
      // },
    ];
    items = items.sort((a, b) =>
      a.label.toUpperCase() > b.label.toUpperCase() ? 1 : -1
    );
    this.state = {
      insertType: "Image",
      linkType: "Image",
      htmlText: "",
      url: "",
      PlaceIds: [],
      PlaceNames: [],
      Places: [],
      GroupIds: [],
      GroupNames: [],
      Groups: [],
      CategoryIds: [],
      CategoryNames: [],
      Categories: [],
      OrderedPlaces: [],
      sectionName: "",
      guideID: "",
      mediaURL: "",
      imageURL: "",
      imageURLs: [],
      FontSize: "100",
      FontColor: "#000000",
      BackgroundColor: "#ffffff",
      BackgroundimageURL: null,
      imageSource: "Image",
      imageSize: "600",
      PickerItems: items,
      PickerValue: {
        label: "Image",
        value: "Image",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      selectedImageSize: { id: "8", label: "600", value: "600", name: "600" },
      itineraryName: "Main",
      sectionLink: "",
      sectionName: "",
      testWidth: "99%",
    };
    this.handleChangeURL = this.handleChangeURL.bind(this);
    this.handleChangeMediaURL = this.handleChangeMediaURL.bind(this);
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "HTML Content",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.AddHTML(this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
            </View>
          </TouchableOpacity>
        </View>
      ),
    });
    setTimeout(() => {
      this.setState({
        testWidth: this.state.testWidth == "100%" ? "99%" : "100%",
      });
    }, 500);
  }

  handleChangeURL = (newText) => {
    this.setState({ ...this.state, url: newText });
  };

  handleChangeHTML = (newText) => {
    this.setState({ ...this.state, htmlText: newText });
  };

  handleChangeMediaURL = (newText) => {
    this.setState({ ...this.state, mediaURL: newText });
  };

  AddHTML = (_this) => {
    let placesList = [];
    if (_this.state.OrderedPlaces.length != 0) {
      _this.state.OrderedPlaces.forEach((place) => {
        placesList.push(place.value);
      });

      _this.setState({ GroupIds: [], CategoryIds: [] });
    } else placesList = _this.state.PlaceIds;

    let payload = {};
    //console.log("_this.state.insertType", _this.state.insertType);
    switch (_this.state.insertType) {
      case "HTML":
        payload = { type: "html", html: _this.state.htmlText };
        break;
      case "Itinerary":
        const Itinerary = _this.props.Guide.createHTMLItinerary(
          this.state.itineraryName,
          this.props.GuideSettings.itinerary
        );
        payload = { type: "html", html: Itinerary };
        break;
      case "Section":
        let section = _this.props.Guide.findSection(_this.state.sectionLink);
        if (section == null) {
          Alert.alert("section not found");
          return;
        }
        payload = { type: "html", html: section.html };
        break;
      case "Center":
        payload = {
          type: "html",
          html: `<p style="text-align:center;">${_this.state.htmlText}</p><br>`,
        };
        break;
      case "New line":
        payload = { type: "html", html: `<br>` };
        break;
      case "Strike through":
        payload = { type: "html", html: `<del>${_this.state.htmlText}</del>` };
        break;
      case "Image":
        let image_html = "";
        let Image_url = _this.state.mediaURL;
        if (Image_url.includes("https://drive.google.com")) {
          const video_parts = Image_url.split("/");
          Image_url = `https://docs.google.com/uc?export=download&id=${video_parts[5]}`;
          image_html = Place.createImageHTML(
            Image_url,
            null,
            null,
            this.state.imageSize
          );
        } else {
          //image_html = Place.createImageHTML(_this.state.imageURL, null, null, this.state.imageSize);
          image_html = Place.createImagesHTML(
            this.state.imageURLs,
            null,
            null,
            this.state.imageSize
          );
        }
        //let image_link = `<a href = imagelink:${Image_url}>${image_html}</a>`;
        //payload = { type: "html", html: image_link };
        payload = { type: "html", html: image_html };
        break;
      case "Map":
        //console.log("_this.state.PlaceIds", placesList);
        payload = {
          type: "html",
          html: _this.props.Guide.createMapHtml(
            placesList,
            _this.state.GroupIds,
            _this.state.CategoryIds,
            false
          ),
        };
        break;
      case "Map with Places List":
        //console.log("_this.state.PlaceIds", placesList);
        payload = {
          type: "html",
          html: _this.props.Guide.createMapHtml(
            placesList,
            _this.state.GroupIds,
            _this.state.CategoryIds,
            true
          ),
        };
        break;
      case "Places List":
        payload = {
          type: "html",
          html: _this.props.Guide.getPlacesListHTML(
            placesList,
            _this.state.GroupIds,
            _this.state.CategoryIds,
            true
          ),
        };
        break;
      case "Video":
        let video_html = "";
        let video_url = _this.state.mediaURL;
        if (
          video_url.includes("https://www.youtu") ||
          video_url.includes("https://youtu")
        ) {
          const youtube = video_url.split("/");
          video_html = `<iframe 
                        width="640" 
                        height="480" 
                        src=https://www.youtube.com/embed/${youtube[youtube.length - 1]} 
                        frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowfullscreen
                        referrerpolicy="strict-origin-when-cross-origin"
                        </iframe>`;
        } else if (video_url.includes("https://drive.google.com")) {
          const video_parts = video_url.split("/");
          video_url = `https://docs.google.com/uc?export=download&id=${video_parts[5]}`;
          video_html = `<video width="640" height="480" controls="controls" controlsList="nodownload" autoplay>
                        <source src="${video_url}" type="video/mp4">
                          Video format not supported use mp4, WebM or Ogg.
                        </video>`;
        } else {
          let videoType = "video/mp4";
          if (video_url.toUpperCase().endsWith("MP4")) videoType = "video/mp4";
          else if (video_url.toUpperCase().endsWith("WEBM"))
            videoType = "video/webm";
          else if (video_url.toUpperCase().endsWith("OGG"))
            videoType = "video/ogg";
          // else {
          //   Alert.alert("Video format not supported use mp4, WebM, youtube or Ogg.");
          //   return;
          // }
          video_html = `<video width="640" height="480" controls="controls" controlsList="nodownload" autoplay>
                          <source src="${video_url}" type="${videoType}">
                            Video format not supported use mp4, WebM or Ogg.
                      </video>`;
        }
        //console.log("video_html", video_html);
        payload = { type: "html", html: video_html };
        break;
      case "Audio":
        let audioType = "audio/mpeg";

        let audio_url = _this.state.mediaURL;
        //https://drive.google.com/file/d/16r6VCiwiT-UT7AUD8aYdwSyhjtyxRS0f/view?usp=sharing
        //audio_url = "https://docs.google.com/uc?export=download&id=16r6VCiwiT-UT7AUD8aYdwSyhjtyxRS0f";
        if (audio_url.startsWith("https://drive.google.com")) {
          const audio_parts = audio_url.split("/");
          audio_url = `https://docs.google.com/uc?export=download&id=${audio_parts[5]}`;
        }

        if (audio_url.toUpperCase().endsWith("WAV")) audioType = "audio/wav";
        else if (audio_url.toUpperCase().endsWith("OGG"))
          audioType = "audio/ogg";
        else if (audio_url.toUpperCase().endsWith("MP3"))
          audioType = "audio/mpeg";
        else audioType = "audio/mp4";
        // else {
        //   Alert.alert("Adio format not supported use mp3, wav, m4a or ogg.");
        //   return;
        // }
        const audio_html = `<audio controls="controls" controlsList="nodownload" autoplay style="max-width: 100%; width: 500px;">
        <source src="${audio_url}" type="${audioType}">
          Audio format not supported use mp3, wav, m4a or ogg.
        </audio>`;
        payload = { type: "html", html: audio_html };
        break;
      case "Font Size & Color":
        const font_html = `<span style="font-size: ${_this.state.FontSize}%; color: ${_this.state.FontColor}; background-color: ${_this.state.BackgroundColor}; !important; ">${_this.state.htmlText}</span>`;
        //font_html = `<font size="${_this.state.FontSize}">${_this.state.htmlText}</font>`;
        payload = { type: "html", html: font_html };
        break;
      case "Background Color":
        payload = {
          type: "background-color",
          html: `<!--background-color: ${_this.state.BackgroundColor}; background-color-->`,
        };
        break;
      case "Background Image":
        payload = {
          type: "background-image",
          html: `<!--background-image: url(${_this.state.BackgroundimageURL}); background-size: 100% 100%; background-image-->`,
        };
        break;
    }
    //console.log(`${_this.state.insertType}:`, payload);
    const callback = _this.props.route?.params?.callback;
    if (callback == null) {
      //console.log("No callback from InsertDialog");
      return;
    }
    callback({ type: _this.state.insertType, payload: payload });
    _this.props.navigation.goBack();
  };

  selectItinerary = () => {
    const Itineraries = this.props.Guide.schedule.geScheduleNames();
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: Itineraries,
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
    this.setState({ sectionLink: sectionLink, sectionName: _sectionName });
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

  selectPlaces = () => {
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.Guide.places.getPlacesToDisplay(null),
      selectedItems: this.state.Places,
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
    this.setState({
      Places: Places,
      PlaceIds: placeIds,
      PlaceNames: placeNames,
    });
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
      selectionList: this.props.Guide.getGroupsToDisplay(null),
      selectedItems: selectedGroups,
      callBack: this.selectGroupsCallBack,
      title: "Groups",
      selectText: "Select Groups",
    });
  };

  selectGroupsCallBack = (Groups) => {
    //console.log(Groups);
    let GroupIds = [];
    let GroupNames = [];
    Groups.forEach((group) => {
      GroupIds.push(group.value.id);
      GroupNames.push(group.label);
    });
    this.setState({
      Groups: Groups,
      GroupIds: GroupIds,
      GroupNames: GroupNames,
    });
    if (this.state.OrderedPlaces.length != 0) this.orderPlaces();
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
      selectionList: this.props.Guide.getCategoriesToDisplay(null),
      selectedItems: selectedCategories,
      callBack: this.selectCategoriesCallBack,
      title: "Categories",
      selectText: "Select Categories",
    });
  };

  selectCategoriesCallBack = (Categories) => {
    let CategoryIds = [];
    let CategoryNames = [];
    Categories.forEach((cat) => {
      CategoryIds.push(cat.value.id);
      CategoryNames.push(cat.label);
    });
    this.setState({
      Categories: Categories,
      CategoryIds: CategoryIds,
      CategoryNames: CategoryNames,
    });
    if (this.state.OrderedPlaces.length != 0) this.orderPlaces();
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
    setTimeout(() => {
      this.setState({
        testWidth: this.state.testWidth == "100%" ? "99%" : "100%",
      });
    }, 500);
  };

  selectLinkTypeCallBack = (links) => {
    //console.log(links);
    if (links.length > 0)
      this.setState({ insertType: links[0].label, PickerValue: links[0] });
  };

  selectImageWidth = () => {
    //console.log("selectImageSize");
    const sizes = [
      { id: "1", label: "50", value: "50", name: "50" },
      { id: "2", label: "100", value: "100", name: "100" },
      { id: "3", label: "150", value: "150", name: "150" },
      { id: "4", label: "200", value: "200", name: "200" },
      { id: "5", label: "300", value: "300", name: "3000" },
      { id: "6", label: "400", value: "400", name: "400" },
      { id: "7", label: "500", value: "500", name: "500" },
      { id: "8", label: "600", value: "600", name: "600" },
      { id: "9", label: "700", value: "700", name: "700" },
      { id: "10", label: "800", value: "800", name: "800" },
      { id: "11", label: "900", value: "900", name: "900" },
      { id: "12", label: "1000", value: "1000", name: "1000" },
    ];
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: sizes,
      selectedItems: this.state.selectedImageSize,
      callBack: this.selectImageWidthCallBack,
      edit_type: "Image Size",
      title: "Image Size",
      selectText: "Select Image Size",
      mode: "uni",
    });
  };

  selectImageWidthCallBack = (sizes) => {
    //console.log(sizes);
    if (sizes.length > 0) this.setState({ imageSize: sizes[0].label });
  };

  orderPlaces = () => {
    //console.log("orderPlaces");
    const places = this.props.Guide.getGroupAndCategoryPlaces(
      this.state.PlaceIds,
      this.state.GroupNames,
      this.state.CategoryNames
    );
    let list = [];
    let id = 0;
    for (let i = 0; i < places.length; i++) {
      list.push({
        id: (id++).toString(),
        name: places[i].Name,
        label: places[i].Name,
        value: places[i].ID,
      });
    }
    //console.log(list);
    this.props.navigation.navigate("OrderList", {
      list_items: list,
      callBack: this.orderPlacesCallBack,
    });
  };

  orderPlacesCallBack = (Places) => {
    //console.log(Places);
    this.setState({ OrderedPlaces: Places });
  };

  selectImage = () => {
    //console.log("selectImage");
    this.props.navigation.navigate("ImageDialog", {
      mode: "select",
      size: "medium",
      multi: true,
      updateImage: this.updateImageCallBack,
    });
  };

  updateImageCallBack = (imageInfo) => {
    //("updateImageCallBack", imageInfo);
    //this.setState({ imageURL: imageInfo.url_m });
    if (imageInfo.length === 0) return;
    this.setState({ imageURL: imageInfo[0].url_m, imageURLs: imageInfo });
  };

  selectBackgroundImage = () => {
    //console.log("selectImage");
    this.props.navigation.navigate("ImageDialog", {
      mode: "select",
      size: "medium",
      multi: false,
      updateImage: this.updateBackgroundImageCallBack,
    });
  };

  updateBackgroundImageCallBack = (imageInfo) => {
    //console.log(imageInfo.url_m);
    this.setState({ BackgroundimageURL: imageInfo[0].url_m });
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
  };

  // selectSection = () => {
  //   //console.log("selectSection");
  // };

  selectFontSize = () => {
    let fontSizes = [];
    for (let i = 60; i <= 400; i += 20) {
      fontSizes.push({
        label: `${i.toString()}%`,
        name: i.toString(),
        value: i.toString(),
      });
    }
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: fontSizes,
      selectedItems: [this.state.FontSize],
      callBack: this.selectFontSizeCallBack,
      mode: "uni",
      title: "Font Size",
      selectText: "Select Font Size",
    });
  };

  selectFontSizeCallBack = (fontSize) => {
    this.setState({ FontSize: fontSize[0].value });
  };

  selectFontColor = () => {
    this.props.navigation.navigate("ColorDialog", {
      initial_color: this.state.FontColor,
      callBack: this.selectFontColorCallBack,
    });
  };

  selectFontColorCallBack = (FontColor) => {
    this.setState({ FontColor: FontColor });
  };
  selectBackgroundColor = () => {
    this.props.navigation.navigate("ColorDialog", {
      initial_color: this.state.BackgroundColor,
      callBack: this.selectBackgroundColorCallBack,
    });
  };

  selectBackgroundColorCallBack = (FontColor) => {
    this.setState({ BackgroundColor: FontColor });
  };

  imageSourceMode = (value) => {
    this.setState({ imageSource: value });
  };

  changeImageSize = (size) => {
    //console.log("changeImageSize", size);
    this.setState({ imageSize: size.value });
  };

  render() {
    //console.log(this.state.Places);
    const section = this.props.route?.params?.section;
    const text_color = `${this.state.FontColor}`;
    const text_background_color = `${this.state.BackgroundColor}`;
    //console.log("text_color", text_color);
    return (
      <View
        style={GlobalStyles.container}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={false}
      >
        <KeyboardAvoidingView>
          <A_ButtonWithIcon
            method={this.selectLinkType}
            icon={null}
            text={`Type: ${this.state.insertType}`}
          ></A_ButtonWithIcon>

          {/* <TouchableOpacity>
            <View style={styles.buttonModContainer}>
              <Text style={styles.buttonText} onPress={() => this.selectLinkType()}>
                {`Type: ${this.state.insertType}`}
              </Text>
            </View>
          </TouchableOpacity> */}
          {/* {["Image"].includes(this.state.insertType) ? (
            <View marginTop={10}>
              <A_Button method={this.selectImageWidth} text={`Image Width: ${this.state.imageSize}`}></A_Button>
            </View>
          ) : null} */}
          <ScrollView>
            {["Image"].includes(this.state.insertType) ? (
              <View>
                {this.state.imageSource == "URL" ? (
                  <View marginTop={50}>
                    <Text style={styles.inputLabel}>Enter Media URL:</Text>
                    <View
                      flex={1}
                      flexDirection={"row"}
                      alignItems={"center"}
                      style={styles.inputViews}
                    >
                      <TextInput
                        multiline={true}
                        numberOfLines={20}
                        placeholder="Enter media URL"
                        value={this.state.mediaURL}
                        //autoFocus={true}
                        onChangeText={this.handleChangeMediaURL}
                        placeholdeTextColor="rgba(255,2555,255,0.7)"
                        style={styles.input}
                        textAlignVertical="top"
                        width={this.state.testWidth}
                      ></TextInput>
                    </View>
                  </View>
                ) : null}

                <View flex={1} flexDirection="row" justifyContent="center">
                  <ImageRounded image_src={this.state.imageURL}></ImageRounded>
                </View>
                {this.state.imageSource == "Image" ? (
                  <View marginTop={10}>
                    <A_Button
                      method={this.selectImage}
                      text="Select Image"
                    ></A_Button>
                    {/* <TouchableOpacity>
                      <View style={styles.buttonModContainer}>
                        <Text style={styles.buttonText} onPress={() => this.selectImage()}>
                          Select Image
                        </Text>
                      </View>
                    </TouchableOpacity> */}
                  </View>
                ) : null}
              </View>
            ) : null}

            {this.state.insertType == "HTML" ||
            this.state.insertType == "Center" ||
            this.state.insertType == "Strike through" ? (
              <View marginTop={10}>
                <Text style={GlobalStyles.text_label_blue}>Text</Text>
                <View style={GlobalStyles.roundedViewOutlineTall}>
                  <TextInput
                    placeholder="Text (required)"
                    value={this.state.htmlText}
                    //autoFocus={true}
                    onChangeText={this.handleChangeHTML}
                    placeholdeTextColor="rgba(255,2555,255,0.7)"
                    //style={styles.input}
                    multiline={true}
                    numberOfLines={5}
                    textAlignVertical="top"
                    style={{ width: this.state.testWidth }}
                  ></TextInput>
                </View>
              </View>
            ) : null}

            {this.state.insertType == "Background Color" ? (
              <View>
                <View flex={1} flexDirection={"column"}>
                  <View flex={1} marginTop={15}>
                    <A_Button
                      method={this.selectBackgroundColor}
                      text="Background Color"
                    ></A_Button>
                    {/* <TouchableOpacity style={styles.formContainer}>
                      <View style={styles.buttonModContainer}>
                        <Text style={styles.buttonText} onPress={() => this.selectBackgroundColor()}>
                          Background Color
                        </Text>
                      </View>
                    </TouchableOpacity> */}
                    <Text style={styles.inputLabel}>
                      {this.state.FontColor}
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}
            {this.state.insertType == "Background Image" ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectBackgroundImage}
                  text="Background Image"
                ></A_Button>
                {/* <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectBackgroundImage()}>
                      Select Image
                    </Text>
                  </View>
                </TouchableOpacity> */}

                <View flex={1}>
                  {this.getImageURLString(
                    this.state.BackgroundimageURL
                  ).startsWith("..") == true ? (
                    <Image
                      style={styles.image}
                      source={require("../assets/images/place.png")}
                    ></Image>
                  ) : (
                    <Image
                      style={styles.image}
                      source={{
                        uri: this.getImageURLString(
                          this.state.BackgroundimageURL
                        ),
                      }}
                    ></Image>
                  )}
                </View>
              </View>
            ) : null}
            {this.state.insertType == "Font Size & Color" ? (
              <View>
                {/* <Text style={styles.inputLabel}>Enter text:</Text> */}
                <View flex={1} flexDirection={"column"}>
                  <InputField
                    title="Text"
                    value={this.state.htmlText}
                    handleChange={this.handleChangeHTML}
                    placeholder="Enter text"
                  ></InputField>
                  {/* <View flex={1}>
                    <TextInput
                      placeholder="Enter text"
                      value={this.state.htmlText}
                      //autoFocus={true}
                      onChangeText={this.handleChangeHTML}
                      placeholdeTextColor="rgba(255,2555,255,0.7)"
                      style={styles.input}
                    ></TextInput>
                  </View> */}
                  <View flex={1} marginTop={15}>
                    <TouchableOpacity style={styles.formContainer}>
                      <View style={styles.buttonModContainer}>
                        <Text
                          style={styles.buttonText}
                          onPress={() => this.selectFontSize()}
                        >
                          Font Size
                        </Text>
                      </View>
                    </TouchableOpacity>

                    <Text style={styles.inputLabel}>{this.state.FontSize}</Text>
                  </View>
                  <View flex={1} marginTop={15}>
                    <A_Button
                      method={this.selectFontColor}
                      text="Font Color"
                    ></A_Button>
                    {/* <TouchableOpacity style={styles.formContainer}>
                      <View style={styles.buttonModContainer}>
                        <Text style={styles.buttonText} onPress={() => this.selectFontColor()}>
                          Font Color
                        </Text>
                      </View>
                    </TouchableOpacity> */}
                    <Text style={styles.inputLabel}>
                      {this.state.FontColor}
                    </Text>
                    <View
                      height={20}
                      style={[{ backgroundColor: text_color }]}
                    ></View>
                  </View>
                  <View flex={1} marginTop={15}>
                    <A_Button
                      method={this.selectBackgroundColor}
                      text="Background Color"
                    ></A_Button>
                    {/* <TouchableOpacity style={styles.formContainer}>
                      <View style={styles.buttonModContainer}>
                        <Text style={styles.buttonText} onPress={() => this.selectBackgroundColor()}>
                          Background Color
                        </Text>
                      </View>
                    </TouchableOpacity> */}
                    <Text style={styles.inputLabel}>
                      {this.state.BackgroundColor}
                    </Text>
                    <View
                      height={20}
                      style={[{ backgroundColor: text_background_color }]}
                    ></View>
                  </View>
                </View>
              </View>
            ) : null}
            {["Video", "Audio"].includes(this.state.insertType) ? (
              <View marginTop={10}>
                <Text style={GlobalStyles.text_label_blue}>
                  Enter Media URL
                </Text>
                <View style={GlobalStyles.roundedViewOutlineTall}>
                  <TextInput
                    multiline={true}
                    numberOfLines={20}
                    placeholder="Enter media URL"
                    value={this.state.mediaURL}
                    //autoFocus={true}
                    onChangeText={this.handleChangeMediaURL}
                    placeholdeTextColor="rgba(255,2555,255,0.7)"
                    style={styles.input}
                    textAlignVertical="top"
                    width={this.state.testWidth}
                  ></TextInput>
                </View>
              </View>
            ) : null}
            {["Places List", "Map", "Map with Places List"].includes(
              this.state.insertType
            ) ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectPlaces}
                  text="Select Places"
                ></A_Button>
                {/* <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectPlaces("multi")}>
                      Select Places
                    </Text>
                  </View>
                </TouchableOpacity> */}
                <View>
                  <Text>{`${this.displayValueList(this.state.Places)}`}</Text>
                </View>
                <View marginTop={10}>
                  <A_Button
                    method={this.selectGroups}
                    text="Select Groups"
                  ></A_Button>
                  {/* <TouchableOpacity>
                    <View style={styles.buttonModContainer}>
                      <Text style={styles.buttonText} onPress={() => this.selectGroups("multi")}>
                        Select Groups
                      </Text>
                    </View>
                  </TouchableOpacity> */}
                </View>
                <View>
                  <Text>{`${this.displayValueList(this.state.Groups)}`}</Text>
                </View>
                <View marginTop={10}>
                  <A_Button
                    method={this.selectCategories}
                    text="Select Categories"
                  ></A_Button>
                  {/* <TouchableOpacity>
                    <View style={styles.buttonModContainer}>
                      <Text style={styles.buttonText} onPress={() => this.selectCategories("multi")}>
                        Select Categories
                      </Text>
                    </View>
                  </TouchableOpacity> */}
                </View>
                <View>
                  <Text>{`${this.displayValueList(
                    this.state.Categories
                  )}`}</Text>
                </View>
                {this.state.Places.length != 0 ||
                this.state.Groups.length != 0 ||
                this.state.Categories.length != 0 ? (
                  <A_Button
                    method={this.orderPlaces}
                    text="Order Places"
                  ></A_Button>
                ) : null}
              </View>
            ) : null}

            {this.state.insertType == "Itinerary" ? (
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

            {this.state.insertType == "Section" ? (
              <View marginTop={10}>
                <A_Button
                  method={this.selectSection}
                  text="Select Section"
                ></A_Button>
                <View>
                  <Text>{this.state.SectionName}</Text>
                </View>
              </View>
            ) : null}
            {/* {this.state.insertType == "Video" ? (
              <View marginTop={150}>
                <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectVideo()}>
                      Select Video
                    </Text>
                  </View>
                </TouchableOpacity>
                <View>
                  <Text>{`${this.displayValueList(this.state.Places)}`}</Text>
                </View>
              </View>
            ) : null}
            {this.state.insertType == "Audio" ? (
              <View marginTop={150}>
                <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectAudio()}>
                      Select Audio
                    </Text>
                  </View>
                </TouchableOpacity>
                <View>
                  <Text>{`${this.displayValueList(this.state.Places)}`}</Text>
                </View>
              </View>
            ) : null} */}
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
    //height: 50,
  },
  inputLabel: {
    fontWeight: "bold",
    fontSize: 20,
    width: "100%",
  },
  input: {
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 5,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  // input: {
  //   flex: 1,
  //   //minWidth: 200,
  //   fontSize: 20,
  //   backgroundColor: "rgba(255,255,255,0.4)",
  // },
  info: {
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 5,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  formContainer: {
    flex: 1,
    padding: 30,
    //width: 200,
  },
  buttonContainer: {
    backgroundColor: "#3498db",
    padding: 0,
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
    padding: 5,
    height: 35,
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
    Guide: state.theGuideReducer.Guide,
    ChaptersToDisplay: state.theGuideReducer.ChaptersToDisplay,
    user_info: state.theGuideReducer.user_info,
    GuideSettings: state.theGuideReducer.GuideSettings,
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
export default connect(mapStateToProps, mapDispatchToProps)(HTMLInserDialog);
