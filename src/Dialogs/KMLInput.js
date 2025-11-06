import { Component } from "react";
import { Platform, View, Alert, Button, ActivityIndicator } from "react-native";
import { connect } from "react-redux";
import { WebView } from "react-native-webview";
import Place from "../Models/Place";
import Group from "../Models/Group";
import Appointment from "../Models/Event";
import Places from "../Models/Places";
import { DateTime } from "luxon";
//import { TextEncoder, TextDecoder, EncodingIndexes, getEncoding } from "text-decoding";
//import PropTypes from "prop-types";
import * as togeojson from "@tmcw/togeojson";
import { DOMParser } from "xmldom";
import GoogleSearch from "../Models/GoogleSearch";
import { Calendar } from "react-native-calendars";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { readString } from "react-native-csv";

import {
  showPlaceInMap,
  togglePlaceAsFavorite,
  togglePlaceAsVisited,
  getPlacesToDisplay,
  getMapToDisplay,
  deletePlace,
  setSortBy,
  setSearchText,
  toggleFavoritesFilter,
  toggleVisitedFilter,
  toggleNotVisitedFilter,
  setCurrentLocation,
  clearAllFilters,
  getChooseDatesList,
  getChoosePlacesList,
  setPlacesFilter,
  setGroupsFilter,
  setGroupsHide,
  setCategoriesFilter,
  setDatesFilter,
  getScheduleToDisplay,
  getDocumentToDisplay,
  showCallout,
  searchOpenTripMapPlacesBB,
  setOpenTripMapPlacesBB,
  setPlacesSearchMode,
  addSearchResultToGuide,
  setActivityIndicator,
  setSearchResultsFilter,
  addPlace,
  setShowHiddenPlaces,
  setShowHiddenPlace,
  setTrackLocation,
  setRecordLocationPath,
  setTrackLocationLastTime,
  setTrackLocationPath,
  setShowLocation,
  toggleMustSeeFilter,
  setSchedulesFilter,
  getScheduleNames,
  setDistanceFilter,
  setCenterPlace,
  setPlaceTypeFilter,
  setDirectionsFromLocation,
  setDirectionsToLocation,
  setDirectionsWaypointsLocation,
  modifyPlace,
  updateDocHTML,
} from "../Store/Actions/Actions";
//try kml-to-json for creating kml from json

let main_page = "";
let html_entries = [];
let showActivity = false;

class KMLInput extends Component {
  constructor(props) {
    super(props);

    this.state = {
      AllDates: [],
      HTMLEntries: [],
      Filename: "New",
      GroupID: 0,
      TimeLineJSON: {},
      selected: "",
      Year: "2025",
      InitialDate: "2025-05-17",
      InitialDateParts: { year: 2025, month: 5, day: 17 },
      activityIndicator: false,
      visited: false,
      bucketListID: 0,
    };
  }

  handleInputChanged = (e, input) => {
    const index = Inputs.findIndex((x) => (x.name = input.name));
    if (index === -1) return;
    Inputs[index].value = e.target.value;
    SetInputs(Inputs);
    //console.log(Inputs);
  };

  onKeyPress = (event) => {
    if (event.charCode === 13) {
      props.PromptModalButtons.forEach((button) => {
        if (button.Title === "OK") handleButtonClick(button);
      });
    }
  };

  //console.log("Inputs", Inputs);
  //   let file = null;
  //   const upload = async (e) => {
  //     // Convert the FileList into an array and iterate
  //     let files = Array.from(e.target.files).map((file) => {
  //       // Define a new file reader
  //       let reader = new FileReader();

  //       // Create a new promise
  //       return new Promise((resolve) => {
  //         // Resolve the promise after reading file
  //         reader.onload = () => resolve(reader.result);

  //         // Reade the file as a text
  //         //reader.readAsText(file);
  //         parseDocument(file);
  //       });
  //     });

  //     // At this point you'll have an array of results
  //     let res = await Promise.all(files);
  //   };

  // const fileChanged = async (e) => {
  //   // file = e.target.files[0];
  //   // parseDocument(file);
  //   Array.from(e.target.files).forEach((file) => {
  //     parseDocument(file);

  //     // // Define a new file reader
  //     // let reader = new FileReader();

  //     // // Function to execute after loading the file
  //     // reader.onload = () => console.log(reader.result);

  //     // // Read the file as a text
  //     // reader.readAsText(file);
  //   });
  // };

  result = {};

  fileRead = (kml_data_json_string) => {
    //console.log("kml_data_json_string", kml_data_json_string);
    try {
      // console.log("activityIndicator", true);
      const kml_data_json = JSON.parse(kml_data_json_string);
      const parser = new DOMParser();
      let filename = kml_data_json.file_name;
      let index = filename.indexOf("\\");
      while (index !== -1) {
        filename = filename.substring(index + 1, filename.length);
        index = filename.indexOf("\\");
      }
      const fileParts = filename.split(".");
      filename = fileParts[0];
      const fileType = fileParts[1];
      this.setState({ Filename: filename });

      // console.log("fileType", fileType);
      switch (fileType) {
        case "kml":
          this.setState({ ...this.state, activityIndicator: true });
          let kml = parser.parseFromString(kml_data_json.data, "text/xml");

          kml = togeojson.kml(kml);
          this.parseGeoJSON3(kml);
          this.setState({ ...this.state, activityIndicator: false });
          break;
        case "kmz":
          this.setState({ ...this.state, activityIndicator: true });
          let kmz = parser.parseFromString(kml_data_json.data, "text/xml");
          kmz = togeojson.kml(kmz);
          this.parseGeoJSON3(kmz);
          this.setState({ ...this.state, activityIndicator: false });
          break;
        case "gpx":
          this.setState({ ...this.state, activityIndicator: true });
          this.parseGeoJSON3(kml_data_json.data);
          this.setState({ ...this.state, activityIndicator: false });
          break;
        case "tcx":
          this.setState({ ...this.state, activityIndicator: true });
          let tcx = parser.parseFromString(kml_data_json.data, "text/xml");
          tcx = togeojson.tcx(tcx);
          this.parseGeoJSON3(tcx);
          this.setState({ ...this.state, activityIndicator: false });
          break;
        case "csv":
          const csvOutput = kml_data_json.data;
          const glist = this.csvToStruct(csvOutput);
          //console.log("glist", glist);
          Alert.alert(
            "Confirmation",
            "Mark places as visited or bucket list?",
            [
              {
                text: "Neither",
                onPress: () => this.getMoreInfo(glist, filename, false, false),
              },
              {
                text: "Visited",
                onPress: () => this.getMoreInfo(glist, filename, true, false),
              },
              {
                text: "Bucket List",
                onPress: () => this.getMoreInfo(glist, filename, false, true),
              },
            ],
            { cancelable: false }
          );
          return;
          //this.getMoreInfo(glist);
          break;
        case "json":
          let newValue = true;
          console.log(" step 1");
          this.setState({ activityIndicator: newValue });
          console.log(" step 2");
          this.processTimelines(kml_data_json);
          console.log(" step last");
          // setTimeout(() => {

          // }, 300);

          return;

        default:
        // console.log("activityIndicator", false);
        //throw new Error('Unsupported file type');
      }
      const callback = this.props.route?.params?.callback;
      this.props.navigation.goBack();
      console.log("callback from kml input");
      callback();
    } catch (e) {
      console.log("error", e.message);
      Alert.alert("Error", `Error parsing file`);
    }
  };

  processTimelines = (kml_data_json) => {
    try {
      console.log(" step 3");
      showActivity = true;
      // console.log("activityIndicator", true);
      const jsonText = kml_data_json.data;
      let json = JSON.parse(jsonText);
      console.log(" step 4");
      this.setState({ TimeLineJSON: json });
      console.log(" step 5");
      const daysCount = this.getTimelineDays(json);
      if (daysCount < 0) {
        Alert.alert("No dates found in file");
        let newValue2 = false;
        this.setState({ activityIndicator: newValue2 });

        return;
      }
    } catch (error) {
      console.log("error :", error);
    }
  };

  getTimelineDays = (timeline) => {
    console.log(" step 6");
    if (typeof timeline.semanticSegments === "undefined") {
      console.log(" step 7");
      Alert.alert("Not a valid timeline file");
      //console.log(timeline);
      this.setState({ activityIndicator: false });
      return 0;
    }
    console.log(" step 8");
    let dates = [];
    let dates2 = [];
    let firstYear = 2025;
    for (let i = 0; i < timeline.semanticSegments.length - 1; i++) {
      if (typeof timeline.semanticSegments[i].startTime !== "undefined") {
        let startTime = timeline.semanticSegments[i].startTime;
        let day = new Date(startTime);
        day.setMinutes(day.getMinutes() + day.getTimezoneOffset());
        day.setHours(0);
        day.setMinutes(0);
        day.setSeconds(0);
        let _month = day.getUTCMonth() + 1; // months from 1-12
        let _day = day.getUTCDate();
        const _year = day.getUTCFullYear();
        if (i === 0)
          this.setState({
            InitialDateParts: { year: _year, month: _month, day: _day },
          });
        if (_month < 10) _month = "0" + _month;
        if (_day < 10) _day = "0" + _day;
        const dateText_ = `${_year}-${_month}-${_day}`;
        const dayGetTime = day.getTime();
        let found = false;
        for (let x = 0; x < dates2.length; x++) {
          if (dates2[x] === dateText_) {
            found = true;
            break;
          }
        }
        if (!found) {
          dates2.push(dateText_);
          dates.push({ [dateText_]: { selected: true } });
        }
        // if(!dates2.includes(dateText_))
      }
    }
    let dates3 = {};

    dates2.forEach((item) => {
      dates3[item] = { selected: true };
    });

    // for(let j = 0; j < dates.length-1; j++){
    //   let year_ = dates[j].label.split("-");
    //   if(!Years.includes(year_[0])) Years.push(year_[0]);
    // }
    //console.log("dates", dates)
    // console.log("Years", Years)
    this.setState({ AllDates: dates2 });
    this.setState({ selected: dates3 });
    this.setState({ InitialDate: dates2[0] });

    // SetYears(Years);

    let newValue = false;
    this.setState({ activityIndicator: newValue });
    showActivity = false;
    // console.log("activityIndicator", false);
    console.log(" step 9");
    return dates.length;
  };

  selectDates = () => {};

  onCalendarChange = (date) => {
    //console.log(date);
    //     {
    //   day: 1,      // day of month (1-31)
    //   month: 1,    // month of year (1-12)
    //   year: 2017,  // year
    //   timestamp,   // UTC timestamp representing 00:00 AM of this date
    //   dateString: '2016-05-13' // date formatted as 'YYYY-MM-DD' string
    // }
    let day = new Date(date.year, date.month - 1, date.day, 0, 0, 0, 0);
    //console.log(day.toISOString());

    this.parseTimeline(this.state.TimeLineJSON, day);
  };

