import { Component } from "react";
import { StyleSheet, View, ScrollView, Alert, Linking } from "react-native";
import { Text } from "native-base";
import Common, { Settings } from "../Common/Common";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import {
  showPlaceInMap,
  togglePlaceAsFavorite,
  togglePlaceAsVisited,
  getPlacesToDisplay,
  deletePlace,
  setSortBy,
  toggleFavoritesFilter,
  toggleVisitedFilter,
  toggleNotVisitedFilter,
  toggleMustSeeFilter,
  setCurrentLocation,
  clearAllFilters,
  getChooseDatesList,
  getChoosePlacesList,
  setPlacesFilter,
  //getDatesToDisplay,
  setDatesFilter,
  getScheduleToDisplay,
  getDocumentToDisplay,
  getMapToDisplay,
  setGuideinfoId,
  downloadGuideFb,
  setActivityIndicator,
  setScheduleName,
  setSchedulesFilter,
  setGroupsFilter,
  setCategoriesFilter,
  setDistanceFilter,
  modifyGuideAttributes,
  updateDocHTML,
  setOwnerInfo,
  setCreatorInfo,
  setShowHiddenPlace,
  setCenterPlace,
  setGuideStack,
} from "../Store/Actions/Actions";
// import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";
import { MenuItem, Menu } from "react-native-material-menu";
import { WebView } from "react-native-webview";
import Place, { Place_Source } from "../Models/Place";
import Guide from "../Models/Guide";
import DataBase from "../dataBase/liquidGuides";
import PlaceMenu from "../components/PlaceMenu";
import ModalMenu from "../components/ModalMenu";
import GooglePlaces from "../Models/GooglePlaces";
//import { createNativeWrapper } from "react-native-gesture-handler";

class HTMLReader extends Component {
  webview = null;
  constructor(props) {
    super(props);
    let nav = this.props.nav;
    this.state = {
      Mode: "readHtml",
      nav: nav,
      placeVisited: false,
      placeFavorite: false,
      visiblePlaceMenu: false,
      visibleModalMenu: false,
      ModalMenuList: [],
      nav: nav,
      ModalMenuHeading: null,
      ModalMenuImage: null,
    };
  }

  _place = null;

  // componentDidMount() {
  //   this.setState({ html: html });
  // }

  // handleWebViewNavigationStateChange = (newNavState) => {
  //   // newNavState looks something like this:
  //   // {
  //   //   url?: string;
  //   //   title?: string;
  //   //   loading?: boolean;
  //   //   canGoBack?: boolean;
  //   //   canGoForward?: boolean;
  //   // }
  //   const { url } = newNavState;
  //   if (!url) return;

  //   // handle certain doctypes
  //   if (url.includes("placelink")) {
  //console.log("url: ", url);
  //     this.webview.stopLoading();
  //     const urlParts = url.split(":");
  //console.log(urlParts[1]);
  //     this._place = this.props.Guide.places.getPlace(urlParts[1]);
  //console.log(this._place);
  //     this._placeMenu.show();
  //     this.webview.stopLoading();
  //     return;
  //   }

  //   // one way to handle a successful form submit is via query strings
  //   if (url.includes("?message=success")) {
  //     this.webview.stopLoading();
  //     // maybe close this view?
  //   }

  //   // one way to handle errors is via query string
  //   if (url.includes("?errors=true")) {
  //     this.webview.stopLoading();
  //   }

  //   // redirect somewhere else
  //   if (url.includes("google.com")) {
  //     const newURL = "https://reactnative.dev/";
  //     const redirectTo = 'window.location = "' + newURL + '"';
  //     this.webview.injectJavaScript(redirectTo);
  //   }
  // };
  _section = null;

