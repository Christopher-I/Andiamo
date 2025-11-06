import React, { Component } from "react";
import { Platform, View } from "react-native";
import { connect } from "react-redux";
import { WebView } from "react-native-webview";
import Place from "../Models/Place";
import Group from "../Models/Group";
import Appointment from "../Models/Event";
import Places from "../Models/Places";
import { DateTime } from "luxon";
//import { TextEncoder, TextDecoder, EncodingIndexes, getEncoding } from "text-decoding";
//import PropTypes from "prop-types";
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
} from "../Store/Actions/Actions";
//try kml-to-json for creating kml from json

class KMLInput extends Component {
  constructor(props) {
    super(props);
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
    // // var tj = require("@mapbox/togeojson");
    // // ///DOMParser = require("xmldom").DOMParser;
    // // let parser = new DOMParser();
    // // var kml = parser.parseFromString(kml_data);
    // // var converted = tj.kml(kml);
    // // console.log("geoJson", converted);
    // // parseGeoJSON(result);
    // // props.onHide();
    // // this.props.onGetMapToDisplay(this.props.guide_id);

    // //console.log(kml_data_json_string);
    // const kml_data_json = JSON.parse(kml_data_json_string);
    // let kml_data = kml_data_json.data;
    // // if (kml_data_json.type === "kmz") {
    // //   const pako = require("pako");
    // //   //var uint8array = pako.deflate(kml_data_json.data);
    // //   kml_data = pako.ungzip(kml_data_json.data, { to: "string" });
    // //   //kml_data = String.fromCharCode.apply(null, uint8array);
    // //   //kml_data = new TextDecoder("utf-8").decode(uint8array);
    // //   // var MyBuffer = require("buffer").Buffer;
    // //   // var zlib = require("zlib");
    // //   // var kml_data_zipped = zlib.inflate(kml_data_json.data);
    // //   // var input = new MyBuffer(kml_data_zipped);
    // //   // kml_data = zlib.inflate(input);
    // // } else
    // //console.log(kml_data);
    // var parseString = require("react-native-xml2js").parseString;
    // var parseIt = this.parseGeoJSON;
    // parseString(kml_data, function (err, result) {
    //   //console.log(result["kml"].Document[0].Folder);
    //   if (kml_data_json.type === "kmz") parseIt(result["kml"].Document[0].Folder);
    //   else parseIt(result.kml.Document);
    //   //this.props.onGetMapToDisplay(this.props.guide_id);
    // });
    const callback = this.props.route?.params?.callback;
    callback();
    this.props.navigation.goBack();
  };

