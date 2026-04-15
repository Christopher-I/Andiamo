import { Component } from "react";
import { StyleSheet, View, ScrollView, Alert, TouchableOpacity } from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
// import {
//   toggleEditMode
// } from "../store/actions/checkList";
import CheckItem from "../components/CheckItem";
import DataBase from "../dataBase/liquidGuides";
import { setUserInfo, setGuideSettings } from "../Store/Actions/Actions";
import { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { Ionicons } from "@expo/vector-icons";
import {SafeAreaView} from "react-native-safe-area-context";

class GuideSettings extends Component {
  constructor(props) {
    super(props);
    let distance_unit =
      typeof this.props.user_info.distance_unit == "undefined"
        ? "miles"
        : this.props.user_info.distance_unit;
    let date_format =
      typeof this.props.user_info.date_format == "undefined"
        ? "Month first"
        : this.props.user_info.date_format;
    let edit_mode =
      typeof this.props.user_info.edit_mode == "undefined"
        ? "On"
        : this.props.user_info.edit_mode;
    let advanced_mode =
      typeof this.props.user_info.advanced_mode == "undefined"
        ? "Off"
        : this.props.user_info.advanced_mode;

    let travel_payouts_marker =
      typeof this.props.user_info.distance_unit == "undefined"
        ? ""
        : this.props.user_info.travel_payouts_marker;
    //console.log(`this.props.user_info.edit_mode: ${this.props.user_info.edit_mode}`);
    this.state = {
      initial_distance_unit: distance_unit,
      initial_date_format: date_format,
      distance_unit: distance_unit,
      date_format: date_format,
      edit_mode: edit_mode,
      advanced_mode: advanced_mode,
      travel_payouts_marker: travel_payouts_marker,
    };
    // this.handleChangeTravelPayoutsMarker = this.handleChangeTravelPayoutsMarker.bind(this);
  }
  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Settings",
      headerTintColor: "#2F6FE5",
     // headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      // headerRight: () => (
      //   <View>
      //     <TouchableOpacity
      //       onPress={() => {
      //         _this.saveSettings();
      //       }}
      //     >
      //       <View style={{ marginRight: 30 }}>
      //         <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
      //       </View>
      //     </TouchableOpacity>
      //   </View>
      // ),
    });
  }

  updateDistanceUnit = (value) => {
    // this.setState({ distance_unit: value });
    // console.log(value);
    let GuideSettings_copy = JSON.parse(
      JSON.stringify(this.props.GuideSettings)
    );
    GuideSettings_copy.mode = value;
    this.props.onSetGuideSettings(GuideSettings_copy);
  };

  updateDateFormat = (value) => {
    this.setState({ date_format: value });
  };

  updateEditMode = () => {
    let value = this.state.edit_mode === "On" ? "Off" : "On";
    this.setState({ edit_mode: value });
  };

  updateAdvancedMode = (value) => {
    this.setState({ advanced_mode: value });
  };

  handleChangeTravelPayoutsMarker = (newText) => {
    //console.log("handleChangeTravelPayoutsMarker", newText);
    this.setState({ travel_payouts_marker: newText });
  };
  saveSettings = () => {
    if (this.props.user_info.uid == null) return;
    let user_info = JSON.parse(JSON.stringify(this.props.user_info));
    //let user_info = {};
    user_info.distance_unit = this.state.distance_unit;
    user_info.date_format = this.state.date_format;
    user_info.edit_mode = this.state.edit_mode;
    user_info.advanced_mode = this.state.advanced_mode;
    user_info.travel_payouts_marker = this.state.travel_payouts_marker;
    this.props.onSetUserInfo(user_info);
    DataBase.updateUser(
      user_info,
      this.props.user_info.uid,
      this.updateUserCallback
    );
  };

  updateUserCallback = (res) => {
    if (res.pass == true) {
      this.props.navigation.goBack();
      //console.log("user updated, uid: ", res.res);
    } else Alert.alert("Error updating user");
  };

  dataChanged = () => {
    if (
      this.state.initial_date_format == this.state.date_format &&
      this.state.initial_distance_unit == this.state.distance_unit
    )
      return false;
    return true;
  };

  render() {
    var distance_unit_props = [
      { label: "Default      ", value: "edit" },
      // { label: "View         ", value: "view" },
      { label: "Custom       ", value: "custom_view" },
    ];
    let GuideSettings_copy = JSON.parse(
      JSON.stringify(this.props.GuideSettings)
    );

    // console.log("GuideSettings_copy", GuideSettings_copy);
    return (
      <SafeAreaView style={GlobalStyles.container}>
        <ScrollView>
          <View paddingTop={20} paddingLeft={10}>
            <View paddingBottom={20}>
              {/* <Text style={GlobalStyles.text_label_black}>Guide Mode</Text>
              <RadioForm
                radio_props={distance_unit_props}
                labelColor={COLORS.BLUE}
                buttonColor={COLORS.BLUE}
                selectedButtonColor={COLORS.BLUE}
                buttonInnerColor={COLORS.BLUE}
                buttonOuterColor={COLORS.BLUE}
                buttonSize={16}
                formHorizontal={true}
                initial={GuideSettings_copy.mode == "edit" ? 0 : 1}
                onPress={(value) => {
                  this.updateDistanceUnit(value);
                }}
              /> */}
            </View>
            {/* {GuideSettings_copy.mode === "custom_view" ? ( */}
            <View>
              <Text style={GlobalStyles.text_label_black}>Places in List</Text>

              <CheckItem
                text="Display Menu"
                type="check"
                value={GuideSettings_copy.places_list.menu}
                onPress={() => {
                  GuideSettings_copy.places_list.menu =
                    !GuideSettings_copy.places_list.menu;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Display Info"
                type="check"
                value={GuideSettings_copy.places_list.info}
                onPress={() => {
                  GuideSettings_copy.places_list.info =
                    !GuideSettings_copy.places_list.info;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />
              <CheckItem
                text="Display URL"
                type="check"
                value={GuideSettings_copy.places_list.url}
                onPress={() => {
                  GuideSettings_copy.places_list.url =
                    !GuideSettings_copy.places_list.url;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Display Attributes"
                type="check"
                value={GuideSettings_copy.places_list.attributes}
                onPress={() => {
                  GuideSettings_copy.places_list.attributes =
                    !GuideSettings_copy.places_list.attributes;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Show on Map"
                type="check"
                value={GuideSettings_copy.places_list.center}
                onPress={() => {
                  GuideSettings_copy.places_list.center =
                    !GuideSettings_copy.places_list.center;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />
              <CheckItem
                text="Filter Places"
                type="check"
                value={GuideSettings_copy.places_list.filter}
                onPress={() => {
                  GuideSettings_copy.places_list.filter =
                    !GuideSettings_copy.places_list.filter;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />
              <CheckItem
                text="Display Place Link"
                type="check"
                value={GuideSettings_copy.places_list.path_link}
                onPress={() => {
                  GuideSettings_copy.places_list.path_link =
                    !GuideSettings_copy.places_list.path_link;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />
              <Text style={GlobalStyles.text_label_black}>Places in Map</Text>
              <CheckItem
                text="Display Menu"
                type="check"
                value={GuideSettings_copy.places_map.menu}
                onPress={() => {
                  GuideSettings_copy.places_map.menu =
                    !GuideSettings_copy.places_map.menu;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />
              <CheckItem
                text="Display Info"
                type="check"
                value={GuideSettings_copy.places_map.info}
                onPress={() => {
                  GuideSettings_copy.places_map.info =
                    !GuideSettings_copy.places_map.info;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />
              <CheckItem
                text="Display URL"
                type="check"
                value={GuideSettings_copy.places_map.url}
                onPress={() => {
                  GuideSettings_copy.places_map.url =
                    !GuideSettings_copy.places_map.url;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />
              <CheckItem
                text="Display Attributes"
                type="check"
                value={GuideSettings_copy.places_map.attributes}
                onPress={() => {
                  GuideSettings_copy.places_map.attributes =
                    !GuideSettings_copy.places_map.attributes;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />
              <CheckItem
                text="Display Place Link"
                type="check"
                value={GuideSettings_copy.places_map.path_link}
                onPress={() => {
                  GuideSettings_copy.places_map.path_link =
                    !GuideSettings_copy.places_map.path_link;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />
              {/* <CheckItem
                  text="Display Marker Number"
                  type="check"
                  value={GuideSettings_copy.places_map.number}
                  onPress={() => {
                    GuideSettings_copy.places_map.number = !GuideSettings_copy.places_map.number;
                    this.props.onSetGuideSettings(GuideSettings_copy);
                  }} 
                />*/}
              <Text style={GlobalStyles.text_label_black}>Event in List</Text>
              <CheckItem
                text="Display Menu"
                type="check"
                value={GuideSettings_copy.event.menu}
                onPress={() => {
                  GuideSettings_copy.event.menu =
                    !GuideSettings_copy.event.menu;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Display Details"
                type="check"
                value={GuideSettings_copy.event.details}
                onPress={() => {
                  GuideSettings_copy.event.details =
                    !GuideSettings_copy.event.details;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Show on Map"
                type="check"
                value={GuideSettings_copy.event.center}
                onPress={() => {
                  GuideSettings_copy.event.center =
                    !GuideSettings_copy.event.center;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Filter Places"
                type="check"
                value={GuideSettings_copy.event.filter}
                onPress={() => {
                  GuideSettings_copy.event.filter =
                    !GuideSettings_copy.event.filter;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <Text style={GlobalStyles.text_label_black}>Schedule</Text>

              <CheckItem
                text="Display Menu"
                type="check"
                value={GuideSettings_copy.schedule.menu}
                onPress={() => {
                  GuideSettings_copy.schedule.menu =
                    !GuideSettings_copy.schedule.menu;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Display Itinerary"
                type="check"
                value={GuideSettings_copy.schedule.itinerary}
                onPress={() => {
                  GuideSettings_copy.schedule.itinerary =
                    !GuideSettings_copy.schedule.itinerary;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Show on Map"
                type="check"
                value={GuideSettings_copy.schedule.center}
                onPress={() => {
                  GuideSettings_copy.schedule.center =
                    !GuideSettings_copy.schedule.center;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Filter Places"
                type="check"
                value={GuideSettings_copy.schedule.filter}
                onPress={() => {
                  GuideSettings_copy.schedule.filter =
                    !GuideSettings_copy.schedule.filter;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <Text style={GlobalStyles.text_label_black}>Day</Text>

              <CheckItem
                text="Display Menu"
                type="check"
                value={GuideSettings_copy.day.menu}
                onPress={() => {
                  GuideSettings_copy.day.menu = !GuideSettings_copy.day.menu;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Show on Map"
                type="check"
                value={GuideSettings_copy.day.center}
                onPress={() => {
                  GuideSettings_copy.day.center =
                    !GuideSettings_copy.day.center;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              <CheckItem
                text="Filter Places"
                type="check"
                value={GuideSettings_copy.day.filter}
                onPress={() => {
                  GuideSettings_copy.day.filter =
                    !GuideSettings_copy.day.filter;
                  this.props.onSetGuideSettings(GuideSettings_copy);
                }}
              />

              {/* <Text style={GlobalStyles.text_label_black}>Itinerary</Text>

                <CheckItem
                  text="Display Info"
                  type="check"
                  value={GuideSettings_copy.itinerary.info}
                  onPress={() => {
                    GuideSettings_copy.itinerary.info = !GuideSettings_copy.itinerary.info;
                    this.props.onSetGuideSettings(GuideSettings_copy);
                  }}
                />
                <CheckItem
                  text="Display Photo"
                  type="check"
                  value={GuideSettings_copy.itinerary.photo}
                  onPress={() => {
                    GuideSettings_copy.itinerary.photo = !GuideSettings_copy.itinerary.photo;
                    this.props.onSetGuideSettings(GuideSettings_copy);
                  }}
                />
                <CheckItem
                  text="Display Directions Link"
                  type="check"
                  value={GuideSettings_copy.itinerary.directions}
                  onPress={() => {
                    GuideSettings_copy.itinerary.directions = !GuideSettings_copy.itinerary.directions;
                    this.props.onSetGuideSettings(GuideSettings_copy);
                  }}
                />
                <CheckItem
                  text="Display Place menu Link"
                  type="check"
                  value={GuideSettings_copy.itinerary.place_menu}
                  onPress={() => {
                    GuideSettings_copy.itinerary.place_menu = !GuideSettings_copy.itinerary.place_menu;
                    this.props.onSetGuideSettings(GuideSettings_copy);
                  }}
                /> */}
            </View>
            {/* ) : null} */}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
    GuideSettings: state.theGuideReducer.GuideSettings,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
    onSetGuideSettings: (value) => dispatch(setGuideSettings(value)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(GuideSettings);