  onShouldStartLoadWithRequest = (request) => {
    let url = request.url;
    //console.log("HTMLReader, url:", url);
    if (
      !url ||
      //url.startsWith("http") ||
      url.startsWith("/") ||
      url.startsWith("#") ||
      url.startsWith("javascript") ||
      url.startsWith("about:blank")
    ) {
      return true;
    }

    // blocked blobs
    if (url.startsWith("blob")) {
      Alert.alert("Link cannot be opened.");
      return false;
    }
    //console.log("onShouldStartLoadWithRequest", url);
    url = url.replace(/%7C/g, "|");
    const urlParts = url.split(":");
    if (url.startsWith("http") && !url.includes("www.youtube.com")) {
      //console.log("http", url);
      this.webview.stopLoading();
      this.props.nav.navigate("StreetView", {
        place: null,
        mode: "url",
        url_string: url,
        title: "URL Link",
      });
      return false;
    } else if (url.startsWith("urllink")) {
      this.webview.stopLoading();
      //console.log("urllink", urlParts[1] + ":" + urlParts[2]);

      //Linking.openURL(urlParts[1] + ":" + urlParts[2]);
      if (urlParts[1].startsWith("http"))
        if (url.includes("place_id=")) {
          const parts = url.split("=");
          //console.log("parts", parts);
          GooglePlaces.getMoreDetails(this.getMoreDetailsCallback, parts[1]);
          return false;
        }
      this.props.nav.navigate("StreetView", {
        place: null,
        mode: "url",
        url_string: urlParts[1] + ":" + urlParts[2],
        title: "URL Link",
      });
      return false;
    } else if (url.startsWith("placemenulink")) {
      //console.log(url);
      this.webview.stopLoading();
      this._place = this.props.Guide.places.getPlace(urlParts[1]);
      if (this._place == null) return false;
      this.setState({
        ...this.state,
        placeVisited: this._place.Visited,
        placeFavorite: this._place.Favorite,
      });
      //this._placeMenu.show();
      //this.setState({ visiblePlaceMenu: true });
      this.createPlaceMenu();
      return false;
    } else if (url.startsWith("http") && !url.includes("www.youtube.com")) {
      this.webview.stopLoading();
      this.state.nav.navigate("PlacesStack");
      return false;
    } else if (url.startsWith("placelink")) {
      this.webview.stopLoading();
      //console.log("urlParts[1]", urlParts[1]);
      this._place = this.props.Guide.places.getPlace(urlParts[1]);
      //console.log("this._place", this._place);
      const text = this._place.Info;
      //console.log("placelink", text);
      global.HTMLContentName = "Place Info";
      let html = this._place.createPlaceDetailsHTML(
        text,
        null,
        this.props.Guide,
        this._place.scheduledDates
      );
      //console.log("html", html);
      this.state.nav.push("HTMLViewer", {
        html: html,
        place: this._place,
        title: "Place Info",
        last_html: this.props.html,
      });
      return false;
    } else if (url.startsWith("directionslink")) {
      this.webview.stopLoading();
      //console.log("urlParts[1]", urlParts[1]);
      if (!urlParts[1].includes("|")) return false;
      let d_places = urlParts[1].split("|");
      let place_to = this.props.Guide.places.getPlace(d_places[1]);
      if (place_to == null) return;
      let place_from = this.props.Guide.places.getPlace(d_places[0]);
      if (place_from == null) return;
      let waypoints = "";
      let action = `https://www.google.com/maps/dir/?api=1&origin=${place_from.Lat},${place_from.Longi}&destination=${place_to.Lat},${place_to.Longi}${waypoints}`;
      //let action = `https://www.google.com/maps/dir/?api=1&destination=${place_to.Lat},${place_to.Longi}`;
      Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
      return false;
    } else if (url.startsWith("weatherlink")) {
      this.webview.stopLoading();
      //console.log("urlParts[1]", urlParts[1]);
      this._place = this.props.Guide.places.getPlace(urlParts[1]);
      if (this._place == null) return;
      let action = `https://www.wunderground.com/forecast/${this._place.Lat},${this._place.Longi}`;
      Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
      return false;
    } else if (url.startsWith("placemoreinfolink")) {
      console.log("placemoreinfolink", url, urlParts);
      this.webview.stopLoading();
      this._place = this.props.Guide.places.getPlace(urlParts[1]);
      //const text = this._place.Info;
      //global.HTMLContentName = "Place More Info";
      //console.log("placemoreinfolink", link);
      let link = this._place.getFirstHLink();
      console.log("placemoreinfolink", link);
      if (link != "")
      {
        try {
          // const canOpen = await Linking.canOpenURL(link);
          //   console.log(canOpen); // it returns true
          //   if (canOpen) {
              Linking.openURL(link)
      .catch(err => console.error('An error occurred', err));
            // }
          } catch (error) {
            console.log("error opening site ");
          }
      }
        // this.props.nav.navigate("StreetView", {
        //   place: null,
        //   mode: "url",
        //   url_string: link,
        //   title: "Place Info",
        // });
      else {
        const text = this._place.Info;
        let html = this._place.createPlaceDetailsHTML(
          text,
          null,
          this.props.Guide,
          this._place.scheduledDates
        );
        this.state.nav.push("HTMLViewer", {
          html: html,
          place: this._place,
          title: "Place Info",
          last_html: this.props.html,
        });
      }
      return false;
    } else if (url.startsWith("placeslink")) {
      this.webview.stopLoading();
      //console.log("urlParts[1]", urlParts[1]);
      const placeIDs = urlParts[1].split(",");
      const places = this.props.Guide.places.getPlacesFromIDs(placeIDs);
      //this.props.onShowPlaceInMap(this._place);
      this.props.onSetPlacesFilter(places);
      this.props.onGetPlacesToDisplay(this.props.guide_id);
      this.state.nav.navigate("PlacesStack", { places: places });
      return false;
    } else if (url.startsWith("maplink")) {
      this.webview.stopLoading();
      //this._place = this.props.Guide.places.getPlace(urlParts[1]);
      //console.log("maplink url, urlParts[1]", url, urlParts[1]);
      const parts1 = urlParts[1].replace("%7C", "|");
      const placeParts = parts1.split("|");

      //console.log("maplink placeParts", placeParts);
      if (placeParts.length < 3) return false;

      let placeIDs = placeParts[0].split(",");
      if (placeParts[0] == "") placeIDs = [];

      let GroupIDs = placeParts[1].split(",");
      if (placeParts[1] == "") GroupIDs = [];
      let CategoryIDs = placeParts[2].split(",");
      if (placeParts[2] == "") CategoryIDs = [];
      const places = this.props.Guide.getGroupAndCategoryPlaces(
        placeIDs,
        [],
        []
      );
      //console.log("CategoryIDs", CategoryIDs);
      this.props.onClearAllFilters();
      if (places.length > 0) {
        if (places.length === 1) {
          this.props.onSetShowHiddenPlace([places[0]]);
          this.state.nav.navigate("MapStack", { places: [places[0]] });
        } else this.props.onSetPlacesFilter(places);
      } else if (GroupIDs.length > 0) this.props.onSetGroupsFilter(GroupIDs);
      else if (CategoryIDs.length > 0)
        this.props.onSetCategoriesFilter(CategoryIDs);
      if (placeParts.length > 3) {
        for (let i = 3; i < placeParts.length; i++) {
          if (placeParts[i] == "Favorites")
            this.props.onToggleFavoritesFilter(true);
          if (placeParts[i] == "Visited")
            this.props.onToggleVisitedFilter(true);
          if (placeParts[i] == "NotVisited")
            this.props.onToggleNotVisitedFilter(true);
          if (placeParts[i] == "MustSee")
            this.props.onToggleMustSeeFilter(true);
          if (placeParts[i].includes("distance")) {
            const distanceParts = placeParts[i].split("=");
            const dis = parseFloat(distanceParts[1]);
            //console.log("maplink", distanceParts, distanceParts[1], parseFloat(distanceParts[1]));
            this.props.onSetDistanceFilter(parseFloat(distanceParts[1]));
          }
          if (placeParts[i].includes("schedule")) {
            const schedulesParts = placeParts[i].split("=");
            const schedule = schedulesParts[1];
            const AllScheduledPlaces =
              this.props.Guide.getAllScheduledPlaces(schedule);
            let hiddenPlacesToShow = [];
            AllScheduledPlaces.forEach((p) => {
              if (p.Hidden === true) hiddenPlacesToShow.push(p);
            });
            this.props.onSetShowHiddenPlace(hiddenPlacesToShow);
            this.props.onSetScheduleName(schedule);
            this.props.onSetSchedulesFilter([
              { label: schedule, value: schedule },
            ]);
          }
          if (placeParts[i].includes("day=") && parts1.includes("|day=")) {
            const dayParts = placeParts[i].split("=");
            const dayTime = parseInt(dayParts[1]);
            //console.log("maplink, schedule ", dayTime);
            const date = new Date(dayTime);
            const day_string = `${Settings.DAYS[date.getDay()]}, ${
              Settings.MONTHS[date.getMonth()]
            }, ${date.getDate()}, ${date.getFullYear()}`;
            const day_entry = {
              label: day_string,
              value: dayTime,
              //id: "9999999",
            };
            const AllScheduledPlaces = this.props.Guide.getAllScheduledPlaces(
              this.props.ScheduleName,
              dayTime
            );
            let hiddenPlacesToShow = [];
            AllScheduledPlaces.forEach((p) => {
              if (p.Hidden === true) hiddenPlacesToShow.push(p);
            });
            this.props.onSetShowHiddenPlace(hiddenPlacesToShow);
            this.props.onSetDatesFilter([day_entry]);
          }
        }
      }
      //this.props.onGetMapToDisplay(this.props.guide_id);
      this.state.nav.navigate("MapStack");
      //this.state.nav.navigate("MapStack", { places: places });
      return false;
    } else if (url.startsWith("streetviewlink")) {
      this.webview.stopLoading();
      this._place = this.props.Guide.places.getPlace(urlParts[1]);
      this.showStreetView();
      // this.state.nav.navigate("StreetView", {
      //   place: this._place,
      //   title: "Street View",
      // });
      return false;
    } else if (url.startsWith("sectionlink")) {
      this.webview.stopLoading();
      let sectionlink = urlParts[1];
      //global.HTMLContentName = "Section";
      //const names = urlParts[1].split(",");
      //console.log("sectionlink", sectionlink);
      let section = this.props.Guide.findSection(sectionlink);
      if (section == null) {
        Alert.alert("section not found");
        return false;
      }
      this._section = section;
      //console.log(urlParts[1], section);
      //let html = this.props.Guide.getsectionHTML(section);
      let html = section.html;
      this.state.nav.push("HTMLViewer", {
        html: html,
        section: section,
        title: section.Title,
        edit_callback: this.section_view_callback,
      });
      return false;
    } else if (url.startsWith("imagelink")) {
      this.webview.stopLoading();
      let Image_url = urlParts[1] + ":" + urlParts[2];
      //global.HTMLContentName = "Image";
      if (url.includes("https://drive.google.com")) {
        const video_parts = url.split("/");
        Image_url = `https://docs.google.com/uc?export=download&id=${video_parts[5]}`;
      }
      const html = Place.createImageHTML(Image_url, null, "medium");
      //console.log("imagelink", html);
      this.state.nav.push("HTMLViewer", {
        html: html,
        title: "Image",
        last_html: this.props.html,
      });
      return false;
    } else if (url.startsWith("guidelink")) {
      this.webview.stopLoading();
      this.loadGuide(urlParts[1]);
      //console.log("guidelink", urlParts);
      //this.state.nav.push("MainScreen", { load_guide_info_id: urlParts[1] });
      return false;
    } else if (url.startsWith("schedulelink")) {
      this.webview.stopLoading();
      let scheduleName = urlParts[1]; //to be used later
      scheduleName = scheduleName.replace(/%20/g, " ");
      //this.props.onSetScheduleName(scheduleName);
      //this.props.onGetScheduleToDisplay(this.props.guide_id);
      ////////////
      const schedule = [{ label: scheduleName, value: scheduleName }];
      //console.log("schedulelink, urlParts[0]:", urlParts[0]);
      //console.log("schedulelink, schedule:", schedule);
      this.props.onClearAllFilters();
      this.props.onSetSchedulesFilter(schedule);
      this.props.onSetScheduleName(scheduleName);
      this.props.onGetPlacesToDisplay(this.props.guide_id);
      this.props.onGetMapToDisplay(this.props.guide_id);
      this.props.onGetScheduleToDisplay(this.props.guide_id);
      ///////////////
      this.state.nav.navigate("ScheduleStack");
      return false;
    } else if (url.startsWith("itinerarylink")) {
      this.webview.stopLoading();
      let itineraryName = urlParts[1];
      //("itineraryName", itineraryName);
      itineraryName = itineraryName.replace(/%20/g, " ");
      //console.log("itineraryName", itineraryName);
      const itinerary = [{ label: itineraryName, value: itineraryName }];
      //console.log("itinerary", itinerary);
      //this.props.onGetScheduleToDisplay(this.props.guide_id);
      const html = this.props.Guide.createHTMLItinerary(
        itineraryName,
        this.props.GuideSettings.itinerary
      );

      this.props.onClearAllFilters();

      if (itineraryName.endsWith("_m")) {
        let group = this.props.Guide.findGroupFromName(itineraryName);
        if (group !== null) this.props.onSetGroupsFilter([group.id]);
      } else this.props.onSetSchedulesFilter(itinerary);
      let title = "Itinerary";
      if (itineraryName.endsWith("_m"))
        title = itineraryName.substring(0, itineraryName.length - 2);
      this.props.onSetScheduleName(itineraryName);
      //console.log("itineraryName", itineraryName);
      //console.log("itinerary", itinerary);
      this.props.onGetPlacesToDisplay(this.props.guide_id);
      this.props.onGetMapToDisplay(this.props.guide_id);
      this.props.onGetScheduleToDisplay(this.props.guide_id);

      this.state.nav.push("HTMLViewer", {
        html: html,
        title: title,
        last_html: this.props.html,
      });
      return false;
    } else if (url.startsWith("videolink")) {
      this.webview.stopLoading();
      let video_url = urlParts[1] + ":" + urlParts[2];
      //("videolink", urlParts);
      let video_html = "";

      //src="${video_url}">
      //console.log("videolink: url, video_url", url, video_url);
      if (
        video_url.includes("https://www.youtu") ||
        video_url.includes("https://youtu")
      ) {
        let video_url_parts = video_url.split("/");

        // video_html = `<iframe style="max-width: 100%; width: 640px; height: 480px;"
        //                   src="https://www.youtube.com/embed/${
        //                     video_url_parts[video_url_parts.length - 1]
        //                   }?autoplay=1" frameborder="0" allowfullscreen="allowfullscreen">
        //               </iframe>`;
        const videoId = video_url_parts[video_url_parts.length - 1];
        const youtubeAppUrl = `vnd.youtube://watch?v=${videoId}`;
        const youtubeWebUrl = `https://www.youtube.com/watch?v=${videoId}`;
        Linking.openURL(youtubeAppUrl).catch(() =>
          Linking.openURL(youtubeWebUrl)
        );
        return false;
        // video_html = `
        //             <!DOCTYPE html>
        //             <html>
        //             <head>
        //               <meta name="viewport" content="width=device-width, initial-scale=1.0">
        //               <style>
        //                 body { margin: 0; padding: 0; overflow: hidden; }
        //                 iframe { width: 100%; height: 100%; }
        //               </style>
        //             </head>
        //             <body>
        //               <iframe 
        //                 src="https://www.youtube.com/embed/${video_url_parts[video_url_parts.length - 1]}?playsinline=1" 
        //                 frameborder="0" 
        //                 allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" 
        //                 allowfullscreen
        //                 referrerpolicy="strict-origin-when-cross-origin"
        //               ></iframe>
        //             </body>
        //             </html>
        //           `;
      } else if (url.includes("https://drive.google.com")) {
        const video_parts = url.split("/");
        video_url = `https://docs.google.com/uc?export=download&id=${video_parts[5]}`;
        video_html = `<video width="640" height="480" controls="controls" controlsList="nodownload" autoplay>
                      <source src="${video_url}" type="video/mp4">
                        Video format not supported use mp4, WebM or Ogg.
                      </video>`;
      } else {
        let videoType = "video/mp4";
        if (video_url.toUpperCase().endsWith("MP4")) videoType = "video/mp4";
        else if (video_url.toUpperCase().endsWith("WEBM"))
          videoType = "video/webm";
        else if (video_url.toUpperCase().endsWith("OGG"))
          videoType = "video/ogg";

        // else {
        //   Alert.alert("Video format not supported use mp4, WebM, Youtube or Ogg.");
        //   return false;
        // }
        video_html = `<video width="640" height="480" controls="controls" controlsList="nodownload" autoplay>
                        <source src="${video_url}" type="${videoType}">
                          Video format not supported use mp4, WebM or Ogg.
                      </video>`;
      }
      //console.log("video_html", video_html);
      //global.HTMLContentName = "Video";
      this.state.nav.push("HTMLViewer", {
        html: video_html,
        title: "Video",
        last_html: this.props.html,
      });
      return false;
    } else if (url.startsWith("audiolink")) {
      //console.log("audiolink", url);
      this.webview.stopLoading();
      let audio_url = urlParts[1] + ":" + urlParts[2];

      //https://drive.google.com/file/d/16r6VCiwiT-UT7AUD8aYdwSyhjtyxRS0f/view?usp=sharing
      //audio_url = "https://docs.google.com/uc?export=download&id=16r6VCiwiT-UT7AUD8aYdwSyhjtyxRS0f";
      if (audio_url.startsWith("https://drive.google.com")) {
        const audio_parts = audio_url.split("/");
        audio_url = `https://docs.google.com/uc?export=download&id=${audio_parts[5]}`;
      }
      let audioType = "audio/mpeg";
      if (audio_url.toUpperCase().endsWith("WAV")) audioType = "audio/wav";
      else if (audio_url.toUpperCase().endsWith("OGG")) audioType = "audio/ogg";
      else if (audio_url.toUpperCase().endsWith("MP3"))
        audioType = "audio/mpeg";
      else audioType = "audio/mp4";
      // else {
      //   Alert.alert("Audio format not supported use mp3, wav, m4a or ogg.");
      //   false;
      // }
      const audio_html = `<audio controls="controls" controlsList="nodownload" autoplay style="max-width: 100%; width: 800px;">
        <source src="${audio_url}" type="${audioType}">
      Audio format not supported use mp3, wav, m4a or ogg.
      </audio>`;

      //global.HTMLContentName = "Audio";
      this.state.nav.push("HTMLViewer", {
        html: audio_html,
        title: "Audio",
        last_html: this.props.html,
      });
      return false;
    }
    // list of schemas we will allow the webview
    // to open natively
    if (
      url.startsWith("whatsapp:") ||
      url.startsWith("tel:") ||
      url.startsWith("mailto:") ||
      url.startsWith("maps:") ||
      url.startsWith("geo:") ||
      url.startsWith("sms:")
    ) {
      //console.log(url);
      Linking.openURL(url).catch((er) => {
        Alert.alert("Failed to open Link: " + er.message);
      });
      return false;
    }

    // let everything else be handled by the webview
    return true;
  };