  parseTimeline = (timeline, date) => {
    const add_place_to_map = this.props.route?.params?.add_place_to_map;
    if (add_place_to_map === null) {
      Alert.alert("add_place_to_map is null");
      return;
    }
    if (typeof timeline.semanticSegments === "undefined") {
      Alert.alert("Not a valid timeline file");
      console.log(timeline);
      return;
    }

    let newValue = true;
    this.setState({ ...this.state, activityIndicator: newValue });
    // console.log("ParseTime activityIndicator",true);
    let month = date.getUTCMonth() + 1; // months from 1-12
    let day = date.getUTCDate();
    let year = date.getUTCFullYear();
    const dateText = `${month}-${day}-${year}`;
    const base62 = require("base62/lib/ascii");
    const geohash = require("ngeohash");
    let schedule = "";
    let scheds = this.props.Guide.schedule.geScheduleNames();
    for (let s = 1; s < 99999; s++) {
      schedule = `Itinerary${s}_${dateText}`;
      let found = false;
      for (let x = 1; x < scheds.length; x++) {
        if (schedule === scheds[x].label) found = true;
      }
      if (found === false) break;
    }
    let path_num = 0;
    let place_num = 0;
    let activity_num = 0;
    let last_place = null;
    let rounding_to = this.props.user_info.event_time_rounding;
    if (typeof rounding_to === "undefined") rounding_to = 30;

    if (month < 10) month = `0${month}`;
    if (day < 10) day = `0${day}`;
    const SearchDateText = `${month}-${day}-${year}`;

    for (let i = 0; i < timeline.semanticSegments.length; i++) {
      if (
        typeof timeline.semanticSegments[i].startTime !== "undefined" &&
        typeof timeline.semanticSegments[i].endTime !== "undefined"
      ) {
        //     let startTime = timeline.semanticSegments[i].startTime;
        //     let day = new Date(startTime);
        //     day.setMinutes(day.getMinutes() + day.getTimezoneOffset());
        //     day.setHours(0);
        //     day.setMinutes(0);
        //     day.setSeconds(0);
        //     const dayGetTime = day.getTime();

        // let _month   = day.getUTCMonth() + 1; // months from 1-12
        // let _day     = day.getUTCDate();
        // let _year    = day.getUTCFullYear();
        // const dateText_ = `${_month}-${_day}-${_year}`

        //console.log(day.toISOString());

        // if(dateText !== dateText_) continue;

        //         //if(date.getTime() !== dayGetTime) continue;
        //         const startDate = DateTime.fromISO(timeline.semanticSegments[i].startTime, {zone: 'utc'}); //new Date(timeline.semanticSegments[i].startTime); //
        //         const endDate = DateTime.fromISO(timeline.semanticSegments[i].endTime, {zone: 'utc'}); //new Date(timeline.semanticSegments[i].endTime); //

        let startDateISO = timeline.semanticSegments[i].startTime;
        let startDate = DateTime.fromISO(startDateISO); //new Date(timeline.semanticSegments[i].startTime); //
        month = startDate.month;
        if (month < 10) month = `0${month}`;
        day = startDate.day;
        if (day < 10) day = `0${day}`;
        const startDateText = `${month}-${day}-${startDate.year}`;
        if (startDateText !== SearchDateText) continue;
        startDate = startDate.plus({ minutes: startDate.offset });

        //console.log("DATE COMPARE", timeline.semanticSegments[i].startTime, startDate.toISO())

        let endDateISO = timeline.semanticSegments[i].endTime;
        let endDate = DateTime.fromISO(endDateISO); //new Date(timeline.semanticSegments[i].endTime); //
        endDate = endDate.plus({ minutes: endDate.offset });

        let points = "";
        let times = [];
        let time = null;
        let name = "";
        let elapsedSeconds = 0;
        let firstTimeStamp = 0;
        let info = "";
        let imgURL = "";
        let point_values = [0, 0];
        let point_value = "0,0";
        let _mapCoordinate = {
          Lat: 0,
          Longi: 0,
        };
        let location_type = null;
        if (typeof timeline.semanticSegments[i].timelinePath !== "undefined")
          location_type = "timelinePath";
        else if (typeof timeline.semanticSegments[i].activity !== "undefined")
          location_type = "activity";
        else if (typeof timeline.semanticSegments[i].visit !== "undefined")
          location_type = "visit";
        if (location_type === "timelinePath" || location_type === "activity") {
          const points_array = [];
          firstTimeStamp = 0;
          elapsedSeconds = 0;
          if (location_type === "timelinePath") {
            for (
              let j = 0;
              j < timeline.semanticSegments[i].timelinePath.length;
              j++
            ) {
              if (
                typeof timeline.semanticSegments[i].timelinePath[j].time !==
                  "undefined" &&
                typeof timeline.semanticSegments[i].timelinePath[j].point !==
                  "undefined"
              )
                //{
                points_array.push({
                  point: timeline.semanticSegments[i].timelinePath[j].point,
                  time: timeline.semanticSegments[i].timelinePath[j].time,
                });
              // point_value = timeline.semanticSegments[i].timelinePath[j].point;
              // time = timeline.semanticSegments[i].timelinePath[j].time;
              //   point_values = point_value.split(",");
              //   if (firstTimeStamp === 0) firstTimeStamp = new Date(timeline.semanticSegments[i].startTime).getTime();
              //   else elapsedSeconds = (new Date(timeline.semanticSegments[i].timelinePath[j].time).getTime() - firstTimeStamp) / 1000;
              //   points +=
              //     ";" +
              //     geohash.encode(
              //       parseFloat(point_values[0]).toFixed(5),
              //       parseFloat(point_values[1]).toFixed(5)
              //     ) +
              //     "," +
              //     base62.encode(Math.round(elapsedSeconds));
              // }
              // _mapCoordinate =  {
              //   Lat: parseFloat(point_values[0]),
              //   Longi: parseFloat(point_values[1]),
              // };
            }
            if (name === "") {
              path_num += 1;
              name = "Path_" + path_num + "_" + dateText;
            }
          }
          if (location_type === "activity") {
            points_array.push({
              point: timeline.semanticSegments[i].activity.start.latLng,
              time: timeline.semanticSegments[i].startTime,
            });
            points_array.push({
              point: timeline.semanticSegments[i].activity.end.latLng,
              time: timeline.semanticSegments[i].endTime,
            });
            if (name === "") {
              activity_num += 1;
              name = "Activity_" + activity_num + "_" + dateText;
            }
          }
          for (let p = points_array.length - 1; p >= 0; p--) {
            point_values = points_array[p].point.split(",");
            if (firstTimeStamp === 0)
              firstTimeStamp = new Date(points_array[p].time).getTime();
            else
              elapsedSeconds =
                (new Date(points_array[p].time).getTime() - firstTimeStamp) /
                1000;
            points +=
              ";" +
              geohash.encode(
                parseFloat(point_values[0]).toFixed(5),
                parseFloat(point_values[1]).toFixed(5)
              ) +
              "," +
              base62.encode(Math.round(elapsedSeconds));
            _mapCoordinate = {
              Lat: parseFloat(point_values[0]),
              Longi: parseFloat(point_values[1]),
            };
          }
          //console.log("**PolyLine", "_mapCoordinate", _mapCoordinate, "points", points, "name", name );
          const new_path = add_place_to_map({
            name: name,
            info: info,
            Lat: parseFloat(point_values[0]),
            Longi: parseFloat(point_values[1]),
            Points: points,
            PType: "PolyLine",
            imgURL: imgURL,
          });

          let event = new Appointment(this.props.Guide.schedule);
          event.Start = startDate.toISO();
          event.End = endDate.toISO();
          event.Body = "";
          event.Subject = new_path.Name;
          event.Places = new_path.ID;
          //event.Itinerary = Itinerary;
          this.props.Guide.schedule.addEvent(event);
          //this.props.Guide.schedule.addEvent(new_path, schedule, startDate, last_place, rounding_to, endDate, false);
        }
        if (location_type === "visit") {
          if (name === "") {
            place_num += 1;
            name = "Place_" + place_num + "_" + dateText;
          }

          const place_id =
            timeline.semanticSegments[i].visit.topCandidate.placeId;
          const Hlink = `https://www.google.com/maps/place/?q=place_id:${place_id}`;
          point_value =
            timeline.semanticSegments[i].visit.topCandidate.placeLocation
              .latLng;
          point_values = point_value.split(",");

          const point = {
            Lat: parseFloat(point_values[0]),
            Longi: parseFloat(point_values[1]),
          };
          const new_place = add_place_to_map({
            name: name,
            info: info,
            imgURL: imgURL,
            Lat: parseFloat(point_values[0]),
            Longi: parseFloat(point_values[1]),
            Points: null,
            PType: "Icon",
            Hlink: Hlink,
          });
          if (new_place === null) return;
          //console.log("daydate", startDate)
          let event = new Appointment(this.props.Guide.schedule);
          event.Start = startDate.toISO();
          event.End = endDate.toISO();
          event.Body = "";
          event.Subject = new_place.Name;
          event.Places = new_place.ID;
          //event.Itinerary = Itinerary;
          this.props.Guide.schedule.addEvent(event);
          //this.props.Guide.schedule.addEvent(new_place, schedule, startDate, last_place, rounding_to, endDate, false);
          last_place = new_place;
        }
      }
    }
    //setTimeout(() => this.showIt(null), 300);
    const html = this.props.Guide.createHTMLItinerary(
      "Main",
      this.props.GuideSettings.itinerary
    );
    const callback = this.props.route?.params?.callback;
    let newValue2 = false;
    this.setState({ ...this.state, activityIndicator: newValue2 });
    // console.log("ParseTime activityIndicator",false);
    if (callback === null) {
      Alert.alert("callback is null");
      return;
    }
    callback(null);
  };

