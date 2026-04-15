import { Component } from "react";
import {
  Platform,
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
// import {
//   toggleEditMode
// } from "../store/actions/checkList";
import CheckItem from "../components/CheckItem";
import { setUserInfo, setGuideSettings } from "../Store/Actions/Actions";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_ButtonWithIcon from "../components/A_ButtonWithIcon";
import A_Button from "../components/A_Button";
import Prompt from "react-native-prompt-crossplatform";
import InputField from "../components/InputField";
import Common, {
  COLORS,
  AICategories,
  AIBaseCategories,
} from "../Common/Common";
import Appointment from "../Models/Event";
import { DateTime } from "luxon";
import GooglePlaces from "../Models/GooglePlaces";
import GoogleSearch from "../Models/GoogleSearch";
import { countries } from "../Data/Countries";
import { languages } from "../Data/Languages";
import { SafeAreaView } from "react-native-safe-area-context";
import { Screen } from "../components/primitives";
import { SEMANTIC_COLORS, SPACING } from "../theme";
// import DateTimePicker from "@react-native-community/datetimepicker";
//import DateTimePickerModal from "react-native-modal-datetime-picker";

// import { connect } from "react-redux";
// import React, { Component, useState, useEffect } from "react";
// import { Modal, Form, Button, Spinner } from "react-bootstrap";
// import AlertModal from "./AlertModal";
// import MyToolTip from "./MyToolTip";
// import "./Modal.css";
// import PromptModal from "./PromptModal";
// import MultiSelectModal from "./MultiSelectModal";
// import IconsDialog from "./IconsDialog";
// import Place from "../../Models/Place";
// import DataBase from "../../dataBase/liquidGuides";

class TripAI extends Component {
  constructor(props) {
    super(props);
    let city = "Florence";
    let country = "Italy";
    let attributes = this.props.guideAttributes;
    if (attributes?.cities?.length > 0) {
      city = attributes.cities[0];
    }
    if (attributes?.countries?.length > 0) {
      country = attributes.countries[0];
    }
    let place = null;
    if (typeof this.props.id !== "undefined") {
      place = this.props.Guide.places.getPlace(this.props.id);
    }
    let location = null;
    if (typeof this.props.location !== "undefined") {
      location = this.props.location;
    }
    let sel_question_orig = "When is the best time to visit Florence";
    const sel_question = sel_question_orig.replace("Florence", city);
    //console.log("this.props.location", this.props.location);
    //console.log("location", location);
    let curDate = DateTime.now().toISO({ zone: "utc" });
    curDate = DateTime.fromISO(curDate, { zone: "utc" });
    curDate = curDate.set({ hour: 9 });
    curDate = curDate.set({ minute: 0 });
    this.state = {
      wizardStep: 1,
      selectedQuestion: "When is the best time to visit Florence",
      selectedNumber: "1",
      selectedCity: city,
      selectedCountry: country,
      selectedLanguage: "English",
      citiesInSchedule: [],
      carStatus: "without a car",
      Budget: "",
      Pace: "",
      proximity: "for",
      focusOn: "",
      focusONSelected: [{ value: "" }],
      Activities: "",
      ActivitiesSelected: [{ value: "" }],
      exclude: "",
      include: "",
      includeOnly: false,
      place: place,
      location: location,
      UpdateMainHome: true,
      Breakfast: false,
      Lunch: false,
      Dinner: false,
      LatLong: "0,0",
      // mood: "standard",
      TripType: "",
      TripTypeSelected: [{ value: "" }],
      radius: "50Km",
      Schedule: "",
      ScheduleText: "",
      Places: "",
      PlacesArray: [],
      PlacesFound: [],
      answer: "",
      SearchText: "",
      dateStart: curDate,
      dateStartTemp: curDate,
      //startDateTime: curDate,
      showStart: false,
      modeStart: "date",
      AICategories: [],
      AIBaseCategories: [],

      AlertModalShow: false,
      activityIndicator: false,
      AlertModalTitle: "",
      AlertModalMessage: "",
      AlertModalButtons: [],

      PromptModalShow: false,
      PromptModalTitle: "Enter Value",
      PromptModalMessage: "",
      PromptModalButtons: [],
      PromptModalInputs: [],

      MultiselectItems: [],
      MultiselectSelectedItems: [],
      MultiselectMode: "uni",
      MultiselectCallback: null,
      MultiselectTitle: "Select",
      MultiselectSearchText: "",
      ShowMultiselect: false,
      header_title:
        this.props.route?.params?.header_title || "Guide Creator step 1/3",
    };
  }
  componentDidMount() {
    let _AICategories = [];
    let _AIBaseCategories = [];
    this.props.navigation.setOptions({
      title: this.state.header_title,
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
    });
    try {
      _AICategories = JSON.parse(this.props.AppSettings.AICategories);
    } catch (e) {
      console.log("Error parsing this.props.ai_categories");
      _AICategories = AICategories;
    }
    try {
      _AIBaseCategories = JSON.parse(this.props.AppSettings.AIBaseCategories);
    } catch (e) {
      console.log("Error parsing this.props.ai_base_categories");
      _AIBaseCategories = AIBaseCategories;
    }
    this.setState({
      AICategories: _AICategories,
      AIBaseCategories: _AIBaseCategories,
    });
  }

  _user_info = null;
  MyAlert = (message) => {
    this.setState({
      AlertModalTitle: "Message",
      AlertModalMessage: message,
      AlertModalButtons: [{ Title: "OK", Method: null }],
      AlertModalShow: true,
    });
  };

  proximityChanged = (e) => {
    this.setState({ proximity: e.target.value });
  };

  carStatusChanged = (e) => {
    this.setState({ carStatus: e.target.value });
  };

  BudgetChanged = (e) => {
    this.setState({ Budget: e.target.value });
  };

  PaceChanged = (e) => {
    this.setState({ Pace: e.target.value });
  };

  focusOnChanged = (e) => {
    this.setState({ focusOn: e.target.value });
  };

  numberChanged = (e) => {
    this.setState({ selectedNumber: e.target.value });
  };

  moodChanged = (e) => {
    this.setState({ TripType: e.target.value });
  };

  radiusChanged = (e) => {
    this.setState({ radius: e.target.value });
  };

  LatLongChanged = (e) => {
    this.setState({ LatLong: e.target.value });
  };

  handleChangeSchedule = (e) => {
    this.setState({ Schedule: e.target.value });
  };

  handleChangePlaces = (e) => {
    this.setState({ Places: e.target.value });
  };
  handleChangeCity = (newText) => {
    this.setState({ selectedCity: newText });
  };

  questionChanged = (e) => {
    let quest = e.target.value;
    if (quest === "Choose a question") return;
    this.setState({
      selectedQuestion: quest,
      answer: "",
      activityIndicator: true,
    });
    this.askQuestion(quest, null);
  };
  askQuestion = (quest, callback) => {
    console.log("Question", quest);
    //Alert.alert(`Question: ${quest}`);
    if (Platform.OS === "ios") quest = encodeURIComponent(quest);
    var url = `https://andiamotravelapp.com/api/travel_questionsGPT4.php?q="${quest}"`;
    let _this = this;
    fetch(url)
      .then(function (response) {
        return response.json();
      })
      .then(function (response) {
        if (response === null || typeof response === "undefined") {
          console.log("Error in AI response");
          Alert.alert("Error in AI response");
          _this.setState({ activityIndicator: false });
          return;
        }
        if (
          response.choices === null ||
          typeof response.choices === "undefined"
        ) {
          console.log("Error in AI answer, choices", response);
          Alert.alert("Error in AI answer, choices");
          _this.setState({ activityIndicator: false });
          return;
        }
        if (response.choices.length === 0) {
          console.log("Error in AI answer, choices length", response);
          Alert.alert("Error in AI answer, choices length");
          _this.setState({ activityIndicator: false });
          return;
        }
        if (
          response.choices[0].message === null ||
          typeof response.choices[0].message === "undefined"
        ) {
          console.log("Error in AI answer, message", response);
          Alert.alert("Error in AI answer, message");
          _this.setState({ activityIndicator: false });
          return;
        }
        if (
          response.choices[0].message.content === null ||
          typeof response.choices[0].message.content === "undefined"
        ) {
          console.log("Error in AI answer, message content", response);
          Alert.alert("Error in AI answer, message content");
          _this.setState({ activityIndicator: false });
          return;
        }
        let answer = response.choices[0].message.content;
        if (answer === null || typeof answer === "undefined") {
          console.log("Error in AI answer, text");
          Alert.alert("Error in AI answer, text");
          _this.setState({ activityIndicator: false });
          return;
        }
        if (answer.startsWith("\n")) answer = answer.replace("\n", "");
        if (answer.startsWith("\n")) answer = answer.replace("\n", "");
        if (response.choices !== null)
          _this.setState({ answer: answer, activityIndicator: false });
        if (answer.startsWith("Sorry")) {
          const index = answer.indexOf("[");
          if (index !== -1) {
            answer = answer.substring(index);
          } else {
            _this.setState({ activityIndicator: false });
            console.log("Error in AI response:", answer);
            Alert.alert("Error in AI response", answer);
            return;
          }
        }
        //console.log("QUESTION: ANSWER:", quest, "***", answer);
        if (callback !== null) callback(answer);
        //if (response.choices !== null) _this.setState({ answer: JSON.stringify(response), activityIndicator: false });
      })
      .catch(function (error) {
        console.log("Error in AI response", error.message);
        Alert.alert("Error in AI response");
        _this.setState({ activityIndicator: false });
      });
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
    // var dateTime = DateTime.fromObject({
    //   year: date.year,
    //   month: date.month,
    //   day: date.day,
    //   hour: date.hour,
    //   minute: date.minute,
    // });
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
    console.log("DateTimeSelectionCallBack", "isoString", isoString, dateTime);
    this.setState({ dateStart: dateTime });
  };

  items = [
    {
      label:
        "10-day itinerary for Florence Italy in json format with: time, place and description",
      params: "City",
    },
    { label: "When is the best time to visit Florence", params: "City" },
    { label: "Top 10 Places to Visit in Florence", params: "City" },
    { label: "Top 10 popular foods in Italy", params: "Country" },
    { label: "Top 10 dishes to try in Italy", params: "Country" },
    { label: "Top 10 local dishes to try in Florence", params: "City" },
    {
      label: "What is the phone number for police in Florence",
      params: "City",
    },
    { label: "Top 10 attractions to visit in Florence", params: "City" },
    {
      label: "Top 10 attractions to visit within 100Km from Florence",
      params: "City",
    },
    {
      label: "What are some phone numbers for taxis in Florence",
      params: "City",
    },
    { label: "How to dial the US from Italy", params: "Country2" },
    {
      label: "What is the current exchange rate from dollar",
      params: "Currency",
    },
    { label: "What is the currency in Italy", params: "Country" },
    { label: "Top 10 day trips from Florence", params: "City" },
    { label: "Top 10 cities to visit near Florence", params: "City" },
    { label: "Top 10 beaches near Florence", params: "City" },
    {
      label: "What are some phone numbers for ambulance in Florence",
      params: "City",
    },
    {
      label: "What are some phone numbers for ambulance in Florence",
      params: "City",
    },
    { label: "Top 10 neighborhoods to stay in Florence", params: "City" },
    { label: "What is the local language in Italy", params: "Country" },
    { label: "Top 10 cities to visit in Italy", params: "Country" },
    { label: "Top 10 scenic drives near Florence Italy", params: "City" },
    { label: "Top 10 national holidays in Italy", params: "Country" },
    { label: "Is today a national holiday in Italy", params: "Country" },
    { label: "Tell me about Florence Italy", params: "City" },
    { label: "Top 10 outdoor experiences near Florence Italy", params: "City" },
    { label: "Top 10 restaurants in Florence Italy", params: "City" },
    { label: "What are the open times for Florence Italy", params: "Place" },
    {
      label: "Describe a 10 day itinerary, with hours, for Florence Italy",
      params: "City",
    },
    {
      label: "Describe a 10 day itinerary, with hours, near Florence Italy",
      params: "City",
    },
  ];

  handleSearChanged = (event) => {
    //console.log(event.target.value);
    this.setState({ SearchText: event.target.value });
  };

  handledDestinationChanged = (event) => {
    this.setState({ selectedCity: event.target.value });
  };

  handledCountryChanged = (event) => {
    this.setState({ selectedCountry: event.target.value });
  };

  handledExcludeChanged = (newText) => {
    this.setState({ exclude: newText });
  };

  handleIncludeChanged = (newText) => {
    this.setState({ include: newText });
  };

  IncludeOnlyChanged = () => {
    this.setState({ includeOnly: !this.state.includeOnly });
  };

  Next = (number) => {
    // if (number === 2) {
    //   this.setState({ ...this.state, wizardStep: (number += 1) });
    //   return;
    // }
    if (number === 1) {
      this.setState({ activityIndicator: true });
      const _at = new GooglePlaces();
      _at.searchPlaces(
        `${this.state.LatLong}`,
        50000,
        null,
        //`${this.state.selectedCity}, ${this.state.selectedCountry}`,
        `${this.state.selectedCountry}`,
        this.searchGooglePlaceLatLong
      );
      return;
    }
    // if (number === 2) {
    //   this.setState({ activityIndicator: true });
    //   const quest = `detailed ${this.formQuestion()} Respond in json array format, with attributes: 'Date', 'Time', 'Attraction', 'Category', 'City', 'Description' and 'Duration' in minutes for each entry${
    //     this.state.selectedLanguage !== "English"
    //       ? ". Translate each description field to" + this.state.selectedLanguage
    //       : ""
    //   }.`;
    //   this.askQuestion(quest, this.scheduleReceived);

    //   return;
    // }

    if (number === 2) {
      this.setState({ activityIndicator: true });
      // let language =
      //   this.state.selectedLanguage === "English"
      //     ? ""
      //     : `. Translate into ${this.state.selectedLanguage} only the 'Description' field in the json`;
      const format = `Only provide a RFC8259 compliant JSON response following this format without deviation.
    [{
      'Date': 'the date to visit the attraction, in Month Day format',
      'Time': 'the time to visit the attraction, in 24 hour format',
      'Duration': 'the amount of time to visit the attraction, in minutes',
      'Attraction': 'the name of the attraction',
      'City': 'the city in which the attraction is located',
      'Category': 'the category of the attraction',
      'Description': 'a description of the attraction'
    }]`;

      const quest = `Detailed schedule for a ${this.formQuestion()} ${format}.`;
      this.askQuestion(quest, this.scheduleReceived);
      return;
    }
    if (number === 3) {
      this.setState({ activityIndicator: true });
      this.setState({ header_title: "Guide Creator step 2/3" });

      let places = [];
      try {
        let cities_in_schedule = [];
        this.setState({ PlacesFound: [] });

        let itinArray = this.getItinArray(this.state.Schedule);
        // let sched = JSON.parse(this.state.Schedule);
        // let itinArray = null;
        // if (Array.isArray(sched)) itinArray = sched;
        // else {
        //   // const keys = Object.keys(sched);
        //   // const itKey = keys[0];
        //   // itinArray = sched[itKey];
        //   // if (!Array.isArray(itinArray)) itinArray = Object.entries(itinArray);
        //   const keys = Object.keys(sched);
        //   let _itin = [];
        //   for (let k = 0; k < keys.length; k++) {
        //     let _array = sched[keys[k]];
        //     if (Array.isArray(_array))
        //       for (let x = 0; x < _array.length; x++) {
        //         _array[x].Date = keys[k];
        //         _itin.push(_array[x]);
        //       }
        //     else _itin.push(_array);
        //   }
        //   itinArray = _itin;
        // }
        let places_to_find = [];
        for (let i = 0; i < itinArray.length; i++) {
          if (
            ["Lunch", "Dinner", "Breakfast"].includes(itinArray[i].Attraction)
          ) {
            //this.addEvent(itinArray[i], null)
            continue;
          }
          if (places.includes(itinArray[i].Attraction)) {
            //this.addEvent(itinArray[i], null)
            continue;
          }
          places_to_find.push(itinArray[i]);
          places.push(itinArray[i].Attraction);
        }
        for (let i = 0; i < places_to_find.length; i++) {
          // if (["Lunch", "Dinner", "Breakfast"].includes(sched[itKey][i].Attraction)) {
          //   if (i === sched[itKey].length - 1) {
          //     this.setState({ wizardStep: 4, PlacesArray: places, activityIndicator: false }); //this.props.navigation.goBack();
          //     continue;
          //   }
          // }
          // if (places.includes(sched[itKey][i].Attraction)) {
          //   if (i === sched[itKey].length - 1) {
          //     this.setState({ wizardStep: 4, PlacesArray: places, activityIndicator: false }); //this.props.navigation.goBack();
          //     continue;
          //   }
          // }
          if (!cities_in_schedule.includes(places_to_find[i].City))
            cities_in_schedule.push(places_to_find[i].City);
          this.googleTextSearch(
            `${places_to_find[i].Attraction}, near ${places_to_find[i].City} ${this.state.selectedCountry}`,
            i === places_to_find.length - 1,
            places_to_find[i]
          );
        }
        this.setState({
          PlacesArray: places,
          citiesInSchedule: cities_in_schedule,
        });
      } catch (e) {
        Alert.alert("Error parsing schedule", this.state.Schedule);
        console.log("Error parsing schedule", e.message);
      }
      return;
    }
    this.setState({ ...this.state, wizardStep: (this.state.wizardStep += 1) });
  };

  getItinArray = (_sched) => {
    //console.log("getItinArray _sched", _sched);
    let sched_str = _sched;
    const index = sched_str.indexOf("[");
    if (index !== -1) sched_str = sched_str.substring(index);

    let sched = JSON.parse(sched_str);
    //console.log("getItinArray sched", sched);
    let itinArray = null;
    if (Array.isArray(sched)) {
      //console.log("getItinArray is array");
      itinArray = sched;
    } else {
      const keys = Object.keys(sched);
      //console.log("getItinArray keys", keys);
      let _itin = [];
      for (let k = 0; k < keys.length; k++) {
        let _array = sched[keys[k]];
        if (Array.isArray(_array))
          for (let x = 0; x < _array.length; x++) {
            _array[x].Date = keys[k];
            _itin.push(_array[x]);
          }
        else _itin.push(_array);
      }
      itinArray = _itin;
    }
    return itinArray;
  };

  searchGooglePlaceLatLong = (google_places, label) => {
    if (google_places === null || google_places.length === 0) {
      Alert.alert("Alert", "Error retrieving latitude, longitude");
      this.setState({ activityIndicator: false });
      return;
    }
    const _at = new GooglePlaces();
    _at.getQuickDetails(google_places, this.searchGooglePlaceLatLongFinal);
  };

  searchGooglePlaceLatLongFinal = (places) => {
    if (places.length < 1) {
      this.setState({ activityIndicator: false });
      return;
    }
    this.setState({
      LatLong: `${places[0].Lat},${places[0].Longi}`,
      wizardStep: 2,
      activityIndicator: false,
    });
    setTimeout(() => this.Next(2), 200);
  };

  parseSched = () => {
    let schedule = `${this.state.selectedNumber}-day ${this.state.selectedCity}, ${this.state.selectedCountry}`;
    let scheduleName = schedule;
    let scheds = this.props.Guide.schedule.geScheduleNames();
    for (let s = 0; s < 99999; s++) {
      scheduleName = `${schedule}${s === 0 ? "" : s}`;
      const index = scheds.findIndex((x) => x.label === scheduleName);
      if (index === -1) break;
    }
    try {
      //let places = this.state.PlacesFound;
      //let sched = JSON.parse(this.state.Schedule);
      let itinArray = this.getItinArray(this.state.Schedule);
      // if (Array.isArray(sched)) itinArray = sched;
      // else {
      //   // const keys = Object.keys(sched);
      //   // const itKey = keys[0];
      //   // itinArray = sched[itKey];
      //   // if (!Array.isArray(itinArray)) itinArray = Object.entries(itinArray);
      //   const keys = Object.keys(sched);
      //   let _itin = [];
      //   for (let k = 0; k < keys.length; k++) {
      //     let _array = sched[keys[k]];
      //     if (Array.isArray(_array))
      //       for (let x = 0; x < _array.length; x++) {
      //         _array[x].Date = keys[k];
      //         _itin.push(_array[x]);
      //       }
      //     else _itin.push(_array);
      //   }
      //   itinArray = _itin;
      // }
      let dayNum = 0;
      let DateLabel = "XXXXX";
      if (itinArray.length > 0) {
        if (
          typeof itinArray[0].Time === "undefined" ||
          typeof itinArray[0].Attraction === "undefined" ||
          typeof itinArray[0].City === "undefined" ||
          typeof itinArray[0].Description === "undefined"
        ) {
          Alert.alert(
            "Alert",
            "Data is not in expected format go back and try again"
          );
          this.setState({ activityIndicator: false });
          return;
        }
      }
      for (let i = 0; i < itinArray.length; i++) {
        let event = new Appointment(this.props.Guide.schedule);
        event.Subject = itinArray[i].Attraction;
        event.Body = itinArray[i].Description;

        // const placeIndex = places.findIndex((x) => x.Name === itinArray[i].Attraction);
        // if (placeIndex !== -1) event.Places = places[placeIndex].ID;
        let existing_place = this.props.Guide.places.getPlacesFromName(
          itinArray[i].Attraction
        );
        if (existing_place !== null) {
          event.Places = existing_place.ID;
          //console.log("itinArray[i].Attraction: found", itinArray[i].Attraction);
        } else {
          //console.log("itinArray[i].Attraction: not found", itinArray[i].Attraction);
        }
        event.Itinerary = scheduleName;
        if (DateLabel !== itinArray[i].Date) {
          dayNum += 1;
          DateLabel = itinArray[i].Date;
        }
        // let day = itinArray[i].Day;
        // let dayParts = day.split(" ");
        // try {
        //   if (dayParts[0] === "Day") dayNum = parseInt(dayParts[1]);
        // } catch (e) {}
        console.log("itinArray[i].Time", itinArray[i].Time);
        let time = itinArray[i].Time;
        let timeParts = time.split(":");
        let hour = parseInt(timeParts[0]);
        if (timeParts[1].toUpperCase().includes("PM") && hour < 12) hour += 12;
        hour = hour + (dayNum - 1) * 24;
        event.Start = this.state.dateStart;
        event.Start = event.Start.set({ hour: hour });
        console.log(
          "itinArray[i].Time",
          itinArray[i].Time,
          "event.Start",
          event.Start
        );
        let eventDuration = 2;
        let oneEvent = false;
        if (typeof itinArray[i].Duration !== "undefined") {
          eventDuration = parseInt(itinArray[i].Duration) / 60.0;
        } else {
          if (i < itinArray.length - 1) {
            let beforeIndex = i === 0 ? 0 : i - 1;
            let afterIndex = i + 1;
            if (
              itinArray[beforeIndex].Date !== itinArray[i].Date &&
              itinArray[afterIndex].Date !== itinArray[i].Date
            )
              oneEvent = true;

            let time = itinArray[i + 1].Time;
            let timeParts2 = time.split(":");
            let hour2 = parseInt(timeParts2[0]);
            if (time.toUpperCase().includes("PM") && hour2 < 12) hour2 += 12;
            hour2 = hour2 + (dayNum - 1) * 24;
            eventDuration = hour2 - hour;
            if (itinArray[afterIndex].Date !== itinArray[i].Date)
              eventDuration = 2;
            if (oneEvent) eventDuration = 8;
          }
        }
        event.End = this.state.dateStart;
        //event.End = event.End.set({ hour: hour + eventDuration });
        event.End = event.Start.plus({ hours: eventDuration });
        this.props.Guide.schedule.addEvent(event);
      }
    } catch (e) {
      Alert.alert(
        "Alert",
        "Error parsing schedule. Fix json or go back and try again"
      );
      this.setState({ activityIndicator: false });
    }
  };

  addEvent = (schedEntry, ID) => {
    let event = new Appointment(this.props.Guide.schedule);
    event.Subject = schedEntry.Place;
    event.Body = schedEntry.Description;
    let time = schedEntry.Time;
    let timeParts = time.split(":");
    let hour = parseInt(timeParts[0]);
    event.Start = this.state.dateStart;
    event.Start = event.Start.set({ hour: hour });
    event.End = this.state.dateStart;
    event.End = event.End.set({ hour: hour + 1 });
    if (ID !== null) event.Places = ID;
    event.Itinerary = `${this.state.selectedNumber}-day ${this.state.selectedCity}, ${this.state.selectedCountry}`;
    this.props.Guide.schedule.addEvent(event);
  };

  LatLongReceived = (latLong) => {
    try {
      let ll = JSON.parse(latLong);
      if (typeof ll.lat === "undefined") {
        if (typeof ll.latitude === "undefined") {
          Alert.alert("Alert", "Error retrieving latitude, longitude");
          this.setState({ activityIndicator: false });
          return;
        } else
          this.setState({
            LatLong: `${ll.latitude},${ll.longitude}`,
            wizardStep: 2,
            activityIndicator: false,
          });
      }
      this.setState({
        LatLong: `${ll.lat},${ll.lng}`,
        wizardStep: 2,
        activityIndicator: false,
      });
      setTimeout(() => this.Next(2), 200);
    } catch (e) {
      Alert.alert("Alert", "Error retrieving latitude, longitude");
      this.setState({ activityIndicator: false });
    }
  };

  scheduleReceived = (schedule) => {
    let itinArray = [];
    try {
      //let sched = JSON.parse(schedule);
      let sched_tex = "";
      let date_text = "";
      itinArray = this.getItinArray(schedule);
      // if (Array.isArray(sched)) itinArray = sched;
      // else {
      //   const keys = Object.keys(sched);
      //   let _itin = [];
      //   for (let k = 0; k < keys.length; k++) {
      //     let _array = sched[keys[k]];
      //     if (Array.isArray(_array))
      //       for (let x = 0; x < _array.length; x++) {
      //         _array[x].Date = keys[k];
      //         _itin.push(_array[x]);
      //       }
      //     else _itin.push(_array);
      //   }
      //   itinArray = _itin;
      // }
      for (let i = 0; i < itinArray.length; i++) {
        if (itinArray[i].Date !== date_text) {
          date_text = itinArray[i].Date;
          sched_tex += `${itinArray[i].Date}\n`;
        }
        sched_tex += `${itinArray[i].Time}: `;
        sched_tex += `${itinArray[i].Duration} min, `;
        sched_tex += `${itinArray[i].Attraction}\n`;
        sched_tex += `${itinArray[i].City}\n`;
        if (typeof itinArray[i].Category !== "undefined")
          sched_tex += `${itinArray[i].Category}\n`;
        sched_tex += `${itinArray[i].Description}\n\n`;
      }
      //console.log("sched_tex", sched_tex)
      //console.log("schedule", schedule);
      if (itinArray.length > 0) {
        setTimeout(() => this.Next(3), 200);
        this.setState({
          Schedule: schedule,
          ScheduleText: sched_tex,
          wizardStep: 3,
          activityIndicator: false,
        });
      } else this.setState({ activityIndicator: false });
    } catch (e) {
      Alert.alert("Alert", "Error retrieving or parsing schedule");
      console.log("schedule", itinArray);
      this.setState({ activityIndicator: false });
    }
  };

  Previous = (number) => {
    this.setState({ ...this.state, wizardStep: (this.state.wizardStep -= 1) });
  };

  Cancel = () => {
    this.props.navigation.goBack();
  };

  Finish = () => {
    this.setState({ activityIndicator: true });
    let last_i = -1;
    this.setState({ header_title: "Guide Creator step 3/3" });
    for (let i = 0; i < this.state.PlacesFound.length; i++) {
      let place = this.state.PlacesFound[i];
      //place.Category = [];
      let existing_place = this.props.Guide.places.getPlacesFromName(
        this.state.PlacesFound[i].Name
      );
      if (existing_place === null) {
        const place_id = this.props.Guide.places.addPlace(place);
        this.searchGoogleImages(
          `${this.state.PlacesFound[i].Name} near ${this.state.PlacesFound[i].City}, ${this.state.selectedCountry}`,
          place_id,
          i === this.state.PlacesFound.length - 1
        );
        last_i = i;
      }
    }
    if (last_i !== this.state.PlacesFound.length - 1) {
      this.parseSched();
      setTimeout(() => {
        this.updateUI(null, null);
      }, 3000);
    }
  };

  searchGoogleImages = (searchString, place_id, last) => {
    if (last)
      setTimeout(
        () =>
          GoogleSearch.searchImages(
            searchString,
            this.processGoogleImagesLast,
            place_id
          ),
        3000
      );
    //GoogleSearch.searchImages(searchString, this.processGoogleImagesLast, place_id);
    else
      GoogleSearch.searchImages(
        searchString,
        this.processGoogleImages,
        place_id
      );
  };

  processGoogleImages = (imageList, place_id) => {
    if (imageList.length === 0) {
      console.log("processGoogleImages: error, imageList is empty");
      return;
    }
    //console.log("processGoogleImages: success");
    let place = this.props.Guide.places.getPlace(place_id);
    if (place === null) return;
    place.Photo = imageList[0].url;
    place.Photo_m = imageList[0].url_m;
    try {
      place.Info = ""; //Place.createImageHTML(place.Photo_m, null, "medium"); // + place.Info;
    } catch (e) {}
  };

  processGoogleImagesLast = (imageList, place_id) => {
    if (imageList.length === 0) {
      console.log("processGoogleImagesLast: error, imageList is empty");
      this.parseSched();
      setTimeout(() => {
        this.updateUI(null, null);
      }, 2000);
      return;
    }
    //console.log("processGoogleImagesLast: success");
    let place = this.props.Guide.places.getPlace(place_id);
    if (place === null) return;
    place.Photo = imageList[0].url;
    place.Photo_m = imageList[0].url_m;
    try {
      place.Info = ""; //Place.createImageHTML(place.Photo_m, null, "medium");
    } catch (e) {}
    this.parseSched();
    setTimeout(() => {
      this.updateUI(imageList[0].url, imageList[0].url_m);
    }, 2000);
  };

  updateUI = (url, url_m) => {
    let guide_attributes = JSON.parse(
      JSON.stringify(this.props.Guide.attributes)
    );
    if (!guide_attributes.countries.includes(this.state.selectedCountry))
      guide_attributes.countries.push(this.state.selectedCountry);
    for (let i = 0; i < this.state.citiesInSchedule.length; i++)
      if (!guide_attributes.cities.includes(this.state.citiesInSchedule[i]))
        guide_attributes.cities.push(this.state.citiesInSchedule[i]);

    if (guide_attributes.guide_name === "New Guide") {
      guide_attributes.guide_name = `${this.state.selectedNumber}-day ${this.state.selectedCity}, ${this.state.selectedCountry}`;
      guide_attributes.description = `${this.state.selectedNumber}-day trip to ${this.state.selectedCity}, ${this.state.selectedCountry}`;
    } else {
      guide_attributes.guide_name = `${guide_attributes.cities.join(", ")}`;
      guide_attributes.description = `Trip to ${guide_attributes.cities.join(
        ", "
      )} in ${guide_attributes.countries.join(", ")}`;
    }
    guide_attributes.language = this.state.selectedLanguage;
    const latln = this.state.LatLong.split(",");
    try {
      guide_attributes.base_location = {
        latitude: parseFloat(latln[0]),
        longitude: parseFloat(latln[1]),
      };
    } catch (e) {
      console.log("error Updating UI", e.message);
      Alert.alert("Alert", "Error Updating UI");
      this.setState({ activityIndicator: false });
      setTimeout(() => this.finalUpdate(url_m, guide_attributes), 300);
    }

    if (url !== null) guide_attributes.image = url;
    if (url_m !== null) guide_attributes.image_m = url_m;
    // guide_attributes.access = ["Featured", "All_C"];
    // guide_attributes.type = "Featured";

    this.props.Guide.attributes.modifyGuideAttributes(guide_attributes);

    //this.props.update_guide();
    setTimeout(() => this.finalUpdate(url_m, guide_attributes), 300);
  };

  finalUpdate = (url_m, guide_attributes) => {
    //this.props.update_ui("Main");
    if (url_m === null) {
      url_m = guide_attributes.image_m;
    }
    if (this.state.UpdateMainHome) {
      this.props.Guide.schedule.deleteAllEvents("Main");
      let scheds = this.props.Guide.schedule.geScheduleNames();
      for (let i = 0; i < scheds.length; i++) {
        if ("Main" === scheds[i].label) continue;
        this.props.Guide.schedule.copySchedule(scheds[i].label, "Main");
      }
      const html_itin_String = this.props.Guide.createHTMLItinerary("Main");

      let home_page = `<p style="text-align:center;"><img src="${url_m}" alt="Image" style="width:100%; max-width:700px; height:auto; border-radius:10%" ></img></p>`;
      home_page += `<p><h3 style="text-align:center;">${guide_attributes.guide_name}</h3></p></br>${html_itin_String}`;

      this.props.Guide.document = home_page;
      let updateUI = this.props.route?.params?.updateUI;
      if (updateUI !== null) updateUI();
    }
    // if (this.state.UpdateMainHome) this.props.update_ui("Main");
    // else
    //   this.props.update_ui(
    //     `${this.state.selectedNumber}-day ${this.state.selectedCity}, ${this.state.selectedCountry}`
    //   );
    this.setState({ activityIndicator: false });
    this.props.navigation.goBack();
  };

  googleTextSearch = (searchText, last, label) => {
    const _at = new GooglePlaces();
    if (last)
      setTimeout(
        () =>
          _at.searchPlaces(
            `${this.state.LatLong}`,
            10000,
            null,
            searchText,
            this.searchGooglePlaceCallbackLast,
            label
          ),
        2000
      );
    //_at.searchPlaces(`${this.state.LatLong}`, 10000, null, searchText, this.searchGooglePlaceCallbackLast, label);
    else
      _at.searchPlaces(
        `${this.state.LatLong}`,
        10000,
        null,
        searchText,
        this.searchGooglePlaceCallback,
        label
      );
  };

  searchGooglePlaceCallback = (google_places, label) => {
    try {
      //console.log("searchGooglePlaceCallback label", label);
      if (google_places == null || google_places.length == 0) {
        this.setState({
          PlacesFound: [],
          Places: "",
          activityIndicator: false,
        });
        console.log("searchGooglePlaceCallback: error", label.Attraction);
        return;
      }
      //console.log("searchGooglePlaceCallback: success", label.Attraction);
      const _at = new GooglePlaces();
      // Change this for quick/long details
      //_at.getDetails(google_places, getGoogleDetailsCallback);
      _at.getQuickDetails(google_places, this.getGoogleDetailsCallback, label);
    } catch (e) {}
  };

  searchGooglePlaceCallbackLast = (google_places, label) => {
    try {
      //console.log("searchGooglePlaceCallbackLast label", label);
      if (google_places === null || google_places.length === 0) {
        console.log("searchGooglePlaceCallbackLast: error", label.Attraction);
        this.setState({ activityIndicator: false, wizardStep: 4 });
        setTimeout(() => this.Finish(), 2000);
        return;
      }
      //console.log("searchGooglePlaceCallbackLast: success", label.Attraction);
      const _at = new GooglePlaces();
      // Change this for quick/long details
      //_at.getDetails(google_places, getGoogleDetailsCallback);
      //_at.getQuickDetails(google_places, this.getGoogleDetailsCallbackLast, label);
      setTimeout(
        () =>
          _at.getQuickDetails(
            google_places,
            this.getGoogleDetailsCallbackLast,
            label
          ),
        2000
      );
    } catch (e) {
      console.log("searchGooglePlaceCallbackLast: error", label.Attraction);
      this.setState({ activityIndicator: false, wizardStep: 4 });
      setTimeout(() => this.Finish(), 2000);
      return;
    }
  };

  getGoogleDetailsCallback = (places, label) => {
    //console.log("getGoogleDetailsCallback label", label);
    //console.log("getGoogleDetailsCallback", places);
    if (places.length < 1) {
      console.log("getGoogleDetailsCallback: error", label.Attraction);
      return;
    }
    //console.log("getGoogleDetailsCallback: success", label.Attraction);
    let places_found = this.state.PlacesFound;
    let placeFound = places[0];
    try {
      placeFound.Name = label.Attraction;
      placeFound.Duration = label.Duration;
      placeFound.City = label.City;
      placeFound.Country = this.state.selectedCountry;
      //placeFound.Info += label.Description;
      placeFound.Category = [];
      let found = false;
      for (let i = 0; i < this.state.AICategories.length; i++) {
        if (this.state.AICategories[i].category === label.Category) {
          placeFound.Category = [this.state.AICategories[i].id];
          found = true;
          break;
        }
      }
      if (!found) {
        for (let i = 0; i < this.state.AIBaseCategories.length; i++) {
          if (
            label.Category.includes(this.state.AIBaseCategories[i].category)
          ) {
            placeFound.Category = [this.state.AIBaseCategories[i].id];
            found = true;
            break;
          }
        }
      }
      if (!found) console.log(`Category not found: ${label.Category}`);
    } catch (e) {}
    //placeFound.Name = label;
    places_found.push(placeFound);
    this.setState({ PlacesFound: places_found });
  };

  getGoogleDetailsCallbackLast = (places, label) => {
    //console.log("getGoogleDetailsCallbackLast label", label);
    //console.log("getGoogleDetailsCallback", places);
    if (places.length < 1) {
      this.setState({ activityIndicator: false, wizardStep: 4 });
      setTimeout(() => this.Finish(), 500);
      console.log("getGoogleDetailsCallbackLast: error", label.Attraction);
      return;
    }
    //console.log("getGoogleDetailsCallbackLast: success", label.Attraction);
    let places_found = this.state.PlacesFound;
    let placeFound = places[0];
    try {
      placeFound.Name = label.Attraction;
      placeFound.Duration = label.Duration;
      placeFound.City = label.City;
      placeFound.Country = this.state.selectedCountry;
      //placeFound.Info += label.Description;
      placeFound.Category = [];
      let found = false;
      for (let i = 0; i < this.state.AICategories.length; i++) {
        if (this.state.AICategories[i].category === label.Category) {
          placeFound.Category = [this.state.AICategories[i].id];
          found = true;
          break;
        }
      }
      if (!found) {
        for (let i = 0; i < this.state.AIBaseCategories.length; i++) {
          if (
            label.Category.includes(this.state.AIBaseCategories[i].category)
          ) {
            placeFound.Category = [this.state.AIBaseCategories[i].id];
            found = true;
            break;
          }
        }
      }
      if (!found) console.log(`Category not found: ${label.Category}`);
    } catch (e) {}
    //placeFound.Name = label;
    places_found.push(placeFound);
    this.setState({
      PlacesFound: places_found,
      activityIndicator: false,
      wizardStep: 4,
    });
    setTimeout(() => this.Finish(), 500);
  };

  UpdateMainHomeChanged = () => {
    this.setState({ UpdateMainHome: !this.state.UpdateMainHome });
  };

  BreakfastChanged = () => {
    this.setState({ Breakfast: !this.state.Breakfast });
  };

  LunchChanged = () => {
    this.setState({ Lunch: !this.state.Lunch });
  };

  DinnerChanged = () => {
    this.setState({ Dinner: !this.state.Dinner });
  };

  formQuestion = () => {
    let base = `${this.state.selectedNumber} day${
      this.state.TripType === "standard" ? "" : ` ${this.state.TripType}`
    } ${this.state.Budget} ${this.state.Pace} vacation ${
      this.state.carStatus === "" ? "" : ` ${this.state.carStatus}`
    }${this.state.proximity === "" ? "" : ` ${this.state.proximity}`} ${
      this.state.selectedCity
    } ${this.state.selectedCountry} starting on ${this.state.dateStart.toFormat(
      "LLL dd yyyy"
    )} at ${this.state.dateStart.toFormat("HH:mm")}${
      this.state.focusOn !== "" ? `. Focus on ${this.state.focusOn}` : ""
    }${
      this.state.include !== ""
        ? `. Include ${this.state.includeOnly ? "only" : ""} ${
            this.state.include
          }`
        : ""
    }${this.state.exclude !== "" ? `. Exclude ${this.state.exclude}` : ""}.`;
    this.state.Activities === ""
      ? (base += "")
      : (base += ` Include the following activities: ${this.state.Activities}.`);
    this.state.Breakfast !== true
      ? (base += ` Do not include recommendation for breakfast.`)
      : (base += ` Include recommendation for breakfast.`);
    this.state.Lunch !== true
      ? (base += ` Do not include recommendation for lunch.`)
      : (base += ` Include recommendation for lunch.`);
    this.state.Dinner !== true
      ? (base += ` Do not include recommendation for dinner.`)
      : (base += ` Include recommendation for dinner.`);
    return base;
  };

  // formQuestion = () => {
  //   let base = `${this.state.selectedNumber}-day ${
  //     this.state.mood === "standard" ? "" : this.state.mood
  //   } vacation schedule ${this.state.carStatus} ${this.state.proximity} ${this.state.selectedCity} ${
  //     this.state.selectedCountry
  //   }, ${this.state.focusOn !== "" ? `focus on ${this.state.focusOn},` : ""} ${
  //     this.state.exclude !== "" ? `exclude ${this.state.exclude},` : ""
  //   } starting on ${this.state.dateStart.toFormat("LLL dd")}.`;
  //   return base;
  // };

  selectWhich = () => {
    let which = [
      //"the top cities in",
      "the top yyy cities in",
      //"the top small towns in",
      "the top yyy small towns in",
      "the top xxx attractions in",
      "the top xxx beaches near",
      "the top xxx castles near",
      "the top xxx scenic drives near",
    ];
    let num = parseInt(this.state.selectedNumber);

    for (let i = 0; i < which.length; i++) {
      which[i] = which[i].replace("yyy", Math.max(Math.round(num / 2), 1));
      which[i] = which[i].replace("xxx", num * 2);
    }

    this.MultiSelect(
      which,
      [],
      "uni",
      this.selectWhichCallBack,
      "Select Which"
    );
  };

  selectWhichCallBack = (which) => {
    if (which.length > 0) this.setState({ selectedCity: which[0].value });
  };

  selectFocus = () => {
    let focus = [
      "sports",
      "vegan",
      "vegetarian",
      "seafood",
      "meat",
      "local cuisine",
      "beaches",
      "culture",
      "art",
      "camping",
      "city sightseeing",
      "resorts",
      "parks",
      "hiking",
      "personal growth",
      "activities",
      "mountains",
      "volunteering",
      "museums",
      "historical",
      "scenic drives",
      "food",
      "wine",
    ];
    focus = focus.sort((a, b) => (a > b ? 1 : -1));
    this.MultiSelect(
      focus,
      focusONSelected,
      "multi",
      this.selectFocusCallBack,
      "Select Focus (max 10)"
    );
  };

  selectFocusCallBack = (focuses) => {
    if (focuses.length > 10) {
      Alert.alert("Alert", "Error, you can select up to 10 things to focus on");
      return;
    }
    let focus = "";
    for (let i = 0; i < focuses.length; i++) {
      if (focus !== "") {
        if (i === focuses.length - 1) focus += " and ";
        else focus += ", ";
      }
      focus += focuses[i].value;
    }
    this.setState({ focusOn: focus });
    this.setState({ focusONSelected: focuses });
  };

  // selectCountry = () => {
  //   let _countries = [];
  //   const countries_sorted = countries.sort();
  //   let id = 1;
  //   countries_sorted.forEach((country) =>
  //     _countries.push({
  //       label: country,
  //       name: country,
  //       value: country,
  //       id: (id++).toString(),
  //     })
  //   );
  //   this.MultiSelect(_countries, [], "uni", this.selectedCountry, "Select Country");
  // };

  // selectedCountry = (countries) => {
  //   let country = "";
  //   if (countries.length < 1) country = "";
  //   else country = countries[0].value;
  //   this.setState({ selectedCountry: country });
  // };

  // selectLanguage = () => {
  //   let _languages = [];
  //   const languages_sorted = languages.sort();
  //   let id = 1;
  //   languages_sorted.forEach((language) =>
  //     _languages.push({
  //       label: language,
  //       name: language,
  //       value: language,
  //       id: (id++).toString(),
  //     })
  //   );
  //   this.MultiSelect(_languages, [], "uni", this.selectedLanguage, "Select Language");
  // };

  // selectedLanguage = (languages) => {
  //   let language = "English";
  //   if (languages.length < 1) language = "English";
  //   else language = languages[0].value;
  //   this.setState({ selectedLanguage: language });
  // };

  MultiSelect = (Items, SelectedItems, Mode, Callback, Title) => {
    //console.log("MultiSelect");
    this.setState({
      MultiselectItems: Items,
      MultiselectSelectedItems: SelectedItems,
      MultiselectMode: Mode,
      MultiselectCallback: Callback,
      MultiselectTitle: Title,
      MultiselectSearchText: "",
      ShowMultiselect: true,
    });
  };

  selectNumber = () => {
    //console.log("selectQuestion");
    const numbers = [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12",
      "13",
      "14",
    ];
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: numbers,
      selectedItems: this.state.selectedNumber,
      callBack: this.selectedNumberCallback,
      edit_type: "category",
      title: "Number",
      selectText: "Select number",
      mode: "uni",
    });
  };

  selectedNumberCallback = (numbers) => {
    if (numbers.length > 0) this.setState({ selectedNumber: numbers[0].label });
  };

  selectType = () => {
    const values = [
      "skiing",
      "mountain",
      "guided tour",
      // "budget",
      "culinary",
      //"activities filled",
      "adventure",
      // "all-inclusive",
      "babymoone",
      "fashion",
      "beach",
      "bucket list",
      //"busy",
      "camping",
      "city break",
      "cultural",
      "cruise",
      "cycling",
      "diving and snorkeling",
      "ecotourism",
      "excursion",
      "escape",
      "family",
      "dog friendly",
      "seniors friendly",
      "girls-trip",
      "boys-trip",
      "honeymoon",
      "farmstay",
      // "fast paced",
      "fly-drive",
      "group",
      "kid friendly",
      "romantic",
      "solo",
      // "luxury",
      "pet friendly",
      "pilgrimage",
      //"relaxed",
      "religious",
      "road trip",
      "safari",
      "walking tour",
      "wellness and spa",
    ];
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.TripTypeSelected,
      callBack: this.selectTypeCallback,
      edit_type: "category",
      title: "Type",
      selectText: "Type",
      mode: "multi",
    });
  };

  selectTypeCallback = (types) => {
    if (types.length > 10) {
      this.MyAlert("Alert", "Error, you can select up to 10 trip types");
      return;
    }
    let TripType = "";
    for (let i = 0; i < types.length; i++) {
      if (TripType !== "") {
        if (i === types.length - 1) TripType += " and ";
        else TripType += ", ";
      }
      TripType += types[i].value;
    }
    this.setState({ TripTypeSelected: types });
    this.setState({ TripType: TripType });
  };

  selectProximity = () => {
    const values = ["for", "in", "near", "in or near", "include"];
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.proximity,
      callBack: this.selectProximityCallback,
      edit_type: "category",
      title: "Proximity",
      selectText: "Proximity",
      mode: "uni",
    });
  };

  selectProximityCallback = (values) => {
    if (values.length > 0) this.setState({ proximity: values[0].label });
  };

  selectTransportation = () => {
    const values = [
      "",
      "with a car",
      "without a car",
      "by train",
      "by bus",
      "by bike",
      "with a motorcycle",
    ];
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.carStatus,
      callBack: this.selectTransportationCallback,
      edit_type: "category",
      title: "Transportation",
      selectText: "Transportation",
      mode: "uni",
    });
  };

  selectTransportationCallback = (values) => {
    if (values.length > 0) this.setState({ carStatus: values[0].label });
  };

  selectBudget = () => {
    const values = [
      "",
      "very low cost",
      "low cost",
      "medium cost",
      "medium high cost",
      "expensive",
      "luxurious",
      "very luxurious",
    ];
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.Budget,
      callBack: this.selectBudgetCallback,
      edit_type: "category",
      title: "Budget",
      selectText: "Budget",
      mode: "uni",
    });
  };

  selectBudgetCallback = (values) => {
    if (values.length > 0) this.setState({ Budget: values[0].label });
  };

  selectPace = () => {
    const values = ["", "slow paced", "relaxed", "fast moving", "busy"];
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.carStatus,
      callBack: this.selectPaceCallback,
      edit_type: "category",
      title: "Pace",
      selectText: "Pace",
      mode: "uni",
    });
  };

  selectPaceCallback = (values) => {
    if (values.length > 0) this.setState({ Pace: values[0].label });
  };

  selectFocusOn = () => {
    const focus = [
      "sports",
      "vegan",
      "vegetarian",
      "seafood",
      "meat",
      "local cuisine",
      "beaches",
      "culture",
      "art",
      "camping",
      "city sightseeing",
      "resorts",
      "national parks",
      "parks",
      "hiking",
      "personal growth",
      "activities",
      "mountains",
      "volunteering",
      "museums",
      "historical",
      "scenic drives",
      "food",
      "wine",
    ];
    const values = focus.sort((a, b) => (a > b ? 1 : -1));
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.focusONSelected,
      callBack: this.selectFocusOnCallback,
      edit_type: "category",
      title: "Transportation",
      selectText: "Focus (10 max)",
      mode: "multi",
    });
  };

  selectFocusOnCallback = (focuses) => {
    if (focuses.length > 10) {
      Alert.alert("Alert", "Error, you can select up to 10 things to focus on");
      return;
    }
    let focus = "";
    for (let i = 0; i < focuses.length; i++) {
      if (focus !== "") {
        if (i === focuses.length - 1) focus += " and ";
        else focus += ", ";
      }
      focus += focuses[i].value;
    }
    this.setState({ focusOn: focus });
    this.setState({ focusONSelected: focuses });
  };

  selectActivities = () => {
    const activities = [
      "visiting charming towns",
      "sightseeing",
      "sporting events",
      "vineyards",
      "excursions",
      "day trips",
      "aquarium",
      "museum",
      "skiing",
      "snowboarding",
      "snowshoeing",
      "ice skating",
      "sledding",
      "snowmobiling",
      "ice fishing",
      "dog sledding",
      "snow tubing",
      "kayaking",
      "canoeing",
      "snorkeling",
      "scuba diving",
      "fishing",
      "stand-up paddle boarding",
      "surfing",
      "boat cruise",
      "pool",
      "tubing",
      "cliff jumping",
      "parasailing",
      "jet skis",
      "water park",
      "whale watching",
      "white water rafting",
      "underwater scooter",
      "cage diving",
      "polar plunge",
      "bamboo rafting",
      "sailing",
      "windsurfing",
      "wakeboarding",
      "hiking",
      "rock climbing",
      "picnic camping",
      "safari",
      "kite flying",
      "bird watching",
      "mini golf",
      "biking",
      "scooters",
      "walks",
      "photoshoot",
      "park",
      "geocaching",
      "scenic drive",
      "sunrise",
      "sunset",
      "go-karts",
      "zoo",
      "sanctuary",
      "gardens",
      "theme park",
      "ziplining",
      "bungee jumping",
      "sky diving",
      "mountain climbing",
      "cave exploration",
      "hot air ballooning",
      "hang gliding",
      "horse ridig",
      "stargazing",
      "hot springs",
      "thermal baths",
      "drive an ATV",
      "suspension bridge",
      "visit an active volcano",
      "casino",
      "haunted houses",
      "pub crawl",
      "skating rink",
      "spa",
      "cinema",
      "comedy show",
      "shopping",
      "pottery",
      "paint class",
      "hop on hop off bus",
      "segway tour",
      "cooking class",
      "food tour",
      "city walking tour",
      "brewery",
      "wine tasting",
      "karaoke",
    ];
    const values = activities.sort((a, b) => (a > b ? 1 : -1));
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.ActivitiesSelected,
      callBack: this.selectActivitiesCallback,
      edit_type: "category",
      title: "Activities",
      selectText: "Activities (10 max)",
      mode: "multi",
    });
  };

  selectActivitiesCallback = (Activities) => {
    if (Activities.length > 10) {
      Alert.alert("Alert", "Error, you can select up to 10 activities");
      return;
    }
    let activities = "";
    for (let i = 0; i < Activities.length; i++) {
      if (activities !== "") {
        if (i === Activities.length - 1) activities += " and ";
        else activities += ", ";
      }
      activities += Activities[i].value;
    }
    this.setState({ Activities: activities });
    this.setState({ ActivitiesSelected: Activities });
  };

  selectCountry = () => {
    let _countries = [];
    const values = countries.sort();
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.selectedCountry,
      callBack: this.selectCountryCallback,
      edit_type: "category",
      title: "Country",
      selectText: "Select Country",
      mode: "uni",
    });
  };

  selectCountryCallback = (values) => {
    if (values.length > 0) this.setState({ selectedCountry: values[0].label });
  };

  selectLanguage = () => {
    const values = languages.sort();
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.selectedLanguage,
      callBack: this.selectLanguageCallback,
      edit_type: "category",
      title: "Language",
      selectText: "Select Language",
      mode: "uni",
    });
  };

  selectLanguageCallback = (values) => {
    if (values.length > 0) this.setState({ selectedLanguage: values[0].label });
  };

  onChangeStartXX = (event, selectedDate) => {
    console.log("onChangeStart", selectedDate);
    if (typeof selectedDate == "undefined") {
      //console.log("cancel");
      this.setState({ ...this.state, showStart: false });
      return;
    }
    //const currentDate = selectedDate || dateStart;
    var date = Common.LuxonDateTimeFromJSDate(selectedDate);
    console.log("onChangeStart", date);
    this.setState({ ...this.state, showStart: false, dateStart: date });
  };

  showDatepickerStart = () => {
    this.showModeStart("date");
    this.setState({ ...this.state, showStart: true });
  };

  showModeStart = (currentMode) => {
    this.setState({ ...this.state, showStart: true, modeStart: currentMode });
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

  render() {
    // console.log("render showStart", this.state.showStart);
    // console.log("render", this.state.dateStart);
    // console.log("render", Common.LuxonDateTimeToString(this.state.dateStart));
    // console.log("render", Common.JSDateFromLuxonDateTime(this.state.dateStart));

    // let questions = this.items;
    // try {
    //   questions = JSON.parse(this.props.AppSettings.questions);
    // } catch (e) {
    //   questions = [];
    //   console.log("error parsing JSON this.props.questions", e);
    // }
    // questions = questions.sort((a, b) => (a.label.toUpperCase() > b.label.toUpperCase() ? 1 : -1));
    // let destination = this.state.selectedCity;
    // let country = `, ${this.state.selectedCountry}`;
    // if (this.state.place !== null) {
    //   destination = `${this.state.place.Name}, ${this.state.selectedCity}`;
    // }
    // if (this.state.location !== null) {
    //   destination = `${this.state.location.Lat.toFixed(6)},${this.state.location.Longi.toFixed(6)}`;
    //   country = "";
    // }
    // let _questions = [];
    // for (let i = 0; i < questions.length; i++) {
    //   if (this.state.place === null && questions[i].params === "Place") continue;
    //   questions[i].label = questions[i].label
    //     .replace("Florence", destination)
    //     .replace(", Italy", country)
    //     .replace("Italy", country)
    //     .replace("10", this.state.selectedNumber);
    //   if (
    //     this.state.SearchText !== "" &&
    //     !questions[i].label.toUpperCase().includes(this.state.SearchText.toUpperCase())
    //   )
    //     continue;
    //   _questions.push(questions[i]);
    // }
    // if (_questions.findIndex((x) => x.label === "Choose a question") === -1)
    //   _questions.splice(0, 0, {
    //     label: "Choose a question",
    //     params: "None",
    //   });

    let startDateTime = "";
    if (this.state.dateStart != "") {
      startDateTime = this.state.dateStart.toFormat("LLL dd yyyy HH:mm");
      // startDateTime = `${Common.formatDateLuxon(this.state.dateStart)}`;
    }
    let newGuide = this.props.route?.params?.newGuide;
    let clearGuide = this.props.route?.params?.clearGuide;
    let question = `Detailed schedule for a ${this.formQuestion()}`;
    //console.log("this.state.wizardStep", this.state.wizardStep);
    return (
      <Screen
        edges={["bottom"]}
        padded={false}
        backgroundColor={SEMANTIC_COLORS.bg}
      >
        <View style={{ flex: 1, paddingHorizontal: SPACING.lg, backgroundColor: SEMANTIC_COLORS.bg }}>
          {this.state.wizardStep === 1 || this.state.wizardStep === 2 ? (
            <ScrollView>
              <View>
                <View>
                  <Text>
                    Use AI for trip planning. Remember to save the guide to the
                    cloud.
                  </Text>
                </View>
                <View>
                  <Text>Start by either creating a </Text>
                </View>
                <View flexDirection="row" alignItems="center">
                  <View minWidth={150}>
                    <A_Button method={newGuide} text="New guide"></A_Button>
                  </View>

                  <View>
                    <Text>Must be logged in</Text>
                  </View>
                </View>
                <View>
                  <Text>OR clearing the existing guide</Text>
                </View>
                <View flexDirection="row" alignItems="center">
                  <View minWidth={150}>
                    <A_Button method={clearGuide} text="Clear guide"></A_Button>
                  </View>

                  <View>
                    <Text>Login not required</Text>
                  </View>
                </View>
                <View marginTop={10}>
                  <CheckItem
                    text="Update main schedule and Home"
                    type="check"
                    value={this.state.UpdateMainHome}
                    onPress={() => this.UpdateMainHomeChanged()}
                  />
                </View>

                <View>
                  <View flexDirection="row" alignItems="center">
                    <A_ButtonWithIcon
                      //text="Choose a new one"
                      method={this.callDateTimeSelectionStart}
                      icon={
                        <Ionicons
                          name="calendar-sharp"
                          size={30}
                          color={COLORS.WHITE}
                        />
                      }
                      width={150}
                    ></A_ButtonWithIcon>
                    <Text style={GlobalStyles.text_info_black}>
                      {startDateTime}
                    </Text>
                  </View>
                  {/* {this.state.showStart ? (
                    <DateTimePicker
                      testID="dateTimePicker"
                      timeZoneOffsetInMinutes={0}
                      value={Common.LuxonDateTimeToString(this.state.dateStart)}
                      mode={this.state.modeStart}
                      is24Hour={true}
                      display="default"
                      onChange={this.onChangeStart}
                    />
                  ) : null} */}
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

                  {/* <View flexDirection="row" alignItems="center">
                    <View minWidth={150}>
                      <A_Button method={this.selectLanguage} text="Language"></A_Button>
                    </View>
                    <View>
                      <Text>{this.state.selectedLanguage}</Text>
                    </View>
                  </View> */}
                </View>
                <View flexDirection="row" alignItems="center">
                  <View minWidth={150}>
                    <A_Button method={this.selectNumber} text="Days"></A_Button>
                  </View>
                  <View>
                    <Text>{this.state.selectedNumber}</Text>
                  </View>
                </View>
                <View>
                  <InputField
                    title="Location"
                    value={this.state.selectedCity}
                    handleChange={this.handleChangeCity}
                    placeholder="Enter city, place, or region"
                  ></InputField>
                </View>
                <View flexDirection="row" alignItems="center">
                  <View minWidth={150}>
                    <A_Button
                      method={this.selectCountry}
                      text="Country"
                    ></A_Button>
                  </View>
                  <View>
                    <Text>{this.state.selectedCountry}</Text>
                  </View>
                </View>

                <View marginTop={10}>
                  <CheckItem
                    text="Breakfast"
                    type="check"
                    value={this.state.Breakfast}
                    onPress={() => this.BreakfastChanged()}
                  />
                  <CheckItem
                    text="Lunch"
                    type="check"
                    value={this.state.Lunch}
                    onPress={() => this.LunchChanged()}
                  />
                  <CheckItem
                    text="Dinner"
                    type="check"
                    value={this.state.Dinner}
                    onPress={() => this.DinnerChanged()}
                  />
                </View>
                <View marginTop={10}>
                  <View flexDirection="row" alignItems="center">
                    <View minWidth={150}>
                      <A_Button
                        method={this.selectTransportation}
                        text="Transportation"
                      ></A_Button>
                    </View>
                    <View>
                      <Text>{this.state.carStatus}</Text>
                    </View>
                  </View>
                  <View flexDirection="row" alignItems="center">
                    <View minWidth={150}>
                      <A_Button
                        method={this.selectProximity}
                        text="Proximity"
                      ></A_Button>
                    </View>
                    <View>
                      <Text>{this.state.proximity}</Text>
                    </View>
                  </View>
                  <View flexDirection="row" alignItems="center">
                    <View minWidth={150}>
                      <A_Button method={this.selectType} text="Type"></A_Button>
                    </View>
                  </View>
                  <View>
                    <Text>
                      {this.state.TripType === "standard"
                        ? ""
                        : this.state.TripType}
                    </Text>
                  </View>
                  <View flexDirection="row" alignItems="center">
                    <View minWidth={150}>
                      <A_Button
                        method={this.selectFocusOn}
                        text="Focus on"
                      ></A_Button>
                    </View>
                  </View>
                  <View>
                    <Text>{this.state.focusOn}</Text>
                  </View>
                  <View flexDirection="row" alignItems="center">
                    <View minWidth={150}>
                      <A_Button
                        method={this.selectActivities}
                        text="Activities"
                      ></A_Button>
                    </View>
                  </View>
                  <View>
                    <Text>{this.state.Activities}</Text>
                  </View>
                  <View flexDirection="row" alignItems="center">
                    <View minWidth={150}>
                      <A_Button
                        method={this.selectBudget}
                        text="Budget"
                      ></A_Button>
                    </View>
                    <View>
                      <Text>{this.state.Budget}</Text>
                    </View>
                  </View>
                  <View flexDirection="row" alignItems="center">
                    <View minWidth={150}>
                      <A_Button method={this.selectPace} text="Pace"></A_Button>
                    </View>
                    <View>
                      <Text>{this.state.Pace}</Text>
                    </View>
                  </View>
                  <View flexDirection="row" alignItems="center">
                    <View flex={3}>
                      <InputField
                        title="Include"
                        value={this.state.include}
                        handleChange={this.handleIncludeChanged}
                        placeholder="Enter locations to include"
                      ></InputField>
                    </View>
                    <View flex={1}>
                      <CheckItem
                        text="only"
                        type="check"
                        value={this.state.includeOnly}
                        onPress={() => this.IncludeOnlyChanged()}
                      />
                    </View>
                  </View>
                  <View>
                    <InputField
                      title="Exclude"
                      value={this.state.exclude}
                      handleChange={this.handledExcludeChanged}
                      placeholder="Enter locations to exclude"
                    ></InputField>
                  </View>
                  {this.state.activityIndicator ? (
                    <View style={styles.activity}>
                      <ActivityIndicator size="large" color="#0000ff" />
                    </View>
                  ) : null}
                  <View marginTop={10}>
                    <Text>{question}</Text>
                  </View>
                  <View flexDirection="row" alignItems="center">
                    <View minWidth={100}>
                      <A_Button method={this.Cancel} text="Cancel"></A_Button>
                    </View>
                    {!this.state.activityIndicator ? (
                      <View minWidth={100}>
                        <A_Button
                          method={() => this.Next(this.state.wizardStep)}
                          text="Create"
                        ></A_Button>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>
            </ScrollView>
          ) : null}

          {this.state.wizardStep === 3 ? (
            <View>
              <View>
                <Text>{question}</Text>
              </View>
              <Text style={GlobalStyles.text_label_blue}>Schedule</Text>
              <View flex={1} style={GlobalStyles.roundedViewOutlineTaller}>
                <TextInput
                  multiline={true}
                  numberOfLines={25}
                  //placeholder="Description"
                  value={this.state.ScheduleText}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={GlobalStyles.text_info_black}
                ></TextInput>
              </View>
              <View flexDirection="row" alignItems="center">
                {!this.state.activityIndicator ? (
                  <View minWidth={100}>
                    <A_Button
                      method={() => this.Previous(this.state.wizardStep)}
                      text="Previous"
                    ></A_Button>
                  </View>
                ) : null}
                <View minWidth={100}>
                  <A_Button method={this.Cancel} text="Cancel"></A_Button>
                </View>
                {!this.state.activityIndicator ? (
                  <View minWidth={100}>
                    <A_Button
                      method={() => this.Next(this.state.wizardStep)}
                      text="Next"
                    ></A_Button>
                  </View>
                ) : null}
              </View>
              {this.state.activityIndicator ? (
                <View style={styles.activity}>
                  <ActivityIndicator size="large" color="#0000ff" />
                </View>
              ) : null}
            </View>
          ) : null}
          {this.state.wizardStep === 4 ? (
            <View>
              <View>
                <Text>{question}</Text>
              </View>
              <Text style={GlobalStyles.text_label_blue}>Places</Text>
              <View flex={1} style={GlobalStyles.roundedViewOutlineTaller}>
                <TextInput
                  multiline={true}
                  numberOfLines={15}
                  //placeholder="Description"
                  value={this.state.PlacesArray.join(",")}
                  placeholdeTextColor="rgba(255,2555,255,0.7)"
                  style={GlobalStyles.text_info_black}
                ></TextInput>
              </View>
              <View flexDirection="row" alignItems="center">
                {!this.state.activityIndicator ? (
                  <View minWidth={100}>
                    <A_Button
                      method={() => this.Previous(this.state.wizardStep)}
                      text="Previous"
                    ></A_Button>
                  </View>
                ) : null}
                <View minWidth={100}>
                  <A_Button method={this.Cancel} text="Cancel"></A_Button>
                </View>
                {!this.state.activityIndicator ? (
                  <View minWidth={100}>
                    <A_Button
                      method={() => this.Next(this.state.wizardStep)}
                      text="Next"
                    ></A_Button>
                  </View>
                ) : null}
              </View>
              {this.state.activityIndicator ? (
                <View style={styles.activity}>
                  <ActivityIndicator size="large" color="#0000ff" />
                </View>
              ) : null}
            </View>
          ) : null}
          {this.state.PromptModalShow == true ? (
            <Prompt
              title={
                this.state.promptMode === "Location"
                  ? "Enter Location"
                  : "Enter Country"
              }
              submitButtonText={"Submit"}
              cancelButtonText={"Cancel"}
              primaryColor={"red"}
              defaultValue={
                this.state.promptMode === "Location"
                  ? this.state.selectedCity
                  : this.state.selectedCountry
              }
              inputPlaceholder=""
              placeholder={
                this.state.promptMode === "Location" ? "Location" : "Country"
              }
              isVisible={this.state.visiblePrompt}
              onChangeText={(text) => {
                this.paramChanged(text);
              }}
              onCancel={() => {
                this.setState({
                  promptValue: "",
                  visiblePrompt: false,
                });
              }}
              onSubmit={() => this.modifyQuestions()}
            />
          ) : null}
        </View>
      </Screen>
    );
  }
}

const styles = StyleSheet.create({
  Container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  paragraph: {
    margin: 24,
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
    GuideSettings: state.theGuideReducer.GuideSettings,
    guideAttributes: state.theGuideReducer.guideAttributes,
    AppSettings: state.theGuideReducer.AppSettings,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
    onSetGuideSettings: (value) => dispatch(setGuideSettings(value)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(TripAI);