  section_view_callback = () => {
    //this._section.html = html;
    //console.log("section_view_callback");
    this.state.nav.navigate("HTMLEditor", {
      html: this._section.html,
      callback: this.section_edit_callback,
    });
  };

  section_edit_callback = (html) => {
    //console.log("section_edit_callback");
    this._section.html = html;
  };

  _attributes = null;
  loadGuide = (guide_info_id) => {
    this.props.onsetActivityIndicator(true);
    //console.log("loadGuide", guide_info_id);
    DataBase.readGuideTransaction(
      guide_info_id,
      this.readGuideDataReturnNew,
      this.props.user_info.uid
    );
  };

  readGuideDataReturnNew = (res) => {
    //console.log("readGuideDataReturnNew HTMLReader", res.guide_id);
    this.props.onsetActivityIndicator(false);
    if (res.pass == true) {
      let GuideObj = new Guide(res.guide_id);
      const guide_json = res.res.data;
      var guide_obj = JSON.parse(guide_json);

      this.props.onSetGuideinfoId(this.state.guide_info_id);
      const decoded = GuideObj.decodeGuideFb(guide_obj, res.infoDoc);
      if (decoded == true) {
        GuideObj.schedule.getPlaces_InSchedule();
        this.props.onDownloadGuideFb(
          res.guide_id,
          GuideObj.attributes,
          GuideObj,
          res.infoDoc
        );
        let html = "";
        this.props.onModifyGuideAttributes(res.infoDoc);
        this.props.onUpdateDocHTML();
        this.props.onSetOwnerInfo(res.owner_info);
        this.props.onSetCreatorInfo(res.creator_info);
        let temp = this.props.GuideStack;
        temp.push(res.guide_info_id);
        this.props.onSetGuideStack(temp);
      } else {
        //console.log("decode failed");
      }
    } else {
      // //console.log(res.res);
    }
    this.props.onSetGuideinfoId(res.guide_info_id);
    this.setState({
      ready: true,
      document_html: this.props.Guide.document,
    });
    //console.log("readGuideDataReturnNew", res.guide_id);
    //if (this.props.navigation.state.routeName == "MainScreen") console.log("MainScreen");

    this.state.nav.push("MainScreen");
  };
  // readGuideInfoCallback = (res) => {
  //   //console.log("readGuideInfoCallback", res);
  //   //selectedAccess("selectGuide", item);
  //   this._attributes = res.res;
  //   this.props.onSetGuideinfoId(res.res.id);
  //   DataBase.readGuideData(res.res.guide_id, this.readGuideDataReturn);
  // };