  ReverseGeocode = async (place) => {
    try {
      // console.log("ReverseGeocode")
      fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${place.Lat},${place.Longi}&key=AIzaSyBD6ZYdPXEqtWB6TbtT46J321tUmdlCEE0`
      )
        .then(function (a) {
          return a.json(); // call the json method on the response to get JSON
        })
        .then(function (json) {
          try {
            let city = "";
            let state = "";
            let country = "";
            let street_address = "";
            for (var j = 0; j < json.results.length; j++) {
              for (
                var i = 0;
                i < json.results[j].address_components.length;
                i++
              ) {
                if (
                  json.results[j].address_components[i].types.includes(
                    "locality"
                  )
                )
                  city = json.results[j].address_components[i].long_name;
                if (
                  json.results[j].address_components[i].types.includes(
                    "administrative_area_level_1"
                  )
                )
                  state = json.results[j].address_components[i].long_name;
                if (
                  json.results[j].address_components[i].types.includes(
                    "country"
                  )
                )
                  country = json.results[j].address_components[i].long_name;
                if (typeof json.results[j].formatted_address !== "undefined")
                  //if (json.results[j].address_components[i].types.includes("street_address"))
                  street_address = json.results[j].formatted_address;
                if (city !== "" && state !== "" && country !== "") break;
              }
              if (city !== "" && state !== "" && country !== "") break;
            }

            // if(json.results[0].length === 7){
            place.Country = country;
            place.City = city;
            place.State = state;
            place.Address = street_address;
          } catch {}
        });
    } catch {}
  };

  fetchHTML = async (entry) => {
    const data = await fetch(entry.URL);
    // fetch('https://andiamotravelapp.com/api/scraper.php&url=${entry.URL}')
    const res = await data.text();
    return res;
  };

  processFetchHTML = (entry, prom, GroupID, visited, blID) => {
    prom.then((html) => {
      try {
        // Initialize the DOM parser
        const parser = new DOMParser();

        // Parse the text
        let doc = parser.parseFromString(html, "text/html");

        // You can now even select part of that html as you would in the regular DOM
        // Example:
        // const docArticle = doc.querySelector('article').innerHTML
        let head = html;
        let saved_head = head;
        let location = "0,0";
        let place_id = "0";
        //console.log("entry.URL", entry.URL);
        //console.log("head", head);
        let index = head.indexOf("https://www.google.com/maps/preview/place");
        if (index === -1) return;
        head = head.substring(index);
        //console.log("index", index);
        index = head.indexOf("@");
        if (index === -1) return;
        location = head.substring(index + 1, index + 24);
        //console.log("location", location);
        const points = location.split(",");
        //console.log("points", points);
        head = saved_head;
        index = head.indexOf("https://search.google.com/local/reviews?placeid");
        //console.log("index", index);
        if (index !== -1) {
          head = head.substring(index);
          //console.log("head", head);
          index = head.indexOf("u");
          if (index === -1) return;
          place_id = head.substring(index + 5, index + 32);
        }
        //console.log("place_id, location", place_id, location);

        const point = {
          Lat: parseFloat(points[0]),
          Longi: parseFloat(points[1]),
        };

        // const add_place_to_map = this.props.route?.params?.add_place_to_map", null);
        // if(add_place_to_map === null) return;
        // const new_place = add_place_to_map("Icon", point, null, { name: entry.Title, info: entry.Note, imgURL: "" });

        let groups = [];
        if (GroupID !== 0) groups.push(GroupID);
        if (blID !== 0) groups.push(blID);
        let place_details = {
          Name: entry.Title,
          Info: entry.Note,
          //Photo: "",
          //Photo_m: "",
          Lat: parseFloat(points[0]),
          Longi: parseFloat(points[1]),
          //poi_img: "0",
          Points: null,
          PType: "Icon",
          group: groups,
          visited: visited,
        };
        let new_place = null;
        const add_place_to_map = this.props.route?.params?.add_place_to_map;
        if (add_place_to_map !== null) {
          new_place = add_place_to_map(place_details);
          this.ReverseGeocode(new_place);
        }
        //   let new_place = new Place(this.props.Guide.places);
        //   new_place.PType = "Point";
        //   new_place.Lat = parseFloat(points[0]);
        //   new_place.Longi = parseFloat(points[1]);
        //   //new_place.Points = poly_points;
        //  place_id = this.props.Guide.places.addPlace(new_place);

        if (new_place === null) return;
        //let place = this.props.Guide.places.getPlace(new_place);
        //place.Link = entry.URL;
        GoogleSearch.searchImages(`${entry.Title}`, this.processImages, {
          id: new_place.ID,
          link: entry.URL,
        });
        //return(head)
      } catch (e) {
        console.log(e.message);
      }
    });
  };

  processImages = (imageList, params) => {
    if (imageList.length === 0) {
      console.log("processImages: error");
      return;
    }
    console.log("processImages: success:", imageList[0].url);
    let place = this.props.Guide.places.getPlace(params.id);
    if (place === null) {
      console.log("processImages: place not found:", params.id);
      return;
    }
    place.Photo = imageList[0].url;
    place.Photo_m = imageList[0].url_m;
    place.Hlink = params.link;

    let _HTMLEntries = this.state.HTMLEntries;
    const html_entry = `<a href="urllink:${params.link}"><button style="border: none; background: none; border-radius: 10%; font-size: 140%; padding: 5px; background-size: cover;"> <img style="border-radius: 10%;" src="${imageList[0].url_m}" width="336" height="268" /><br />${place.Name}</button></a>`;

    _HTMLEntries.push({ name: place.Name, html: html_entry });

    this.setState({ HTMLEntries: _HTMLEntries });
    // try {
    //   place.Info = Place.createImageHTML(place.Photo_m, null, "medium"); // + place.Info;
    // } catch (e) {
    //   console.log("processImages: error", e.message);
    // }
  };

  csvToStruct = (csv) => {
    let result = readString(csv, { delimiter: "," });
    let GoogleList = [];
    // let GoogleList = [];
    const lines = csv.split("\n");
    for (let i = 1; i < result.data.length; i++) {
      //const params = this.result.data[i].split(",");
      GoogleList.push({
        Title: result.data[i][0],
        Note: result.data[i][1],
        URL: result.data[i][2],
        Comment: result.data[i][3],
      });
    }
    //console.log(GoogleList);
    return GoogleList;
  };

  getMoreInfo = (glist, filename, visited, bucketlist) => {
    let blID = 0;
    let GroupID = 0;
    if (bucketlist === false) {
      let groups = this.props.Guide.groups;
      let found = false;
      let groupName = filename + "_m";
      for (let x = 0; x < groups.length; x++) {
        if (groupName === groups[x].name) {
          found = true;
          GroupID = groups[x].id;
        }
      }
      if (found === false) {
        GroupID = this.props.Guide.addGroup(groupName);
        let group = new Group();
        group.id = GroupID;
        group.name = groupName;
        group.poi_img = 16;
        this.props.Guide.modifyGroup(group, group);
      }
    } else {
      const bl = this.props.Guide.findGroupFromName("Bucket List_m");
      if (bl !== null) blID = bl.id;
    }
    this.setState({ GroupID: GroupID });
    this.setState({ visited: visited });
    this.setState({ bucketListID: blID });
    setTimeout(() => this.getMoreInfoPost(glist, GroupID, visited, blID), 100);
  };

  getMoreInfoPost2 = async (glist, GroupID, visited, blID) => {
    this.setState({ ...this.state, activityIndicator: true });
    const responses = await Promise.allSettled(
      glist.map((g) => this.fetchHTML(g))
    );
    for (let i = 0; i < responses.length; i++) {
      this.processFetchHTML(
        glist[i],
        responses[i].value,
        GroupID,
        visited,
        blID
      );
    }
    setTimeout(() => this.createMainPage(glist), 100);
  };

  getMoreInfoPost = async (glist, GroupID, visited, blID) => {
    try {
      this.setState({ ...this.state, activityIndicator: true });
      let proms = [];
      for (let i = 0; i < glist.length; i++) {
        //if(typeof glist[i].URL !== 'undefined')
        proms.push(fetch(glist[i].URL));
        //console.log(i, glist[i].URL)
      }
      await Promise.allSettled(proms)
        .then((urls) => {
          for (let j = 0; j < urls.length; j++)
            if (urls[j].status === "fulfilled")
              this.processFetchHTML(
                glist[j],
                urls[j].value.text(),
                GroupID,
                visited,
                blID
              );
        })
        .catch((err) => {});
      setTimeout(() => this.createMainPage(glist), 100);
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  getMoreInfoPost3 = async (glist, GroupID, visited, blID) => {
    try {
      let proms = [];
      for (let i = 0; i < glist.length; i++) {
        proms.push(fetch(glist[i].URL));
      }
      const res = await Promise.all(proms);
      const data = await Promise.all(
        res.map((item) => {
          return item.text();
        })
      );

      for (let j = 0; j < data.length; j++)
        this.processFetchHTML(glist[j], urls[j].text(), GroupID, visited, blID);

      setTimeout(() => this.createMainPage(glist), 100);
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  createMainPage = (glist) => {
    // let _HTMLEntries = this.state.HTMLEntries;
    // _HTMLEntries.sort((a, b) => (a.name.toUpperCase() > b.name.toUpperCase() ? 1 : -1));
    // let home_page = "";
    // for(let i = 0; i < _HTMLEntries.length; i++){
    //   home_page += _HTMLEntries[i].html;
    // }
    // this.props.Guide.document = home_page;
    // setTimeout(() => this.showIt(null), 3000);
    //
    const html = this.props.Guide.createHTMLItinerary(
      "Main",
      this.props.GuideSettings.itinerary
    );
    //this.props.Guide.document = html;
    // setTimeout(() => {
    //   this.props.onUpdateDocHTML();
    // }, 300);

    const callback = this.props.route?.params?.callback;
    this.setState({ ...this.state, activityIndicator: false });
    this.props.navigation.goBack();
    callback(html);
  };

  fileReadOld2 = (kml_data_json_string) => {
    //console.log("kml_data_json_string", kml_data_json_string);
    const { XMLParser, XMLBuilder, XMLValidator } = require("fast-xml-parser");

    const parser = new XMLParser();
    //console.log(kml_data_json_string);
    const kml_data_json = JSON.parse(kml_data_json_string);
    // console.log("kml_data_json", kml_data_json);
    let kml_data = kml_data_json.data;
    // console.log("kml_data", kml_data);
    //var parseString = require("react-native-xml2js").parseString;
    var parseIt = this.parseGeoJSON;
    var parseIt2 = this.parseGeoJSON2;
    let jObj = parser.parse(kml_data);
    //console.log(jObj);
    //("jObj.kml.Document", jObj.kml.Document);
    //console.log("kml_data_json", kml_data_json);
    //console.log("kml_data_json.type", kml_data_json.type);
    // parseString(kml_data, function (err, result) {
    if (kml_data_json.type === "kmz") {
      parseIt(jObj["kml"].Document[0].Folder);
      // const parser = new DOMParser();
      // const xml = parser.parseFromString(kml_data_json.data, 'text/xml');
      // let geo = togeojson.kmz(xml);
      // parseIt(geo);
    } else if (kml_data_json.type === "geojson") {
      parseIt2(kml_data);
    } else {
      const parser = new DOMParser();
      const xml = parser.parseFromString(kml_data_json.data, "text/xml");
      let geo = togeojson.kml(xml);
      parseIt2(geo);
      //parseIt2(jObj.kml.Document);
    }
    // });
    const callback = this.props.route?.params?.callback;
    this.props.navigation.goBack();
    callback();
  };

  // fileReadOld = (kml_data_json_string) => {
  //   //console.log("****kml_data_json_string", kml_data_json_string);
  //   const kml_data_json = JSON.parse(kml_data_json_string);
  //   //console.log("****kml_data_json", kml_data_json);
  //   let kml_data = kml_data_json.data;
  //   //console.log(kml_data, kml_data);
  //   var parseString = require("react-native-xml2js").parseString;
  //   var parseIt = this.parseGeoJSON;
  //   var parseIt2 = this.parseGeoJSON2;
  //   parseString(kml_data, function (err, result) {
  //     if (kml_data_json.type === "kmz") parseIt(result["kml"].Document[0].Folder);
  //     else if (kml_data_json.type === "geojson") parseIt2(kml_data);
  //     else parseIt2(result.kml.Document);
  //   });
  //   const callback = this.props.route?.params?.callback;
  //   this.props.navigation.goBack();
  //   callback();
  // };

  parseDocument = async (file) => {
    let fileReader = new FileReader();
    fileReader.onload = async (e) => {
      if (e.target.result.includes(`"guide":`)) this.parseJSON(e.target.result);
      const geoJson = kmlParser.toGeoJson(e.target.result);
      //console.log("geoJson", geoJson);
      this.parseGeoJSON(geoJson);
      //dispatch(slice1Actions.setGuide({ guide: null, fitToBounds: true, update_guide_attributes: true }));
      //result = await extractGoogleCoords(e.target.result);

      //Do something with result object here
      //console.log(result);
    };
    fileReader.readAsText(file);
  };

  sample_json = {
    guide: "Palermo4",
    name: "4 day Palermo itinerary",
    description: "4 day Palermo itinerary",
    schedule: "Palermo 4 days",
    image: "",
    cities: "Palermo",
    countries: "Italy",
    placemarks: [
      {
        name: "Cappella Palatina",
        categories: "Architecture,Castles,Religious sites",
        duration: 105,
        description:
          "The Palatine Chapel is the royal chapel of the Norman Palace in Palermo, Sicily. This building is a mixture of Byzantine, Norman and Fatimid … See more",
        url: "http://en.wikipedia.org/wiki/Cappella_Palatina",
        website: "https://www.cappellapalatinapalermo.it/",
        coordinates: "13.353610,38.110830",
        address: "Piazza del Parlamento, Palermo, Sicily 90134",
        country: "Italy",
        state: "Sicily",
        city: "Palermo",
        day: 1,
        image: "",
        image_t: "",
      },
    ],
  };

  jsonfile = "";
  JsonURL = "";
  handleChangeJsonURL = (event) => {
    jsonfile = event.target.value;
  };
  handleUploadTextFile = (guide_json) => {
    //console.log(jsonfile);
    parseJSON(jsonfile);
    JsonURL = "";
    props.onHide();
  };
  parseJSON = (guide_json) => {
    let json_guide = JSON.parse(guide_json);
    let guide_attributes = JSON.parse(
      JSON.stringify(this.props.Guide.attributes)
    );
    let dateGuide = DateTime.now({ zone: "utc" });
    let cur_day = 0;
    let dayDate = "";
    let last_place = null;
    let day_offset = 0;
    let rounding_to = this.props.user_info.event_time_rounding;
    if (typeof rounding_to === "undefined") rounding_to = 5;
    const sheduleMain = this.props.Guide.schedule.getScheduleToDisplay("Main");
    if (sheduleMain.length === 0) {
      day_offset = Math.floor(Math.random() * 2500);
      day_offset = day_offset - 1250;
      dateGuide = dateGuide.plus({ days: day_offset });
    } else {
      // console.log(sheduleMain[0]);
      dateGuide = DateTime.fromISO(sheduleMain[0].start);
    }
    dateGuide = dateGuide.set({ hour: 11 });
    dateGuide = dateGuide.set({ minutes: 0 });

    let new_guide = false;
    if (guide_attributes.guide_name === "New Guide") {
      new_guide = true;
      guide_attributes.guide_name = json_guide.name;
      guide_attributes.description = json_guide.description;
      guide_attributes.image_m = json_guide.image;
      guide_attributes.image = json_guide.image.replace(".jpg", "_t.jpg");

      //guide_attributes.language = json_guide.Language;
      //guide_attributes.rating = parseInt(json_guide.placemarks[i].Rating);
      if (!guide_attributes.countries.includes(json_guide.countries))
        guide_attributes.countries.push(json_guide.countries);
      if (!guide_attributes.cities.includes(json_guide.cities))
        guide_attributes.cities.push(json_guide.cities);
    }
    for (let i = 0; i < json_guide.placemarks.length; i++) {
      if (typeof json_guide.placemarks[i].coordinates === "undefined") continue;
      if (json_guide.placemarks[i].coordinates.length !== 2) continue;
      let place = null;
      let mode = "modify";
      let existing_place = this.props.Guide.places.getPlacesFromName(
        json_guide.placemarks[i].name
      );
      if (existing_place === null) {
        place = new Place(this.props.Guide.places);
        mode = "new";
      } else place = existing_place;
      place.Name = json_guide.placemarks[i].name;
      place.Lat = json_guide.placemarks[i].coordinates[1];
      place.Longi = json_guide.placemarks[i].coordinates[0];
      place.Address = json_guide.placemarks[i].address;
      place.City =
        json_guide.placemarks[i].city !== ""
          ? json_guide.placemarks[i].city
          : json_guide.cities;
      place.State = json_guide.placemarks[i].state;
      place.Country =
        json_guide.placemarks[i].country !== ""
          ? json_guide.placemarks[i].country
          : json_guide.countries;
      place.Hlink = json_guide.placemarks[i].url;
      place.Photo = json_guide.placemarks[i].image_t;
      place.Photo_m = json_guide.placemarks[i].image;
      let info = json_guide.placemarks[i].description
        .replace(" … See more", "")
        .replace("…", "");
      if (info.length > 200) info = info.substring(0, 149);
      place.Info = `<p style="text-align:center;"><img src="${place.Photo_m}" alt="Image" style="width:100%; max-width:700px; height:auto; border-radius:10%" ></img></p>${info}<a href="urllink:${place.Hlink}"> ... See More.</a><br>`;

      // place.Info = `<img src="${place.Photo}" alt="Image" style="float: left;
      // margin: 10px; width:350px; border-radius:10%" ></img><p style="margin: 10px;">${info}<a href="urllink:${place.Hlink}">... See More.</a></p><br style="clear:both;">`;
      place.PType = "Icon";
      for (let j = 0; j < json_guide.placemarks[i].categories.length; j++) {
        const this_category = json_guide.placemarks[i].categories[j];
        if (this_category === "") continue;
        let cat = this.props.Guide.getCategoryByName(this_category, "guide");
        if (cat !== null) {
          if (!place.Category.includes(cat.id)) place.Category.push(cat.id);
        } else {
          cat = this.props.Guide.getCategoryByName(this_category, "initial");
          if (cat !== null) {
            let cat2 = this.props.Guide.getCategoryByName(cat.name, "guide");
            if (cat2 === null) {
              this.props.Guide.addCategory(this_category);
              let catg = this.props.Guide.getCategoryByName(
                this_category,
                "guide"
              );
              if (catg !== null) {
                this.props.Guide.modifyCategory(catg, cat);
                if (!place.Category.includes(catg.id))
                  place.Category.push(catg.id);
              }
            } else {
              if (!place.Category.includes(cat2.id))
                place.Category.push(cat2.id);
            }
          } else console.log(`Category not found: ${this_category}`);
        }
      }
      // We don't need a group, each attraction is part of one or more schedules
      // let group = this.props.Guide.getGroupByName(json_guide.guide, "guide");
      // if (group !== null) {
      //   if (!place.Group.includes(group.id)) place.Group.push(group.id);
      // } else {
      //   // if (!place.Group.includes(group.id)) {
      //   this.props.Guide.addGroup(json_guide.guide);
      //   let group = this.props.Guide.getGroupByName(json_guide.guide, "guide");
      //   if (group !== null) {
      //     group.name = json_guide.guide;
      //     group.poi_img = "152";
      //     place.Group.push(group.id);
      //     this.props.Guide.modifyGroup(group, group);
      //   }
      //   // }
      // }
      if (mode === "new") this.props.Guide.places.addPlace(place);
      else this.props.Guide.places.modifyPlace(place, place.ID);
      // Dont add place in schedule
      if (json_guide.placemarks[i].day === 0) continue;
      mode = "modify";
      let event = null;
      let existing_event = this.props.Guide.schedule.findEventByName(
        json_guide.placemarks[i].name,
        sample_json.guide
      );
      if (existing_event === null) {
        event = new Appointment(this.props.Guide.schedule);
        mode = "new";
      } else event = existing_event;
      // let total_minutes = 0
      // for(let d = 0; d < json_guide.placemarks.length && d <= i; d++) total_minutes+=
      if (cur_day !== json_guide.placemarks[i].day) {
        last_place = null;
        dayDate = dateGuide.plus({ days: json_guide.placemarks[i].day });
        cur_day = json_guide.placemarks[i].day;
      }
      event.Subject = json_guide.placemarks[i].name;
      event.Body = ""; //place.Info;
      event.Itinerary = json_guide.schedule;
      let travel_time = 0;
      if (last_place !== null) {
        const p1 = { latitude: last_place.Lat, longitude: last_place.Longi };
        const p2 = { latitude: place.Lat, longitude: place.Longi };
        let distance = Places.calculateDistance(p1, p2) * 1.2;
        travel_time = distance * 10;
        if (travel_time > 45) travel_time = distance * 2; //Math.min(distance * 2, 60);
        travel_time =
          Math.min(1, Math.round(travel_time / rounding_to)) * rounding_to;
      }
      last_place = place;
      dayDate = dayDate.plus({ minutes: travel_time });
      event.Start = dayDate.toISO(); //({ zone: "utc" });
      dayDate = dayDate.plus({ minutes: json_guide.placemarks[i].duration });
      event.End = dayDate.toISO(); //({ zone: "utc" });
      if (!event.Places.includes(place.ID)) event.Places = place.ID;
      if (mode === "new") this.props.Guide.schedule.addEvent(event);
      else this.props.Guide.schedule.modifyEvent(event);
    }
    //if (sheduleMain.length === 0) this.props.Guide.schedule.copySchedule(json_guide.schedule, "Main");
    //let GuideSettings = useSelector((state) => state.GuideSettings);
    let GuideSettings = {
      mode: "custom_view", // "edit" "view" "custom_view"
      zoom: 5,
      hide_schedule: false,
      hide_hidden: false,
      wrap_text: false,
      places_list: {
        menu: false,
        info: true,
        url: false,
        attributes: false,
        center: true,
        filter: false,
        path_link: false,
      },
      places_map: {
        menu: true,
        info: false,
        url: false,
        attributes: false,
        center: false,
        filter: false,
        path_link: false,
        number: true,
      },
      places_map_hover: {
        menu: false,
        place: true,
        info: true,
        event: true,
      },
      event: {
        menu: false,
        details: true,
        center: true,
        filter: false,
      },
      schedule: {
        menu: false,
        itinerary: true,
        center: false,
        filter: true,
      },
      day: {
        menu: false,
        center: false,
        filter: true,
      },
      itinerary: {
        directions: true,
        info: true,
        photo: true,
        place_menu: true,
      },
    };
    //GuideSettings.mode = "custom_view";
    dispatch(slice1Actions.setGuideSettings({ value: GuideSettings }));
    let scheds = this.props.Guide.schedule.geScheduleNames(); //JSON.parse(JSON.stringify(ScheduleNames));
    //scheds.push({ label: json_guide.schedule });
    scheds = scheds.sort((a, b) =>
      a.label.toUpperCase() > b.label.toUpperCase() ? 1 : -1
    );
    let days = [];
    let labels = [];
    for (let s = 0; s < scheds.length; s++) {
      const scheds_parts = scheds[s].label.split(" ");
      const length = scheds_parts.length;
      if (length >= 3) {
        labels.push({
          sched: scheds[s].label,
          label: `${scheds_parts[length - 2]} ${scheds_parts[length - 1]}`,
        });
        days.push(parseInt(scheds_parts[length - 2]));
      }
    }
    let continuos = true;
    for (let n = 0; n < days.length - 1; n++) {
      if (days[n + 1] !== days[n] + 1) continuos = false;
    }
    let title = `${json_guide.cities} `;

    if (continuos) {
      if (days.length > 1)
        title = `${json_guide.cities} ${days[0]}-${days[days.length - 1]}`;
      else title = `${json_guide.cities} ${days[0]}`;
    } else
      for (let n = 0; n < days.length; n++) {
        title += `${days[n]}${n < days.length - 1 ? "," : ""}`;
      }
    title += days.length > 2 ? " days" : " day";
    const desc = title + " itinerary";

    let center = { latitude: 0, longitude: 0 };
    if (
      typeof json_guide.coordinates !== "undefined" &&
      typeof json_guide.coordinates !== ""
    ) {
      //MapCenter = { lat: json_guide.coordinates[1], lng: json_guide.coordinates[0] };
      center = {
        latitude: json_guide.coordinates[1],
        longitude: json_guide.coordinates[0],
      };
      guide_attributes.base_location = {
        latitude: json_guide.coordinates[1],
        longitude: json_guide.coordinates[0],
      };
    } else {
      const weighted_center = this.props.Guide.places.getWeightedCenter(null);
      center = {
        latitude: weighted_center.lat,
        longitude: weighted_center.lon,
      };
      guide_attributes.base_location = {
        latitude: weighted_center.lat,
        longitude: weighted_center.lon,
      };
    }

    this.props.Guide.schedule.deleteAllEvents("Main");
    if (scheds.length > 1)
      this.props.Guide.schedule.copySchedule(
        scheds[scheds.length - 2].label,
        "Main"
      );
    guide_attributes.guide_name = title;
    guide_attributes.description = desc;
    guide_attributes.access = ["Featured", "All_C"];
    guide_attributes.type = "Featured";
    this.props.Guide.attributes.modifyGuideAttributes(guide_attributes);

    let home_page = `<p style="text-align:center;"><img src="${json_guide.image}" alt="Image" style="width:100%; max-width:700px; height:auto; border-radius:10%" ></img></p>`;
    home_page += `<p><h3 style="text-align:center;">${title}</h3></p></br>`;

    if (typeof json_guide.info !== "undefined")
      home_page += `<a href="urllink:${json_guide.info}">General info for ${json_guide.cities}</a><br><br>`;

    //if (labels.length > 0) home_page += `<span><b>Show Schedule for:</b></span><br>`;
    // for (let i = 0; i < labels.length; i++) {
    //   if (labels[i].label === "Main") continue;
    //   home_page += `<a href="schedulelink:${labels[i].sched}"><button style="border: none; padding: 20px; margin: 10px; color: white; border-radius: 10%; font-size: 100%; background-color: #FEC02D;">${labels[i].label}</button></a>`;
    //   //home_page += `<a href="schedulelink:${scheds[i].label}">Show schedule for "${scheds[i].label}"</a><br>`;
    // }
    // home_page += `<br>`;

    if (labels.length > 0)
      home_page += `<span><b>Show Itinerary for:</b></span><br>`;
    for (let i = 0; i < labels.length; i++) {
      if (labels[i].label === "Main") continue;
      home_page += `<a href="itinerarylink:${labels[i].sched}"><button style="border: none; padding: 20px; margin: 10px; color: white; border-radius: 10%; font-size: 100%; background-color: #36D1E5;">${labels[i].label}</button></a>`;
      // home_page += `<a href="itinerarylink:${scheds[i].label}">Show itinerary for "${scheds[i].label}"</a><br>`;
    }
    home_page += `<br>`;
    home_page += `<span><b>Internet Resources:</b></span><br>`;
    if (typeof json_guide.weather !== "undefined" && last_place !== null)
      //home_page += `<a href="weatherlink:${last_place.ID}">Show weather forecast for "${json_guide.cities}"</a><br><br>`;
      home_page += `<a href="weatherlink:${last_place.ID}"><button style="border: none; padding: 20px; margin: 10px; color: white; border-radius: 10%; font-size: 100%; background-color: #64DB65;">Weather</button></a>`;

    if (typeof json_guide.climate !== "undefined")
      //home_page += `<a href="urllink:${json_guide.climate}">Show yearly climate for ${json_guide.cities}</a><br>`;
      home_page += `<a href="urllink:${json_guide.climate}"><button style="border: none; padding: 20px; margin: 10px; color: white; border-radius: 10%; font-size: 100%; background-color: #64DB65;">Climate</button></a>`;

    const videos = `https://www.youtube.com/results?search_query=${json_guide.cities}+${json_guide.countries}+attractions`;
    home_page += `<a href="urllink:${videos}"><button style="border: none; padding: 20px; margin: 10px; color: white; border-radius: 10%; font-size: 100%; background-color: #64DB65;">Videos</button></a>`;
    const articles = `http://www.google.com/search?q=${json_guide.cities}+${json_guide.countries}+Travel+Itinerary`;
    home_page += `<a href="urllink:${articles}"><button style="border: none; padding: 20px; margin: 10px; color: white; border-radius: 10%; font-size: 100%; background-color: #64DB65;">Articles</button></a>`;

    if (last_place !== null) {
      //home_page += `<a href="urllink:https://www.yelp.com/search?find_loc=${center.latitude},${center.longitude}"><button style="border: none; padding: 20px; margin: 10px; color: white; border-radius: 10%; font-size: 100%; background-color: #64DB65;">Yelp</button></a>`;
      home_page += `<a href="urllink:https://www.happycow.net/searchmap?s=3&location=&filters=vegan-vegetarian-vegfriendly&metric=mi&limit=81&order=default&lat=${center.latitude}&lng=${center.longitude}&zoom=15&page=1"><button style="border: none; padding: 20px; margin: 10px; color: white; border-radius: 10%; font-size: 100%; background-color: #64DB65;">Vegan</button></a>`;
      home_page += `<a href="urllink:http://maps.google.com/maps?q=${center.latitude},${center.longitude}"><button style="border: none; padding: 20px; margin: 10px; color: white; border-radius: 10%; font-size: 100%; background-color: #64DB65;">Google Maps</button></a>`;
    }

    home_page += `<br><br><p><span style="font-size: 60%;">Credits: Itineraries from <a href="urllink:https://www.bing.com/maps/">Bing Maps</a>. Attraction info and images from <a href="urllink:https://www.wikipedia.org/">Wikipedia</a>. Under the CC BY-SA licensing agreement</span></p>`;

    this.props.Guide.document = home_page;
    // if (this.props.Guide.document === "") {
    //   const itinerary = this.props.Guide.createHTMLItinerary(json_guide.schedule, this.props.GuideSettings.itinerary);
    //   this.props.Guide.document = itinerary;
    // }
    setTimeout(() => this.showIt(null), 300);
  };
  updateMustSee = () => {
    const countTimesInSchedule =
      this.props.Guide.schedule.countTimesInSchedule();
    let scheds = this.props.Guide.schedule.geScheduleNames();
    // console.log("countTimesInSchedule", countTimesInSchedule);
    for (let i = 0; i < countTimesInSchedule.length; i++) {
      const place = this.props.Guide.places.getPlace(
        countTimesInSchedule[i].placeID
      );
      if (place === null) continue;
      place.MustSee = countTimesInSchedule[i].count >= (scheds.length - 1) / 2;
      this.props.Guide.places.modifyPlace(place, place.ID);
    }

    setTimeout(() => this.showIt(null), 300);
  };

