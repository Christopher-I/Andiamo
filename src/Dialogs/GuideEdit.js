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
import { GuideAttributes } from "../Models/Guide";
import { addGuide, modifyGuideAttributes, getMapToDisplay, setCurrentLocation } from "../Store/Actions/Actions";
import Common, { COLORS } from "../Common/Common";
import { languages } from "../Data/Languages";
import { countries } from "../Data/Countries";
import DataBase from "../dataBase/liquidGuides";
import { DateTime } from "luxon";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_Button from "../components/A_Button";
import A_ButtonList from "../components/A_ButtonList";
import InputField from "../components/InputField";
import ImageRounded from "../components/ImageRounded";
import {SafeAreaView} from "react-native-safe-area-context";

class GuideEdit extends Component {
  constructor(props) {
    super(props);

    //const guideAttributes = this.props.Guide.attributes; //route?.params?.guideAttributes", {});

    const guideAttributes = this.props.route?.params?.guideAttributes;
    const mode = this.props.route?.params?.mode;
    const guide_info_id = this.props.route?.params?.guide_info_id;
    //console.log("mode", mode);
    let initialName = "New Guide";
    let initialDescription = "";
    let initialRating = 0;
    let initialLanguage = "English";
    let initialImage = "";
    let initialCountries = [];
    let initialCities = [];
    let initialAccess = [];
    if (mode != "ADD") {
      initialName = guideAttributes["guide_name"];
      initialDescription = guideAttributes["description"];
      initialRating = guideAttributes["rating"];
      initialLanguage = guideAttributes["language"];
      initialImage = guideAttributes["image"];

      if (typeof guideAttributes["access"] != "undefined")
        initialAccess = guideAttributes["access"];

      // if (typeof guideAttributes["share_all"] == "undefined") initialShareAll = "None";
      // else initialShareAll = guideAttributes["share_all"];

      // if (typeof guideAttributes["group_read"] == "undefined") initialGroup_Read = [];
      // else initialGroup_Read = guideAttributes["group_read"];

      // if (typeof guideAttributes["group_copy"] == "undefined") initialGroup_Copy = [];
      // else initialGroup_Copy = guideAttributes["group_copy"];

      // if (typeof guideAttributes["group_modify"] == "undefined") initialGroup_Modify = [];
      // else initialGroup_Modify = guideAttributes["group_modify"];

      if (typeof guideAttributes["countries"] == "undefined")
        initialCountries = [];
      else initialCountries = guideAttributes["countries"];
      if (typeof guideAttributes["cities"] == "undefined") initialCities = [];
      else initialCities = guideAttributes["cities"];
    }
    //initialAccess.forEach((ac) => {});

    //console.log("guideAttributes", guideAttributes);
    let processed_guide_infos = this.props.Guide.classifyAuthorizationInfo(
      guideAttributes,
      this.props.user_info.uid
    );
    const processed_guide_info = processed_guide_infos;
    //console.log("processed_guide_info", processed_guide_info);
    this.state = {
      guideAttributes: guideAttributes,
      Name: initialName,
      Description: initialDescription,
      Rating: initialRating,
      image: initialImage,
      Language: initialLanguage,
      Countries: initialCountries,
      Cities: initialCities,
      Users: [],
      AccessNames: [],
      Access: initialAccess,
      ShareAll: "None",
      Group_Read: [],
      Group_Copy: [],
      Group_Modify: [],
      Group_Read_Names: [],
      Group_Copy_Names: [],
      Group_Modify_Names: [],
      Group_Read_List: [],
      Group_Copy_List: [],
      Group_Modify_List: [],
      Auth: "None",
      Featured: "No",
      textValueLat: guideAttributes.base_location.latitude.toFixed(6),
      textValueLongi: guideAttributes.base_location.longitude.toFixed(6),
      processed_guide_info: processed_guide_info,
      guide_info_id: guide_info_id,
    };
    this.handleChangeName = this.handleChangeName.bind(this);
    this.handleChangeDescription = this.handleChangeDescription.bind(this);
    this.handleChangeRating = this.handleChangeRating.bind(this);
  }