  readGuideDataReturn = (res) => {
    //console.log("readGuideDataReturn", res.pass);
    this.props.onsetActivityIndicator(false);
    if (res.pass == true) {
      let GuideObj = new Guide(this.state.new_guide_id);
      const guide_json = res.res.data;
      //selectedAccess("res:", guide_json.length);
      //console.log("this._attributes", this._attributes);
      var guide_obj = JSON.parse(guide_json);
      const decoded = GuideObj.decodeGuideFb(guide_obj, this._attributes);
      if (decoded == true) {
        GuideObj.schedule.getPlaces_InSchedule();
        //selectedAccess("guide_obj.attributes", guide_obj.attributes);
        //selectedAccess("res.guide_id", res.guide_id);
        //selectedAccess("this._attributes", this._attributes);
        this.props.onDownloadGuideFb(
          res.guide_id,
          GuideObj.attributes,
          GuideObj,
          this._attributes
        );
      } else {
        //console.log("decode failed");
      }
    } else {
      ////console.log(res.res);
    }
    this.state.nav.navigate('BottomTabs', { screen: 'MainScreen'});
  };

  _placeMenu = null;

  setMenuRef = (ref) => {
    this._placeMenu = ref;
  };

  hideMenu = () => {
    this._placeMenu.hide();
  };

  showMenu = () => {
    this._placeMenu.show();
  };

  // showPlaceInMap = () => {
  //   this._placeMenu.hide();
  //   this.props.onShowPlaceInMap(this._place);
  //   this.state.nav.navigate("MapStack");
  // };

  showPlaceInMap = () => {
    this._placeMenu.hide();
    this.props.onSetShowHiddenPlace([this._place]);
    this.state.nav.navigate("MapStack", { places: [this._place] });
  };