  parseGeoJSON3 = (geoJson) => {
    if (typeof geoJson.features === "undefined") return;
    const base62 = require("base62/lib/ascii");
    const geohash = require("ngeohash");
    let schedule = "";
    let scheds = this.props.Guide.schedule.geScheduleNames();
    for (let s = 1; s < 99999; s++) {
      schedule = `Itinerary${s}`;
      let found = false;
      for (let x = 1; x < scheds.length; x++) {
        if (schedule === scheds[x].label) found = true;
      }
      if (found === false) break;
    }
    const add_place_to_map = this.props.route?.params?.add_place_to_map;
    if (add_place_to_map === null) return;

    let dateGuide = DateTime.now({ zone: "utc" });
    dateGuide = dateGuide.set({ hour: 11 });
    dateGuide = dateGuide.set({ minutes: 0 });
    let dayDate = dateGuide;
    let last_place = null;
    let rounding_to = this.props.user_info.event_time_rounding;
    if (typeof rounding_to === "undefined") rounding_to = 5;
    // try {
    for (let i = 0; i < geoJson.features.length; i++) {
      let placeMark = geoJson.features[i];
      let name = placeMark.properties.name;
      let info = placeMark.properties.description;
      if (typeof name === "undefined") name = "";
      if (typeof info === "undefined") info = "";
      let imgURL = "";
      if (
        placeMark.properties.title != null &&
        typeof placeMark.properties.title !== "undefined"
      )
        name = placeMark.properties.title;
      if (
        placeMark.properties.time != null &&
        typeof placeMark.properties.time !== "undefined"
      )
        info += "time: " + placeMark.properties.time;
      if (
        placeMark.properties.ascent != null &&
        typeof placeMark.properties.ascent !== "undefined"
      )
        info += " ascent: " + placeMark.properties.ascent + "m";
      if (
        placeMark.properties.descent != null &&
        typeof placeMark.properties.descent !== "undefined"
      )
        info += " descent: " + placeMark.properties.descent + "m";
      if (
        placeMark.properties.imgURL != null &&
        typeof placeMark.properties.imgURL !== "undefined"
      )
        imgURL = placeMark.properties.imgURL;
      if (placeMark.geometry !== "undefined" && placeMark.geometry !== null) {
        if (placeMark.geometry.type === "Point") {
          let place_details = {
            Name: name,
            Info: info,
            Photo: imgURL,
            Photo_m: imgURL,
            Lat: placeMark.geometry.coordinates[1],
            Longi: placeMark.geometry.coordinates[0],
            poi_img: "0",
            Points: null,
            PType: "Icon",
          };
          const new_place = add_place_to_map(place_details);

          if (new_place === null) return;
          //dayDate = addEvent(new_place, schedule, dayDate, last_place, rounding_to);
          last_place = new_place;
        } else if (placeMark.geometry.type === "LineString") {
          if (true === false) {
            let points = "";
            let time = null;
            for (let j = 0; j < placeMark.geometry.coordinates.length; j++) {
              if (points !== "") points += ":";
              points +=
                placeMark.geometry.coordinates[j][0] +
                "," +
                placeMark.geometry.coordinates[j][1];
            }
            const _mapCoordinate = {
              Lat: placeMark.property.coordinates[0][1],
              Longi: placeMark.geometry.coordinates[0][0],
            };
            if (name === "") name = "New Path";

            let place_details = {
              Name: name,
              Info: info,
              Photo: imgURL,
              Photo_m: imgURL,
              Lat: placeMark.property.coordinates[0][1],
              Longi: placeMark.geometry.coordinates[0][0],
              poi_img: "0",
              Points: points,
              PType: "PolyLine",
            };
            //console.log("PolyLine", place_details);
            add_place_to_map(place_details);
          } else {
            let points = "";
            let times = [];
            if (
              typeof placeMark.properties.coordinateProperties !== "undefined"
            )
              if (
                typeof placeMark.properties.coordinateProperties.times !==
                "undefined"
              )
                times = placeMark.properties.coordinateProperties.times;
            let time = null;

            let elapsedSeconds = 0;
            let firstTimeStamp = 0;
            for (let j = 0; j < placeMark.geometry.coordinates.length; j++) {
              if (typeof times[j] !== "undefined") {
                time = times[j];
                if (firstTimeStamp === 0)
                  firstTimeStamp = new Date(time).getTime();
                else
                  elapsedSeconds =
                    (new Date(time).getTime() - firstTimeStamp) / 1000;

                //firstTimeStamp = time;
                //console.log("new Date(time)", new Date(time), new Date(time).getTime());
                //if (points !== "") points += ":";
                //points += placeMark.geometry.coordinates[j][0] + "," + placeMark.geometry.coordinates[j][1];
                points +=
                  ";" +
                  geohash.encode(
                    parseFloat(placeMark.geometry.coordinates[j][1]).toFixed(5),
                    parseFloat(placeMark.geometry.coordinates[j][0]).toFixed(5)
                  ) +
                  "," +
                  base62.encode(Math.round(elapsedSeconds));
              } else {
                if (points !== "") points += ":";
                points +=
                  placeMark.geometry.coordinates[j][0] +
                  "," +
                  placeMark.geometry.coordinates[j][1];
              }
            }
            const _mapCoordinate = {
              Lat: placeMark.geometry.coordinates[0][1],
              Longi: placeMark.geometry.coordinates[0][0],
            };
            if (name === "") name = "New Path";
            let place_details = {
              Name: name,
              Info: info,
              Photo: imgURL,
              Photo_m: imgURL,
              Lat: placeMark.geometry.coordinates[0][1],
              Longi: placeMark.geometry.coordinates[0][0],
              poi_img: "0",
              Points: points,
              PType: "PolyLine",
            };
            add_place_to_map(place_details);
            //console.log("PolyLine", place_details);
          }
        } else if (placeMark.geometry.type === "Polygon") {
          let points = "";

          for (let j = 0; j < placeMark.geometry.coordinates[0].length; j++) {
            if (points !== "") points += ":";
            points +=
              placeMark.geometry.coordinates[0][j][0] +
              "," +
              placeMark.geometry.coordinates[0][j][1];
          }
          const _mapCoordinate = {
            Lat: placeMark.geometry.coordinates[0][0][1],
            Longi: placeMark.geometry.coordinates[0][0][0],
          };
          if (name === "") name = "New Area";
          let place_details = {
            Name: name,
            Info: info,
            Photo: imgURL,
            Photo_m: imgURL,
            Lat: placeMark.geometry.coordinates[0][0][1],
            Longi: placeMark.geometry.coordinates[0][0][0],
            poi_img: "0",
            Points: points,
            PType: "Polygon",
          };
          add_place_to_map(place_details);
          //console.log("PolyLine", place_details);
        }
      }
    }
    //setTimeout(() => this.showIt(null), 300);

    // } catch (e) {
    //    Alert.alert(e.message);
    // }
  };

