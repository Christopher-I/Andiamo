import { Component } from "react";
import {
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { connect } from "react-redux";
import {
  setUserInfo,
  setGuideSettings,
  setOpenTripMapPlacesBB,
  addToOpenTripMapPlacesBB,
} from "../Store/Actions/Actions";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import Place from "../Models/Place";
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
import { countries } from "../Data/Countries";
import WikiMedia from "../Models/Wikimedia";
import { SafeAreaView } from "react-native-safe-area-context";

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

class AiSearch extends Component {
  constructor(props) {
    super(props);
    let city = "Florence";
    let country = "Italy";
    let attributes = this.props.Guide.attributes;
    if (attributes.cities.length > 0) {
      city = attributes.cities[0];
    }
    if (attributes.countries.length > 0) {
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
    //console.log("this.props.location", this.props.location);
    //console.log("location", location);
    let curDate = DateTime.now().toISO({ zone: "utc" });
    curDate = DateTime.fromISO(curDate, { zone: "utc" });
    curDate = curDate.set({ hour: 9 });
    curDate = curDate.set({ minute: 0 });
    this.state = {
      wizardStep: 0,
      selectedQuestion: "",
      selectedNumber: "3",
      selectedCity: city,
      selectedCountry: country,
      place: place,
      location: location,
      LatLong: "0,0",
      mood: "standard",
      radius: "50Km",
      proximity: "in",
      Schedule: "",
      ScheduleText: "",
      Places: "",
      PlacesArray: [],
      PlacesFound: [],
      answer: "",
      SearchText: "",
      dateStart: curDate,
      visiblePrompt: false,
      param_mode: true,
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
    };
  }
  componentDidMount() {
    let _AICategories = [];
    let _AIBaseCategories = [];
    const { navigation, route } = this.props;
    const _AddLink = route?.params._AddLink;
    const _this = route?.params._this;
    navigation.setOptions({
      title: "AI Search",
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

  // modifyCity = () => {
  //   this.setState({
  //     PromptModalShow: true,
  //     PromptModalTitle: "City",
  //     PromptModalMessage: "Enter city Name",
  //     PromptModalButtons: [
  //       { Title: "OK", Method: this.ModifyCityCallback },
  //       { Title: "CANCEL", Method: null },
  //     ],
  //     PromptModalInputs: [{ name: "City Name", value: this.state.selectedCity }],
  //   });
  // };

  // ModifyCityCallback = (inputs) => {
  //   if (inputs === null) return;
  //   let city = inputs[0].value;
  //   this.setState({ selectedCity: city });
  // };

  // modifyCountry = () => {
  //   this.setState({
  //     PromptModalShow: true,
  //     PromptModalTitle: "Country",
  //     PromptModalMessage: "Enter Country Name",
  //     PromptModalButtons: [
  //       { Title: "OK", Method: this.ModifyCountryCallback },
  //       { Title: "CANCEL", Method: null },
  //     ],
  //     PromptModalInputs: [{ name: "Country Name", value: this.state.selectedCountry }],
  //   });
  // };

  // ModifyCountryCallback = (inputs) => {
  //   if (inputs === null) return;
  //   let country = inputs[0].value;
  //   this.setState({ selectedCountry: country });
  // };

  numberChanged = (e) => {
    this.setState({ selectedNumber: e.target.value });
  };

  moodChanged = (e) => {
    this.setState({ mood: e.target.value });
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
    quest =
      `schedule for ` +
      quest +
      //` Respond in json format with attributes: 'Attraction', 'Category' and 'Description' for each entry`;
      ` Only provide a RFC8259 compliant JSON response following this format without deviation.
      [{
        'Attraction': 'the name of the attraction',
        'City': 'the city in which the attraction is located',
        'Category': 'the category of the attraction',
        'Description': 'a description of the attraction'
        'Duration': 'the amount of time to visit the attraction, in minutes',
      }]`;
    console.log("Question", quest);
    //Alert.alert(`Question: ${quest}`);
    //quest = encodeURIComponent(quest);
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
          console.log("Error in AI answer", response);
          Alert.alert("Error in AI answer");
          _this.setState({ activityIndicator: false });
          return;
        }
        if (answer.startsWith("\n")) answer = answer.replace("\n", "");
        if (answer.startsWith("\n")) answer = answer.replace("\n", "");
        if (response.choices !== null) {
          const resp = _this.formatResponse(answer);
          if (resp.sched_json === null) {
            this.setState({ activityIndicator: false });
            this.props.onHide();
          }
          if (resp.sched_json.length === 0) {
            this.setState({ activityIndicator: false });
            this.props.onHide();
          }
          _this.findAllLatLongs(resp.sched_json);
          _this.setState({ answer: resp.sched_tex });
        }
        //console.log("QUESTION: ANSWER:", quest, "***", answer);
        if (callback !== null) callback(answer);
        //if (response.choices !== null) _this.setState({ answer: JSON.stringify(response), activityIndicator: false });
      })
      .catch(function (error) {
        console.log("Error in search", error);
        _this.setState({ activityIndicator: false });
      });
  };

  formatResponse = (response) => {
    //console.log("formatResponse", response);
    try {
      let sched = JSON.parse(response);
      let sched_tex = "";
      let itinArray = null;
      if (Array.isArray(sched)) itinArray = sched;
      else {
        const keys = Object.keys(sched);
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
      for (let i = 0; i < itinArray.length; i++) {
        sched_tex += `${itinArray[i].Attraction}\n`;
        sched_tex += `${itinArray[i].Category}\n`;
        sched_tex += `${itinArray[i].Duration}\n`;
        sched_tex += `${itinArray[i].Description}\n\n`;
      }
      return { sched_tex: sched_tex, sched_json: itinArray };
    } catch (e) {
      Alert.alert("Error retrieving or parsing search results", response);
      return "";
    }
  };

  findAllLatLongs = (places) => {
    const _at = new GooglePlaces();
    for (let i = 0; i < places.length; i++) {
      this.googleTextSearch(
        `${places[i].Attraction}, near ${this.state.selectedCity} ${this.state.selectedCountry}`,
        i === places.length - 1,
        places[i]
      );
    }
  };

  items = [
    {
      label: "Top 10 attractions to visit in Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 viewpoints to visit in Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 restaurants in Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 attractions to visit outside of Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 day trips from Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 cities to visit near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 towns to visit near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 beaches near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 neighborhoods to stay in Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 cities to visit in Italy.",
      params: "Country",
    },
    {
      label: "Top 10 towns to visit in Italy.",
      params: "City",
    },
    {
      label: "Top 10 attractions to visit in Italy.",
      params: "City",
    },
    {
      label: "Top 10 scenic drives near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 outdoor experiences near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 museums in Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 parks in Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 historical sites near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 parks near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 churches near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 squares near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 hiking trails near Florence Italy.",
      params: "City",
    },
    {
      label: "Top 10 castles near Florence Italy.",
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

  onChangeStart = (event) => {
    const dateStart = Common.LuxonDateFromJSDate(event);
    this.setState({ ...this.state, dateStart: dateStart });
  };

  Next = (number) => {
    // if (number === 2) {
    //   this.setState({ ...this.state, wizardStep: (number += 1) });
    //   return;
    // }
    if (number === 1) {
      this.setState({ activityIndicator: true });
      // this.askQuestion(
      //   `latitude and longitude for ${this.state.selectedCity}, ${this.state.selectedCountry} in json format`,
      //   this.LatLongReceived
      // );

      const _at = new GooglePlaces();
      _at.searchPlaces(
        `${this.state.LatLong}`,
        50000,
        null,
        `${this.state.selectedCity}, ${this.state.selectedCountry}`,
        this.searchGooglePlaceLatLong
      );

      return;
    }
    if (number === 2) {
      this.setState({ activityIndicator: true });
      let type = this.state.mood === "standard" ? "" : this.state.mood;
      this.askQuestion(
        `${this.state.selectedNumber}-day ${type} schedule for ${
          this.state.selectedCity
        }, ${
          this.state.selectedCountry
        } starting on ${this.state.dateStart.toFormat(
          "LLL dd"
        )} in json format, with attributes: 'Date', 'Time', 'Attraction' and 'Description' for each entry`,
        this.scheduleReceived
      );
      // this.askQuestion(
      //   `detailed 48 hour ${type} Itinerary for ${this.state.selectedCity}, ${this.state.selectedCountry}. Your response should in json format, with 3 parameters: 'Hour', 'Place' and 'Description'`,
      //   this.scheduleReceived
      // );
      return;
    }
    if (number === 3) {
      this.setState({ activityIndicator: true });

      let places = [];
      try {
        this.setState({ PlacesFound: [] });
        let sched = JSON.parse(this.state.Schedule);
        let itinArray = null;
        if (Array.isArray(sched)) itinArray = sched;
        else {
          // const keys = Object.keys(sched);
          // const itKey = keys[0];
          // itinArray = sched[itKey];
          // if (!Array.isArray(itinArray)) itinArray = Object.entries(itinArray);
          const keys = Object.keys(sched);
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
          places_to_find.push(itinArray[i].Attraction);
        }
        for (let i = 0; i < places_to_find.length; i++) {
          // if (["Lunch", "Dinner", "Breakfast"].includes(sched[itKey][i].Attraction)) {
          //   if (i === sched[itKey].length - 1) {
          //     this.setState({ wizardStep: 4, PlacesArray: places, activityIndicator: false }); //this.props.onHide();
          //     continue;
          //   }
          // }
          // if (places.includes(sched[itKey][i].Attraction)) {
          //   if (i === sched[itKey].length - 1) {
          //     this.setState({ wizardStep: 4, PlacesArray: places, activityIndicator: false }); //this.props.onHide();
          //     continue;
          //   }
          // }
          places.push(places_to_find[i]);
          this.googleTextSearch(
            `${places_to_find[i]}, near ${this.state.selectedCity} ${this.state.selectedCountry}`,
            i === places_to_find.length - 1,
            places_to_find[i]
          );
        }
        this.setState({ PlacesArray: places_to_find });
      } catch (e) {
        Alert.alert("Error parsing schedule", this.state.Schedule);
      }
      return;
    }
    // if (number === 4) {
    //   for(let i = 0; i < this.state.PlacesFound; i++){
    //     let place = this.state.PlacesFound[0];
    //     place.Category = [];
    //     this.props.Guide.places.addPlace(place);
    //   }
    //   return;
    // }
    this.setState({ ...this.state, wizardStep: (this.state.wizardStep += 1) });
  };

  searchGooglePlaceLatLong = (google_places, label) => {
    if (google_places === null || google_places.length === 0) {
      Alert.alert("Error retrieving latitude, longitude");
      this.setState({ activityIndicator: false });
      return;
    }
    const _at = new GooglePlaces();
    _at.getQuickDetails(
      google_places,
      this.searchGooglePlaceLatLongFinal,
      null,
      this.props.OpenTripMapPlacesList
    );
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
    let scheduleName = `${this.state.selectedNumber}-day ${this.state.selectedCity}`;
    try {
      //let places = this.state.PlacesFound;
      let sched = JSON.parse(this.state.Schedule);
      let itinArray = null;
      if (Array.isArray(sched)) itinArray = sched;
      else {
        // const keys = Object.keys(sched);
        // const itKey = keys[0];
        // itinArray = sched[itKey];
        // if (!Array.isArray(itinArray)) itinArray = Object.entries(itinArray);
        const keys = Object.keys(sched);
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
      let dayNum = 0;
      let DateLabel = "XXXXX";
      if (itinArray.length > 0) {
        if (
          typeof itinArray[0].Time === "undefined" ||
          typeof itinArray[0].Attraction === "undefined" ||
          typeof itinArray[0].Description === "undefined"
        ) {
          Alert.alert(
            "Data is not in expected format go back and try again",
            itinArray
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
        if (existing_place !== null) event.Places = existing_place.ID;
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

        let time = itinArray[i].Time;
        let timeParts = time.split(":");
        let hour = parseInt(timeParts[0]);
        if (timeParts[1].includes("pm") && hour < 12) hour += 12;
        hour = hour + (dayNum - 1) * 24;
        event.Start = this.state.dateStart;
        event.Start = event.Start.set({ hour: hour });
        let eventDuration = 1;
        if (i < itinArray.length - 1) {
          let time = itinArray[i + 1].Time;
          let timeParts2 = time.split(":");
          let hour2 = parseInt(timeParts2[0]);
          if (timeParts[1].includes("pm") && hour2 < 12) hour2 += 12;
          hour2 = hour2 + (dayNum - 1) * 24;
          eventDuration = hour2 - hour;
        }
        event.End = this.state.dateStart;
        event.End = event.End.set({ hour: hour + eventDuration });
        this.props.Guide.schedule.addEvent(event);
      }
    } catch (e) {
      Alert.alert(
        "Error parsing schedule. Fix json or go back and try again",
        this.state.Schedule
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
    event.Itinerary = `${this.state.selectedNumber}-day ${this.state.selectedCity}`;
    this.props.Guide.schedule.addEvent(event);
  };

  LatLongReceived = (latLong) => {
    try {
      let ll = JSON.parse(latLong);
      if (typeof ll.lat === "undefined") {
        if (typeof ll.latitude === "undefined") {
          Alert.alert("Error retrieving latitude, longitude", latLong);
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
      Alert.alert("Error retrieving latitude, longitude", latLong);
      this.setState({ activityIndicator: false });
    }
  };

  scheduleReceived = (schedule) => {
    try {
      let sched = JSON.parse(schedule);
      let sched_tex = "";
      let date_text = "";
      let itinArray = null;
      if (Array.isArray(sched)) itinArray = sched;
      else {
        const keys = Object.keys(sched);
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
      for (let i = 0; i < itinArray.length; i++) {
        if (itinArray[i].Date !== date_text) {
          date_text = itinArray[i].Date;
          sched_tex += `${itinArray[i].Date}\n`;
        }
        sched_tex += `${itinArray[i].Time}: `;
        sched_tex += `${itinArray[i].Attraction}\n`;
        sched_tex += `${itinArray[i].Description}\n\n`;
      }
      this.setState({
        Schedule: schedule,
        ScheduleText: sched_tex,
        wizardStep: 3,
        activityIndicator: false,
      });
      setTimeout(() => this.Next(3), 200);
    } catch (e) {
      Alert.alert("Error retrieving or parsing schedule", schedule);
      this.setState({ activityIndicator: false });
    }
  };

  Previous = (number) => {
    this.setState({ ...this.state, wizardStep: (this.state.wizardStep -= 1) });
  };

  Cancel = () => {
    this.props.onHide();
  };

  Finish = () => {
    this.setState({ activityIndicator: true });
    for (let i = 0; i < this.state.PlacesFound.length; i++) {
      let place = this.state.PlacesFound[i];
      let existing_place = this.FindSearchResult(
        this.state.PlacesFound[i].Name
      );
      if (existing_place === null) {
        this.props.onAddToOpenTripMapPlacesBB([place]);
        //console.log("Finish place:", place);
        setTimeout(
          () =>
            this.searchGoogleImages(
              `${this.state.PlacesFound[i].Name} near ${this.state.selectedCity}, ${this.state.selectedCountry}`,
              place.ID,
              i === this.state.PlacesFound.length - 1
            ),
          200
        );
      } else {
        if (i === this.state.PlacesFound.length - 1)
          setTimeout(() => {
            this.updateUI();
          }, 3000);
      }
    }
  };

  FindSearchResult = (name, id) => {
    let index = -1;
    if (name != null)
      index = this.props.OpenTripMapPlacesList.findIndex(
        (x) => x.Name === name
      );
    else index = this.props.OpenTripMapPlacesList.findIndex((x) => x.ID === id);
    if (index === -1) return null;
    return this.props.OpenTripMapPlacesList[index];
  };

  searchGoogleImages = (searchString, place_id, last) => {
    console.log("searchGoogleImages:", searchString, place_id, last);
    if (last)
      setTimeout(
        () =>
          WikiMedia.searchImages(
            searchString,
            this.processGoogleImagesLast,
            place_id
          ),
        2000
      );
    else
      setTimeout(
        () =>
          WikiMedia.searchImages(
            searchString,
            this.processGoogleImages,
            place_id
          ),
        500
      );
  };

  processGoogleImages = (imageList, place_id) => {
    if (imageList.length === 0) {
      console.log("processGoogleImages: error, imageList is empty");
      return;
    }
    console.log("processGoogleImages: place_id:", place_id);
    //let place = this.props.Guide.places.getPlace(place_id);
    let place = this.FindSearchResult(null, place_id);
    if (place === null) {
      console.log("processGoogleImages: place not found");
      return;
    }
    console.log("processGoogleImages: photo:", imageList[0].url_m);
    place.Photo = imageList[0].url;
    place.Photo_m = imageList[0].url_m;
    try {
      place.Info =
        Place.createImageHTML(place.Photo_m, null, "medium") + place.Info;
    } catch (e) {}
  };

  processGoogleImagesLast = (imageList, place_id) => {
    if (imageList.length === 0) {
      console.log("processGoogleImagesLast: error, imageList is empty");
      setTimeout(() => {
        this.updateUI();
      }, 1000);
      return;
    }
    console.log("processGoogleImagesLast: place_id:", place_id);
    //let place = this.props.Guide.places.getPlace(place_id);
    let place = this.FindSearchResult(null, place_id);
    if (place === null) {
      console.log("processGoogleImages: place not found");
      return;
    }
    console.log("processGoogleImages: photo:", imageList[0].url_m);
    place.Photo = imageList[0].url;
    place.Photo_m = imageList[0].url_m;
    try {
      place.Info =
        Place.createImageHTML(place.Photo_m, null, "medium") + place.Info;
    } catch (e) {}

    //this.parseSched();
    setTimeout(() => {
      this.updateUI();
    }, 1000);
  };

  updateUI = () => {
    //let scheduleName = `${this.state.selectedNumber}-day ${this.state.selectedCity}`;
    //if (this.props.set_schedule_name !== null) this.props.set_schedule_name(scheduleName);
    //this.props.add_search_results(this.state.PlacesFound);
    //this.props.update_ui();
    const callback = this.props.route?.params.callback;
    if (callback !== null) callback();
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
    if (google_places == null || google_places.length == 0) {
      this.setState({ PlacesFound: [], Places: "", activityIndicator: false });
      console.log("searchGooglePlaceCallback: error", label.Attraction);
      return;
    }
    console.log("searchGooglePlaceCallback: success", label.Attraction);
    const _at = new GooglePlaces();
    // Change this for quick/long details
    //_at.getDetails(google_places, getGoogleDetailsCallback);
    _at.getQuickDetails(
      google_places,
      this.getGoogleDetailsCallback,
      label,
      this.props.OpenTripMapPlacesList
    );
  };

  searchGooglePlaceCallbackLast = (google_places, label) => {
    if (google_places === null || google_places.length === 0) {
      console.log("searchGooglePlaceCallbackLast: error", label.Attraction);
      setTimeout(() => this.Finish(), 2000);
      return;
    }
    console.log("searchGooglePlaceCallbackLast: success", label.Attraction);
    const _at = new GooglePlaces();
    // Change this for quick/long details
    //_at.getDetails(google_places, getGoogleDetailsCallback);
    setTimeout(
      () =>
        _at.getQuickDetails(
          google_places,
          this.getGoogleDetailsCallbackLast,
          label,
          this.props.OpenTripMapPlacesList
        ),
      2000
    );
  };

  getGoogleDetailsCallback = (places, label) => {
    //console.log("getGoogleDetailsCallback", places);
    if (places.length < 1) {
      console.log("getGoogleDetailsCallback: error", label.Attraction);
      return;
    }
    console.log("getGoogleDetailsCallback: success", label.Attraction);
    let places_found = this.state.PlacesFound;
    let placeFound = places[0];
    try {
      placeFound.Info += label.Description;
      placeFound.City = label.City;
      placeFound.Country = this.state.selectedCountry;
      placeFound.Category = ["53"];
      placeFound.Group = ["20"];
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
      placeFound.Duration = label.Duration;
    } catch (e) {}
    places_found.push(placeFound);
    this.setState({ PlacesFound: places_found });
  };

  getGoogleDetailsCallbackLast = (places, label) => {
    //console.log("getGoogleDetailsCallback", places);
    if (places.length < 1) {
      setTimeout(() => this.Finish(), 100);
      console.log("getGoogleDetailsCallbackLast: error", label.Attraction);
      return;
    }
    console.log("getGoogleDetailsCallbackLast: success", label.Attraction);
    let places_found = this.state.PlacesFound;
    let placeFound = places[0];
    try {
      placeFound.Info += label.Description;
      placeFound.City = label.City;
      placeFound.Country = this.state.selectedCountry;
      placeFound.Category = ["53"];
      placeFound.Group = ["20"];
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
      placeFound.Duration = label.Duration;
    } catch (e) {}
    places_found.push(placeFound);
    this.setState({ PlacesFound: places_found, wizardStep: 4 });
    setTimeout(() => this.Finish(), 100);
  };

  selectNumber = () => {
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
      "15",
      "20",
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
    if (numbers.length > 0) {
      this.setState({ selectedNumber: numbers[0].label });
      // const selectedQuestion = this.state.selectedQuestion.replace(this.state.selectedNumber, numbers[0].label);
      // this.setState({ visiblePrompt: false, selectedQuestion: selectedQuestion });
    }
  };

  selectProximity = () => {
    const values = [
      "in",
      "near",
      "in or near",
      "outside of",
      "within 1 hour from",
      "within 2 hours from",
      "within 3 hours from",
    ];
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: values,
      selectedItems: this.state.proximity,
      callBack: this.selectProximityCallback,
      edit_type: "category",
      title: "Proximity",
      selectText: "Select Proximity",
      mode: "uni",
    });
  };

  selectProximityCallback = (values) => {
    if (values.length > 0) this.setState({ proximity: values[0].label });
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

  handleChangeCity = (text) => {
    this.setState({ selectedCity: text });
    //this.updateQuestion(text, this.state.selectedCountry, this.state.selectedNumber, null);
  };

  selectQuestion = () => {
    //console.log("selectQuestion");
    const list = this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.customizeQuestions(),
      selectedItems: this.state.selectedQuestion,
      callBack: this.selectedQuestionCallback,
      edit_type: "category",
      title: "Question",
      selectText: "Select question",
      mode: "uni",
    });
  };

  selectedQuestionCallback = (questions) => {
    // this.updateQuestion(
    //   this.state.selectedNumber,
    //   this.state.selectedCountry,
    //   this.state.selectedNumber,
    //   questions[0].label
    // );
    if (questions.length > 0) {
      this.setState({
        selectedQuestion: questions[0].label,
        activityIndicator: true,
      });
      this.askQuestion(questions[0].label, null);
    }
  };

  customizeQuestions = () => {
    //console.log("customizeQuestions");
    let questions = [];
    try {
      questions = JSON.parse(this.props.AppSettings.AISearch2);
    } catch (e) {
      questions = this.items;
      console.log("error parsing JSON this.props.AppSettings.AISearch2", e);
    }
    questions = questions.sort((a, b) =>
      a.label.toUpperCase() > b.label.toUpperCase() ? 1 : -1
    );
    //console.log(questions.length);
    let destination = this.state.selectedCity;
    let country = `${this.state.selectedCountry}`;
    if (this.state.place !== null) {
      destination = `${this.state.place.Name}, ${this.state.selectedCity}`;
    }
    if (this.state.location !== null) {
      destination = `${this.state.location.Lat.toFixed(
        6
      )},${this.state.location.Longi.toFixed(6)}`;
      country = "";
    }
    let _questions = [];
    for (let i = 0; i < questions.length; i++) {
      if (this.state.place === null && questions[i].params === "Place")
        continue;
      if (questions[i].label.includes("Florence"))
        questions[i].label = questions[i].label
          //.replace("Florence ", destination)
          .replace("Florence", destination)
          .replace("Italy", `${country}`)
          .replace("10", this.state.selectedNumber)
          .replace(" in ", ` ${this.state.proximity} `);
      else
        questions[i].label = questions[i].label
          //.replace("Florence ", destination)
          .replace("Florence", destination)
          .replace("Italy", `${country}`)
          .replace("10", this.state.selectedNumber);
      if (
        this.state.SearchText !== "" &&
        !questions[i].label
          .toUpperCase()
          .includes(this.state.SearchText.toUpperCase())
      )
        continue;
      _questions.push(questions[i]);
    }
    // if (_questions.findIndex((x) => x.label === "Choose a question") === -1)
    //   _questions.splice(0, 0, {
    //     label: "Choose a question",
    //     params: "None",
    //   });
    //console.log(_questions.length);
    return _questions;
    r;
  };

  render() {
    // console.log(this.props.questions, this.props.questions);
    //console.log("this.state.edit_mode", this.state.edit_mode);
    let questions = [];
    try {
      questions = JSON.parse(this.props.AppSettings.AISearch2);
    } catch (e) {
      questions = this.items;
      console.log("error parsing JSON this.props.AppSettings.AISearch2", e);
    }
    // try {
    //   questions = JSON.parse(this.props.questions);
    // } catch (e) {
    //   questions = [];
    //   console.log("error parsing JSON this.props.questions", e);
    // }
    // if (this.props.user_info.uid === "E2Fqqu9FWDgTdpOzdKQOKEdo6wA3") {
    //   questions.push({
    //     label: "10-day itinerary for Florence Italy in json format with: time, place and description",
    //     params: "City",
    //   });
    //   questions.push({
    //     label: "Which cities to visit in Italy, for how many days and in which order, for a 10-day trip",
    //     params: "City",
    //   });
    // }

    questions = questions.sort((a, b) =>
      a.label.toUpperCase() > b.label.toUpperCase() ? 1 : -1
    );
    // let destination = this.state.selectedCity;
    // let country = `${this.state.selectedCountry}`;
    // if (this.state.place !== null) {
    //   destination = `${this.state.place.Name}, ${this.state.selectedCity}`;
    // }
    // if (this.state.location !== null) {
    //   destination = `${this.state.location.Lat.toFixed(6)},${this.state.location.Longi.toFixed(6)}`;
    //   country = "";
    // }
    //console.log("this.state.selectedNumber", this.state.selectedNumber);
    let _questions = [];
    for (let i = 0; i < questions.length; i++) {
      if (this.state.place === null && questions[i].params === "Place")
        continue;
      if (questions[i].label.includes("Florence"))
        questions[i].label = questions[i].label
          //.replace("Florence ", this.state.selectedCity)
          .replace("Florence", this.state.selectedCity)
          .replace("Italy", this.state.selectedCountry)
          .replace("10", this.state.selectedNumber)
          .replace(" in ", ` ${this.state.proximity} `);
      else
        questions[i].label = questions[i].label
          //.replace("Florence ", this.state.selectedCity)
          .replace("Florence", this.state.selectedCity)
          .replace("Italy", this.state.selectedCountry)
          .replace("10", this.state.selectedNumber);
      if (
        this.state.SearchText !== "" &&
        !questions[i].label
          .toUpperCase()
          .includes(this.state.SearchText.toUpperCase())
      )
        continue;
      _questions.push(questions[i]);
    }
    if (_questions.findIndex((x) => x.label === "Choose a question") === -1)
      _questions.splice(0, 0, {
        label: "Choose a question",
        params: "None",
      });
    //console.log("_questions", _questions);
    return (
      <SafeAreaView style={GlobalStyles.container} marginLeft={10} marginRight={10}>
        <ScrollView>
          {/* <View marginTop={10}>
            <CheckItem
              text="Modify parameters"
              type="check"
              value={this.state.param_mode}
              onPress={() => this.setState({ param_mode: !this.state.param_mode })}
            />
          </View> */}
          <View>
            <Text>Note: this can take 40+ seconds</Text>
          </View>
          {this.state.param_mode ? (
            <View marginTop={10} flexDirection="row" alignItems="center">
              <View minWidth={150}>
                <A_Button method={this.selectNumber} text="Number"></A_Button>
              </View>
              <View>
                <Text>{this.state.selectedNumber}</Text>
              </View>
            </View>
          ) : null}
          {this.state.param_mode ? (
            <View marginTop={10} flexDirection="row" alignItems="center">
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
          ) : null}
          {this.state.param_mode ? (
            <View>
              <InputField
                title="City, place or region"
                value={this.state.selectedCity}
                handleChange={this.handleChangeCity}
                placeholder="Enter Location"
              ></InputField>
              {/* <A_Button method={this.enterCity} text="Change Location"></A_Button>
              <View>
                <Text>{this.state.selectedCity}</Text>
              </View> */}
            </View>
          ) : null}
          {this.state.param_mode ? (
            <View marginTop={10}>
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
              {/* <InputField
                title="Country"
                value={this.state.selectedCountry}
                handleChange={this.handleChangeCountry}
                placeholder="Enter Country"
              ></InputField> */}
              {/* <A_Button method={this.enterCountry} text="Change Country"></A_Button>
              <View>
                <Text>{this.state.selectedCountry}</Text>
              </View> */}
            </View>
          ) : null}

          <View marginTop={20}>
            {/* <A_Button method={this.askQuestion} text="Get Answer" color={COLORS.DARKER_BLUE}></A_Button> */}

            <View marginTop={10}>
              <A_Button
                method={this.selectQuestion}
                text="Select Question"
              ></A_Button>
              <View>
                <Text>{`${this.state.selectedQuestion}`}</Text>
              </View>
            </View>
          </View>
          {this.state.activityIndicator == true ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : null}

          <View style={styles.Container}>
            <Text style={styles.paragraph}>{this.state.answer}</Text>
          </View>
          {this.state.visiblePrompt == true ? (
            <Prompt
              title={
                this.state.promptMode === "Location"
                  ? "Enter Location"
                  : "Enter Country"
              }
              defaultValue={
                this.state.promptMode === "Location"
                  ? this.state.selectedCity
                  : this.state.selectedCountry
              }
              inputPlaceholder=""
              placeholder={
                this.state.promptMode === "Location" ? "Location" : "Country"
              }
              submitButtonText={"Submit"}
              cancelButtonText={"Cancel"}
              primaryColor={"red"}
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
        </ScrollView>
      </SafeAreaView>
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
    textAlign: "left",
  },
});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
    GuideSettings: state.theGuideReducer.GuideSettings,
    guideAttributes: state.theGuideReducer.guideAttributes,
    AppSettings: state.theGuideReducer.AppSettings,
    OpenTripMapPlacesList: state.theGuideReducer.OpenTripMapPlacesList,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
    onSetGuideSettings: (value) => dispatch(setGuideSettings(value)),
    onSetOpenTripMapPlacesBB: (value) =>
      dispatch(setOpenTripMapPlacesBB(value)),
    onAddToOpenTripMapPlacesBB: (value) =>
      dispatch(addToOpenTripMapPlacesBB(value)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(AiSearch);
