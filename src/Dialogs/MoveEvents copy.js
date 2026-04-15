import { Component } from "react";
import {
  Alert,
  Platform,
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { connect } from "react-redux";
import {
  modifyEvent,
  addEvent,
  getPlacesToDisplay,
  getScheduleToDisplay,
} from "../Store/Actions/Actions";
import Common, { COLORS } from "../Common/Common";
// import DateTimePicker from "@react-native-community/datetimepicker";
//import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Ionicons } from "@expo/vector-icons";
import { DateTime } from "luxon";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_ButtonWithIcon from "../components/A_ButtonWithIcon";

class MoveEventsCopy extends Component {
  constructor(props) {
    super(props);
    // mode
    // "move_day",
    // "move_all_days",
    // "change_start_date",
    // "delete_day",
    // "change_start_date";

    const mode = this.props.route?.params?.mode || "change_start_date";
    const param_date = this.props.route?.params?.date;
    let initialStart = DateTime.fromISO(
      this.props.Guide.schedule.getFirsEventStartDate(this.props.ScheduleName),
      {
        zone: "utc",
      }
    );
    // initialStart = DateTime.fromObject(
    //   {
    //     year: initialStart.year,
    //     month: initialStart.month,
    //     day: initialStart.day,
    //     hour: initialStart.hour,
    //     minute: 0,
    //   },
    //   { zone: "utc" }
    // );

    let initialEnd = DateTime.fromISO(
      this.props.Guide.schedule.getFirsEventEndDate(this.props.ScheduleName),
      {
        zone: "utc",
      }
    );
    // initialEnd = DateTime.fromObject(
    //   {
    //     year: initialEnd.year,
    //     month: initialEnd.month,
    //     day: initialEnd.day,
    //     hour: initialEnd.hour,
    //     minute: 0,
    //   },
    //   { zone: "utc" }
    // );
    //console.log("param_date", param_date);
    if (param_date != null) {
      initialStart = param_date;
      initialEnd = param_date;
    }

    this.state = {
      initialStart: initialStart,
      initialEnd: initialEnd,

      dateStart: initialStart,
      dateStartTemp: initialStart,
      dateEnd: initialStart,
      dateEndTemp: initialStart,
      modeStart: "date",
      showStart: false,

      dateFrom: initialEnd,
      modeEnd: "date",
      showEnd: false,
      mode: mode,
      param_date: param_date,
    };
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Move Events",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.moveEvents(this);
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

  moveEvents(_this) {
    //console.log("moveEvents");
    //console.log("_this.state", _this.state);
    //console.log("_this.state.mode", _this.state.mode);
    _this.state.dateStart = DateTime.fromISO(_this.state.dateStart, {
      zone: "utc",
    });
    _this.state.dateEnd = DateTime.fromISO(_this.state.dateEnd, {
      zone: "utc",
    });
    if (_this.state.mode == "delete_day") {
      _this.props.Guide.schedule.deleteDay(
        _this.state.dateStart,
        _this.props.ScheduleName
      );
      _this.props.onGetScheduleToDisplay(_this.props.guide_id);
      //_this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
      _this.props.navigation.goBack();
      return;
    }
    if (_this.state.mode == "move_day") {
      _this.props.Guide.schedule.moveDay(
        _this.state.dateStart,
        _this.state.dateEnd,
        _this.props.ScheduleName
      );
      _this.props.onGetScheduleToDisplay(_this.props.guide_id);
      //_this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
      _this.props.navigation.goBack();
      return;
    }
    if (_this.state.mode == "set_day_start") {
      _this.props.Guide.schedule.setDayStart(
        _this.state.dateEnd,
        _this.props.ScheduleName
      );
      _this.props.onGetScheduleToDisplay(_this.props.guide_id);
      //_this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
      _this.props.navigation.goBack();
      return;
    }
    if (_this.state.mode == "move_all_days") {
      _this.props.Guide.schedule.moveAllDays(
        _this.state.dateStart,
        _this.state.dateEnd,
        _this.props.ScheduleName
      );
      _this.props.onGetScheduleToDisplay(_this.props.guide_id);
      //_this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
      _this.props.navigation.goBack();
      return;
    }
    if (_this.state.mode == "shift_events") {
      _this.props.Guide.schedule.shiftAllEvents(
        _this.state.dateStart,
        _this.state.dateEnd,
        _this.props.ScheduleName
      );
      _this.props.onGetScheduleToDisplay(_this.props.guide_id);
      //_this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
      _this.props.navigation.goBack();
      return;
    }
    const callback = _this.props.route?.params?.callback;
    if (callback == null) {
      Alert.alert("Callback is null");
      return;
    }
    //console.log(
    //   "changeStartDate",
    //   _this.state.initialStart,
    //   _this.state.dateEnd,
    //   _this.state.dateStart,
    //   _this.props.ScheduleName
    // );
    _this.props.Guide.schedule.changeStartDate(
      //Common.adjustForTimeZone(_this.state.dateStart, true),
      _this.state.initialStart,
      _this.state.dateEnd,
      _this.props.ScheduleName
    );
    _this.props.onGetScheduleToDisplay(_this.props.guide_id);
    //this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
    // callback();
    _this.props.navigation.goBack();
  }
  onChangeStart = (event, selectedDate) => {
    //console.log("onChangeStart", selectedDate);
    if (typeof selectedDate == "undefined") return;
    //const currentDate = selectedDate || dateStart;
    //const next_mode = this.state.modeStart == "date" ? "time" : "date";

    //selectedDate = Common.adjustForTimeZone(selectedDate, true);

    var date = Common.LuxonDateTimeFromJSDate(selectedDate);
    this.setState({ ...this.state, showStart: false, dateStart: date });
    //if (date > this.state.dateEnd) this.setState({ dateEnd: date });
    //console.log(date, this.state.dateEnd, date > this.state.dateEnd);
    //if (next_mode == "time") this.showModeStart("time");
  };

  showModeStart = (currentMode) => {
    this.setState({ ...this.state, showStart: true, modeStart: currentMode });
  };

  showDatepickerStart = () => {
    this.showModeStart("date");
  };

  showTimepickerStart = () => {
    this.showModeStart("time");
  };

  onChangeEnd = (event, selectedDate) => {
    //console.log("onChangeEnd", selectedDate);
    if (typeof selectedDate == "undefined") return;
    //const currentDate = selectedDate || dateFrom;
    //selectedDate = Common.adjustForTimeZone(selectedDate, true);
    var date = Common.LuxonDateTimeFromJSDate(selectedDate);
    this.setState({ ...this.state, showEnd: false, dateEnd: date });
    //if (date < this.state.dateStart) this.setState({ dateStart: date });
  };
  showModeEnd = (currentMode) => {
    this.setState({ ...this.state, showEnd: true, modeEnd: currentMode });
  };

  showDatepickerEnd = () => {
    this.showModeEnd("date");
  };

  showTimepickerEnd = () => {
    this.showModeEnd("time");
  };

  handleConfirmStart = (selectedDate) => {
    this.setState({
      ...this.state,
      showStart: false,
      dateStart: this.state.dateStartTemp,
    });
    if (Platform.OS === "android") {
      var date = Common.LuxonDateTimeFromJSDate(selectedDate);
      this.setState({ ...this.state, dateStart: date });
    }
  };

  handleCancelStart = () => {
    this.setState({ ...this.state, showStart: false });
  };

  handleChangeStart = (selectedDate) => {
    if (typeof selectedDate == "undefined") {
      this.setState({ ...this.state });
      return;
    }
    var date = Common.LuxonDateTimeFromJSDate(selectedDate);
    this.setState({ ...this.state, dateStartTemp: date });
  };

  handleConfirmEnd = (selectedDate) => {
    this.setState({
      ...this.state,
      showEnd: false,
      dateEnd: this.state.dateEndTemp,
    });
    if (Platform.OS === "android") {
      var date = Common.LuxonDateTimeFromJSDate(selectedDate);
      this.setState({ ...this.state, dateEnd: date });
    }
  };

  handleCancelEnd = () => {
    this.setState({ ...this.state, showEnd: false });
  };

  handleChangeEnd = (selectedDate) => {
    if (typeof selectedDate == "undefined") {
      this.setState({ ...this.state });
      return;
    }
    var date = Common.LuxonDateTimeFromJSDate(selectedDate);
    this.setState({ ...this.state, dateEndTemp: date });
  };

  dayTimeSelect = () => {
    let day_time = "DateTime";
    if (this.state.mode == "move_day") day_time = "DateTime";
    else if (this.state.mode == "set_day_start") day_time = "DateTime";
    else if (this.state.mode == "move_all_days") day_time = "DateTime";
    else if (this.state.mode == "delete_day") day_time = "DateTime";
    else if (this.state.mode == "change_start_date") day_time = "DateTime";
    else if (this.state.mode == "shift_events") day_time = "DateTime";
    return day_time;
  };

  callDateTimeSelectionStart = () => {
    console.log(this.state.dateStart, typeof this.state.dateStart);
    //console.log(this.state.dateStart.toISO({ zone: "utc" }));
    this.props.navigation.navigate("DateTimeSelection", {
      mode: this.dayTimeSelect(),
      date: Common.JSDateFromLuxonDate(this.state.dateStart),
      //date: this.state.dateStart.toISO({ zone: "utc" }),
      callback: this.DateTimeSelectionCallBack,
    });
  };

  DateTimeSelectionCallBack = (date) => {
    // var dateTime = DateTime.fromObject(
    //   {
    //     year: date.year,
    //     month: date.month,
    //     day: date.day,
    //     hour: date.hour,
    //     minute: date.minute,
    //   },
    //   { zone: "utc" }
    // );

    let month = date.month;
    if (month < 10) month = `0${month}`;
    let day = date.day;
    if (day < 10) day = `0${day}`;
    let hour = date.hour;
    if (hour < 10) hour = `0${hour}`;
    let minute = date.minute;
    if (minute < 10) minute = `0${minute}`;

    const isoString = `${date.year}-${month}-${day}T${hour}:${minute}:00Z`;
    const dateTime = DateTime.fromISO(isoString, { zone: "utc" });
    console.log("DateTimeSelectionCallBack", date, dateTime);
    this.setState({ ...this.state, dateStart: dateTime });
  };

  callDateTimeSelectionEnd = () => {
    console.log(this.state.dateEnd, typeof this.state.dateEnd);
    //console.log(this.state.dateStart.toISO({ zone: "utc" }));
    this.props.navigation.navigate("DateTimeSelection", {
      mode: this.dayTimeSelect(),
      date: Common.JSDateFromLuxonDate(this.state.dateEnd),
      //date: this.state.dateStart.toISO({ zone: "utc" }),
      callback: this.DateTimeSelectionEndCallBack,
    });
  };

  DateTimeSelectionEndCallBack = (date) => {
    // var dateTime = Common.LuxonDateTimeFromJSDate(date);
    // var dateTime = DateTime.fromObject(
    //   {
    //     year: date.year,
    //     month: date.month,
    //     day: date.day,
    //     hour: date.hour,
    //     minute: date.minute,
    //   },
    //   { zone: "utc" }
    // );

    let month = date.month;
    if (month < 10) month = `0${month}`;
    let day = date.day;
    if (day < 10) day = `0${day}`;
    let hour = date.hour;
    if (hour < 10) hour = `0${hour}`;
    let minute = date.minute;
    if (minute < 10) minute = `0${minute}`;

    const isoString = `${date.year}-${month}-${day}T${hour}:${minute}:00Z`;
    const dateTime = DateTime.fromISO(isoString, { zone: "utc" });
    console.log("DateTimeSelectionEndCallBack", date, dateTime);
    this.setState({ ...this.state, dateEnd: dateTime });
  };

  render() {
    let startDateTime = "";
    let endDateTime = "";
    if (typeof this.state.dateStart == "undefined") return;
    //console.log("render: this.state.dateStart", this.state.dateStart);
    if (this.state.dateStart != "")
      // startDateTime = `${Common.formatDateLuxon(this.state.dateStart)} ${Common.formatTimeLuxon(
      //   this.state.dateStart,
      //   false
      // )}`;

      startDateTime = `${this.state.dateStart.month}/${
        this.state.dateStart.day
      }/${this.state.dateStart.year} ${
        this.state.dateStart.hour
      }:${this.state.dateStart.minute.toString().padStart(2, "0")}`;

    if (this.state.dateEnd != "")
      // endDateTime = `${Common.formatDateLuxon(this.state.dateEnd)} ${Common.formatTimeLuxon(
      //   this.state.dateEnd,
      //   false
      // )}`;
      endDateTime = `${this.state.dateEnd.month}/${this.state.dateEnd.day}/${
        this.state.dateEnd.year
      } ${this.state.dateEnd.hour}:${this.state.dateEnd.minute
        .toString()
        .padStart(2, "0")}`;

    let heading = "Move events from one day";
    let from_heading = "Date From";
    let to_heading = "Date To";
    if (this.state.mode == "move_day") {
      heading = "Move events from one day";
      from_heading = "Date From";
      to_heading = "Date To";
    } else if (this.state.mode == "set_day_start") {
      heading = "Set day start time";
      from_heading = "";
      to_heading = "Start date/time";
    } else if (this.state.mode == "move_all_days") {
      heading = "Move all days from to";
      from_heading = "Date From";
      to_heading = "Date To";
    } else if (this.state.mode == "delete_day") {
      heading = "Delete events from one day";
      from_heading = "Delete day";
      to_heading = "";
    } else if (this.state.mode == "change_start_date") {
      heading = "Change itinerary start date";
      from_heading = "Delete day";
      to_heading = "New Start Date";
    } else if (this.state.mode == "shift_events") {
      heading = "Shift events starting from";
      from_heading = "";
      to_heading = "Shift to Date";
    }

    return (
      <View style={GlobalStyles.container}>
        <KeyboardAvoidingView
          keyboardVerticalOffset={80}
          behavior={Platform.OS === "ios" ? "padding" : null}
          style={GlobalStyles.container}
        >
          <ScrollView>
            <View style={GlobalStyles.formContainer}>
              <Text style={GlobalStyles.text_label_blue}>{heading}</Text>
              {this.state.mode == "move_day" ||
              this.state.mode == "delete_day" ||
              this.state.mode == "move_all_days" ? (
                <View style={GlobalStyles.roundedView}>
                  <Text style={GlobalStyles.text_label_blue}>
                    {from_heading}
                  </Text>
                  <Text style={GlobalStyles.text_info_black}>
                    {startDateTime}
                  </Text>
                  <View flexDirection="column" justifyContent="center">
                    {/* <A_ButtonWithIcon
                      method={this.showDatepickerStart}
                      icon={<Ionicons name="calendar-sharp" size={20} color={COLORS.WHITE} />}
                      width={170}
                    ></A_ButtonWithIcon> */}

                    <A_ButtonWithIcon
                      text="Select Start Time"
                      method={this.callDateTimeSelectionStart}
                      icon={
                        <Ionicons
                          name="calendar-sharp"
                          size={30}
                          color={COLORS.WHITE}
                        />
                      }
                      width={100}
                    ></A_ButtonWithIcon>
                  </View>
                </View>
              ) : null}

              {this.state.mode == "move_day" ||
              this.state.mode == "change_start_date" ||
              this.state.mode == "move_all_days" ||
              this.state.mode == "set_day_start" ||
              this.state.mode == "shift_events" ? (
                <View style={GlobalStyles.roundedView}>
                  <Text style={GlobalStyles.text_label_blue}>{to_heading}</Text>
                  <Text style={GlobalStyles.text_info_black}>
                    {endDateTime}
                  </Text>
                  <View flexDirection="column" justifyContent="center">
                    {/* <A_ButtonWithIcon
                      method={this.showDatepickerEnd}
                      icon={<Ionicons name="calendar-sharp" size={20} color={COLORS.WHITE} />}
                      width={170}
                    ></A_ButtonWithIcon> */}

                    <A_ButtonWithIcon
                      text="Select End Time"
                      method={this.callDateTimeSelectionEnd}
                      icon={
                        <Ionicons
                          name="calendar-sharp"
                          size={30}
                          color={COLORS.WHITE}
                        />
                      }
                      width={170}
                    ></A_ButtonWithIcon>
                    {/* <A_ButtonWithIcon
                      method={this.showTimepickerEnd}
                      icon={<FontAwesome name="clock-o" size={20} color={COLORS.WHITE} />}
                      width={170}
                      button_style={GlobalStyles.buttonStyleBLACK}
                    ></A_ButtonWithIcon> */}
                  </View>
                </View>
              ) : null}
              <View
                flex={1}
                flexDirection={"column"}
                justifyContent="space-between"
              >
                {/* {this.state.showStart && (
                  <DateTimePicker
                    testID="dateTimePicker"
                    timeZoneOffsetInMinutes={0}
                    value={Common.LuxonDateTimeToString(this.state.dateStart)}
                    mode={this.state.modeStart}
                    is24Hour={true}
                    display="default"
                    onChange={this.onChangeStart}
                  />
                )} */}
                {/* <DateTimePickerModal
                  isVisible={this.state.showStart}
                  mode="date"
                  timeZoneOffsetInMinutes={0}
                  date={Common.LuxonDateTimeToString(this.state.dateStart)}
                  is24Hour={true}
                  onChange={this.handleChangeStart}
                  onConfirm={this.handleConfirmStart}
                  onCancel={this.handleCancelStart}
                /> */}
                {/* {this.state.showEnd && (
                  <DateTimePicker
                    testID="dateTimePicker"
                    timeZoneOffsetInMinutes={0}
                    value={Common.LuxonDateTimeToString(this.state.dateEnd)}
                    mode={this.state.modeEnd}
                    is24Hour={true}
                    display="default"
                    onChange={this.onChangeEnd}
                  />
                )} */}
                {/* <DateTimePickerModal
                  isVisible={this.state.showEnd}
                  mode={this.state.modeEnd}
                  timeZoneOffsetInMinutes={0}
                  date={Common.LuxonDateTimeToString(this.state.dateEnd)}
                  is24Hour={true}
                  onChange={this.handleChangeEnd}
                  onConfirm={this.handleConfirmEnd}
                  onCancel={this.handleCancelEnd}
                /> */}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }
}

styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    //paddingTop: 30,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  inputViews: {
    alignItems: "stretch",
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 20,
    width: "100%",
    marginBottom: 15,
  },
  input: {
    flex: 1,
    //minWidth: 200,
    fontSize: 20,
    backgroundColor: "rgba(255,255,255,0.4)",
    marginBottom: 10,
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
    height: 25,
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
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
});
function mapStateToProps(state) {
  return {
    PlacesByLabelValue: state.theGuideReducer.PlacesByLabelValue,
    guide_id: state.theGuideReducer.guide_id,
    Guide: state.theGuideReducer.Guide,
    initDate: state.theGuideReducer.initDate,
    endDate: state.theGuideReducer.endDate,
    ScheduleName: state.theGuideReducer.ScheduleName,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onAddEvent: (event) => dispatch(addEvent(event)),
    onModifyEvent: (event) => dispatch(modifyEvent(event)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetScheduleToDisplay: (guide_id) =>
      dispatch(getScheduleToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(MoveEventsCopy);