  parseDocument = async (file) => {
    let fileReader = new FileReader();
    fileReader.onload = async (e) => {
      if (e.target.result.includes(`"guide":`)) parseJSON(e.target.result);
      const geoJson = kmlParser.toGeoJson(e.target.result);
      //console.log("geoJson", geoJson);
      parseGeoJSON(geoJson);
      props.onHide();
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
      JSON.stringify(window.guide_obj.attributes)
    );
    let dateGuide = DateTime.now({ zone: "utc" });
    let cur_day = 0;
    let dayDate = "";
    let last_place = null;
    let day_offset = 0;
    let rounding_to = user_info.event_time_rounding;
    if (typeof rounding_to === "undefined") rounding_to = 5;
    const sheduleMain = window.guide_obj.schedule.getScheduleToDisplay("Main");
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
      let existing_place = window.guide_obj.places.getPlacesFromName(
        json_guide.placemarks[i].name
      );
      if (existing_place === null) {
        place = new Place(window.guide_obj.places);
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
        let cat = window.guide_obj.getCategoryByName(this_category, "guide");
        if (cat !== null) {
          if (!place.Category.includes(cat.id)) place.Category.push(cat.id);
        } else {
          cat = window.guide_obj.getCategoryByName(this_category, "initial");
          if (cat !== null) {
            let cat2 = window.guide_obj.getCategoryByName(cat.name, "guide");
            if (cat2 === null) {
              window.guide_obj.addCategory(this_category);
              let catg = window.guide_obj.getCategoryByName(
                this_category,
                "guide"
              );
              if (catg !== null) {
                window.guide_obj.modifyCategory(catg, cat);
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
      // let group = window.guide_obj.getGroupByName(json_guide.guide, "guide");
      // if (group !== null) {
      //   if (!place.Group.includes(group.id)) place.Group.push(group.id);
      // } else {
      //   // if (!place.Group.includes(group.id)) {
      //   window.guide_obj.addGroup(json_guide.guide);
      //   let group = window.guide_obj.getGroupByName(json_guide.guide, "guide");
      //   if (group !== null) {
      //     group.name = json_guide.guide;
      //     group.poi_img = "152";
      //     place.Group.push(group.id);
      //     window.guide_obj.modifyGroup(group, group);
      //   }
      //   // }
      // }
      if (mode === "new") window.guide_obj.places.addPlace(place);
      else window.guide_obj.places.modifyPlace(place, place.ID);
      // Dont add place in schedule
      if (json_guide.placemarks[i].day === 0) continue;
      mode = "modify";
      let event = null;
      let existing_event = window.guide_obj.schedule.findEventByName(
        json_guide.placemarks[i].name,
        sample_json.guide
      );
      if (existing_event === null) {
        event = new Appointment(window.guide_obj.schedule);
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
      if (mode === "new") window.guide_obj.schedule.addEvent(event);
      else window.guide_obj.schedule.modifyEvent(event);
    }
    //if (sheduleMain.length === 0) window.guide_obj.schedule.copySchedule(json_guide.schedule, "Main");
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
      },
      places_map: {
        menu: false,
        info: true,
        url: false,
        attributes: false,
        center: false,
        filter: false,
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
    };
    //GuideSettings.mode = "custom_view";
    dispatch(slice1Actions.setGuideSettings({ value: GuideSettings }));
    let scheds = window.guide_obj.schedule.geScheduleNames(); //JSON.parse(JSON.stringify(ScheduleNames));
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
      const weighted_center = window.guide_obj.places.getWeightedCenter(null);
      center = {
        latitude: weighted_center.lat,
        longitude: weighted_center.lon,
      };
      guide_attributes.base_location = {
        latitude: weighted_center.lat,
        longitude: weighted_center.lon,
      };
    }

    window.guide_obj.schedule.deleteAllEvents("Main");
    if (scheds.length > 1)
      window.guide_obj.schedule.copySchedule(
        scheds[scheds.length - 2].label,
        "Main"
      );
    guide_attributes.guide_name = title;
    guide_attributes.description = desc;
    guide_attributes.access = ["Featured", "All_C"];
    guide_attributes.type = "Featured";
    window.guide_obj.attributes.modifyGuideAttributes(guide_attributes);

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

    window.guide_obj.document = home_page;
    // if (window.guide_obj.document === "") {
    //   const itinerary = window.guide_obj.createHTMLItinerary(json_guide.schedule, this.props.GuideSettings.itinerary);
    //   window.guide_obj.document = itinerary;
    // }
    dispatch(
      slice1Actions.setGuide({
        guide: null,
        fitToBounds: true,
        update_guide_attributes: true,
      })
    );
    dispatch(slice1Actions.resetHomeScreen({ value: null }));
    setTimeout(updateMustSee, 200);
  };
  updateMustSee = () => {
    const countTimesInSchedule =
      window.guide_obj.schedule.countTimesInSchedule();
    let scheds = window.guide_obj.schedule.geScheduleNames();
    // console.log("countTimesInSchedule", countTimesInSchedule);
    for (let i = 0; i < countTimesInSchedule.length; i++) {
      const place = window.guide_obj.places.getPlace(
        countTimesInSchedule[i].placeID
      );
      if (place === null) continue;
      place.MustSee = countTimesInSchedule[i].count >= (scheds.length - 1) / 2;
      window.guide_obj.places.modifyPlace(place, place.ID);
    }

    dispatch(
      slice1Actions.setGuide({
        guide: null,
        fitToBounds: true,
        update_guide_attributes: true,
      })
    );
  };
  parseGeoJSON = (geoJson) => {
    //console.log(geoJson[0]);
    for (let i = 0; i < geoJson[0].Placemark.length; i++) {
      let placeMark = geoJson[0].Placemark[i];
      //console.log(geoJson[0].Placemark[i]);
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
      //     window.guide_obj.places.addPlace("Polygon", _mapCoordinate, points, { name: name, info: info, imgURL: imgURL });
      //   }
    }
  };

  showIt = (place_id) => {
    const place = this.props.Guide.places.getPlace(place_id);
    if (place === null) return;
    let _ShowHiddenPlace = JSON.parse(
      JSON.stringify(this.props.showHiddenPlace)
    );
    _ShowHiddenPlace.push(place);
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
  render = () => {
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
            KML & KMZ
          </label>
          <input type="file" name="userFile" id="userFile" accept=".kml, .kmz" size="80"><br>
          <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js" integrity="sha512-XMVd28F1oH/O71fzwBnV7HucLxVwtxf26XV8P4wPk26EDxuGZ91N8bsOttmnomcCD3CS5ZMRL50H0GgOHvegtg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
          <script type="text/javascript">
              document.getElementById("userFile").onchange = function(e) {
              var file = e.target.files[0];
              var file_name = this.value;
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
      <View style={{ height: "100%", width: "100%" }}>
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
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(KMLInput);