  parseGeoJSON2 = (geoJson) => {
    const add_place_to_map = this.props.route?.params?.add_place_to_map;
    console.log("parseGeoJSON2 geoJson ", geoJson);
    if (add_place_to_map === null) return;
    if (typeof geoJson.features === "undefined") return;
    const base62 = require("base62/lib/ascii");
    const geohash = require("ngeohash");
    let schedule = "";
    let scheds = this.props.Guide.schedule.geScheduleNames();
    for (let s = 1; s < 99999; s++) {
      schedule = `Itinerary${s}`;
      let found = false;
      for (let x = 1; x < scheds.length; x++) {
        if (schedule === scheds[x].label) found = true;
      }
      if (found === false) break;
    }

    let dateGuide = DateTime.now({ zone: "utc" });
    dateGuide = dateGuide.set({ hour: 11 });
    dateGuide = dateGuide.set({ minutes: 0 });
    let dayDate = dateGuide;
    let last_place = null;
    let rounding_to = this.props.user_info.event_time_rounding;
    if (typeof rounding_to === "undefined") rounding_to = 5;
    // try {
    for (let i = 0; i < geoJson.features.length; i++) {
      console.log("geoJson.features", i);
      let placeMark = geoJson.features[i];
      let name = placeMark.properties.name;
      let info = placeMark.properties.description;
      if (typeof name === "undefined") name = "";
      if (typeof info === "undefined") info = "";
      let imgURL = "";
      if (
        placeMark.properties.title != null &&
        typeof placeMark.properties.title !== "undefined"
      )
        name = placeMark.properties.title;
      if (
        placeMark.properties.time != null &&
        typeof placeMark.properties.time !== "undefined"
      )
        info += "time: " + placeMark.properties.time;
      if (
        placeMark.properties.ascent != null &&
        typeof placeMark.properties.ascent !== "undefined"
      )
        info += " ascent: " + placeMark.properties.ascent + "m";
      if (
        placeMark.properties.descent != null &&
        typeof placeMark.properties.descent !== "undefined"
      )
        info += " descent: " + placeMark.properties.descent + "m";
      if (
        placeMark.properties.imgURL != null &&
        typeof placeMark.properties.imgURL !== "undefined"
      )
        imgURL = placeMark.properties.imgURL;

      if (placeMark.geometry.type === "Point") {
        let place_details = {
          Name: "New Place",
          Info: info,
          Photo: imgURL,
          Photo_m: imgURL,
          Lat: placeMark.geometry.coordinates[1],
          Longi: placeMark.geometry.coordinates[0],
          poi_img: "0",
          Points: null,
          PType: "Icon",
        };
        const new_place = add_place_to_map(place_details);

        if (new_place === null) return;
        //dayDate = addEvent(new_place, schedule, dayDate, last_place, rounding_to);
        last_place = new_place;
      } else if (placeMark.geometry.type === "LineString") {
        if (true === false) {
          let points = "";
          let time = null;
          for (let j = 0; j < placeMark.geometry.coordinates.length; j++) {
            if (points !== "") points += ":";
            points +=
              placeMark.geometry.coordinates[j][0] +
              "," +
              placeMark.geometry.coordinates[j][1];
          }
          const _mapCoordinate = {
            Lat: placeMark.property.coordinates[0][1],
            Longi: placeMark.geometry.coordinates[0][0],
          };
          if (name === "") name = "New Path";

          let place_details = {
            Name: "New Path",
            Info: "",
            Photo: "",
            Photo_m: "",
            Lat: placeMark.property.coordinates[0][1],
            Longi: placeMark.geometry.coordinates[0][0],
            poi_img: "0",
            Points: points,
            PType: "PolyLine",
          };
          //console.log("PolyLine", place_details);
          add_place_to_map(place_details);
        } else {
          let points = "";
          let times = [];
          if (typeof placeMark.properties.coordinateProperties !== "undefined")
            if (
              typeof placeMark.properties.coordinateProperties.times !==
              "undefined"
            )
              times = placeMark.properties.coordinateProperties.times;
          let time = null;

          let elapsedSeconds = 0;
          let firstTimeStamp = 0;
          for (let j = 0; j < placeMark.geometry.coordinates.length; j++) {
            if (typeof times[j] !== "undefined") {
              time = times[j];
              if (firstTimeStamp === 0)
                firstTimeStamp = new Date(time).getTime();
              else
                elapsedSeconds =
                  (new Date(time).getTime() - firstTimeStamp) / 1000;

              //firstTimeStamp = time;
              //console.log("new Date(time)", new Date(time), new Date(time).getTime());
              //if (points !== "") points += ":";
              //points += placeMark.geometry.coordinates[j][0] + "," + placeMark.geometry.coordinates[j][1];
              points +=
                ";" +
                geohash.encode(
                  parseFloat(placeMark.geometry.coordinates[j][1]).toFixed(5),
                  parseFloat(placeMark.geometry.coordinates[j][0]).toFixed(5)
                ) +
                "," +
                base62.encode(Math.round(elapsedSeconds));
            } else {
              if (points !== "") points += ":";
              points +=
                placeMark.geometry.coordinates[j][0] +
                "," +
                placeMark.geometry.coordinates[j][1];
            }
          }
          const _mapCoordinate = {
            Lat: placeMark.geometry.coordinates[0][1],
            Longi: placeMark.geometry.coordinates[0][0],
          };
          if (name === "") name = "New Path";
          let place_details = {
            Name: "New Path",
            Info: "",
            Photo: "",
            Photo_m: "",
            Lat: placeMark.geometry.coordinates[0][1],
            Longi: placeMark.geometry.coordinates[0][0],
            poi_img: "0",
            Points: points,
            PType: "PolyLine",
          };
          add_place_to_map(place_details);
          //console.log("PolyLine", place_details);
        }
      } else if (placeMark.geometry.type === "Polygon") {
        let points = "";

        for (let j = 0; j < placeMark.geometry.coordinates[0].length; j++) {
          if (points !== "") points += ":";
          points +=
            placeMark.geometry.coordinates[0][j][0] +
            "," +
            placeMark.geometry.coordinates[0][j][1];
        }
        const _mapCoordinate = {
          Lat: placeMark.geometry.coordinates[0][0][1],
          Longi: placeMark.geometry.coordinates[0][0][0],
        };
        if (name === "") name = "New Area";
        let place_details = {
          Name: "New Path",
          Info: "",
          Photo: "",
          Photo_m: "",
          Lat: parseFloat(points_array[0][1]),
          Longi: parseFloat(points_array[0][0]),
          poi_img: "0",
          Points: points,
          PType: "PolyLine",
        };
        add_place_to_map(place_details);
        //console.log("PolyLine", place_details);
        setTimeout(() => this.showIt(place_id), 300);
      }
    }

    // } catch (e) {
    //    Alert.alert(e.message);
    // }
  };