  setCurrentLocation = () => {
    this._placeMenu.hide();
    const location = {
      latitude: parseFloat(this._place.Lat),
      longitude: parseFloat(this._place.Longi),
    };
    this.props.onSetCurrentLocation(location);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  showStreetView = () => {
    this._placeMenu.hide();
    let action = `http://maps.google.com/maps?q=&layer=c&cbll=${this._place.Lat},${this._place.Longi}&cbp=11,0,0,0,0`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
    //this.state.nav.navigate("StreetView", { place: this._place, title: "Street View" });
  };

  showGoogleMaps = () => {
    this._placeMenu.hide();
    const latitude = this._place.Lat;
    const longitude = this._place.Longi;
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    Linking.openURL(url)
      .catch(err => console.error('An error occurred', err));
    // this.props.nav.navigate("StreetView", {
    //   place: this._place,
    //   mode: "map",
    //   title: "Goggle Maps",
    // });
  };

  showWebImages = () => {
    let action = `https://www.google.com/search?tbm=isch&q=${this._place.Name}`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
  };

  showWebVideos = () => {
    let action = `https://www.youtube.com/results?search_query=${this._place.Name}`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
  };

  showWebArticles = () => {
    let action = `http://www.google.com/search?q=${this._place.Name}`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
  };

  goToYelp = () => {
    this._placeMenu.hide();
    this.props.nav.navigate("StreetView", {
      place: this._place,
      mode: "yelp",
      title: "Yelp",
    });
  };

  goToFourSquare = () => {
    this._placeMenu.hide();
    this.props.nav.navigate("StreetView", {
      place: this._place,
      mode: "four_square",
      title: "Four Square",
    });
  };

  goToHappyCow = () => {
    this._placeMenu.hide();
    this.props.navigation.navigate("StreetView", {
      place: this._place,
      mode: "happy_cow",
      title: "Happy Cow",
    });
  };

  editPlace = () => {
    this._placeMenu.hide();
    this.state.nav.navigate("PlaceEdit", {
      place: this._place,
      mode: "UPDATE",
    });
  };

  showBirdsEyeView = () => {
    this._placeMenu.hide();
    this.state.nav.navigate("BirdsEyeView", { place: this._place });
  };
  showPlaceAttributes = () => {
    this._placeMenu.hide();
    const text = this._place.Info;
    const html = this._place.createPlaceDetailsHTML(
      text,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      this.props.Guide,
      this._place.scheduledDates
    );
    this.state.nav.push("HTMLViewer", {
      html: html,
      place: this._place,
      title: "Place Attributes",
      last_html: this.props.html,
    });
    //this.state.nav.navigate("PlaceDetails", { place: this._place });
  };

  showPlaceInfo = () => {
    if (this._place == null) {
      console.log("this._place == null");
      return;
    }
    const html = this._place.Info;
    this.state.nav.push("HTMLViewer", {
      html: html,
      place: this._place,
      title: "Place Info",
    });
  };

  showPlaceMoreInfo = () => {
    this._placeMenu.hide();
    let link = this._place.getFirstHLink();
    //console.log("link", link);
    if (link != "") {
      if (link.includes("place_id=")) {
        const parts = link.split("=");
        //console.log("parts", parts);
        GooglePlaces.getMoreDetails(this.getMoreDetailsCallback, parts[1]);
        return false;
      }
      this.props.nav.navigate("StreetView", {
        place: null,
        mode: "url",
        url_string: link,
        title: "Place Info",
      });
    } else {
      const text = this._place.Info;
      let html = this._place.createPlaceDetailsHTML(
        text,
        null,
        this.props.Guide,
        this._place.scheduledDates
      );
      this.state.nav.push("HTMLViewer", {
        html: html,
        place: this._place,
        title: "Place Info",
      });
    }
    return false;
  };

  getMoreDetailsCallback = (place_id, details) => {
    if (details === null) return;
    let link = "";
    //console.log("getMoreDetailsCallback", details);
    if (typeof details.url != "undefined") {
      if (details.url.includes(";")) {
        const urls = details.url.split(";");
        link = `${urls[0]}`;
      } else link = `${details.url}`;
    }
    //console.log("getMoreDetailsCallback", link);
    if (link !== "") {
      this.state.nav.navigate("StreetView", {
        place: null,
        mode: "url",
        url_string: link,
        title: "Place URL",
      });
    }
  };

  displayMoreInfo = () => {
    if (this._place == null) return false;
    if (this._place.getFirstHLink() == "") return false;
    else return true;
  };

  deletePlace = () => {
    this._placeMenu.hide();
    Alert.alert(
      "Confirmation",
      "Confirm Delete Place?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this.props.onDeletePlace(this._place) },
      ],
      { cancelable: false }
    );
  };

  addPlaceToSchedule = () => {
    this._placeMenu.hide();
    //console.log("this._event", this._event);
    this.state.nav.navigate("EventEdit", {
      mode: "ADD",
      event: null,
      place: this._place,
    });
  };

  showPlaceInSchedule = () => {
    this._placeMenu.hide();
    if (this._place.scheduledDates.length == 0) {
      Alert.alert(
        "Place is not in Schedule",
        "Add it to the schedule",
        [
          {
            text: "OK",
            style: "cancel",
          },
        ],
        { cancelable: false }
      );
      return;
    }
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.state.nav.navigate("ScheduleStack", { place: this._place });
  };

  togglePlaceAsFavorite = () => {
    this._placeMenu.hide();
    this.props.ontogglePlaceAsFavorite(this._place);
  };
  togglePlaceAsVisited = () => {
    this._placeMenu.hide();
    this.props.ontogglePlaceAsVisited(this._place);
  };

  ShowHome = () => {
    this.state.nav.navigate('BottomTabs', { screen: 'MainScreen'});
  };

  ShowPlaces = () => {
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.state.nav.navigate("PlacesStack");
  };

  ShowMap = () => {
    //this.props.onGetMapToDisplay(this.props.guide_id);
    this.state.nav.navigate("MapStack");
  };

  ShowSchedule = () => {
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.state.nav.navigate("ScheduleStack");
  };

  editMode = () => {
    //console.log("HTMLReader editMode, this.state.html");
    this.state.nav.navigate("HTMLEditor", {
      html: this.state.html,
      callback: this.editHtmlCallback,
    });
  };

  editHtmlCallback = (html) => {
    this.setState({ html: html });
  };

  batchSaveGuideCallback = (res) => {
    if (res.pass != true) {
      //console.log("batchSaveGuideCallback: Error saving guide");
      return;
    }
    //console.log("batchSaveGuideCallback: Success", res.pass);
    this.props.onModifyGuide(this.props.Guide);
  };

  showText = () => {
    //console.log("HTML: ", this.state.html);
  };

  onNavigationStateChange = (navState) => {
    //console.log("canGoBack", navState.canGoBack);
    this.setState({
      canGoBack: navState.canGoBack,
    });
  };

  toggleMenu = () => {
    this.setState({ visiblePlaceMenu: false });
    //console.log("toggleMenu", this.state.visiblePlaceMenu);
  };

  testURL = (place) => {
    if (typeof place === "undefined" || place === null) return;
    const url = place.Hlink;
    if (typeof url !== "undefined");
    Linking.openURL(url).catch((er) => {
        Alert.alert("Failed to open Link");
    });
    // this.props.nav.navigate("StreetView", {
    //   place: null,
    //   mode: "url",
    //   url_string: url,
    //   title: "URL link",
    // });
  };