  componentDidMount() {
    //console.log("textValueLat, textValueLongi", this.state.textValueLat, this.state.textValueLongi);
    this.processAccess();

    const { navigation, route } = this.props;
    const mode = route?.params?.mode;
    let option;
    if (mode === "VIEW") {
      option = {
        title: "Guide Info",
        headerTintColor: "#2F6FE5",
        headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      };
    } else {
      option = {
        title: "Edit Guide Info",
        headerTintColor: "#2F6FE5",
        headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
        headerRight: () => (
          <View>
            <TouchableOpacity
              onPress={() => {
                _addGuideAttributes(_this);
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
      };
    }
    navigation.setOptions(option);
  }

  _processAccess = false;
  processAccess = () => {
    //console.log(this.state.Access);
    let Featured = "No";
    let ShareAll = "None";
    let Auth = "None";
    let Group_Read = [];
    let Group_Copy = [];
    let Group_Modify = [];
    if (this.state.Access.length != 0) {
      this.state.Access.forEach((access) => {
        //if (access == "All_R" || access == "All_C" || access == "All_M") ShareAll = access;
        if (access == "Featured") Featured = "Yes";
        if (access == "All_R") ShareAll = "Read";
        else if (access == "All_C") ShareAll = "Copy";
        else if (access == "All_M") ShareAll = "Modify";
        if (access == this.props.user_info.uid) Auth = "Modify";
        if (access.includes(":")) {
          let access_parts = access.split(":");
          if (access_parts[1] == "R") {
            Group_Read.push(access_parts[0]);
            if (access_parts[0] == this.props.user_info.uid) Auth = "Read";
          } else if (access_parts[1] == "C") {
            Group_Copy.push(access_parts[0]);
            if (access_parts[0] == this.props.user_info.uid) Auth = "Copy";
          } else if (access_parts[1] == "M") {
            Group_Modify.push(access_parts[0]);
            if (access_parts[0] == this.props.user_info.uid) Auth = "Modify";
          }
        }
      });
    }
    if (Auth == "None") {
      if (ShareAll == "Read") Auth = "Read";
      if (ShareAll == "Copy") Auth = "Copy";
      if (ShareAll == "Modify") Auth = "Modify";
    }
    this.setState({
      Featured: Featured,
      ShareAll: ShareAll,
      Auth: Auth,
      Group_Read: Group_Read,
      Group_Copy: Group_Copy,
      Group_Modify: Group_Modify,
    });
    if (
      Group_Read.length > 0 ||
      Group_Copy.length > 0 ||
      Group_Modify.length > 0
    ) {
      //Use this line if not reading all users
      this.getUserDetails(Group_Read, Group_Copy, Group_Modify);
      // if (this.state.Users.length == 0) {
      //   this._processAccess = true;
      //   this.getUsers();
      // } else this.processGroups(this.state.Users);
    }
  };

  getUserDetails = (Group_Read, Group_Copy, Group_Modify) => {
    Group_Read.forEach((gr) => {
      DataBase.findUserByUID(gr, this.findUserByUIDCallbackRead);
    });
    Group_Copy.forEach((gr) => {
      DataBase.findUserByUID(gr, this.findUserByUIDCallbackCopy);
    });
    Group_Modify.forEach((gr) => {
      DataBase.findUserByUID(gr, this.findUserByUIDCallbackModify);
    });
  };

  findUserByUIDCallbackRead = async (res) => {
    if (res.pass === true) {
      const user_info = res.res;
      let Group_Read = this.state.Group_Read;
      let Group_Read_Names = this.state.Group_Read_Names;
      let Group_Read_List = this.state.Group_Read_List;
      Group_Read.push(user_info.uid);
      Group_Read_Names.push(`${user_info.first_name}, ${user_info.last_name}`);
      Group_Read_List.push({
        name: user_info.uid,
        value: user_info.uid,
        label: `${user_info.first_name}, ${user_info.last_name}`,
      });
      this.setState({
        Group_Read: Group_Read,
        Group_Read_Names: Group_Read_Names,
        Group_Read_List: Group_Read_List,
      });
    }
  };

  findUserByUIDCallbackCopy = async (res) => {
    if (res.pass === true) {
      const user_info = res.res;
      let Group_Copy = this.state.Group_Copy;
      let Group_Copy_Names = this.state.Group_Copy_Names;
      let Group_Copy_List = this.state.Group_Copy_List;
      Group_Copy.push(user_info.uid);
      Group_Copy_Names.push(`${user_info.first_name}, ${user_info.last_name}`);
      Group_Copy_List.push({
        name: user_info.uid,
        value: user_info.uid,
        label: `${user_info.first_name}, ${user_info.last_name}`,
      });
      this.setState({
        Group_Copy: Group_Copy,
        Group_Copy_Names: Group_Copy_Names,
        Group_Copy_List: Group_Copy_List,
      });
    }
  };

  findUserByUIDCallbackModify = async (res) => {
    if (res.pass === true) {
      const user_info = res.res;
      let Group_Modify = this.state.Group_Modify;
      let Group_Modify_Names = this.state.Group_Modify_Names;
      let Group_Modify_List = this.state.Group_Modify_List;
      Group_Modify.push(user_info.uid);
      Group_Modify_Names.push(
        `${user_info.first_name}, ${user_info.last_name}`
      );
      Group_Modify_List.push({
        name: user_info.uid,
        value: user_info.uid,
        label: `${user_info.first_name}, ${user_info.last_name}`,
      });
      this.setState({
        Group_Modify: Group_Modify,
        Group_Modify_Names: Group_Modify_Names,
        Group_Modify_List: Group_Modify_List,
      });
    }
  };

  processGroups = (Users) => {
    //console.log("this.state.Group_Read", this.state.Group_Read);
    //console.log(Users, Users);
    let Group_Read_Names = [];
    this.state.Group_Read.forEach((user_id) => {
      const index = Users.findIndex((User) => User.value == user_id);
      if (index != -1) Group_Read_Names.push(Users[index].label);
    });
    let Group_Copy_Names = [];
    this.state.Group_Copy.forEach((user_id) => {
      const index = Users.findIndex((User) => User.value == user_id);
      if (index != -1) Group_Copy_Names.push(Users[index].label);
    });
    let Group_Modify_Names = [];
    this.state.Group_Modify.forEach((user_id) => {
      const index = Users.findIndex((User) => User.value == user_id);
      if (index != -1) Group_Modify_Names.push(Users[index].label);
    });
    this.setState({
      Group_Read_Names: Group_Read_Names,
      Group_Copy_Names: Group_Copy_Names,
      Group_Modify_Names: Group_Modify_Names,
    });
  };

  handleChangeName = (newText) => {
    if (newText != "") {
      var re = /^[a-zA-Z0-9 +(),-_]+$/;
      //console.log(re.test(newText));
      if (!re.test(newText)) return;
    }
    this.setState({ ...this.state, Name: newText });
  };
  handleChangeDescription = (newText) => {
    this.setState({ ...this.state, Description: newText });
  };
  handleChangeRating = (newText) => {
    this.setState({ ...this.state, Rating: newText });
  };

  addGuideAttributes = (_this) => {
    const mode = _this.props.route?.params?.mode;
    if (mode != "ADD") {
      _this._addGuideAttributes(_this);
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
        { text: "OK", onPress: () => _this._addGuideAttributes(_this) },
      ],
      { cancelable: false }
    );
  };

  _addGuideAttributes = (_this) => {
    if (_this.state.Name == "") {
      Alert.alert("Must specify Name");
      return;
    }
    const mode = _this.props.route?.params?.mode;
    const modified_guide_attributes = _this.props.Guide.attributes;
    const callback = _this.props.route?.params?.callback;
    if (callback == null) return;
    let Access = [];
    Access.push(_this.props.user_info.uid);
    if (this.state.Featured == "Yes") Access.push("Featured");
    if (_this.state.ShareAll == "Read") Access.push("All_R");
    else if (_this.state.ShareAll == "Copy") Access.push("All_C");
    else if (_this.state.ShareAll == "Modify") Access.push("All_M");
    _this.state.Group_Read.forEach((user_id) => {
      Access.push(user_id + ":R");
    });
    _this.state.Group_Copy.forEach((user_id) => {
      Access.push(user_id + ":C");
    });
    _this.state.Group_Modify.forEach((user_id) => {
      Access.push(user_id + ":M");
    });

    //console.log("Access", Access);
    if (mode == "ADD") {
      let new_guide_attributes = new GuideAttributes(
        _this.state.Name,
        _this.state.Description,
        _this.state.image,
        _this.state.Language,
        parseInt(_this.state.Rating),
        _this.state.Countries,
        _this.state.Cities
      );
      new_guide_attributes.access = Access;
      new_guide_attributes.user_id = _this.props.user_info.uid;
      new_guide_attributes.mod = DateTime.now().toISO({ zone: "utc" });
      new_guide_attributes.base_location = {
        latitude: parseFloat(this.state.textValueLat),
        longitude: parseFloat(this.state.textValueLongi),
      };
      this.props.onSetCurrentLocation(new_guide_attributes.base_location);
      //console.log("new_guide_attributes", new_guide_attributes);
      if (callback != null) callback(new_guide_attributes);
    } else {
      //console.log("GuideEdit");
      modified_guide_attributes.guide_name = _this.state.Name;
      modified_guide_attributes.description = _this.state.Description;
      modified_guide_attributes.image = _this.state.image;
      modified_guide_attributes.language = _this.state.Language;
      modified_guide_attributes.rating = parseInt(_this.state.Rating);
      modified_guide_attributes.countries = _this.state.Countries;
      modified_guide_attributes.cities = _this.state.Cities;
      modified_guide_attributes.access = Access;
      modified_guide_attributes.base_location = {
        latitude: parseFloat(this.state.textValueLat),
        longitude: parseFloat(this.state.textValueLongi),
      };
      this.props.onSetCurrentLocation(modified_guide_attributes.base_location);
      //console.log("modified_guide_attributes", modified_guide_attributes);
      _this.props.onModifyGuideAttributes(modified_guide_attributes);
      callback(modified_guide_attributes);
    }
    _this.props.navigation.goBack();
  };

  changeImage = () => {
    this.props.navigation.navigate("ImageDialog", {
      mode: "select",
      size: "medium",
      multi: false,
      updateImage: this.updateImageCallBack,
    });
  };

  updateImageCallBack = (imageInfo) => {
    //console.log("GuideEdit: updateImageCallBack:", imageInfo);
    if (imageInfo.length === 0) return;
    let attr = this.state.guideAttributes;
    attr["image"] = imageInfo[0].url_m;
    this.setState({ guideAttributes: attr, image: imageInfo[0].url_m });
  };

  selectLanguage = () => {
    let _languages = [];
    const languages_sorted = languages.sort();
    let id = 0;
    languages_sorted.forEach((language) =>
      _languages.push({
        label: language,
        name: language,
        value: language,
        id: (id++).toString(),
      })
    );
    const _selected = this.state.Language.split(",");
    let selected_languages = [];
    _selected.forEach((language) => {
      const index = _languages.findIndex((x) => x.name == language);
      if (index != -1) selected_languages.push(_languages[index]);
    });
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _languages,
      selectedItems: [this.state.Language],
      callBack: this.selectedLanguage,
      mode: "uni",
      title: "Language",
      selectText: "Select Language",
    });
  };

