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
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import {
  modifyEvent,
  addEvent,
  getPlacesToDisplay,
} from "../Store/Actions/Actions";
import Common, { COLORS } from "../Common/Common";
import Appointment from "../Models/Event";
import { DateTime } from "luxon";
import Prompt from "react-native-prompt-crossplatform";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import InputField from "../components/InputField";
import A_ButtonWithIcon from "../components/A_ButtonWithIcon";
import A_Button from "../components/A_Button";
import { SafeAreaView } from "react-native-safe-area-context";

class EventEdit extends Component {
  constructor(props) {
    super(props);
    const event = this.props.route?.params?.event;
    const mode = this.props.route?.params?.mode || "ADD";
    const place = this.props.route?.params?.place;
    const dateTime = this.props.route?.params?.dateTime;
    const where = this.props.route?.params?.where;

    console.log("dateTime", dateTime);
    console.log("mode", mode);
    console.log("where", where);
    console.log("event", event);
    let initialSubject = "";
    let initialStart = this.props.Guide.schedule.getFirsEventStartDate(
      this.props.ScheduleName
    ); //this.props.initDate;

    //initialStart.setMinutes(0);
    //initialStart.set({ minute: 0 });

    initialStart = DateTime.fromObject(
      {
        year: initialStart.year,
        month: initialStart.month,
        day: initialStart.day,
        hour: initialStart.hour,
        minute: 0,
      },
      { zone: "utc" }
    );

    //let initialEnd = DateTime.fromISO(initialStart, { zone: "utc" });
    let initialEnd = initialStart.plus({ days: 0, hours: 1 });

    //initialEnd.setTime(initialEnd.getTime() + 1 * 60 * 60 * 1000);
    let initialItinerary = this.props.ScheduleName;
    if (where == "after" && event != null) {
      initialStart = DateTime.fromISO(event.End, { zone: "utc" });
      //initialEnd = DateTime.fromISO(event.End, { zone: "utc" });

      // initialStart = DateTime.fromObject(
      //   {
      //     year: event.End.year,
      //     month: event.End.month,
      //     day: event.End.day,
      //     hour: event.End.hour,
      //     minute: 0,
      //   },
      //   { zone: "utc" }
      // );

      initialEnd = initialStart.plus({ days: 0, hours: 1 });
      //initialEnd.plus({ hours: 1 });
    } else if (where == "before" && event != null) {
      //initialStart = DateTime.fromISO(event.Start, { zone: "utc" }).minus({ minutes: 60 });
      initialEnd = DateTime.fromISO(event.Start, { zone: "utc" });
      // initialEnd.plus({ hours: -1 });
      // initialStart = DateTime.fromObject(
      //   {
      //     year: event.Start.year,
      //     month: event.Start.month,
      //     day: event.Start.day,
      //     hour: event.Start.hour,
      //     minute: 0,
      //   },
      //   { zone: "utc" }
      // );
      //initialEnd = initialStart;
      initialStart = initialEnd.minus({ days: 0, hours: 1 });
    }
    if (where == "" && mode == "ADD" && dateTime != null) {
      initialStart = dateTime;
      initialEnd = dateTime;
    }
    let initialNotes = "";
    let initialPlaces = [];
    if (place != null) {
      initialPlaces = [{ Name: place.Name, ID: place.ID }];
      initialSubject = place.Name;
    }
    if (mode != "ADD" && event != null) {
      initialSubject = event.Subject;
      initialStart = DateTime.fromISO(event.Start, { zone: "utc" });
      initialEnd = DateTime.fromISO(event.End, { zone: "utc" });
      initialNotes = event.Body;
      initialItinerary =
        typeof event.Itinerary == "undefined" ? "Main" : event.Itinerary;
      //let _places = Places.getPlaceNames(event.Places);

      const _places = event.get_places(this.props.Guide.places);
      for (let i = 0; i < _places.length; i++) {
        initialPlaces.push({ Name: _places[i].Name, ID: _places[i].ID });
      }
    }
    console.log("initialStart", initialStart, "initialEnd", initialEnd);
    const Itineraries = this.props.Guide.schedule.geScheduleNames();
    //Itineraries.splice(0, 0, { label: "NEW", value: "NEW" });
    //console.log(initialStart, initialEnd);
    this.state = {
      Subject: initialSubject,
      Start: initialStart,
      End: initialEnd,
      Notes: initialNotes,
      Places: initialPlaces,

      dateStart: initialStart,
      dateStartTemp: initialStart,
      modeStart: "date",
      showStart: false,

      dateEnd: initialEnd,
      dateEndTemp: initialStart,
      modeEnd: "date",
      showEnd: false,
      Itineraries: Itineraries,
      Itinerary: initialItinerary,
      visiblePrompt: false,
      newScheduleName: "",
      scheduleLabel: "Choose different schedule...",
    };
    this.handleChangeSubject = this.handleChangeSubject.bind(this);
    //this.handleChangeStart = this.handleChangeStart.bind(this);
    //this.handleChangeEnd = this.handleChangeEnd.bind(this);
    this.handleChangeNotes = this.handleChangeNotes.bind(this);
    this.handleChangePlaces = this.handleChangePlaces.bind(this);
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    const _mode = route?.params?.mode || "ADD";
    const title = _mode == "ADD" ? "Add event" : "Event Edit";

    navigation.setOptions({
      title: title,
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.AddEvent(this);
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

  handleChangeSubject = (newText) => {
    if (newText != "") {
      var re = /^[a-zA-Z0-9 +(),-_]+$/;
      //console.log(re.test(newText));
      if (!re.test(newText)) return;
    }
    this.setState({ ...this.state, Subject: newText });
  };
  handleChangeNotes = (newText) => {
    this.setState({ ...this.state, Notes: newText });
  };
  handleChangePlaces = (newText) => {
    this.setState({ ...this.state, Places: newText });
  };
  editInfo = () => {
    this.props.navigation.navigate("HTMLEditor", {
      html: this.state.Notes,
      callback: this.editInfoCallback,
    });
  };
  editInfoCallback = (html) => {
    this.setState({ Notes: html });
  };
  AddEvent = (_this) => {
    //console.log("AddEvent");
    //this.props.onAddEvent("AddEvent");
    if (_this.state.Itinerary == "") {
      Alert.alert("Must specify Schedule Name");
      return;
    }
    if (_this.state.Subject == "") {
      Alert.alert("Must specify Subject");
      return;
    }
    if (_this.state.dateStart > _this.state.dateEnd) {
      //console.log("_this.state.dateStart, _this.state.dateEnd", _this.state.dateStart, _this.state.dateEnd);
      Alert.alert("End time must be greater than start time");
      return;
    }
    const mode = _this.props.route?.params?.mode;
    const old_event = _this.props.route?.params?.event;
    const callback = _this.props.route?.params?.callback;
    let new_event = new Appointment();
    let _placeIDs = "";

    if (mode == "ADD") {
      new_event.Subject = _this.state.Subject;
      // new_event.Start = _this.state.dateStart.toISO({ zone: "utc" }); //_this.state.dateStart;
      // new_event.End = _this.state.dateEnd.toISO({ zone: "utc" }); //_this.state.dateEnd;
      new_event.Start = _this.state.dateStart.plus({
        days: 0,
        minutes: _this.state.dateStart.offset,
      });
      new_event.End = _this.state.dateEnd.plus({
        days: 0,
        minutes: _this.state.dateStart.offset,
      });
      new_event.Body = _this.state.Notes;
      new_event.Itinerary = _this.state.Itinerary;
      _this.state.Places.forEach((place) => {
        _placeIDs += _placeIDs != "" ? "," + place.ID : place.ID;
      });
      new_event.Places = _placeIDs;
      //console.log("new_event", new_event);
      _this.props.onAddEvent(new_event);
    } else {
      old_event.Subject = _this.state.Subject;
      //old_event.Start = _this.state.dateStart.toISO({ zone: "utc" }); //_this.state.dateStart;
      //old_event.End = _this.state.dateEnd.toISO({ zone: "utc" }); //_this.state.dateEnd;
      old_event.Start = _this.state.dateStart.minus({
        days: 0,
        minutes: _this.state.dateStart.offset,
      });
      old_event.End = _this.state.dateEnd.minus({
        days: 0,
        minutes: _this.state.dateStart.offset,
      });
      old_event.Body = _this.state.Notes;
      old_event.Itinerary = _this.state.Itinerary;
      _this.state.Places.forEach((place) => {
        _placeIDs += _placeIDs != "" ? "," + place.ID : place.ID;
      });
      //console.log("old_event", old_event);
      old_event.Places = _placeIDs;
      //console.log("old_event", old_event);
      _this.props.onModifyEvent(old_event);
    }
    if (callback != null) callback();
    this.props.navigation.goBack();
  };
  onChangeStart = (event, selectedDate) => {
    if (typeof selectedDate == "undefined") {
      //console.log("cancel");
      this.setState({ ...this.state, showStart: false });
      return;
    }
    const currentDate = selectedDate || dateStart;
    //console.log("onChangeStart selectedDate1", selectedDate);
    var date = Common.LuxonDateTimeFromJSDate(selectedDate);
    //console.log("onChangeStart selectedDate", selectedDate, date);
    this.setState({ ...this.state, showStart: false, dateStart: date });
    //console.log("onChangeStart", date, this.state.dateEnd);

    // if (date > this.state.dateEnd) {
    //   let newEnd = this.state.dateEnd.set({ day: date.day });
    //   this.setState({ dateEnd: newEnd });
    //   if (date > this.state.dateEnd) {
    //     let newEnd = this.state.dateEnd.set({ hour: date.hour, minutes: date.minutes });
    //     this.setState({ dateEnd: newEnd });
    //   }
    // }
  };

  showModeStart = async (currentMode) => {
    // if (Platform.OS === "ios") {
    this.setState({ ...this.state, showStart: true, modeStart: currentMode });
    // } else {
    //   try {
    //     const { action, year, month, day } = await DatePickerAndroid.open({
    //       // Use `new Date()` for current date.
    //       // May 25 2020. Month 0 is January.
    //       date: new Date(2020, 4, 25),
    //     });
    //     if (action !== DatePickerAndroid.dismissedAction) {
    //       // Selected year, month (0-11), day
    //     }
    //   } catch ({ code, message }) {
    //     console.warn("Cannot open date picker", message);
    //   }
    // }
  };

  showDatepickerStart = () => {
    this.showModeStart("date");
  };

  showTimepickerStart = () => {
    //console.log(this.state.modeStart, this.state.showStart);
    this.showModeStart("time");
  };

  onChangeEnd = (event, selectedDate) => {
    //console.log("onChangeEnd selectedDate", selectedDate);
    if (typeof selectedDate == "undefined") {
      //console.log("cancel");
      this.setState({ ...this.state, showEnd: false });
      return;
    }
    //console.log("onChangeStart selectedDate2", selectedDate);
    var date = Common.LuxonDateTimeFromJSDate(selectedDate);
    //console.log("onChangeEnd selectedDate", selectedDate, date);
    this.setState({ ...this.state, showEnd: false, dateEnd: date });

    // if (date < this.state.dateStart) {
    //   let newStart = this.state.dateStart.set({ day: date.day });
    //   this.setState({ dateStart: newStart });
    //   if (date < this.state.dateStart) {
    //     let newStart = this.state.dateStart.set({ hour: date.hour, minutes: date.minutes });
    //     this.setState({ dateStart: newStart });
    //   }
    // }
    //console.log("onChangeEnd", currentDate);
  };

  showModeEnd = (currentMode) => {
    this.setState({ ...this.state, showEnd: true, modeEnd: currentMode });
  };

  showDatepickerEnd = () => {
    // setTimeout(() => {
    //   this.showModeEnd("time");
    // }, 500);
    this.showModeEnd("date");
  };

  showTimepickerEnd = () => {
    this.showModeEnd("time");
  };

  selectPlaces = () => {
    let selectedPlaces = [];
    let places = this.props.Guide.places.getPlacesToDisplay(null);
    this.state.Places.forEach((place) =>
      selectedPlaces.push({
        label: place.Name,
        name: place.Name,
        value: place.ID,
      })
    );
    //console.log("selectedPlaces", selectedPlaces);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: places,
      selectedItems: selectedPlaces,
      callBack: this.selectPlacesCallBack,
      title: "Places",
      selectText: "Select Places",
    });
  };

  selectPlacesCallBack = (Places) => {
    let _places = [];
    Places.forEach((place) =>
      _places.push({
        Name: place.label,
        ID: place.value,
      })
    );
    let title = this.state.Subject;
    if (_places.length > 0) if (title == "") title = _places[0].Name;
    this.setState({ ...this.state, Places: _places, Subject: title });
  };

  createPlace = () => {
    this.props.navigation.navigate("PlaceEdit", {
      place: null,
      mode: "ADD",
      type: "Icon",
      callback: this.createPlaceCallback,
    });
  };

  createPath = () => {
    this.props.navigation.navigate("PlaceEdit", {
      place: null,
      mode: "ADD",
      type: "PolyLine",
      callback: this.createPlaceCallback,
    });
  };

  createArea = () => {
    this.props.navigation.navigate("PlaceEdit", {
      place: null,
      mode: "ADD",
      type: "Polygon",
      callback: this.createPlaceCallback,
    });
  };

  createPlaceCallback = (place) => {
    if (place === null) return;
    let new_place = { label: place.Name, value: place.ID };
    let _places = this.state.Places;
    _places.push(new_place);
    let unique_array = Array.from(new Set(_places));
    this.selectPlacesCallBack(unique_array);
  };

  placeSelected = (label, value) => {
    let Places = this.state.Places;
    if (Places != "") Places += ",";
    Places += label;

    let place_ids = this.state.places == "" ? "" : this.state.places + ",";
    place_ids = place_ids + value.ID;
    this.setState({ ...this.state, Places: Places });
  };

  displayPlaces = () => {
    let _places = "";
    this.state.Places.forEach((place) => {
      _places += _places != "" ? "," + place.Name : place.Name;
    });
    return _places;
  };

  newScheduleName = () => {
    this.setState({ visiblePrompt: true });
  };

  addNewScheduleName = () => {
    //console.log(this.state.newScheduleName);
    this.setState({
      visiblePrompt: false,
      Itinerary: this.state.newScheduleName,
    });
  };

  textChanged = (text) => {
    this.setState({ newScheduleName: text });
  };

  ScheduleSelected = (item) => {
    //console.log(item);
    this.setState({ Itinerary: item.label });
  };

  chooseSchedule = () => {
    //console.log("selectLinkType");
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.props.ScheduleNames,
      selectedItems: this.props.ScheduleName,
      callBack: this.chooseScheduleCallBack,
      edit_type: "Schedule",
      title: "Schedule",
      selectText: "Select Schedule",
      mode: "uni",
    });
  };

  chooseScheduleCallBack = (schedules) => {
    //console.log(schedules);
    if (schedules.length > 0) {
      this.setState({ Itinerary: schedules[0].label });
      // this.props.onSetScheduleName(schedules[0].label);
      // this.props.onGetScheduleToDisplay(this.props.guide_id);
    }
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

  callDateTimeSelectionStart = () => {
    console.log(this.state.dateStart, typeof this.state.dateStart);
    //console.log(this.state.dateStart.toISO({ zone: "utc" }));
    this.props.navigation.navigate("DateTimeSelection", {
      mode: "DateTime",
      date: this.state.dateStart,
      //date: Common.JSDateFromLuxonDate(this.state.dateStart),
      //date: this.state.dateStart.toISO({ zone: "utc" }),
      callback: this.DateTimeSelectionCallBack,
    });
  };

  DateTimeSelectionCallBack = (date) => {
    // var dateTime = Common.LuxonDateTimeFromJSDate(date);
    //   var dateTime = DateTime.fromObject({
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
    let dateHere = DateTime.now();
    console.log("DateTimeSelectionCallBack", date, dateTime, dateTime.offset);
    this.setState({ ...this.state, dateStart: dateTime });
  };

  callDateTimeSelectionEnd = () => {
    console.log(this.state.dateEnd, typeof this.state.dateEnd);
    //console.log(this.state.dateStart.toISO({ zone: "utc" }));
    this.props.navigation.navigate("DateTimeSelection", {
      mode: "DateTime",
      //date: Common.JSDateFromLuxonDate(this.state.dateEnd),
      date: this.state.dateEnd,
      //date: this.state.dateStart.toISO({ zone: "utc" }),
      callback: this.DateTimeSelectionEndCallBack,
    });
  };

  DateTimeSelectionEndCallBack = (date) => {
    // var dateTime = Common.LuxonDateTimeFromJSDate(date);
    //   var dateTime = DateTime.fromObject({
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
    let dateHere = DateTime.now();
    console.log("DateTimeSelectionEndCallBack", date, dateTime, dateHere);
    this.setState({ ...this.state, dateEnd: dateTime });
  };
  // const handleChange = (newValue) => {
  //   console.log("newValue", newValue);
  // };

  render() {
    let startDateTime = "";
    //let startDateTimePicker = "";
    let endDateTime = "";
    //let endDateTimePicker = "";
    //console.log("render: this.state.dateStart", this.state.dateStart);
    if (this.state.dateStart != "") {
      // startDateTime = `${Common.formatDateLuxon2(this.state.dateStart)} ${Common.formatTimeLuxon(
      //   this.state.dateStart,
      //   false
      // )}`;
      startDateTime = `${this.state.dateStart.day}/${
        this.state.dateStart.month
      }/${this.state.dateStart.year} ${
        this.state.dateStart.hour
      }:${this.state.dateStart.minute.toString().padStart(2, "0")}`;
    }
    if (this.state.dateEnd != "") {
      // endDateTime = `${Common.formatDateLuxon(this.state.dateEnd)} ${Common.formatTimeLuxon(
      //   this.state.dateEnd,
      //   false
      // )}`;
      endDateTime = `${this.state.dateEnd.day}/${this.state.dateEnd.month}/${
        this.state.dateEnd.year
      } ${this.state.dateEnd.hour}:${this.state.dateEnd.minute
        .toString()
        .padStart(2, "0")}`;
    }
    // console.log(
    //   "modeStart",
    //   this.state.modeStart,
    //   "showStart",
    //   this.state.showStart,
    //   "dateStart",
    //   this.state.dateStart
    // );

    return (
      <SafeAreaView style={GlobalStyles.container}>
        {/* <TouchableOpacity>
            <View style={styles.buttonModContainer}>
              <Text style={styles.buttonText} onPress={() => this.chooseSchedule()}>
                {this.state.scheduleLabel}
              </Text>
            </View>
          </TouchableOpacity> */}
        <Prompt
          title={"New Schedule"}
          defaultValue={""}
          inputPlaceholder=""
          placeholder="Schedule name"
          submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
          isVisible={this.state.visiblePrompt}
          onChangeText={(text) => {
            this.textChanged(text);
          }}
          onCancel={() => {
            this.setState({
              promptValue: "",
              visiblePrompt: false,
            });
          }}
          onSubmit={() => this.addNewScheduleName()}
        />
        <KeyboardAvoidingView
          keyboardVerticalOffset={80}
          behavior={Platform.OS === "ios" ? "padding" : null}
          // style={GlobalStyles.container}
        >
          <ScrollView>
            <View style={styles.formContainer}>
              {/* <View style={GlobalStyles.roundedView}>
                <Text style={GlobalStyles.text_label_blue}>Current Schedule is:</Text>
                <Text style={GlobalStyles.text_info_black}>{this.state.Itinerary}</Text>
                {this.props.ScheduleNames.length > 1 ? (
                  <A_ButtonWithIcon
                    text="Choose one"
                    method={this.chooseSchedule}
                    icon={<Ionicons name="calendar-sharp" size={30} color={COLORS.WHITE} />}
                    width={100}
                  ></A_ButtonWithIcon>
                ) : null}
                <View paddingTop={10}>
                  <A_ButtonWithIcon
                    text="Create a new one"
                    method={this.newScheduleName}
                    icon={<Ionicons name="add-circle-outline" size={30} color={COLORS.WHITE} />}
                    width={100}
                  ></A_ButtonWithIcon>
                </View>
              </View> */}
              {/* <Text style={styles.inputLabel}>{`Schedule: ${this.state.Itinerary}`}</Text> */}
              <View paddingTop={10}>
                {/* <Text style={styles.inputLabel}>Subject:</Text>
                <View flex={1} flexDirection={"row"} alignItems={"center"} style={styles.inputViews}> */}
                <InputField
                  title="Subject"
                  placeholder="Subject"
                  value={this.state.Subject}
                  handleChange={this.handleChangeSubject}
                ></InputField>
                {/* <TextInput
                    placeholder="Subject"
                    value={this.state.Subject}
                    autoFocus={true}
                    onChangeText={this.handleChangeSubject}
                    placeholdeTextColor="rgba(255,2555,255,0.7)"
                    style={styles.input}
                  ></TextInput> */}
                {/* </View> */}
              </View>
              <View style={GlobalStyles.roundedView}>
                {/* <Text style={GlobalStyles.text_label_blue}>Event Start</Text> */}
                <View flexDirection="column" justifyContent="center">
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
                  <Text style={GlobalStyles.text_info_black}>
                    {startDateTime}
                  </Text>
                  {/* <A_ButtonWithIcon
                    //text="Choose a new one"
                    method={this.callDateTimeSelectionStart}
                    icon={<Ionicons name="calendar-sharp" size={30} color={COLORS.WHITE} />}
                    width={170}
                  ></A_ButtonWithIcon> */}
                  {/* <A_ButtonWithIcon
                    //text="Choose a new one"
                    method={this.showTimepickerStart}
                    icon={<FontAwesome name="clock-o" size={30} color={COLORS.WHITE} />}
                    width={170}
                    button_style={GlobalStyles.buttonStyleBLACK}
                  ></A_ButtonWithIcon> */}
                </View>
              </View>

              <View style={GlobalStyles.roundedView}>
                {/* <Text style={GlobalStyles.text_label_blue}>Event End</Text> */}
                <View flexDirection="column" justifyContent="center">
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
                  <Text style={GlobalStyles.text_info_black}>
                    {endDateTime}
                  </Text>
                  {/* <A_ButtonWithIcon
                    //text="Choose a new one"
                    method={this.showTimepickerEnd}
                    icon={<FontAwesome name="clock-o" size={30} color={COLORS.WHITE} />}
                    width={170}
                    button_style={GlobalStyles.buttonStyleBLACK}
                  ></A_ButtonWithIcon> */}
                </View>
              </View>

              <View
                flex={1}
                flexDirection={"column"}
                justifyContent="space-between"
              >
                {/*   <View paddingTop={10} flexDirection={"row"} justifyContent="space-between">
                  <View>
                    <Button margin={20} onPress={this.showDatepickerStart} title="Start date" />
                  </View>
                  <View>
                    <Button margin={20} onPress={this.showTimepickerStart} title="Start time" />
                  </View>
                </View>
                <Text style={styles.input}>{startDateTime}</Text> */}

                {/* {this.state.showStart && Platform.OS === "android" ? (
                  <DateTimePicker
                    testID="dateTimePicker"
                    timeZoneOffsetInMinutes={0}
                    //value={Common.adjustForTimeZone(Common.LuxonDateTimeToString(this.state.dateStart))} //{Common.adjustForTimeZone(this.state.dateStart, false)}
                    value={Common.LuxonDateTimeToString(this.state.dateStart)}
                    mode={this.state.modeStart}
                    is24Hour={true}
                    display="default"
                    onChange={this.onChangeStart}
                  />
                ) : null} */}

                {/* <DateTimePicker
                  isVisible={true}
                  value={Common.LuxonDateTimeToString(this.state.dateStart)}
                  mode={this.state.modeStart}
                  is24Hour={true}
                  display="default"
                  onChange={this.handleChangeStart}
                /> */}
                {/* {this.state.showStart ? (
                  <TimePicker
                    value={{
                      hours: 1,
                      minutes: 0,
                      seconds: 0,
                    }}
                    onChange={handleChange}
                  />
                ) : null} */}
                {/* {this.state.showStart ? (
                  <DateTimePickerModal
                    isVisible={this.state.showStart}
                    mode={this.state.modeStart}
                    timeZoneOffsetInMinutes={0}
                    date={Common.LuxonDateTimeToString(this.state.dateStart)}
                    is24Hour={true}
                    onChange={this.handleChangeStart}
                    onConfirm={this.handleConfirmStart}
                    onCancel={this.handleCancelStart}
                  />
                ) : null} */}
              </View>
              <View
                flex={1}
                flexDirection={"column"}
                justifyContent="space-between"
              >
                {/* <View paddingTop={10} flexDirection={"row"} justifyContent="space-between">
                  <View>
                    <Button margin={20} onPress={this.showDatepickerEnd} title="End Date" />
                  </View>
                  <View>
                    <Button margin={20} onPress={this.showTimepickerEnd} title="End time" />
                  </View>
                </View>
                <Text style={styles.input}>{endDateTime}</Text> */}
                {/* {this.state.showEnd && Platform.OS === "android" ? (
                  <DateTimePicker
                    testID="dateTimePicker"
                    timeZoneOffsetInMinutes={0}
                    //value={Common.adjustForTimeZone(Common.LuxonDateTimeToString(this.state.dateEnd))} //{Common.adjustForTimeZone(this.state.dateEnd, false)}
                    value={Common.LuxonDateTimeToString(this.state.dateEnd)}
                    mode={this.state.modeEnd}
                    is24Hour={true}
                    display="default"
                    onChange={this.onChangeEnd}
                  />
                ) : null} */}
                {/* {this.state.showEnd ? (
                  <DateTimePickerModal
                    isVisible={this.state.showEnd}
                    mode={this.state.modeEnd}
                    timeZoneOffsetInMinutes={0}
                    date={Common.LuxonDateTimeToString(this.state.dateEnd)}
                    is24Hour={true}
                    onChange={this.handleChangeEnd}
                    onConfirm={this.handleConfirmEnd}
                    onCancel={this.handleCancelEnd}
                  />
                ) : null} */}
              </View>
              {/* <Text>Start:</Text>
              <TextInput
                placeholder="Start Date"
                value={this.state.Start}
                onChangeText={this.handleChangeStart}
                placeholdeTextColor="rgba(255,2555,255,0.7)"
                style={styles.input}
              ></TextInput>
              <Text>End:</Text>
              <TextInput
                placeholder="End date"
                value={this.state.End}
                onChangeText={this.handleChangeEnd}
                placeholdeTextColor="rgba(255,2555,255,0.7)"
                style={styles.input}
              ></TextInput> */}
              {/* <Text style={styles.inputLabel}>Places:</Text> */}
              <View style={GlobalStyles.roundedView}>
                <View
                  paddingTop={10}
                  flex={1}
                  flexDirection={"column"}
                  alignItems={"center"}
                  style={styles.inputViews}
                >
                  <A_ButtonWithIcon
                    text="Select Places"
                    method={this.selectPlaces}
                    icon={
                      <FontAwesome
                        name="map-marker"
                        size={30}
                        color={COLORS.WHITE}
                      />
                    }
                    width={100}
                  ></A_ButtonWithIcon>
                </View>
                {/* <A_ButtonWithIcon
                  text="Create & Add Place"
                  method={this.createPlace}
                  icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
                  width={100}
                ></A_ButtonWithIcon>
                <A_ButtonWithIcon
                  text="Create & Add Path"
                  method={this.createPath}
                  icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
                  width={100}
                ></A_ButtonWithIcon>
                <A_ButtonWithIcon
                  text="Create & Add Area"
                  method={this.createArea}
                  icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
                  width={100}
                ></A_ButtonWithIcon> */}
                {/* <TouchableOpacity>
                  <View style={styles.buttonModContainer}>
                    <Text style={styles.buttonText} onPress={() => this.selectPlaces()}>
                      Select Places
                    </Text>
                  </View>
                </TouchableOpacity> */}
                <View>
                  <Text>{`${this.displayPlaces()}`}</Text>
                </View>
              </View>
              <A_Button method={this.editInfo} text="Edit Info"></A_Button>
              {/* <Text style={GlobalStyles.text_label_blue}>Notes:</Text>
              <View flex={1} style={GlobalStyles.roundedViewOutline}>
                <TextInput
                  multiline={true}
                  numberOfLines={10}
                  placeholder="Notes"
                  value={this.state.Notes}
                  onChangeText={this.handleChangeNotes}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={styles.info}
                ></TextInput>
              </View> */}
              {/* <TouchableOpacity style={styles.buttonContainer} onPress={() => this.AddEvent()}>
                <View>
                  <Text style={styles.buttonText}>{this.props.route?.params?.mode}</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.buttonContainer} onPress={() => this.props.navigation.goBack()}>
                <View>
                  <Text style={styles.buttonText}>CANCEL</Text>
                </View>
              </TouchableOpacity> */}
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
    //alignItems: "stretch",
    //paddingTop: 30,
    justifyContent: "flex-start",
    //backgroundColor: "#e5e5e5",
  },
  inputViews: {
    alignItems: "stretch",
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 20,
    width: "100%",
    paddingTop: "20",
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "bold",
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
    padding: 5,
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
    ScheduleNames: state.theGuideReducer.ScheduleNames,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onAddEvent: (event) => dispatch(addEvent(event)),
    onModifyEvent: (event) => dispatch(modifyEvent(event)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(EventEdit);