  parseGeoJSON = (geoJson) => {
    console.log("parseGeoJSON geoJson ", geoJson);
    //console.log("####geoJson", geoJson);
    let contents = geoJson;
    if (Array.isArray(contents)) contents = contents[0];
    if (typeof contents.Folder !== "undefined") contents = contents.Folder;
    if (Array.isArray(contents)) contents = contents[0];
    //console.log("####contents", contents);
    for (let i = 0; i < contents.Placemark.length; i++) {
      let placeMark = contents.Placemark[i];
      if (typeof placeMark.Point !== "undefined") {
        let name = "New";
        let info = "";
        if (typeof placeMark.name != "undefined") name = placeMark.name[0];
        if (typeof placeMark.description != "undefined")
          info = placeMark.description[0];

        const latlong = placeMark.Point[0].coordinates[0];
        // console.log("latlong", latlong);
        const latlong_array = latlong.split(",");
        // console.log("latlong_array", latlong_array);
        const point = {
          Lat: parseFloat(latlong_array[1]),
          Longi: parseFloat(latlong_array[0]),
        };
        // console.log("point", point);

        let new_place = new Place(this.props.Guide.places);
        new_place.PType = "Icon";
        new_place.Name = name;
        if (name === "(Start)") new_place.poi_img = "70";
        if (name === "(End)") new_place.poi_img = "57";
        new_place.Info = info;
        new_place.Lat = parseFloat(latlong_array[1]);
        new_place.Longi = parseFloat(latlong_array[0]);
        const place_id = this.props.Guide.places.addPlace(new_place);
        setTimeout(() => this.showIt(place_id), 300);
      } else if (
        typeof placeMark.MultiGeometry !== "undefined" ||
        typeof placeMark.LineString !== "undefined"
      ) {
        let coords = "";
        if (typeof placeMark.MultiGeometry !== "undefined")
          coords = placeMark.MultiGeometry[0].LineString[0].coordinates[0];
        else coords = placeMark.LineString[0].coordinates[0];
        // console.log("coords", coords);
        const points = coords;
        // console.log("points", points);
        const points_array = points.split(" ");
        let poly_points = "";
        for (let j = 0; j < points_array.length; j++) {
          if (!points_array[j].includes(",")) continue;
          const points_array_parts = points_array[j].split(",");
          if (poly_points !== "") poly_points += ":";
          poly_points += points_array_parts[0] + "," + points_array_parts[1];
        }
        // console.log("poly_points", poly_points);
        //   const _mapCoordinate = {
        //     Lat: points_array[0][1],
        //     Longi: points_array[0][0],
        //   };
        let new_place = new Place(this.props.Guide.places);
        new_place.PType = "PolyLine";
        new_place.Lat = parseFloat(points_array[0][1]);
        new_place.Longi = parseFloat(points_array[0][0]);
        new_place.Points = poly_points;
        const place_id = this.props.Guide.places.addPlace(new_place);
        setTimeout(() => this.showIt(place_id), 300);
      }
      // else if (placeMark.type === "Polygon") {
      //     let points = "";

      //     for (let j = 0; j < placeMark.coordinates[0].length; j++) {
      //       if (points !== "") points += ":";
      //       points += placeMark.coordinates[0][j][0] + "," + placeMark.coordinates[0][j][1];
      //     }
      //     const _mapCoordinate = {
      //       Lat: placeMark.coordinates[0][0][1],
      //       Longi: placeMark.coordinates[0][0][0],
      //     };
      //     this.props.Guide.places.addPlace("Polygon", _mapCoordinate, points, { name: name, info: info, imgURL: imgURL });
      //   }
    }
  };