  selectedLanguage = (language) => {
    if (language.length < 1) return;
    this.setState({ ...this.state, Language: language[0].label });
  };

  selectCountries = () => {
    let _countries = [];
    const countries_sorted = countries.sort();
    let id = 1;
    countries_sorted.forEach((country) =>
      _countries.push({
        label: country,
        name: country,
        value: country,
        id: (id++).toString(),
      })
    );
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _countries,
      selectedItems: this.state.Countries,
      callBack: this.selectedCountry,
      mode: "multi",
      title: "Countries",
      selectText: "Select Countries",
    });
  };

  selectedCountry = (countries) => {
    if (countries.length < 1) return;
    let _countries = [];
    countries.forEach((country) => {
      _countries.push(country.label);
    });
    this.setState({ ...this.state, Countries: _countries });
  };

  selectCities = () => {
    let _cities = this.state.Cities;
    const cities_sorted = _cities.sort();
    //console.log(cities_sorted);
    this.props.navigation.navigate("Cities", {
      cities: cities_sorted,
      callback: this.updateCities,
    });
  };

  updateCities = (cities) => {
    this.setState({ ...this.state, Cities: cities });
  };

  selectAccess = () => {
    let _access = [];
    let id = 1;
    ["None", "Read", "Copy", "Modify"].forEach((access) =>
      _access.push({
        label: access,
        name: access,
        value: access,
        id: (id++).toString(),
      })
    );
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _access,
      selectedItems: [this.state.ShareAll],
      callBack: this.selectedAccess,
      mode: "uni",
      title: "Access Right",
      selectText: "Select Access Right",
    });
  };

  selectedAccess = (access) => {
    if (access.length < 1) return;
    this.setState({ ...this.state, ShareAll: access[0].label });
  };

  getUsers = () => {
    DataBase.getAllUsers(this.getAllUsersCallback);
  };

  getAllUsersCallback = (res) => {
    //console.log("getAllUsersCallback", res);
    if (res.pass == false) return;
    let _users = [];
    let id = 0;
    res.res.forEach((user) => {
      if (user.data.uid == this.props.user_info.uid) return;
      _users.push({
        label: `${user.data.first_name} ${user.data.last_name}`, //, ${user.data.email}`,
        name: user.data.uid,
        value: user.data.uid,
        id: (id++).toString(),
      });
    });

    if (this._processAccess == true) {
      this._processAccess = false;
      this.processGroups(_users);
      return;
    }

    _users.sort((a, b) =>
      a.label.toUpperCase() > b.label.toUpperCase() ? 1 : -1
    );
    this.setState({ Users: _users });
    if (this._usersRead == false) {
      this._usersRead = true;
      this.displayUsers(_users);
    }
  };

  _access = "";
  _usersRead = false;

  findUsers = (access) => {
    this._access = access;
    const users =
      this._access === "Read"
        ? this.state.Group_Read_List
        : this._access === "Copy"
        ? this.state.Group_Copy_List
        : this.state.Group_Modify_List;

    this.props.navigation.navigate("UsersDialog", {
      users: users,
      callback: this.updateUsers,
    });
  };

  updateUsers = (users) => {
    //console.log("users: ", users);
    let _users = [];
    let _user_names = [];
    users.forEach((user) => {
      _users.push(user.value);
      _user_names.push(user.label);
    });
    //console.log("selectedUsers", _user_names);
    if (this._access === "Read")
      this.setState({
        Group_Read: _users,
        Group_Read_Names: _user_names,
        Group_Read_List: users,
      });
    else if (this._access === "Copy")
      this.setState({
        Group_Copy: _users,
        Group_Copy_Names: _user_names,
        Group_Copy_List: users,
      });
    else if (this._access === "Modify")
      this.setState({
        Group_Modify: _users,
        Group_Modify_Names: _user_names,
        Group_Modify_List: users,
      });
  };

  selectUsers = (access) => {
    this._access = access;
    if (this.state.Users.length == 0) {
      this._usersRead = false;
      this.getUsers();
      return;
    }
    this.displayUsers(this.state.Users, access);
  };

  displayUsers = (users) => {
    //console.log("displayUsers", users);
    let selected = this.state.Group_Read;
    if (this._access == "Copy") selected = this.state.Group_Copy;
    else if (this._access == "Modify") selected = this.state.Group_Modify;
    //console.log("displayUsers selected:", selected);
    //console.log("displayUsers users:", users);

    let selectedUsers = [];
    selected.forEach((user_id) => {
      const index = users.findIndex((x) => x.value == user_id);
      if (index != -1)
        selectedUsers.push({
          label: users[index].label,
          name: user_id,
          value: user_id,
        });
    });
    //console.log("displayUsers selectedUsers:", selectedUsers);

    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: users,
      selectedItems: selectedUsers,
      callBack: this.selectedUsers,
      mode: "multi",
      title: "Users",
      selectText: "Select Users",
    });
  };

  selectedUsers = (users) => {
    //console.log("selectedUsers", users);
    let _users = [];
    let _user_names = [];
    users.forEach((user) => {
      _users.push(user.value);
      _user_names.push(user.label);
    });
    //console.log("selectedUsers", _user_names);
    if (this._access == "Read")
      this.setState({ Group_Read: _users, Group_Read_Names: _user_names });
    else if (this._access == "Copy")
      this.setState({ Group_Copy: _users, Group_Copy_Names: _user_names });
    else if (this._access == "Modify")
      this.setState({ Group_Modify: _users, Group_Modify_Names: _user_names });
  };

  showMapDialog = () => {
    let initialCoordinate = {
      latitude: parseFloat(this.state.textValueLat),
      longitude: parseFloat(this.state.textValueLongi),
    };
    // if (
    //   !isNaN(this.state.textValueLat) &&
    //   !isNaN(this.state.textValueLongi) &&
    //   this.state.textValueLat != "0" &&
    //   this.state.textValueLongi != "0"
    // ) {
    //   initialCoordinate = {
    //     latitude: parseFloat(this.state.textValueLat),
    //     longitude: parseFloat(this.state.textValueLongi),
    //   };
    // }
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.props.navigation.navigate("MapDialog", {
      updateCoordinate: this.updateCoordinate,
      initialCoordinate: initialCoordinate,
      type: "Icon",
      initialPoints: this.state.Points,
    });
  };

  updateCoordinate = (coordinate, path) => {
    if (path == null)
      this.setState({
        textValueLat: coordinate.latitude.toFixed(6),
        textValueLongi: coordinate.longitude.toFixed(6),
      });
  };

  selectPlace = () => {
    let places = this.props.Guide.places.getPlacesToDisplay(null);

    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: places,
      selectedItems: [],
      callBack: this.selectPlaceCallBack,
      title: "Place",
      selectText: "Select Place",
      mode: "uni",
    });
  };

  selectPlaceCallBack = (Places) => {
    let place = null;
    if (Places.length > 0)
      place = this.props.Guide.places.getPlace(Places[0].value);
    //console.log(Places);
    if (place != null)
      this.setState({ textValueLat: place.Lat, textValueLongi: place.Longi });
  };

  render() {
    let _countries = this.state.Countries.join(", ");
    let _cities = this.state.Cities.join(", ");
    const mode = this.props.route?.params?.mode;
    //console.log("this.state.processed_guide_info.access_summary", this.state.processed_guide_info.access_summary);

    if (mode == "VIEW")
      return (
        <SafeAreaView style={GlobalStyles.container}>
          <ScrollView>
            <View style={GlobalStyles.container}>
              <Text style={GlobalStyles.text_label_blue}>Name</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guideAttributes["guide_name"]}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Description</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guideAttributes["description"]}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Guide Size</Text>
              <Text style={GlobalStyles.text_info_black}>{`${JSON.stringify(
                this.props.Guide
              )
                .length.toString()
                .replace(/\B(?=(\d{3})+(?!\d))/g, ",")} bytes`}</Text>
              <Text style={GlobalStyles.text_label_blue}>Featured</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.Featured}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Language </Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guideAttributes["language"]}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Countries</Text>
              <Text style={GlobalStyles.text_info_black}>{_countries}</Text>
              <Text style={GlobalStyles.text_label_blue}>Cities</Text>
              <Text style={GlobalStyles.text_info_black}>{_cities}</Text>

              <Text style={GlobalStyles.text_label_blue}>Base Location</Text>
              <Text
                style={GlobalStyles.text_info_black}
              >{`lat: ${this.state.textValueLat} lon: ${this.state.textValueLongi}`}</Text>
              <Text style={GlobalStyles.text_label_blue}>Rating </Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guideAttributes.rating.toFixed(2)}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>
                Number of Ratings{" "}
              </Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guideAttributes.num_ratings
                  .toString()
                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Times Read </Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guideAttributes.times_read
                  .toString()
                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Created </Text>
              <Text
                style={GlobalStyles.text_info_black}
              >{`${Common.formatDateLuxon(
                this.state.guideAttributes["created"]
              )} ${Common.formatTimeLuxon(
                this.state.guideAttributes["created"]
              )}`}</Text>
              <Text style={GlobalStyles.text_label_blue}>Last Read </Text>
              <Text
                style={GlobalStyles.text_info_black}
              >{`${Common.formatDateLuxon(
                this.state.guideAttributes["read"]
              )} ${Common.formatTimeLuxon(
                this.state.guideAttributes["read"]
              )}`}</Text>
              <Text style={GlobalStyles.text_label_blue}>Last Modified </Text>
              <Text
                style={GlobalStyles.text_info_black}
              >{`${Common.formatDateLuxon(
                this.state.guideAttributes["mod"]
              )} ${Common.formatTimeLuxon(
                this.state.guideAttributes["mod"]
              )}`}</Text>
              <Text style={GlobalStyles.text_label_blue}>Owner</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guideAttributes["owner_name"]}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Owner ID</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guideAttributes["user_id"]}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Creator ID</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guideAttributes["creator_id"]}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Guide ID</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.guide_info_id}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Guide Access</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.processed_guide_info.access_summary}
              </Text>
              <View
                flex={1}
                flexDirection={"column"}
                alignItems={"center"}
                style={styles.inputViews}
              >
                <View>
                  <Text style={GlobalStyles.text_label_blue}>
                    Users with Read access
                  </Text>
                </View>
                <View>
                  {this.state.Group_Read_Names.map((user, index) => {
                    return (
                      <Text key={index} style={GlobalStyles.text_info_black}>
                        {user}
                      </Text>
                    );
                  })}
                </View>
              </View>
              <View
                flex={1}
                flexDirection={"column"}
                alignItems={"center"}
                style={styles.inputViews}
              >
                <View>
                  <Text style={GlobalStyles.text_label_blue}>
                    Users with Copy access
                  </Text>
                </View>
                <View>
                  {this.state.Group_Copy_Names.map((user, index) => {
                    return (
                      <Text key={index} style={GlobalStyles.text_info_black}>
                        {user}
                      </Text>
                    );
                  })}
                </View>
              </View>
              <View
                flex={1}
                flexDirection={"column"}
                alignItems={"center"}
                style={styles.inputViews}
              >
                <View>
                  <Text style={GlobalStyles.text_label_blue}>
                    Users with Modify access
                  </Text>
                </View>
                <View>
                  {this.state.Group_Modify_Names.map((user, index) => {
                    return (
                      <Text key={index} style={GlobalStyles.text_info_black}>
                        {user}
                      </Text>
                    );
                  })}
                </View>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      );
    return (
      <SafeAreaView style={GlobalStyles.container}>
        <KeyboardAvoidingView
          keyboardVerticalOffset={80}
          behavior={Platform.OS === "ios" ? "padding" : null}
          style={GlobalStyles.container}
        >
          <ScrollView>
            <View marginLeft={5} marginRight={5}>
              <InputField
                title="Name"
                placeholder="Name"
                value={this.state.Name}
                handleChange={this.handleChangeName}
              ></InputField>
              {/* <Text style={GlobalStyles.text_label_blue}>Name</Text>
              <TextInput
                placeholder="Name"
                value={this.state.Name}
                //autoFocus={true}
                onChangeText={this.handleChangeName}
                placeholdeTextColor="rgba(255,2555,255,0.7)"
                style={GlobalStyles.input}
              ></TextInput> */}
              <View style={GlobalStyles.roundedView}>
                <View marginTop={5} justifyContent="center" alignItems="center">
                  <ImageRounded image_src={this.state.image}></ImageRounded>
                </View>
                <A_Button
                  method={this.changeImage}
                  text="Change image"
                ></A_Button>
              </View>
              <View
                flex={1}
                flexDirection={"column"}
                style={[GlobalStyles.roundedView, { padding: 10 }]}
              >
                <Text style={GlobalStyles.text_label_blue}>
                  Guide Base Location
                </Text>
                <Text
                  style={GlobalStyles.text_info_black}
                >{`Latitude: ${this.state.textValueLat}`}</Text>
                <Text
                  style={GlobalStyles.text_info_black}
                >{`Longitude: ${this.state.textValueLongi}`}</Text>
                <View flex={1} flexDirection={"row"}>
                  <View flex={1} marginRight={10}>
                    <A_Button
                      method={this.showMapDialog}
                      text="From map"
                    ></A_Button>
                  </View>
                  <View flex={1}>
                    <A_Button
                      method={this.selectPlace}
                      text="From place"
                    ></A_Button>
                  </View>
                </View>
              </View>
              <Text style={GlobalStyles.text_label_blue}>Description</Text>
              <View flex={1} style={GlobalStyles.roundedViewOutlineTall}>
                <TextInput
                  multiline={true}
                  numberOfLines={5}
                  placeholder="Description"
                  value={this.state.Description}
                  onChangeText={this.handleChangeDescription}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  // style={styles.info}
                  style={GlobalStyles.text_info_black}
                ></TextInput>
              </View>

              {/* <Text style={styles.item}>{`Featured: ${this.state.Featured}`}</Text> */}
              <A_ButtonList
                title="Language"
                icon={
                  <Ionicons
                    name="arrow-forward"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                }
                // icon_name="arrow-forward"
                item_list={[this.state.Language]}
                method={this.selectLanguage}
                method_param=""
              ></A_ButtonList>
              <A_ButtonList
                title="Countries"
                icon={
                  <Ionicons
                    name="arrow-forward"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                }
                // icon_name="arrow-forward"
                item_list={[this.state.Countries]}
                method={this.selectCountries}
                method_param=""
              ></A_ButtonList>
              <A_ButtonList
                title="Cities"
                icon={
                  <Ionicons
                    name="arrow-forward"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                }
                // icon_name="arrow-forward"
                item_list={[this.state.Cities]}
                method={this.selectCities}
                method_param=""
              ></A_ButtonList>
              <A_ButtonList
                title="All Users can"
                icon={
                  <Ionicons
                    name="arrow-forward"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                }
                // icon_name="arrow-forward"
                item_list={[this.state.ShareAll]}
                method={this.selectAccess}
                method_param=""
              ></A_ButtonList>
              <A_ButtonList
                title="Users with Read access"
                icon={
                  <Ionicons
                    name="arrow-forward"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                }
                // icon_name="arrow-forward"
                item_list={this.state.Group_Read_Names}
                method={() => this.findUsers("Read")}
                method_param="Read"
              ></A_ButtonList>
              <A_ButtonList
                title="Users with Copy access"
                icon={
                  <Ionicons
                    name="arrow-forward"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                }
                // icon_name="arrow-forward"
                item_list={this.state.Group_Copy_Names}
                method={() => this.findUsers("Copy")}
                method_param="Copy"
              ></A_ButtonList>
              <A_ButtonList
                title="Users with Modify access"
                icon={
                  <Ionicons
                    name="arrow-forward"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                }
                // icon_name="arrow-forward"
                item_list={this.state.Group_Modify_Names}
                method={() => this.findUsers("Modify")}
                method_param="Modify"
              ></A_ButtonList>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    //paddingTop: 30,
    justifyContent: "flex-start",
    backgroundColor: "#ffffff",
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
  text_info_black: {
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 5,
  },
  text_label_blue: {
    fontWeight: "bold",
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 5,
    color: COLORS.BLUE,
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
    // fontWeight: "bold",
    fontSize: 20,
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
    width: 150,
    height: 150,
    resizeMode: "contain",
  },
  info: {
    textAlignVertical: "top",
    minWidth: 300,
    fontSize: 20,
    padding: 5,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
    guide_id: state.theGuideReducer.guide_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onAddGuide: (place) => dispatch(addGuide(place)),
    onModifyGuide: (place) => dispatch(ModifyGuide(place)),
    onModifyGuideAttributes: (guide_attributes) =>
      dispatch(modifyGuideAttributes(guide_attributes)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onSetCurrentLocation: (location) => dispatch(setCurrentLocation(location)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(GuideEdit);