  createPlaceMenu = () => {
    const place = this._place;
    let favorite = false;
    let visited = false;
    let display = true;
    if (place != null) {
      favorite = place.Favorite;
      visited = place.Visited;
      display = place.PType == "Icon";
    }
    let menuList = [
      {
        label: "Center in Map",
        method: this.showPlaceInMap,
        icon: null,
        visible: true,
      },
      {
        label: "Show Place Info",
        method: this.showPlaceAttributes,
        icon: null,
        visible: true,
      },
      // { label: "Show Place Info", method: this.showPlaceInfo, icon: null, visible: true },
      {
        label: "Show Place URL",
        method: () => this.testURL(place),
        icon: null,
        visible: true,
      },
      {
        label: "Set as current location",
        method: this.setCurrentLocation,
        icon: null,
        visible: display,
      },

      // { label: "Add to Guide", method: this.addResultToguide, icon: null, visible: this.isSearchResult() },

      {
        label: "Add to Schedule",
        method: this.addPlaceToSchedule,
        icon: null,
        visible: !this.isSearchResult(),
      },
      {
        label: "Web Resources...",
        method: this.createWebMenu,
        icon: null,
        visible: display,
      },
      {
        label: "Edit place",
        method: this.editPlace,
        icon: null,
        visible: this.props.user_info.edit_mode != "Off",
      },
      {
        label: "Delete Place",
        method: this.deletePlace,
        icon: null,
        visible:
          this.isSearchResult() != true &&
          this.props.user_info.edit_mode != "Off",
      },
      // { label: "Weather Forecast", method: this.weatherForecastPlace, icon: null, visible: true },
      // { label: "Show Street View", method: this.showStreetView, icon: null, visible: display },
      // { label: "Show in google Maps", method: this.showGoogleMaps, icon: null, visible: display },
      // { label: "Show Images from Web", method: this.showWebImages, icon: null, visible: display },
      // { label: "Show Videos from Web", method: this.showWebVideos, icon: null, visible: display },
      // { label: "Show Articles from Web", method: this.showWebArticles, icon: null, visible: display },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Place Menu",
      ModalMenuImage: null,
      ModalMenuPlace: place,
    });
  };

  createWebMenu = () => {
    const place = this._place;
    let favorite = false;
    let visited = false;
    let display = true;
    if (place != null) {
      favorite = place.Favorite;
      visited = place.Visited;
      display = place.PType == "Icon";
    }
    let menuList = [
      {
        label: "Show Street View",
        method: this.showStreetView,
        icon: null,
        visible: display,
      },
      {
        label: "Weather Forecast",
        method: this.weatherForecastPlace,
        icon: null,
        visible: true,
      },
      {
        label: "Show in google Maps",
        method: this.showGoogleMaps,
        icon: null,
        visible: display,
      },
      {
        label: "Show Images from Web",
        method: this.showWebImages,
        icon: null,
        visible: display,
      },
      {
        label: "Show Videos from Web",
        method: this.showWebVideos,
        icon: null,
        visible: display,
      },
      {
        label: "Show Articles from Web",
        method: this.showWebArticles,
        icon: null,
        visible: display,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Google Maps Menu",
      ModalMenuImage: null,
      ModalMenuPlace: null,
    });
  };

  _from_loc = null;
  _waypoints = [];

  showDirectionsPlace = () => {
    this.showDirections({ Lat: this._place.Lat, Longi: this._place.Longi });
  };

  showDirections = (to_loc) => {
    let waypoints = "";
    if (this._waypoints.length !== 0) {
      waypoints = "&waypoints=";
      for (let i = this._waypoints.length - 1; i >= 0; i--) {
        waypoints += waypoints === "&waypoints=" ? "" : "|";
        waypoints += `${this._waypoints[i].Lat},${this._waypoints[i].Longi}`;
      }
    }
    let action = `https://www.google.com/maps/dir/?api=1&destination=${to_loc.Lat},${to_loc.Longi}${waypoints}`;
    if (this._from_loc !== null)
      action = `https://www.google.com/maps/dir/?api=1&origin=${this._from_loc.Lat},${this._from_loc.Longi}&destination=${to_loc.Lat},${to_loc.Longi}${waypoints}`;
    //console.log(action);
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
    this._from_loc = null;
    this._waypoints = [];
  };

  fromDirectionsPlace = () => {
    this._from_loc = { Lat: this._place.Lat, Longi: this._place.Longi };
    this._waypoints = [];
  };

  addWayPointPlace = () => {
    this._waypoints.push({ Lat: this._place.Lat, Longi: this._place.Longi });
  };

  weatherForecastPlace = () => {
    let action = `https://www.wunderground.com/forecast/${this._place.Lat},${this._place.Longi}`;
    Linking.openURL(action)
      .catch(err => console.error('An error occurred', err));
  };

  isSearchResult = (source) => {
    if (source != null)
      return (
        source == Place_Source.OPENTRIPMAP ||
        source == Place_Source.GOOGLEPLACES ||
        source == Place_Source.FLICKR ||
        source == Place_Source.WIKIPEDIA ||
        source == Place_Source.ATTRACTION
      );
    if (this._place == null) return false;
    return (
      this._place.Source == Place_Source.OPENTRIPMAP ||
      this._place.Source == Place_Source.GOOGLEPLACES ||
      this._place.Source == Place_Source.FLICKR ||
      this._place.Source == Place_Source.WIKIPEDIA ||
      this._place.Source == Place_Source.ATTRACTION
    );
  };
  toggleModalMenu = () => {
    this.setState({ visibleModalMenu: false });
  };

  render() {
    let initHTML = this.props.html;
    let customBgDecl = "";

    if (initHTML != null && typeof initHTML != "undefined") {
      // Preserve any guide-authored <!--background-color: ...--> override
      // so custom guide backgrounds still win.
      const token = "background-color: #ffffff;";
      let index1 = initHTML.indexOf("<!--background-color:");
      if (index1 != -1) {
        customBgDecl = initHTML.substring(index1 + 4, index1 + token.length + 4);
      }
      index1 = initHTML.indexOf("<!--background-image:");
      if (index1 != -1) {
        customBgDecl = initHTML.substring(index1 + 4, index1 + token.length + 4);
      }
    } else {
      initHTML = "";
    }

    const fontZoom = 250 * (this.props.ContentFontZoom / 100);

    // Modernized HTML scaffold — mirrors SEMANTIC_COLORS from src/theme/tokens.js
    // so every HTML surface in the app (home, place details, tickets, help)
    // renders in the same design system vocabulary as the native screens.
    const head = `
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
      <meta http-equiv="Referrer-Policy" content="strict-origin-when-cross-origin">
      <style type="text/css">
        :root {
          --bg: #FAFAFA;
          --surface: #FFFFFF;
          --surface-sunken: #F4F4F5;
          --on-bg: #18181B;
          --on-surface: #18181B;
          --on-surface-muted: #71717A;
          --on-surface-faint: #A1A1AA;
          --border: #E4E4E7;
          --accent: #2F6FE5;
          --accent-subtle: #E6EEFB;
          --radius-lg: 20px;
          --radius-md: 10px;
        }
        * { box-sizing: border-box; }
        html {
          -webkit-text-size-adjust: 100%;
          font-size: ${fontZoom}%;
        }
        body {
          margin: 0;
          padding: 24px 20px 64px;
          background: var(--bg);
          ${customBgDecl}
          color: var(--on-bg);
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text",
            "Helvetica Neue", Arial, sans-serif;
          font-size: 16px;
          line-height: 1.55;
          -webkit-font-smoothing: antialiased;
        }
        h1, h2, h3, h4, h5 {
          color: var(--on-bg);
          letter-spacing: -0.3px;
          line-height: 1.15;
          margin: 32px 0 14px 0;
          font-weight: 700;
        }
        h1 { font-size: 34px; letter-spacing: -0.8px; margin-top: 0; }
        h2 { font-size: 24px; }
        h3 { font-size: 19px; font-weight: 600; color: var(--on-surface-muted); text-transform: uppercase; letter-spacing: 0.8px; font-size: 12px; margin-top: 28px; margin-bottom: 10px; }
        h4 { font-size: 16px; font-weight: 600; }
        p {
          color: var(--on-surface);
          margin: 0 0 14px 0;
          line-height: 1.65;
        }
        a {
          color: var(--accent);
          text-decoration: none;
          font-weight: 600;
        }
        a:visited { color: var(--accent); }
        a:active { opacity: 0.7; }
        img {
          max-width: 100%;
          height: auto;
          display: block;
          margin: 16px auto;
          border-radius: var(--radius-lg);
          object-fit: cover;
        }
        /* Two-up neighborhood tile grid — guides historically use a table or
           stacked images for neighborhoods. Force a clean 2-col flex on any
           image-heavy content that sits inside a paragraph with siblings. */
        p img { margin: 8px 0; }
        hr {
          border: 0;
          border-top: 1px solid var(--border);
          margin: 28px 0;
        }
        table {
          width: 100% !important;
          max-width: 100% !important;
          border-collapse: separate;
          border-spacing: 10px;
          margin: 16px 0;
        }
        table td {
          vertical-align: top;
          padding: 0;
        }
        table img {
          border-radius: var(--radius-lg);
          margin: 0;
        }
        blockquote {
          margin: 20px 0;
          padding: 16px 20px;
          background: var(--accent-subtle);
          border-radius: var(--radius-md);
          color: var(--on-surface);
        }
        iframe, embed, object {
          max-width: 100%;
          border-radius: var(--radius-md);
          border: 1px solid var(--border);
          margin: 16px 0;
        }
        .redtext { color: #DC2626; }
        ::selection {
          background: var(--accent-subtle);
          color: var(--on-bg);
        }

        /* -----------------------------------------------------------------
           Guide content patterns
           -----------------------------------------------------------------
           Andiamo guide documents are authored HTML — guide creators drop
           in colored "button" links for filters (Visited, Favorites) and
           for tours (One Day Tour, Two Day Tour, etc.). Historically these
           render as chunky 2014-era pills with inline background colors.
           We re-theme them in place without touching the authored content.
           Selectors target any <a> with an inline background-color style. */

        a[style*="background"] {
          display: inline-flex !important;
          align-items: center !important;
          padding: 8px 16px !important;
          margin: 6px 6px 6px 0 !important;
          border-radius: 999px !important;
          font-size: 13px !important;
          font-weight: 600 !important;
          letter-spacing: 0.1px !important;
          text-decoration: none !important;
          line-height: 1.2 !important;
          min-height: 32px !important;
          box-shadow: 0 1px 2px rgba(24, 24, 27, 0.06) !important;
          /* Background color from inline style survives — we want the
             authored color semantics (green = visited, yellow = favorites)
             to still carry meaning. Just normalize everything else. */
        }

        /* Group of colored pills — tighten the spacing so they read as
           a pill row rather than stacked blocks. */
        p a[style*="background"],
        div a[style*="background"] {
          margin: 4px 6px 4px 0 !important;
        }

        /* Bulleted lists of links (Walks, Restaurants) — drop the browser
           bullet, style each item as a pressable row with a chevron. */
        ul {
          list-style: none !important;
          padding: 0 !important;
          margin: 8px 0 20px 0 !important;
        }
        ul li {
          padding: 0 !important;
          margin: 0 !important;
          border-bottom: 1px solid var(--border);
        }
        ul li:last-child {
          border-bottom: 0;
        }
        ul li a {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          padding: 14px 4px !important;
          color: var(--on-surface) !important;
          font-weight: 500 !important;
          text-decoration: none !important;
          font-size: 15px !important;
        }
        ul li a::after {
          content: "›";
          color: var(--on-surface-faint);
          font-size: 20px;
          font-weight: 400;
          margin-left: 12px;
          line-height: 1;
        }

        /* Section labels above pill rows ("Places", "Full Day Tours",
           "Walks, Biking, etc", "Restaurants") come through as bold text
           or h4 — give them a consistent uppercase micro-caps treatment so
           they feel like section dividers instead of random headings. */
        h4, b, strong {
          display: block;
          font-size: 12px !important;
          font-weight: 600 !important;
          letter-spacing: 0.8px !important;
          text-transform: uppercase !important;
          color: var(--on-surface-muted) !important;
          margin: 28px 0 10px 0 !important;
        }
        /* Inline bolds inside paragraphs should stay inline though */
        p b, p strong, li b, li strong, a b, a strong {
          display: inline !important;
          font-size: inherit !important;
          letter-spacing: normal !important;
          text-transform: none !important;
          color: inherit !important;
          margin: 0 !important;
          font-weight: 700 !important;
        }
      </style>
    `;

    const html = `<!DOCTYPE html><html><head>${head}</head><body>${initHTML}</body></html>`;
    return (
      <View flex={1}>
        <PlaceMenu
          isVisible={this.state.visiblePlaceMenu}
          nav={this.state.nav}
          toggleMenu={this.toggleMenu}
          place={this._place}
          menuList={this._menuList}
        />
        <ModalMenu
          isVisible={this.state.visibleModalMenu}
          nav={this.state.nav}
          toggleMenu={this.toggleModalMenu}
          place={this._place}
          menuList={this.state.ModalMenuList}
          heading={this.state.ModalMenuHeading}
          menu_image={this.state.ModalMenuImage}
        />
        <ScrollView>
          <Menu ref={this.setMenuRef}>
            <MenuItem onPress={this.showPlaceInMap}>
              <Text style={styles.menu}>Show place in Map</Text>
            </MenuItem>
            <MenuItem onPress={this.showStreetView}>
              <Text style={styles.menu}>Show Street View</Text>
            </MenuItem>
            <MenuItem onPress={this.showGoogleMaps}>
              <Text style={styles.menu}>Show In Google Maps</Text>
            </MenuItem>
            <MenuItem onPress={this.goToYelp}>
              <Text style={styles.menu}>Go To Yelp</Text>
            </MenuItem>
            <MenuItem onPress={this.goToFourSquare}>
              <Text style={styles.menu}>Go To Four Square</Text>
            </MenuItem>
            {/* <MenuItem onPress={this.goToHappyCow}>
              <Text style={styles.menu}>Go To Happy Cow</Text>
            </MenuItem> */}
            <MenuItem onPress={this.showPlaceAttributes}>
              <Text style={styles.menu}>Show Place Info</Text>
            </MenuItem>
            {this.displayMoreInfo() == true ? (
              <MenuItem onPress={this.showPlaceMoreInfo}>
                <Text style={styles.menu}>Show Place URL</Text>
              </MenuItem>
            ) : null}
            <MenuItem onPress={this.setCurrentLocation}>
              <Text style={styles.menu}>Set as Current Location</Text>
            </MenuItem>
            <MenuItem onPress={this.showPlaceInSchedule}>
              <Text style={styles.menu}>Show in Schedule</Text>
            </MenuItem>
            <MenuItem onPress={this.togglePlaceAsFavorite}>
              {this.state.placeFavorite ? (
                <Ionicons name="heart" size={20} />
              ) : null}
              <Text style={styles.menu}>Favorite</Text>
            </MenuItem>
            <MenuItem onPress={this.togglePlaceAsVisited}>
              {this.state.placeVisited ? (
                <Ionicons name="checkmark-circle-outline" size={20} />
              ) : null}
              <Text style={styles.menu}>Visited</Text>
            </MenuItem>
          </Menu>
        </ScrollView>
        <View style={{ height: "100%", width: "100%" }}>
          <WebView

        // originWhitelist={['*']}
        // source={{ html: htmlContent }}
        // javaScriptEnabled={true}
        // domStorageEnabled={true}
        //allowsInlineMediaPlayback={true} // For iOS
        //mediaPlaybackRequiresUserAction={false} // For iOS to allow autoplay
 

            textZoom={100}
            originWhitelist={[
              "maplink:*",
              "*link:*",
              "http://*",
              "https://*",
              "file://*",
              "sms://*",
              "mailto://",
              "tel://",
              "geo://",
              '*'
            ]}
            ref={(ref) => (this.webview = ref)}
            // source={{ html: html }} //this.props.DocumentToDisplay }}
            source={{
              html: html,
              headers: {
                'Referrer-Policy': 'strict-origin-when-cross-origin',
              },
            }}
            //style={{ marginTop: 20 }}
            // onNavigationStateChange={this.handleWebViewNavigationStateChange}
            onNavigationStateChange={this.onNavigationStateChange.bind(this)}
            onShouldStartLoadWithRequest={this.onShouldStartLoadWithRequest}
            allowFileAccess={true}
            domStorageEnabled={true}
            javaScriptEnabled={true}
            geolocationEnabled={true}
            saveFormDataDisabled={true}
            allowFileAccessFromFileURLS={true}
            allowUniversalAccessFromFileURLs={true}
          />
          {/* <RichEditor
            // initialFocus={true}
            useContainer={true}
            disabled={false}
            //editorStyle={contentStyle} // default light style
            //containerStyle={themeBg}
            ref={this.webview}
            //style={[styles.rich, themeBg]}
            placeholder={"please input content"}
            initialContentHTML={html}
            //editorInitializedCallback={this.editorInitializedCallback}
            //onChange={this.handleChange}
            //onHeightChange={this.handleHeightChange}
            disabled={true}
          /> */}
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  flatList: {
    flex: 9,
    alignSelf: "stretch",
    flex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e5e5e5",
  },
  bottomView: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    //position: "absolute",
    bottom: 0,
  },
  container: {
    flex: 1,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  headerBar: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#3498db",
  },
  headerBgLeft: {
    flex: 5,
    flexDirection: "column",
    justifyContent: "flex-start",
    backgroundColor: "#3498db",
    height: 50,
  },
  headerBgRight: {
    flex: 5,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: "#3498db",
    alignItems: "center",
    height: 50,
  },
  headerText: {
    fontSize: 20,
    textAlign: "center",
    margin: 10,
    fontWeight: "bold",
  },
  iconText: {
    fontSize: 10,
    textAlign: "center",
  },
  itemPercent: {
    fontSize: 18,
    height: 45,
    color: "#16a085",
  },
  item: {
    fontSize: 20,
    height: 45,
    flex: 1,
  },
  editIcons: {
    padding: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formContainer: {
    flex: 2,
    padding: 30,
    width: 300,
  },
  buttonContainer: {
    backgroundColor: "#2980b9",
    paddingVertical: 15,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
  item: {
    backgroundColor: "white",
    flex: 1,
    borderRadius: 5,
    padding: 10,
    marginRight: 10,
    marginTop: 17,
  },
  emptyDate: {
    height: 15,
    flex: 1,
    paddingTop: 30,
  },
  menu: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3498db",
  },
  bottomView: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    minHeight: 50,
    justifyContent: "space-between",
    //position: "absolute",
    bottom: 0,
  },
});
function mapStateToProps(state) {
  return {
    DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    Section: state.theGuideReducer.Section,
    guide_info_id: state.theGuideReducer.guide_info_id,
    user_info: state.theGuideReducer.user_info,
    guideAttributes: state.theGuideReducer.guideAttributes,
    Authorization: state.theGuideReducer.Authorization,
    FilterVisited: state.theGuideReducer.FilterVisited,
    FilterNotVisited: state.theGuideReducer.FilterNotVisited,
    FilterMustSee: state.theGuideReducer.FilterMustSee,
    FilterFavorites: state.theGuideReducer.FilterFavorites,
    FilterFavorites: state.theGuideReducer.Authorization,
    GuideStack: state.theGuideReducer.GuideStack,
    ContentFontZoom: state.theGuideReducer.ContentFontZoom,
    GuideSettings: state.theGuideReducer.GuideSettings,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onShowPlaceInMap: (place) => dispatch(showPlaceInMap(place)),
    ontogglePlaceAsFavorite: (place) => dispatch(togglePlaceAsFavorite(place)),
    ontogglePlaceAsVisited: (place) => dispatch(togglePlaceAsVisited(place)),
    onSetSortBy: (sortby) => dispatch(setSortBy(sortby)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onDeletePlace: (guide_id) => dispatch(deletePlace(guide_id)),
    onToggleFavoritesFilter: (show) => dispatch(toggleFavoritesFilter(show)),
    onToggleVisitedFilter: (show) => dispatch(toggleVisitedFilter(show)),
    onToggleNotVisitedFilter: (show) => dispatch(toggleNotVisitedFilter(show)),
    onToggleMustSeeFilter: (show) => dispatch(toggleMustSeeFilter(show)),
    onSetCurrentLocation: (location) => dispatch(setCurrentLocation(location)),
    onClearAllFilters: () => dispatch(clearAllFilters()),
    ongetChoosePlacesList: () => dispatch(getChoosePlacesList()),
    ongetChooseDatesList: () => dispatch(getChooseDatesList()),
    onSetPlacesFilter: (places) => dispatch(setPlacesFilter(places)),
    //onGetDatesToDisplay: (dates) => dispatch(getDatesToDisplay(dates)),
    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
    onGetScheduleToDisplay: (guide_id, scheduleName) =>
      dispatch(getScheduleToDisplay(guide_id, scheduleName)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onsetActivityIndicator: (value) => dispatch(setActivityIndicator(value)),
    onDownloadGuide: (guide_id) => dispatch(DownloadGuide(guide_id)),
    onDownloadGuideFb: (guide_id, guide_json, guide_obj, guide_attributes) =>
      dispatch(
        downloadGuideFb(guide_id, guide_json, guide_obj, guide_attributes)
      ),
    onSetGuideinfoId: (guide_info_id) =>
      dispatch(setGuideinfoId(guide_info_id)),
    onSetScheduleName: (schedule_name) =>
      dispatch(setScheduleName(schedule_name)),
    onSetSchedulesFilter: (schedule_names) =>
      dispatch(setSchedulesFilter(schedule_names)),
    onSetCategoriesFilter: (categories) =>
      dispatch(setCategoriesFilter(categories)),
    onSetGroupsFilter: (groups) => dispatch(setGroupsFilter(groups)),
    onSetDistanceFilter: (distance) => dispatch(setDistanceFilter(distance)),
    onModifyGuideAttributes: (guide_attributes) =>
      dispatch(modifyGuideAttributes(guide_attributes)),
    onUpdateDocHTML: () => dispatch(updateDocHTML()),
    onSetOwnerInfo: (owner_info) => dispatch(setOwnerInfo(owner_info)),
    onSetCreatorInfo: (creator_info) => dispatch(setCreatorInfo(creator_info)),
    onSetShowHiddenPlace: (value) => dispatch(setShowHiddenPlace(value)),
    onSetCenterPlace: (value) => dispatch(setCenterPlace(value)),
    onSetGuideStack: (guide_stack) => dispatch(setGuideStack(guide_stack)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(HTMLReader);