  showIt = (place_id) => {
    const place = this.props.Guide.places.getPlace(place_id);
    let _ShowHiddenPlace = JSON.parse(
      JSON.stringify(this.props.showHiddenPlace)
    );
    if (place !== null) {
      _ShowHiddenPlace.push(place);
    }
    this.props.onSetShowHiddenPlace(_ShowHiddenPlace);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
  };

  extractGoogleCoords = async (plainText) => {
    let parser = new DOMParser();
    let xmlDoc = parser.parseFromString(plainText, "text/xml");
    let googlePolygons = [];
    let googleMarkers = [];
    let googlePolylines = [];

    if (xmlDoc.documentElement.nodeName == "kml") {
      for (const item of xmlDoc.getElementsByTagName("Placemark")) {
        let placeMarkName = item
          .getElementsByTagName("name")[0]
          .childNodes[0].nodeValue.trim();
        let LineString = item.getElementsByTagName("LineString");
        let coordinates = item.getElementsByTagName("coordinates");
        let coordinates_inner = coordinates[0].innerHTML;
        let polygons = item.getElementsByTagName("Polygon");
        let markers = item.getElementsByTagName("Point");
        let polylines = item.getElementsByTagName("Polyline");

        /** POLYGONS PARSE **/
        for (const polygon of polygons) {
          let coords = polygon
            .getElementsByTagName("coordinates")[0]
            .childNodes[0].nodeValue.trim();
          let points = coords.split(" ");

          let googlePolygonsPaths = [];
          for (const point of points) {
            let coord = point.split(",");
            googlePolygonsPaths.push({
              name: placeMarkName,
              lat: +coord[1],
              lng: +coord[0],
            });
          }
          googlePolygons.push(googlePolygonsPaths);
        }

        /** POLYLINES PARSE **/
        for (const polyline of polylines) {
          let coords = polyline
            .getElementsByTagName("coordinates")[0]
            .childNodes[0].nodeValue.trim();
          let points = coords.split(" ");

          let googlePolylinesPaths = [];
          for (const point of points) {
            let coord = point.split(",");
            googlePolylinesPaths.push({
              name: placeMarkName,
              lat: +coord[1],
              lng: +coord[0],
            });
          }
          googlePolylines.push(googlePolylinesPaths);
        }

        /** MARKER PARSE **/
        for (const marker of markers) {
          var coords = marker
            .getElementsByTagName("coordinates")[0]
            .childNodes[0].nodeValue.trim();
          let coord = coords.split(",");
          googleMarkers.push({
            name: placeMarkName,
            lat: +coord[1],
            lng: +coord[0],
          });
        }
      }
    } else {
      throw "error while parsing";
    }

    return {
      markers: googleMarkers,
      polygons: googlePolygons,
      polylines: googlePolylines,
    };
    // console.log({ markers: googleMarkers, polygons: googlePolygons, polylines: googlePolylines });
  };
  // const writeFile = () => {
  //   const fs = require("fs");
  //   const content = "Some content!";
  //   fs.writeFile("../../Guides/Rome.txt", content, (err) => {
  //     if (err) {
  //       console.error(err);
  //       return;
  //     }
  //     //file written successfully
  //   });
  // };

  //var file = event.target.value;
  //window.ReactNativeWebView.postMessage("Hello!");

