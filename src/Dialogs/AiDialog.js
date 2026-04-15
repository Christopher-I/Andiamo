import { Component } from "react";
import {
  Platform,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { connect } from "react-redux";
import { setUserInfo, setGuideSettings } from "../Store/Actions/Actions";
import { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_Button from "../components/A_Button";
import Prompt from "react-native-prompt-crossplatform";
import InputField from "../components/InputField";
import { countries } from "../Data/Countries";
import Accordion from "../components/Accordion";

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

class AiDialog extends Component {
  constructor(props) {
    super(props);
    let city = "Florence";
    let country = "Italy";
    let attributes = this.props.guideAttributes;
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
    let sel_question_orig = "When is the best time to visit Florence";
    const sel_question = sel_question_orig.replace("Florence", city);
    //console.log("this.props.location", this.props.location);
    //console.log("city", city);
    //console.log("country", country);
    this.state = {
      selectedQuestionOrig: sel_question_orig,
      selectedQuestion: sel_question,
      selectedNumber: "3",
      selectedCity: city,
      selectedCountry: country,
      place: place,
      location: location,
      answer: "",
      SearchText: "",
      visiblePrompt: false,
      promptMode: "Location",
      tempParam: "",
      param_mode: true,
      proximity: "in",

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
      Activities: "museum",
      ActivitiesSelected: [{ value: "museum" }],
    };
  }
  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Travel Wizard",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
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

  modifyCity = () => {
    this.setState({
      PromptModalShow: true,
      PromptModalTitle: "City",
      PromptModalMessage: "Enter city Name",
      PromptModalButtons: [
        { Title: "OK", Method: this.ModifyCityCallback },
        { Title: "CANCEL", Method: null },
      ],
      PromptModalInputs: [
        { name: "City Name", value: this.state.selectedCity },
      ],
    });
  };

  ModifyCityCallback = (inputs) => {
    if (inputs === null) return;
    let city = inputs[0].value;
    this.setState({ selectedCity: city });
  };

  modifyCountry = () => {
    this.setState({
      PromptModalShow: true,
      PromptModalTitle: "Country",
      PromptModalMessage: "Enter Country Name",
      PromptModalButtons: [
        { Title: "OK", Method: this.ModifyCountryCallback },
        { Title: "CANCEL", Method: null },
      ],
      PromptModalInputs: [
        { name: "Country Name", value: this.state.selectedCountry },
      ],
    });
  };

  ModifyCountryCallback = (inputs) => {
    if (inputs === null) return;
    let country = inputs[0].value;
    this.setState({ selectedCountry: country });
  };

  numberChanged = (e) => {
    this.setState({ selectedNumber: e.target.value });
  };

  questionChanged = (e) => {
    let quest = e.target.value;
    if (quest === "Choose a question") return;
  };

  getAnswer = (quest) => {
    this.setState({
      selectedQuestion: quest,
      answer: "",
      activityIndicator: true,
    });

    //console.log("Question", quest);
    //this.MyAlert(`Question: ${quest}`);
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
        if (response.choices !== null)
          _this.setState({ answer: answer, activityIndicator: false });
        //if (response.choices !== null) _this.setState({ answer: JSON.stringify(response), activityIndicator: false });

        //console.log("AI response", JSON.stringify(response));
        //console.log("AI response", answer);
      })
      .catch(function (error) {
        //console.log("Error in AI response", error);
        _this.setState({ activityIndicator: false });
      });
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
      mode: "uni",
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

  items = [
    {
      label: "When is the best time to visit Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 Places to Visit in Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 popular foods in Italy",
      params: "Country",
    },
    {
      label: "Top 10 dishes to try in Italy",
      params: "Country",
    },
    {
      label: "Top 10 local dishes to try in Florence, Italy",
      params: "City",
    },
    {
      label: "What are the open times for Florence, Italy",
      params: "Place",
    },
    {
      label: "What is the phone number for police in Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 attractions to visit in Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 attractions to visit within 100Km from Florence, Italy",
      params: "City",
    },
    {
      label: "What are some phone numbers for taxis in Florence, Italy",
      params: "City",
    },
    {
      label: "How to dial the US from Italy",
      params: "Country2",
    },
    {
      label: "What is the current exchange rate from dollar",
      params: "Currency",
    },
    {
      label: "What is the currency in Italy",
      params: "Country",
    },
    {
      label: "Top 10 destinations near Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 day trips from Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 cities to visit near Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 must see destinations near Florence, Italy",
      params: "City",
    },
    {
      label: "What are some phone numbers for ambulance in Florence, Italy",
      params: "City",
    },
    {
      label: "What are some phone numbers for ambulance in Florence, Italy",
      params: "City",
    },
    {
      label: "What is the local language in Italy",
      params: "Country",
    },
    {
      label: "Top 10 cities to visit in Italy",
      params: "Country",
    },
    {
      label: "Top 10 scenic drives near Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 national holidays in Italy",
      params: "Country",
    },
    {
      label: "Is today a national holiday in Italy",
      params: "Country",
    },
    {
      label: "Tell me about Florence, Italy",
      params: "City",
    },
    {
      label: "Find url links for scenic drives near Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 outdoor experiences near Florence, Italy",
      params: "City",
    },
    {
      label: "Top 10 restaurants in Florence, Italy",
      params: "City",
    },
  ];

  handleSearChanged = (event) => {
    //console.log(event.target.value);
    this.setState({ SearchText: event.target.value });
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
    this.updateQuestion(
      this.state.selectedNumber,
      this.state.selectedCountry,
      this.state.selectedNumber,
      questions[0].label
    );
    if (questions.length > 0) {
      this.setState({ selectedQuestionOrig: questions[0].label });
      this.getAnswer(questions[0].label);
    }
  };

  customizeQuestions = () => {
    //console.log("customizeQuestions");
    let questions = [];
    try {
      questions = JSON.parse(this.props.AppSettings.questions2);
    } catch (e) {
      questions = this.items;
      console.log("error parsing JSON this.props.AppSettings.questions", e);
    }
    //console.log(questions);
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
  };

  questionSelected = (q) => {
    this.setState({ selectedQuestionOrig: q });
    this.getAnswer(q);
  };

  askQuestion = () => {
    this.getAnswer(this.state.selectedQuestion);
  };

  enterCity = () => {
    this.setState({ visiblePrompt: true, promptMode: "Location" });
  };

  enterCountry = () => {
    this.setState({ visiblePrompt: true, promptMode: "Country" });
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

  paramChanged = (text) => {
    this.setState({ tempParam: text });
  };

  handleChangeCity = (text) => {
    this.setState({ selectedCity: text });
    //this.updateQuestion(text, this.state.selectedCountry, this.state.selectedNumber, null);
  };

  handleChangeCountry = (text) => {
    this.setState({ selectedCountry: text });
    //this.updateQuestion(this.state.selectedCountry, text, this.state.selectedNumber, null);
  };

  modifyQuestions = () => {
    let destination = this.state.selectedCity;
    let country = `, ${this.state.selectedCountry}`;
    if (this.state.promptMode === "Location") {
      this.setState({ selectedCity: this.state.tempParam });
      destination = this.state.tempParam;
    }
    if (this.state.promptMode === "Country") {
      this.setState({ selectedCountry: this.state.tempParam });
      country = this.state.tempParam;
    } //else this.setState({ selectedCountry: this.state.tempParam });
    if (this.state.place !== null) {
      destination = `${this.state.place.Name}, ${this.state.selectedCity}`;
    }
    if (this.state.location !== null) {
      destination = `${this.state.location.Lat.toFixed(
        6
      )},${this.state.location.Longi.toFixed(6)}`;
      country = "";
    }
    const selectedQuestion = this.state.selectedQuestion
      .replace(this.state.selectedCity, destination)
      .replace(`, ${this.state.selectedCountry}`, country)
      .replace(this.state.selectedCountry, country)
      .replace(this.state.selectedNumber, this.state.selectedNumber);
    this.setState({ visiblePrompt: false, selectedQuestion: selectedQuestion });
  };

  updateQuestion = (destination, country, number, quest) => {
    if (quest === null) quest = this.state.selectedQuestionOrig;
    //console.log("updateQuestion", quest);
    const selectedQuestion = quest
      .replace("Florence", destination)
      .replace(`, Italy`, country)
      .replace("Italy", country)
      .replace("10", number)
      .replace(" in ", ` ${this.state.proximity} `);
    this.setState({ visiblePrompt: false, selectedQuestion: selectedQuestion });
  };

  render() {
    let questions = [];
    try {
      questions = JSON.parse(this.props.AppSettings.questions2);
    } catch (e) {
      questions = this.items;
      console.log("error parsing JSON this.props.AppSettings.questions", e);
    }
    //console.log(questions[0]);
    questions.push({
      label: `Top 10 ${this.state.Activities} in Florence, Italy`,
      params: "City",
    });

    //console.log(questions);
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
    // if (_questions.findIndex((x) => x.label === "Choose a question") === -1)
    //   _questions.splice(0, 0, {
    //     label: "Choose a question",
    //     params: "None",
    //   });
    return (
      <View
        style={GlobalStyles.container}
        marginLeft={10}
        marginRight={10}
        paddingBottom={Platform.OS == "ios" ? 0 : 40}
      >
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
            <Text>Note: this can take 30+ seconds</Text>
          </View>

          <Accordion title={`Options`}>
            <View style={[styles.container, { height: 300, padding: 5 }]}>
              <ScrollView nestedScrollEnabled={true}>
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
                {this.state.param_mode ? (
                  <View marginTop={10} flexDirection="row" alignItems="center">
                    <View minWidth={150}>
                      <A_Button
                        method={this.selectNumber}
                        text="Number"
                      ></A_Button>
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
              </ScrollView>
            </View>
          </Accordion>
          <View marginTop={10}>
            {/* <A_Button method={this.askQuestion} text="Get Answer" color={COLORS.DARKER_BLUE}></A_Button> */}

            {/* <View marginTop={10}>
              <A_Button method={this.selectQuestion} text="Select Question"></A_Button>
              <View>
                <Text>{`${this.state.selectedQuestion}`}</Text>
              </View>
            </View> */}
            {this.state.activityIndicator == true ? (
              <ActivityIndicator size="large" color="#0000ff" />
            ) : null}
            <Text style={styles.label}>Select a question:</Text>
            <View style={[styles.container, { height: 200, padding: 5 }]}>
              <ScrollView nestedScrollEnabled={true}>
                {_questions.map((question,j) => (
                  <TouchableOpacity
                    key={j}
                    onPress={() => {
                      //Alert.alert("Question" ,question.label);
                      this.questionSelected(question.label);
                    }}
                  >
                    <Text style={styles.paragraph}>{question.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
          <Text style={styles.label}>Answer:</Text>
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
      </View>
    );
  }
}

const styles = StyleSheet.create({
  Container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    border: 2,
    borderColor: COLORS.GRAY,
  },
  paragraph: {
    margin: 4,
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "left",
  },
  label: {
    margin: 4,
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "left",
    color: COLORS.BLUE,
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
export default connect(mapStateToProps, mapDispatchToProps)(AiDialog);
