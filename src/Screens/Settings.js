import { Component } from "react";
import { StyleSheet, View, Alert, TouchableOpacity } from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import DataBase from "../dataBase/liquidGuides";
import { setUserInfo } from "../Store/Actions/Actions";
import { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import InputField from "../components/InputField";
import CheckItem from "../components/CheckItem";

class Settings extends Component {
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

    let payment_info =
      typeof this.props.user_info.payment_info == "undefined"
        ? ""
        : this.props.user_info.payment_info;
    let affiliate_program =
      typeof props.user_info.affiliate_program == "undefined"
        ? false
        : props.user_info.affiliate_program;

    let default_duration =
      typeof props.user_info.default_duration == "undefined"
        ? 30
        : props.user_info.default_duration;

    let event_time_rounding =
      typeof props.user_info.event_time_rounding == "undefined"
        ? "5"
        : `${props.user_info.event_time_rounding}`;
    //console.log(`this.props.user_info.edit_mode: ${this.props.user_info.edit_mode}`);
    this.state = {
      initial_distance_unit: distance_unit,
      initial_date_format: date_format,
      distance_unit: distance_unit,
      date_format: date_format,
      edit_mode: edit_mode,
      advanced_mode: advanced_mode,
      travel_payouts_marker: travel_payouts_marker,
      payment_info: payment_info,
      affiliate_program: affiliate_program,
      default_duration: default_duration,
      event_time_rounding: event_time_rounding,
    };
    // this.handleChangeTravelPayoutsMarker = this.handleChangeTravelPayoutsMarker.bind(this);
  }
  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Settings",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.saveSettings();
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
            </View>
          </TouchableOpacity>
        </View>
      ),
    });
  }

  updateDistanceUnit = (value) => {
    this.setState({ distance_unit: value });
  };
  updateRounding = (value) => {
    this.setState({ event_time_rounding: value });
  };

  updateDateFormat = (value) => {
    this.setState({ date_format: value });
  };

  updateEditMode = () => {
    let value = this.state.edit_mode === "On" ? "Off" : "On";
    this.setState({ edit_mode: value });
  };

  updateAffiliateProgram = () => {
    this.setState({ affiliate_program: !this.state.affiliate_program });
  };

  updateAdvancedMode = (value) => {
    this.setState({ advanced_mode: value });
  };

  handleChangeTravelPayoutsMarker = (newText) => {
    //console.log("handleChangeTravelPayoutsMarker", newText);
    this.setState({ travel_payouts_marker: newText });
  };
  handleChangePaymentInfo = (newText) => {
    this.setState({ payment_info: newText });
  };

  handleChangeDefaultDuration = (newText) => {
    if (isNaN(newText)) {
      if (newText !== "") newText = "";
    }
    this.setState({ default_duration: newText });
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
    user_info.payment_info = this.state.payment_info;
    user_info.affiliate_program = this.state.affiliate_program;
    user_info.default_duration = this.state.default_duration;
    user_info.event_time_rounding = parseInt(this.state.event_time_rounding);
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
    var cur_default_duration = this.state.default_duration;
    console.log("Settings render");
    var distance_unit_props = [
      { label: "miles         ", value: "miles" },
      { label: "kilometers    ", value: "kilometers" },
    ];
    var event_time_rounding_props = [
      { label: "0   ", value: "0" },
      { label: "5   ", value: "5" },
      { label: "10  ", value: "10" },
      { label: "15  ", value: "15" },
      { label: "30  ", value: "30" },
    ];
    var date_format_props = [
      { label: "Month first  ", value: "Month first" },
      { label: "Day first    ", value: "Day first" },
    ];
    var on_ff_props = [
      { label: "On            ", value: "On" },
      { label: "Off           ", value: "Off" },
    ];
    return (
      <View style={GlobalStyles.container}>
        <View paddingTop={20} paddingLeft={10}>
          {/* <View paddingBottom={20}>
            <Text style={GlobalStyles.text_label_blue}>Distance unit</Text>
            <RadioForm
              radio_props={distance_unit_props}
              labelColor={COLORS.BLUE}
              buttonColor={COLORS.BLUE}
              selectedButtonColor={COLORS.BLUE}
              buttonInnerColor={COLORS.BLUE}
              buttonOuterColor={COLORS.BLUE}
              buttonSize={16}
              formHorizontal={true}
              initial={this.state.distance_unit == "miles" ? 0 : 1}
              onPress={(value) => {
                this.updateDistanceUnit(value);
              }}
            />
          </View> */}
          <CheckItem
            text="Edit Mode"
            type="check"
            value={this.state.edit_mode == "On"}
            onPress={this.updateEditMode}
          />
          {/* <View paddingBottom={20}>
            <Text style={GlobalStyles.text_label_blue}>Travel Time Round To (minutes)</Text>
            <RadioForm
              radio_props={event_time_rounding_props}
              labelColor={COLORS.BLUE}
              buttonColor={COLORS.BLUE}
              selectedButtonColor={COLORS.BLUE}
              buttonInnerColor={COLORS.BLUE}
              buttonOuterColor={COLORS.BLUE}
              buttonSize={16}
              formHorizontal={true}
              initial={
                this.state.event_time_rounding == "0"
                  ? 0
                  : this.state.event_time_rounding == "5"
                  ? 1
                  : this.state.event_time_rounding == "10"
                  ? 2
                  : this.state.event_time_rounding == "15"
                  ? 3
                  : 4
              }
              onPress={(value) => {
                this.updateRounding(value);
              }}
            />
          </View> */}
          {/* <View flexDirection="row" alignItems="center">
            <CheckItem
              text="0"
              type="radio"
              value={this.state.event_time_rounding == "0"}
              onPress={() => this.updateRounding("0")}
            />
            <CheckItem
              text="5"
              type="radio"
              value={this.state.event_time_rounding == "5"}
              onPress={() => this.updateRounding("5")}
            />
            <CheckItem
              text="10"
              type="radio"
              value={this.state.event_time_rounding == "10"}
              onPress={() => this.updateRounding("10")}
            />
            <CheckItem
              text="15"
              type="radio"
              value={this.state.event_time_rounding == "15"}
              onPress={() => this.updateRounding("15")}
            />
          </View> */}
          <Text style={GlobalStyles.text_label_blue}>
            When you create a new event in schedule, it will default to{" "}
            {cur_default_duration} (minutes)
          </Text>
          <InputField
            title="Default Event Duration (minutes)"
            value={this.state.default_duration}
            handleChange={this.handleChangeDefaultDuration}
            placeholder="Enter default duration for an event"
            multiline={false}
            numberOfLines={1}
            autoFocus={true}
          ></InputField>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Settings);