  selectDateComponent = (comp) => {
    this.setState({ DateComponent: comp });
    let selectedDateComponent = [];
    let DateComponents = [];
    if (comp == "year") {
      selectedDateComponent = [
        {
          label: this.state.Year.toString(),
          name: this.state.Year.toString(),
          value: this.state.Year,
        },
      ];
      for (let i = 2000; i < 2060; i++) {
        var label = i.toString();
        DateComponents.push({
          label: label,
          name: label,
          value: i,
        });
      }
    } else if (comp == "month") {
      selectedDateComponent = [
        {
          label: this.state.Month.toString(),
          name: this.state.Month.toString(),
          value: this.state.Month,
        },
      ];
      for (let i = 1; i < 13; i++) {
        var label = i.toString();
        DateComponents.push({
          label: label,
          name: label,
          value: i,
        });
      }
    } else if (comp == "day") {
      let days_in_month = new Date(
        this.state.Year,
        this.state.Month,
        0
      ).getDate();
      selectedDateComponent = [
        {
          label: this.state.Day.toString(),
          name: this.state.Day.toString(),
          value: this.state.Day,
        },
      ];
      for (let i = 1; i < days_in_month + 1; i++) {
        var label = i.toString();
        DateComponents.push({
          label: label,
          name: label,
          value: i,
        });
      }
    } else if (comp == "hour") {
      selectedDateComponent = [
        {
          label: this.state.Hour.toString(),
          name: this.state.Hour.toString(),
          value: this.state.Hour,
        },
      ];
      for (let i = 0; i < 24; i++) {
        var label = i.toString();
        DateComponents.push({
          label: label,
          name: label,
          value: i,
        });
      }
    } else if (comp == "minute") {
      selectedDateComponent = [
        {
          label: this.state.Minute.toString(),
          name: this.state.Minute.toString(),
          value: this.state.Minute,
        },
      ];
      for (let i = 0; i < 60; i++) {
        var label = i.toString();
        DateComponents.push({
          label: label,
          name: label,
          value: i,
        });
      }
    }
    //console.log("selectedPlaces", selectedPlaces);
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: DateComponents,
      selectedItems: selectedDateComponent,
      callBack: this.selectDateComponentCallBack,
      title: "Month",
      selectText: "Select Month",
      mode: "uni",
    });
  };

  selectDateComponentCallBack = (ret) => {
    //console.log(ret);
    if (this.state.DateComponent == "year") {
      this.setState({ Year: ret[0].value });
      this.setState({ InitialDate: `${ret[0].value}-01-01` });
    } else if (this.state.DateComponent == "month") {
      this.setState({ Month: ret[0].value });
      let days_in_month = new Date(this.state.Year, ret[0].value, 0).getDate();
      if (this.state.Day > days_in_month) this.setState({ Day: days_in_month });
    } else if (this.state.DateComponent == "day")
      this.setState({ Day: ret[0].value });
    else if (this.state.DateComponent == "hour")
      this.setState({ Hour: ret[0].value });
    else if (this.state.DateComponent == "minute")
      this.setState({ Minute: ret[0].value });
  };

  yearMinus = () => {
    let InitialDateParts = this.state.InitialDateParts;
    InitialDateParts.year -= 1;
    this.setState({ InitialDateParts: InitialDateParts });
    const newInitialDate = `${InitialDateParts.year}-${
      InitialDateParts.month < 10 ? "0" : ""
    }${InitialDateParts.month}-${InitialDateParts.day < 10 ? "0" : ""}${
      InitialDateParts.day
    }`;
    this.setState({ InitialDate: newInitialDate });
    // console.log(newInitialDate);
  };

  yearPlus = () => {
    let InitialDateParts = this.state.InitialDateParts;
    InitialDateParts.year += 1;
    this.setState({ InitialDateParts: InitialDateParts });
    const newInitialDate = `${InitialDateParts.year}-${
      InitialDateParts.month < 10 ? "0" : ""
    }${InitialDateParts.month}-${InitialDateParts.day < 10 ? "0" : ""}${
      InitialDateParts.day
    }`;
    this.setState({ InitialDate: newInitialDate });
    // console.log(newInitialDate);
  };

  onCalendarMontChange = (day) => {
    let InitialDateParts = this.state.InitialDateParts;
    InitialDateParts.month = day.month;
    this.setState({ InitialDateParts: InitialDateParts });
    // console.log(InitialDateParts);
  };

  render = () => {
    console.log("state :", this.state);
    const html = `
      <html>
      <head>
        <meta http-equiv="content-type" content="text/html; charset=UTF-8">
        <title>Read File</title>
      </head>
      <meta name="viewport" content="width=1024">
      <style type="text/css">
      body { margin: 10px; color: black;}
      body, td { font:normal normal 400%/1.6 arial, georgia, times new roman, verdana; } 
      a {color: "#1913AB"; text-decoration: none !important;} a:visited {color: maroon;} a:active {color: red;}
      a:hover {color: purple; background: #AFB; } .redtext {color: red;}
      input[type=file], input[type=submit], input[type=reset] {
        background-color: #04AA6D;
        border: none;
        color: white;
        padding: 16px 32px;
        text-decoration: none;
        margin: 4px 2px;
        cursor: pointer;
        display: none;
      }
      .custom-file-upload {
        line-height: 2.2em;
        padding: 5;
        border: 1px solid #666;
        border-radius: 0.25em;
        background-color: #3598DB;
        color: white;
        //background-image: linear-gradient( to bottom, #fff, #ccc );
        box-shadow: inset 0 0 0.1em #fff, 0.2em 0.2em 0.2em rgba( 0, 0, 0, 0.3 );
        font-family: arial, sans-serif;
        font-size: 1.0em;
        margin: 10px 10px;
        display: block;
        text-align: center;
        line-height: 150%;
        //width: 500px
    }
      </style>
        <body>
          <br>
          <label for="userFile" class="custom-file-upload" >
          Click to Read
          </label>
          <input type="file" name="userFile" id="userFile" size="80"><br>
          <!-- 
          <input type="file" name="userFile" id="userFile" accept=".kml,.kmz" size="80"><br>
          <label for="gpxFile" class="custom-file-upload" >
            GPX
          </label>
          -->
          <input type="file" name="gpxFile" id="gpxFile" size="80"><br>
          <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js" integrity="sha512-XMVd28F1oH/O71fzwBnV7HucLxVwtxf26XV8P4wPk26EDxuGZ91N8bsOttmnomcCD3CS5ZMRL50H0GgOHvegtg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
          <script type="module">
            import { gpx } from "https://unpkg.com/@tmcw/togeojson?module";
              document.getElementById("userFile").onchange = function(e) {
              var file = e.target.files[0];
              var file_name = this.value;
              if (file_name.toUpperCase().endsWith(".GPX")) {
                var reader = new FileReader();
                reader.onload = function(e) {
                  var content = reader.result;
                  var geoJson = gpx(new DOMParser().parseFromString(content, "text/xml"));
                  var payload = {file_name: file_name, type: "geojson", data: geoJson};
                  window.ReactNativeWebView.postMessage(JSON.stringify(payload));
                }
                reader.readAsText(file);
              } else 
              if (file_name.toUpperCase().endsWith(".KMZ")) {
                JSZip.loadAsync(file).then(function (zip) {
                  Object.keys(zip.files).forEach(function (filename) {
                    zip.files[filename].async("string").then(function (fileData) {
                      var payload = {file_name: file_name, type: "kmz", data: fileData};
                      window.ReactNativeWebView.postMessage(JSON.stringify(payload));
                    });
                  });
                });
              } else {
                var reader = new FileReader();
                reader.onload = function(e) {
                  var content = reader.result;
                  var payload = {file_name: file_name, type: "kml", data: content};
                  window.ReactNativeWebView.postMessage(JSON.stringify(payload));
                }
                reader.readAsText(file);
              }
            }
            document.getElementById("gpxFile").onchange = function(e) {
            var file = e.target.files[0];
            var file_name = this.value;
            if (file_name.toUpperCase().endsWith(".GPX")) {
              var reader = new FileReader();
              reader.onload = function(e) {
                var content = reader.result;
                var geoJson = gpx(new DOMParser().parseFromString(content, "text/xml"));
                var payload = {file_name: file_name, type: "geojson", data: geoJson};
                window.ReactNativeWebView.postMessage(JSON.stringify(payload));
              }
              reader.readAsText(file);
            } else 
            if (file_name.toUpperCase().endsWith(".KMZ")) {
              JSZip.loadAsync(file).then(function (zip) {
                Object.keys(zip.files).forEach(function (filename) {
                  zip.files[filename].async("string").then(function (fileData) {
                    var payload = {file_name: file_name, type: "kmz", data: fileData};
                    window.ReactNativeWebView.postMessage(JSON.stringify(payload));
                  });
                });
              });
            } else {
              var reader = new FileReader();
              reader.onload = function(e) {
                var content = reader.result;
                var payload = {file_name: file_name, type: "kml", data: content};
                window.ReactNativeWebView.postMessage(JSON.stringify(payload));
              }
              reader.readAsText(file);
            }
          }
          </script>
      </body>
  </html>
      `;

    //const pako = require('pako');
    //var type = "kml";
    //if (file_name.toUpperCase().endsWith(".KMZ")) type = "kmz";
    //var payload = {type: type, data: content}

    return (
      <View style={GlobalStyles.container}>
        <View>
          {this.state.activityIndicator === true ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : null}
        </View>
        {this.state.activityIndicator === false ? (
          <WebView
            //textZoom={100}
            textZoom={Platform.OS === "ios" ? 200 : 30}
            source={{ html }}
            scalesPageToFit={false}
            // initialScale={200}
            onMessage={(event) => {
              this.fileRead(event.nativeEvent.data);
            }}
          />
        ) : null}

        {/* <View  flexDirection="row"  >
                    <View>
                <A_ButtonWithIcon
                  text={"Year-"}
                  method={() => this.yearMinus()}
                  //icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
                  width={100}
                ></A_ButtonWithIcon>
                    </View>
                    <View>
                <A_ButtonWithIcon
                  text={"Year+"}
                  method={() => this.yearPlus()}
                  //icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
                  width={100}
                  height={20}
                ></A_ButtonWithIcon>
                    </View>
                </View> */}
        {this.state.AllDates.length > 0 ? (
          <View flex={1} justifyContent="center" alignItems="center">
            <View
              flexDirection="row"
              justifyContent="space-between"
              width="80%"
            >
              <Button title="Year-" onPress={() => this.yearMinus()} />
              <Button title="Year+" onPress={() => this.yearPlus()} />
            </View>
          </View>
        ) : null}
        {this.state.AllDates.length > 0 ? (
          <View>
            {/* <A_ButtonWithIcon
                  text={`Select Year: ${this.state.Year}`}
                  method={() => this.selectDateComponent("year")}
                  //icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
                  width={100}
                ></A_ButtonWithIcon> */}
            <Calendar
              onDayPress={(day) => {
                this.onCalendarChange(day);
              }}
              onMonthChange={(day) => {
                this.onCalendarMontChange(day);
              }}
              initialDate={this.state.InitialDate}
              minDate={this.state.AllDates[0]}
              maxDate={this.state.AllDates[this.state.AllDates.length - 1]}
              //markedDates={this.state.selected[0]}
              markedDates={this.state.selected}
            />
          </View>
        ) : null}
      </View>
    );
  };
}
function mapStateToProps(state) {
  return {
    MapToDisplay: state.theGuideReducer.MapToDisplay,
    MarkersToDisplay: state.theGuideReducer.MarkersToDisplay,
    MapRegion: state.theGuideReducer.MapRegion,
    activityIndicator: state.theGuideReducer.activityIndicator,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    FilterFavorites: state.theGuideReducer.FilterFavorites,
    FilterVisited: state.theGuideReducer.FilterVisited,
    FilterNotVisited: state.theGuideReducer.FilterNotVisited,
    FilterNotVisited: state.theGuideReducer.FilterNotVisited,
    DatesFilter: state.theGuideReducer.DatesFilter,
    PlacesFilter: state.theGuideReducer.PlacesFilter,
    ChoosePlacesList: state.theGuideReducer.ChoosePlacesList,
    GroupsFilter: state.theGuideReducer.GroupsFilter,
    GroupsHide: state.theGuideReducer.GroupsHide,
    CategoriesFilter: state.theGuideReducer.CategoriesFilter,
    displayCallout: state.theGuideReducer.displayCallout,
    polylines: state.theGuideReducer.polylines,
    SearchText: state.theGuideReducer.SearchText,
    OpenTripMapPlaces: state.theGuideReducer.OpenTripMapPlaces,
    PlacesSearchMode: state.theGuideReducer.PlacesSearchMode,
    FilterSearched: state.theGuideReducer.FilterSearched,
    GooglePlaces: state.theGuideReducer.GooglePlaces,
    Flickr: state.theGuideReducer.Flickr,
    Attractions: state.theGuideReducer.Attractions,
    Wikipedia: state.theGuideReducer.Wikipedia,
    user_info: state.theGuideReducer.user_info,
    ShowHiddenPlaces: state.theGuideReducer.ShowHiddenPlaces,
    ShowLocation: state.theGuideReducer.ShowLocation,
    CurrentLocation: state.theGuideReducer.CurrentLocation,
    FilterMustSee: state.theGuideReducer.FilterMustSee,
    PlacesToDisplay: state.theGuideReducer.PlacesToDisplay,
    ScheduleNames: state.theGuideReducer.ScheduleNames,
    ScheduleName: state.theGuideReducer.ScheduleName,
    SchedulesFilter: state.theGuideReducer.SchedulesFilter,
    Authorization: state.theGuideReducer.Authorization,
    DistanceFilter: state.theGuideReducer.DistanceFilter,
    owner_info: state.theGuideReducer.owner_info,
    creator_info: state.theGuideReducer.creator_info,
    ChooseDatesList: state.theGuideReducer.ChooseDatesList,
    CenterPlace: state.theGuideReducer.CenterPlace,
    PlaceTypeFilter: state.theGuideReducer.PlaceTypeFilter,
    OpenTripMapPlacesList: state.theGuideReducer.OpenTripMapPlacesList,
    GuideSettings: state.theGuideReducer.GuideSettings,
    DirectionsFromLocation: state.theGuideReducer.DirectionsFromLocation,
    DirectionsToLocation: state.theGuideReducer.DirectionsToLocation,
    DirectionsWaypointsLocation:
      state.theGuideReducer.DirectionsWaypointsLocation,
    TrackLocation: state.theGuideReducer.TrackLocation,
    TrackLocationStartTime: state.theGuideReducer.TrackLocationStartTime,
    TrackLocationPath: state.theGuideReducer.TrackLocationPath,
    TrackLocationLastTime: state.theGuideReducer.TrackLocationLastTime,
    RecordLocationPath: state.theGuideReducer.RecordLocationPath,
    showHiddenPlace: state.theGuideReducer.showHiddenPlace,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onShowPlaceInMap: (place) => dispatch(showPlaceInMap(place)),
    ontogglePlaceAsFavorite: (place) => dispatch(togglePlaceAsFavorite(place)),
    ontogglePlaceAsVisited: (place) => dispatch(togglePlaceAsVisited(place)),
    onSetSortBy: (sortby) => dispatch(setSortBy(sortby)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onDeletePlace: (guide_id) => dispatch(deletePlace(guide_id)),
    onSetSearchText: (searchText) => dispatch(setSearchText(searchText)),
    onToggleFavoritesFilter: (show) => dispatch(toggleFavoritesFilter(show)),
    onToggleVisitedFilter: (show) => dispatch(toggleVisitedFilter(show)),
    onToggleNotVisitedFilter: (show) => dispatch(toggleNotVisitedFilter(show)),

    onSetCurrentLocation: (location) => dispatch(setCurrentLocation(location)),
    onClearAllFilters: () => dispatch(clearAllFilters()),
    ongetChoosePlacesList: () => dispatch(getChoosePlacesList()),
    ongetChooseDatesList: () => dispatch(getChooseDatesList()),
    onSetPlacesFilter: (places) => dispatch(setPlacesFilter(places)),
    onSetCategoriesFilter: (categories) =>
      dispatch(setCategoriesFilter(categories)),
    onSetGroupsFilter: (groups) => dispatch(setGroupsFilter(groups)),
    onSetGroupsHide: (groups) => dispatch(setGroupsHide(groups)),

    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
    onGetScheduleToDisplay: (guide_id) =>
      dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onShowCallout: (_showCallout) => dispatch(showCallout(_showCallout)),
    onSearchOpenTripMapPlacesBB: (bbox, limit, types, rate) =>
      dispatch(searchOpenTripMapPlacesBB(bbox, limit, types, rate)),
    onSetOpenTripMapPlacesBB: (places) =>
      dispatch(setOpenTripMapPlacesBB(places)),
    onsetPlacesSearchMode: (searchMode) =>
      dispatch(setPlacesSearchMode(searchMode)),
    onAddSearchResultToGuide: (place, all) =>
      dispatch(addSearchResultToGuide(place, all)),
    onsetActivityIndicator: (value) => dispatch(setActivityIndicator(value)),
    onSetSearchResultsFilter: (value) =>
      dispatch(setSearchResultsFilter(value)),
    onAddPlace: (place) => dispatch(addPlace(place)),
    onSetShowHiddenPlaces: (show_hidden_places_flag) =>
      dispatch(setShowHiddenPlaces(show_hidden_places_flag)),
    onSetShowHiddenPlace: (show_hidden_places) =>
      dispatch(setShowHiddenPlace(show_hidden_places)),
    onSetShowLocation: (value) => dispatch(setShowLocation(value)),
    onToggleMustSeeFilter: (show) => dispatch(toggleMustSeeFilter(show)),
    onSetSchedulesFilter: (schedule_names) =>
      dispatch(setSchedulesFilter(schedule_names)),
    onGetScheduleNames: () => dispatch(getScheduleNames()),
    onSetDistanceFilter: (distance) => dispatch(setDistanceFilter(distance)),
    onSetCenterPlace: (value) => dispatch(setCenterPlace(value)),
    onSetPlaceTypeFilter: (value) => dispatch(setPlaceTypeFilter(value)),
    onsetDirectionsFromLocation: (value) =>
      dispatch(setDirectionsFromLocation(value)),
    onsetDirectionsToLocation: (value) =>
      dispatch(setDirectionsToLocation(value)),
    onsetDirectionsWaypointsLocation: (value) =>
      dispatch(setDirectionsWaypointsLocation(value)),
    onModifyPlace: (place) => dispatch(modifyPlace(place)),
    onSetTrackLocation: (value) => dispatch(setTrackLocation(value)),
    onSetRecordLocationPath: (value) => dispatch(setRecordLocationPath(value)),
    onSetTrackLocationPath: (value) => dispatch(setTrackLocationPath(value)),
    onSetTrackLocationLastTime: (value) =>
      dispatch(setTrackLocationLastTime(value)),
    onUpdateDocHTML: () => dispatch(updateDocHTML()),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(KMLInput);
