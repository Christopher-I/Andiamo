import Guide from "../../Models/Guide";
import GuidesList from "../../Models/Guides";
import OpenTripMapPlaces from "../../Models/OpenTripMap";
import GooglePlaces from "../../Models/GooglePlaces";
import Attractions from "../../Models/Attractions";
import Wikipedia from "../../Models/Wikipedia";
import Flickr from "../../Models/Flickr";
import Common, {
  SortByEnum,
  AUTHORIZATION_LEVEL,
  COLORS,
} from "../../Common/Common";
import { DateTime } from "luxon";
import { about_html } from "../../Data/About";
import { faqs_html } from "../../Data/Faqs";
import { guidelines_html } from "../../Data/Guidelines";
import { help_document_html } from "../../Data/DocumentationMobile";
import { help_videos_html } from "../../Data/Videos";
import { tickets_html } from "../../Data/Tickets";
import {
  GET_PLACES_TO_DISPLAY,
  DOWNLOAD_GUIDE,
  SET_ACTIVITY_INDICATOR,
  GET_SCHEDULE_TO_DISPLAY,
  GET_DOCUMENT_TO_DISPLAY,
  GET_MAP_TO_DISPLAY,
  GET_CATEGORIES_TO_DISPLAY,
  GET_GROUPS_TO_DISPLAY,
  SHOW_PLACE_IN_MAP,
  TOGGLE_PLACE_AS_FAVORITE,
  TOGGLE_PLACE_AS_VISITED,
  SET_SORT_BY,
  ADD_PLACE,
  MODIFY_PLACE,
  DELETE_PLACE,
  ADD_EVENT,
  MODIFY_EVENT,
  DELETE_EVENT,
  ADD_GUIDE,
  MODIFY_LOCAL_GUIDE,
  DELETE_GUIDE,
  PRELOAD_GUIDE,
  SET_SEARCH_TEXT,
  TOGGLE_VISITED_FILTER,
  TOGGLE_FAVORITES_FILTER,
  SET_CURRENT_LOCATION,
  CLEAR_ALL_FILTERS,
  SET_DATES_FILTER,
  SET_PLACES_FILTER,
  GET_PLACES_LIST,
  GET_DATES_LIST,
  SET_GROUPS_FILTER,
  SET_GROUPS_HIDE,
  SET_CATEGORIES_FILTER,
  SET_SCHEDULES_FILTER,
  SET_EVENT_SEARCH_TEXT,
  SHOW_CALLOUT,
  SET_USER_ID,
  GET_CHAPTERS_TO_DISPLAY,
  GET_SECTIONS_TO_DISPLAY,
  ADD_SECTION,
  MODIFY_SECTION,
  DOWNLOAD_GUIDE_FB,
  SELECT_SECTION,
  SET_GUIDE_INFO_ID,
  MODIFY_GUIDE_ATTRIBUTES,
  SET_AUTHORIZATION,
  GET_CHAPTERS_SECTIONS,
  REPLACE_SECTIONS,
  REPLACE_CHAPTERS,
  UPDATE_DOC_HTML,
  SEARCH_OPENTRIPMAP_PLACES_BB,
  GET_OPENTRIPMAP_PLACE_DETAIL,
  SET_OPENTRIPMAP_PLACES_BB,
  SET_GOOGLEPLACES_RESULT,
  SET_PLACES_SEARCH_MODE,
  ADD_SEARCH_RESULT_TO_GUIDE,
  SET_SEARCH_RESULTS_FILTER,
  SET_SCHEDULE_NAME,
  GET_SCHEDULE_NAMES,
  SET_SHOW_HIDDEN_PLACES,
  SET_SHOW_LOCATION,
  TOGGLE_NOT_VISITED_FILTER,
  TOGGLE_MUST_SEE_FILTER,
  SET_MAP_SEARCH_REGION,
  SET_DISTANCE_FILTER,
  SET_OWNER_INFO,
  SET_CREATOR_INFO,
  SET_GUIDE_SORT_OPTION,
  SET_FB_CREDENTIALS,
  SET_APP_SETTINGS,
  SET_PLACES_ATTRIBUTE,
  SET_UPLOAD_FOLDER,
  SET_IMG_DLG_DEV,
  SET_IMG_DLG_SRC,
  SET_SHOW_HIDDEN_PLACE,
  SET_CENTER_PLACE,
  SET_CENTER_LOCATION,
  SET_PLACE_TYPE_FILTER,
  SET_GUIDE_STACK,
  SET_GUIDE_SETTINGS,
  SET_CONTENT_FONT_ZOOM,
  SET_GUIDE_TYPE,
  SET_GUIDE_INFO_ARRAY,
  SET_DIRECTIONS_FROM_LOCATION,
  SET_DIRECTIONS_TO_LOCATION,
  SET_DIRECTIONS_WAYPOINTS_LOCATION,
  SET_TRACK_LOCATION,
  SET_TRACK_LOCATION_START_TIME,
  SET_TRACK_LOCATION_LAST_TIME,
  SET_TRACK_LOCATION_PATH,
  SET_RECORD_LOCATION_PATH,
  ADD_TO_OPENTRIPMAP_PLACES_BB,
  DELETE_GUIDE_CONTENT,
  SET_HTML_TO_DISPLAY,
} from "../Actions/Actions";
//global.Guide = new Guide();
// global.guide_obj = new Guide(149);
// global.guide_obj.downloadGuide();
const initialState = {
  user_info: {
    distance_unit: "miles",
    date_format: "Month first",
    edit_mode: "Off",
    advanced_mode: "Off",
    email: null,
    first_name: null,
    last_name: null,
    uid: null,
    create_date: null,
    travel_payouts_marker: "",
    last_guide_id: "",
    last_guide_time: "",
    payment_info: "",
    affiliate_program: false,
    default_duration: 30,
    event_time_rounding: 5,
  },
  owner_info: {
    distance_unit: "miles",
    date_format: "Month first",
    edit_mode: "Off",
    email: null,
    first_name: null,
    last_name: null,
    uid: null,
    create_date: null,
    travel_payouts_marker: "",
  },
  creator_info: {
    distance_unit: "miles",
    date_format: "Month first",
    edit_mode: "Off",
    email: null,
    first_name: null,
    last_name: null,
    uid: null,
    create_date: null,
    travel_payouts_marker: "",
  },
  AppSettings: {
    guide_info_id: "IQrZiedo7oJWa9GgLR6L",
    help_document: help_document_html,
    help_videos: help_videos_html,
    about: about_html,
    tickets: tickets_html,
    faqs: faqs_html,
    guidelines: guidelines_html,
    overview_video: "https://youtu.be/46LDuyGnTrY",
    travel_payouts_marker: "292121",
    travel_payouts_marker_2: "292121",
    travel_payouts_marker_3: "292121",
    percent_1: 60, // creator
    percent_2: 10, // owner
    percent_3: 10, //user
  },
  FBCredentials: null,
  guide_id: -1,
  guide_info_id: "jTkEoe7II3pGWZIvXk01xxx",
  Guide: new Guide(),
  guideAttributes: null,
  GuidesList: new GuidesList(),
  PlacesToDisplay: [],
  GroupsToDisplay: [],
  CategoriesToDisplay: [],
  SectionsToDisplay: [],
  ChaptersToDisplay: [],
  PlaceDetailsToDisplay: null,
  ScheduleToDisplay: [],
  DocumentToDisplay: "",
  MapToDisplay: [],
  MarkersToDisplay: [],
  MapRegion: null,
  GuidesToDisplay: [],
  SortBy: SortByEnum.NAME,
  SearchText: "",
  EventSearchText: "",
  FilterFavorites: false,
  FilterVisited: false,
  FilterNotVisited: false,
  DatesFilter: [],
  PlacesFilter: [],
  CategoriesFilter: [],
  GroupsFilter: [],
  DistanceFilter: -1,
  GroupsHide: [],
  SchedulesFilter: [],
  TripDates: [],
  editMode: false,
  CurrentLocation: { latitude: 0, longitude: 0 },
  ShowLocation: false,
  activityIndicator: false,
  ChooseDatesList: [],
  ChoosePlacesList: [],
  PlacesByLabelValue: [],
  initDate: DateTime.now(),
  endDate: DateTime.now(),
  miles: true,
  ScheduleItems: [],
  displayCallout: false,
  polylines: [],
  Section: null,
  Authorization: AUTHORIZATION_LEVEL.NONE,
  ChaptersSectionsToDisplay: [],
  document_html: "",
  html_to_display: "",
  OpenTripMapPlaces: new OpenTripMapPlaces(),
  OpenTripMapPlacesList: [],
  //OpenTripMapPlace: {},
  PlacesSearchMode: false,
  FilterSearched: "all",
  GooglePlaces: new GooglePlaces(),
  Attractions: new Attractions(),
  Wikipedia: new Wikipedia(),
  Flickr: new Flickr(),
  ScheduleName: "Main",
  ScheduleNames: [{ label: "Main", value: "Main" }],
  ShowHiddenPlaces: false,
  FilterMustSee: false,
  MapSearchRegion: {
    latitude: 0,
    latitudeDelta: 1,
    longitude: 0,
    longitudeDelta: 1,
  },
  PlacesToShowTemporarily: { places: [], groups: [], categories: [] },
  GuideSortOption: "Modified date",
  UploadFolder: "",
  ImageDialogOtherSource: "Saved",
  ImageDialogDeviceOther: "Search",
  showHiddenPlace: [],
  CenterPlace: null,
  PlaceTypeFilter: [],
  GuideStack: [],
  CenterLocation: null,
  GuideSettings: {
    mode: "edit", // "edit" "view" "custom_view"
    zoom: 5,
    hide_schedule: false,
    hide_hidden: false,
    wrap_text: false,
    places_list: {
      menu: false,
      info: true,
      url: false,
      attributes: true,
      center: false,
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
      menu: true,
      details: false,
      center: false,
      filter: false,
    },
    schedule: {
      menu: true,
      itinerary: false,
      center: false,
      filter: false,
    },
    day: {
      menu: true,
      center: false,
      filter: false,
    },
    itinerary: {
      directions: true,
      info: true,
      photo: false,
      place_menu: true,
    },
  },
  ContentFontZoom: 120,
  GuideType: "",
  GuideInfoArray: [],
  DirectionsFromLocation: null,
  DirectionsWaypointsLocation: [],
  DirectionsToLocation: null,
  TrackLocation: false,
  RecordLocationPath: false,
  TrackLocationStartTime: DateTime.now(),
  TrackLocationLastTime: 0,
  TrackLocationPath: "",
  GuideFormat: "Itinerary",
};
const guideReducer = (state = initialState, action) => {
  let _MapRegion = null;
  let _PlacesToDisplay = state.PlacesToDisplay;
  //let _ScheduleToDisplay = state.ScheduleToDisplay;
  let _GuidesList = state.GuidesList;
  let _GuidesToDisplay = [];
  let _FilterVisited = state.FilterVisited;
  let _FilterFavorites = state.FilterFavorites;
  let _initDate = DateTime.now();
  let _endDate = DateTime.now();
  let loc = state.CurrentLocation;
  let startEndDate = null;
  let _ScheduleItems = state.ScheduleItems;
  let _polylines = [];
  let res = null;
  let _Authorization = AUTHORIZATION_LEVEL.NONE;
  let _ScheduleNames = state.ScheduleNames;
  let _ScheduleName = state.ScheduleName;
  let index = -1;
  let _OpenTripMapPlacesList = [];
  let _GuideSettings = state.GuideSettings;

  //let _GroupsFilter = state.GroupsFilter;
  //let _CategoriesFilter = state.CategoriesFilter;
  switch (action.type) {
    case SET_TRACK_LOCATION:
      return { ...state, TrackLocation: action.value };
    case SET_RECORD_LOCATION_PATH:
      return {
        ...state,
        RecordLocationPath: action.value,
      };
    case SET_TRACK_LOCATION_START_TIME:
      return {
        ...state,
        TrackLocationStartTime: action.value,
      };
    case SET_TRACK_LOCATION_LAST_TIME:
      return {
        ...state,
        TrackLocationLastTime: action.value,
      };

    case SET_TRACK_LOCATION_PATH:
      return {
        ...state,
        TrackLocationPath: action.value,
      };

    case SET_GUIDE_TYPE:
      return {
        ...state,
        GuideType: action.value,
      };

    case SET_DIRECTIONS_FROM_LOCATION:
      return {
        ...state,
        DirectionsFromLocation: action.value,
      };
    case SET_DIRECTIONS_TO_LOCATION:
      return {
        ...state,
        DirectionsToLocation: action.value,
      };
    case SET_DIRECTIONS_WAYPOINTS_LOCATION:
      return {
        ...state,
        DirectionsWaypointsLocation: action.value,
      };
    case SET_GUIDE_INFO_ARRAY:
      return {
        ...state,
        GuideInfoArray: action.value,
      };
    case SET_GUIDE_SETTINGS:
      _GuideSettings = action.value;
      let _GuideFormat;
      state.Guide.setGuideSettings(_GuideSettings);
      if (
        _GuideSettings.itinerary.directions === false &&
        _GuideSettings.itinerary.info === false &&
        _GuideSettings.itinerary.photo === true &&
        _GuideSettings.itinerary.place_menu === false
      )
        _GuideFormat = "Photo Mosaic";
      else _GuideFormat = "User Content";
      return {
        ...state,
        GuideSettings: _GuideSettings,
        GuideFormat: _GuideFormat,
      };

    case SET_CONTENT_FONT_ZOOM:
      //console.log("ContentFontZoom:", action.value);
      return {
        ...state,
        ContentFontZoom: action.value,
      };
    case SET_GUIDE_STACK:
      return {
        ...state,
        GuideStack: action.value,
      };
    case SET_PLACE_TYPE_FILTER:
      return {
        ...state,
        PlaceTypeFilter: action.value,
      };
    case SET_CENTER_PLACE:
      return {
        ...state,
        CenterPlace: action.value,
      };
    case SET_CENTER_LOCATION:
      return {
        ...state,
        CenterLocation: action.value,
      };

    case SET_SHOW_HIDDEN_PLACE:
      return {
        ...state,
        showHiddenPlace: action.value,
      };
    case SET_IMG_DLG_DEV:
      return {
        ...state,
        ImageDialogDeviceOther: action.value,
      };
    case SET_IMG_DLG_SRC:
      return {
        ...state,
        ImageDialogOtherSource: action.value,
      };
    case SET_FB_CREDENTIALS:
      return {
        ...state,
        FBCredentials: action.fb_credentials,
      };
    case SET_APP_SETTINGS:
      return {
        ...state,
        AppSettings: action.app_settings,
      };
    case SET_UPLOAD_FOLDER:
      return {
        ...state,
        UploadFolder: action.folder,
      };

    case SET_MAP_SEARCH_REGION:
      return {
        ...state,
        MapSearchRegion: action.map_search_region,
      };

    case GET_SCHEDULE_NAMES:
      const ScheduleNames = state.Guide.schedule.geScheduleNames();
      return {
        ...state,
        ScheduleNames: ScheduleNames,
      };

    case SET_SCHEDULE_NAME:
      const Itinerary = action.schedule_name.replace(/%20/g, " ");
      return {
        ...state,
        ScheduleName: Itinerary,
      };

    case SET_GUIDE_SORT_OPTION:
      return {
        ...state,
        GuideSortOption: action.guide_sort_option,
      };

    case SET_OWNER_INFO:
      return {
        ...state,
        owner_info: action.owner_info,
      };

    case SET_CREATOR_INFO:
      return {
        ...state,
        creator_info: action.creator_info,
      };

    case SET_SHOW_HIDDEN_PLACES:
      return {
        ...state,
        ShowHiddenPlaces: action.show_hidden_places,
      };

    case ADD_SEARCH_RESULT_TO_GUIDE:
      _OpenTripMapPlacesList = state.OpenTripMapPlacesList; //.filter((x) => x.ID != action.place.ID);
      //console.log(_OpenTripMapPlacesList.length);
      if (action.all === true) {
        _OpenTripMapPlacesList.forEach((pl) => {
          state.Guide.places.addPlace(pl);
        });
        _OpenTripMapPlacesList = [];
      } else {
        state.Guide.places.addPlace(action.place);
        index = _OpenTripMapPlacesList.findIndex(
          (x) => x.ID == action.place.ID
        );
        if (index > -1) {
          _OpenTripMapPlacesList.splice(index, 1);
        }
      }
      _PlacesToDisplay = state.Guide.getPlacesToDisplay(
        state.SortBy,
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        loc,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        _OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      _PlacesByLabelValue = state.Guide.getPlacesByLabelValue(
        state.SortBy,
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        loc,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        _OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      return {
        ...state,
        OpenTripMapPlacesList: _OpenTripMapPlacesList,
        PlacesToDisplay: _PlacesToDisplay,
        PlacesByLabelValue: _PlacesByLabelValue,
        OpenTripMapPlace: {},
      };

    case ADD_PLACE:
      state.Guide.places.addPlace(action.place);

      res = state.Guide.preFilterPlaces(
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        null,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      _MarkersToDisplay = res.filteredPlacesList;
      _polylines = res.polylines;

      _PlacesToDisplay = state.Guide.sortPlaces(
        _MarkersToDisplay,
        state.SortBy,
        state.user_info
      );

      return {
        ...state,
        PlacesToDisplay: _PlacesToDisplay,
        //MapRegion: _MapRegion,
        MarkersToDisplay: _MarkersToDisplay,
        polylines: _polylines,
      };

    case SEARCH_OPENTRIPMAP_PLACES_BB:
      _OpenTripMapPlacesList = state.OpenTripMapPlaces.searchPlaces(
        action.bbox,
        action.limit,
        action.types,
        action.rate
      );
      //console.log("_OpenTripMapPlacesList", _OpenTripMapPlacesList);
      return {
        ...state,
        OpenTripMapPlacesList: _OpenTripMapPlacesList,
        OpenTripMapPlace: {},
      };

    case SET_SEARCH_RESULTS_FILTER:
      return {
        ...state,
        FilterSearched: action.value,
      };
    case ADD_TO_OPENTRIPMAP_PLACES_BB:
      // _PlacesToDisplay = action.places; //state.Guide.sortPlaces(action.places, state.SortBy, state.user_info);
      //console.log('SET_OPENTRIPMAP_PLACES_BB', action.places)
      let _OpenTripMapPlacesList = state.OpenTripMapPlacesList;
      action.places.forEach((place) => {
        _OpenTripMapPlacesList.push(place);
      });
      return {
        ...state,
        OpenTripMapPlacesList: _OpenTripMapPlacesList,
        OpenTripMapPlace: {},
      };
    case SET_OPENTRIPMAP_PLACES_BB:
      // _PlacesToDisplay = action.places; //state.Guide.sortPlaces(action.places, state.SortBy, state.user_info);
      //console.log('SET_OPENTRIPMAP_PLACES_BB', action.places)
      return {
        ...state,
        OpenTripMapPlacesList: action.places,
        OpenTripMapPlace: {},
      };

    case SET_PLACES_SEARCH_MODE:
      return {
        ...state,
        PlacesSearchMode: action.searchMode,
      };

    case SEARCH_OPENTRIPMAP_PLACES_BB:
      let otmPlace = OpenTripmap.getPlaceDetails(action.xid);
      return {
        ...state,
        OpenTripMapPlace: otmPlace,
      };

    case SET_HTML_TO_DISPLAY:
      let doc = "";
      let html_to_display
      if (typeof action.html !== "undefined") doc = action.html;

      return {
        ...state,
        html_to_display: doc,
      };

    case UPDATE_DOC_HTML:
       doc = "";
      if (typeof action.html !== "undefined") doc = action.html;
      ///////Mosaic/////
      else if (
        state.GuideSettings.itinerary.directions === false &&
        state.GuideSettings.itinerary.info === false &&
        state.GuideSettings.itinerary.photo === true &&
        state.GuideSettings.itinerary.place_menu === false
      ) {
        doc = state.Guide.createHTMLItinerary(
          "Main",
          state.GuideSettings.itinerary
        );
        //state.Guide.document = doc;
        html_to_display = doc;
      } else doc = state.Guide.getDocumentHTML();
      //console.log('UPDATE_DOC_HTML', doc)
      return {
        ...state,
        document_html: doc,
        html_to_display: doc,
      };

    case REPLACE_CHAPTERS:
      state.Guide.replaceChapters(action.chapters);
      return {
        ...state,
        ChaptersToDisplay: state.Guide.getChaptersToDisplay(),
        ChaptersSectionsToDisplay: state.Guide.getChaptersSectionsToDisplay(),
        document_html: state.Guide.getDocumentHTML(),
        activityIndicator: false,
      };

    case REPLACE_SECTIONS:
      state.Guide.replaceSections(action.chapter_id, action.sections);
      return {
        ...state,
        SectionsToDisplay: state.Guide.getSectionsToDisplay(action.chapter_id),
        ChaptersSectionsToDisplay: state.Guide.getChaptersSectionsToDisplay(),
        document_html: state.Guide.getDocumentHTML(),
        activityIndicator: false,
      };
    case SHOW_CALLOUT:
      return { ...state, displayCallout: action.showCallout };
    case SELECT_SECTION:
      return { ...state, Section: action.section };
    case SET_ACTIVITY_INDICATOR:
      return { ...state, activityIndicator: action.value };
    case SET_AUTHORIZATION:
      _Authorization = state.Guide.setAuthorization(
        action.guide_info,
        action.uid
      );
      return { ...state, Authorization: _Authorization };

    case SET_GUIDE_INFO_ID:
      return { ...state, guide_info_id: action.guide_info_id };

    case SET_USER_ID:
      return { ...state, user_info: action.user_info };
    case SET_CURRENT_LOCATION:
      return { ...state, CurrentLocation: action.location };
    case SET_SHOW_LOCATION:
      return { ...state, ShowLocation: action.value };

    // case CLEAR_GUIDE:
    //   state.Guide.places.placesList = [];
    //   state.Guide.schedule.events = [];

    //   return { ...state, Guide };

    case DELETE_GUIDE_CONTENT:
      state.Guide.places.placesList = [];
      state.Guide.schedule.events = [];
      state.DocumentToDisplay = "<!-- Comment -->";
      state.Guide.document =
        "The current guide format is 'User Content'. To put content on this page, either 'Edit Home Content' or create a schedule and display the itinerary";
      state.Guide.chapters = [];
      state.Guide.createNote();
      let guide_attributes = state.Guide.attributes;
      guide_attributes.countries = [];
      guide_attributes.cities = [];
      guide_attributes.guide_name = "New Guide";
      guide_attributes.description = "New Guide";
      return {
        ...state,
        //guide_id: action.guide_id,
        //Guide: action.guide_obj,
        guideAttributes: guide_attributes,
        //GuideSettings: action.guide_obj.guide_settings,
        //GuidesList: _GuidesList,
        //GuidesToDisplay: _GuidesToDisplay,
        activityIndicator: false,
        //Authorization: _Authorization,
        //ChaptersSectionsToDisplay: action.guide_obj.getChaptersSectionsToDisplay(),
        SearchText: "",
        document_html: "",
        FilterVisited: false,
        FilterNotVisited: false,
        FilterFavorites: false,
        ShowHiddenPlaces: false,
        FilterMustSee: false,
        SchedulesFilter: [],
        DatesFilter: [],
        PlacesFilter: [],
        GroupsFilter: [],
        CategoriesFilter: [],
        FilterSearched: "all",
        GroupsHide: [],
        DistanceFilter: -1,
        //CurrentLocation: action.guide_attributes.base_location,
        ScheduleName: "Main",
        //ScheduleNames: action.guide_obj.schedule.geScheduleNames(),
        OpenTripMapPlacesList: [],
        PlacesToDisplay: [],
        PlacesByLabelValue: [],
        polylines: [],
        MarkersToDisplay: []
      };

    case DOWNLOAD_GUIDE:
      //console.log(action.guide_obj.attributes["guide_name"]);
      _GuidesList.addGuide(
        action.guide_id,
        action.guide_obj.attributes,
        action.guide_json
      );
      _Authorization = action.guide_obj.setAuthorization(
        action.guide_attributes,
        state.user_info.uid
      );
      _GuidesToDisplay = _GuidesList.get_guides_list();
      return {
        ...state,
        guide_id: action.guide_id,
        Guide: action.guide_obj,
        guideAttributes: action.guide_obj.attributes,
        GuideSettings: action.guide_obj.guide_settings,
        GuidesList: _GuidesList,
        GuidesToDisplay: _GuidesToDisplay,
        activityIndicator: false,
        Authorization: _Authorization,
        ChaptersSectionsToDisplay:
          action.guide_obj.getChaptersSectionsToDisplay(),
        FilterVisited: false,
        FilterNotVisited: false,
        FilterFavorites: false,
        ShowHiddenPlaces: false,
        FilterMustSee: false,
        SchedulesFilter: [],
        DatesFilter: [],
        PlacesFilter: [],
        GroupsFilter: [],
        CategoriesFilter: [],
        FilterSearched: "all",
        GroupsHide: [],
        DistanceFilter: -1,
        showHiddenPlace: [],
        ScheduleName: "Main",
        ScheduleNames: action.guide_obj.schedule.geScheduleNames(),
        OpenTripMapPlacesList: [],
      };
    case DOWNLOAD_GUIDE_FB:
      _GuidesList.addGuide(
        action.guide_id,
        action.guide_obj.attributes,
        action.guide_json
      );
      _Authorization = action.guide_obj.setAuthorization(
        action.guide_attributes,
        state.user_info.uid
      );
      _GuidesToDisplay = _GuidesList.get_guides_list();

      _GuideSettings = action.guide_obj.guide_settings;
      state.Guide.setGuideSettings(_GuideSettings);
      if (
        _GuideSettings.itinerary.directions === false &&
        _GuideSettings.itinerary.info === false &&
        _GuideSettings.itinerary.photo === true &&
        _GuideSettings.itinerary.place_menu === false
      )
        _GuideFormat = "Photo Mosaic";
      else _GuideFormat = "User Content";
      return {
        ...state,
        guide_id: action.guide_id,
        Guide: action.guide_obj,
        guideAttributes: action.guide_attributes,
        GuideSettings: action.guide_obj.guide_settings,
        GuideFormat: _GuideFormat,
        GuidesList: _GuidesList,
        GuidesToDisplay: _GuidesToDisplay,
        activityIndicator: false,
        Authorization: _Authorization,
        ChaptersSectionsToDisplay:
          action.guide_obj.getChaptersSectionsToDisplay(),
        document_html: action.guide_obj.getDocumentHTML(),
        FilterVisited: false,
        FilterNotVisited: false,
        FilterFavorites: false,
        ShowHiddenPlaces: false,
        FilterMustSee: false,
        SchedulesFilter: [],
        DatesFilter: [],
        PlacesFilter: [],
        GroupsFilter: [],
        CategoriesFilter: [],
        FilterSearched: "all",
        GroupsHide: [],
        DistanceFilter: -1,
        CurrentLocation: action.guide_attributes.base_location,
        ScheduleName: "Main",
        ScheduleNames: action.guide_obj.schedule.geScheduleNames(),
        OpenTripMapPlacesList: [],
      };
    case PRELOAD_GUIDE:
      _GuidesList.addGuide(
        action.guide_id,
        action.guide_obj.attributes,
        action.guide_json
      );
      _GuidesToDisplay = _GuidesList.get_guides_list();
      return {
        ...state,
        guide_id: action.guide_id,
        Guide: action.guide_obj,
        guideAttributes: action.guide_obj.attributes,
        GuideSettings: action.guide_obj.guide_settings,
        GuidesList: _GuidesList,
        GuidesToDisplay: _GuidesToDisplay,
        activityIndicator: false,
        document_html: action.guide_obj.getDocumentHTML(),
      };

    case ADD_GUIDE:
      _Guide = state.Guide.createNewGuide(state.attributes);
      state.GuidesList.addGuide(_Guide);
      _GuidesToDisplay = state.GuidesList.get_guides_list();
      return {
        ...state,
        GuidesList: _GuidesList,
        GuidesToDisplay: _GuidesToDisplay,
      };

    case MODIFY_LOCAL_GUIDE:
      //_Guide = state.Guide.addGuide(action.guide);
      _GuidesList.updateGuide(action.guide);
      //console.log("MODIFY_LOCAL_GUIDE");
      return { ...state, GuidesList: _GuidesList };

    case MODIFY_GUIDE_ATTRIBUTES:
      //_Guide = state.Guide.addGuide(action.guide);
      state.Guide.modifyGuideAttributes(action.guide_attributes);
      return {
        ...state,
        guideAttributes: JSON.parse(JSON.stringify(state.Guide.attributes)),
      };

    case DELETE_GUIDE:
      //_Guide = state.Guide.addGuide(action.guide);
      _GuidesList.deleteGuide(action.guide);

      _GuidesToDisplay = _GuidesList.get_guides_list();
      return {
        ...state,
        GuidesList: _GuidesList,
        GuidesToDisplay: _GuidesToDisplay,
      };

    case SET_PLACES_ATTRIBUTE:
      state.Guide.places.setPlaceAttributes(action.places, action.attribute);
      res = state.Guide.preFilterPlaces(
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        null,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      _MarkersToDisplay = res.filteredPlacesList;
      _polylines = res.polylines;

      _PlacesToDisplay = state.Guide.sortPlaces(
        _MarkersToDisplay,
        state.SortBy,
        state.user_info
      );

      return {
        ...state,
        PlacesToDisplay: _PlacesToDisplay,
        MarkersToDisplay: _MarkersToDisplay,
        polylines: _polylines,
      };

    case MODIFY_PLACE:
      state.Guide.places.modifyPlace(action.place);

      res = state.Guide.preFilterPlaces(
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        null,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      _MarkersToDisplay = res.filteredPlacesList;
      _polylines = res.polylines;

      _PlacesToDisplay = state.Guide.sortPlaces(
        _MarkersToDisplay,
        state.SortBy,
        state.user_info
      );
      return {
        ...state,
        PlacesToDisplay: _PlacesToDisplay,
        //MapRegion: _MapRegion,
        MarkersToDisplay: _MarkersToDisplay,
        polylines: _polylines,
      };

    case DELETE_PLACE:
      state.Guide.places.deletePlace(action.place);

      res = state.Guide.preFilterPlaces(
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        null,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      _MarkersToDisplay = res.filteredPlacesList;
      _polylines = res.polylines;

      _PlacesToDisplay = state.Guide.sortPlaces(
        _MarkersToDisplay,
        state.SortBy,
        state.user_info
      );
      return {
        ...state,
        PlacesToDisplay: _PlacesToDisplay,
        //MapRegion: _MapRegion,
        MarkersToDisplay: _MarkersToDisplay,
        polylines: _polylines,
      };

    case ADD_EVENT:
      state.Guide.schedule.addEvent(action.event);
      //_ScheduleToDisplay = state.Guide.schedule.getScheduleToDisplay();
      _ScheduleItems = state.Guide.schedule.getScheduleItems(
        state.EventSearchText,
        state.ScheduleName,
        state.Guide.places
      );
      //console.log("_ScheduleToDisplay", _ScheduleToDisplay);
      startEndDate = state.Guide.schedule.getStartEndDate(state.ScheduleName);
      _ScheduleNames = state.Guide.schedule.geScheduleNames();
      return {
        ...state,
        //ScheduleToDisplay: _ScheduleToDisplay,
        ScheduleItems: _ScheduleItems,
        initDate: startEndDate["startDate"],
        endDate: startEndDate["endDate"],
        ScheduleNames: _ScheduleNames,
      };

    case MODIFY_EVENT:
      state.Guide.schedule.modifyEvent(action.event);
      //_ScheduleToDisplay = state.Guide.schedule.getScheduleToDisplay();
      _ScheduleItems = state.Guide.schedule.getScheduleItems(
        state.EventSearchText,
        state.ScheduleName,
        state.Guide.places
      );
      _ScheduleNames = state.Guide.schedule.geScheduleNames();
      index = _ScheduleNames.findIndex((x) => x.label == _ScheduleName);
      if (index == -1) _ScheduleName = "Main";
      _ScheduleItems = state.Guide.schedule.getScheduleItems(
        state.EventSearchText,
        _ScheduleName
      );
      return {
        ...state,
        //ScheduleToDisplay: _ScheduleToDisplay,
        ScheduleItems: _ScheduleItems,
        ScheduleNames: _ScheduleNames,
        ScheduleName: _ScheduleName,
      };

    case DELETE_EVENT:
      state.Guide.schedule.deleteEvent(action.event);
      //_ScheduleToDisplay = state.Guide.schedule.getScheduleToDisplay();
      _ScheduleNames = state.Guide.schedule.geScheduleNames();
      index = _ScheduleNames.findIndex((x) => x.label == _ScheduleName);
      if (index == -1) _ScheduleName = "Main";
      _ScheduleItems = state.Guide.schedule.getScheduleItems(
        state.EventSearchText,
        _ScheduleName,
        state.Guide.places
      );

      startEndDate = state.Guide.schedule.getStartEndDate(state.ScheduleName);
      return {
        ...state,
        //ScheduleToDisplay: _ScheduleToDisplay,
        ScheduleItems: _ScheduleItems,
        initDate: startEndDate["startDate"],
        endDate: startEndDate["endDate"],
        ScheduleNames: _ScheduleNames,
        ScheduleName: _ScheduleName,
      };

    case SET_SORT_BY:
      return { ...state, SortBy: action.sortby };

    case SET_SEARCH_TEXT:
      return { ...state, SearchText: action.searchText };

    case SET_EVENT_SEARCH_TEXT:
      return { ...state, EventSearchText: action.searchText.toUpperCase() };

    case GET_PLACES_TO_DISPLAY:
      //console.log(state.guide_id, action.guide_id);
      let _PlacesByLabelValue = [];
      if (action.location != null) loc = action.location;

      if (state.guide_id != action.guide_id) {
        let guide_obj = state.GuidesList.create_guide_from_json(
          action.guide_id
        );
        _PlacesToDisplay = guide_obj.getPlacesToDisplay(
          state.SortBy,
          state.SearchText,
          state.FilterVisited,
          state.FilterFavorites,
          state.DatesFilter,
          state.PlacesFilter,
          loc,
          state.GroupsFilter,
          state.CategoriesFilter,
          state.Section,
          state.OpenTripMapPlacesList,
          state.FilterSearched,
          state.ShowHiddenPlaces,
          state.ScheduleName,
          state.FilterNotVisited,
          state.FilterMustSee,
          state.SchedulesFilter,
          state.GroupsHide,
          state.DistanceFilter,
          state.user_info,
          state.showHiddenPlace,
          state.PlaceTypeFilter
        );
        _PlacesByLabelValue = guide_obj.getPlacesByLabelValue(
          state.SortBy,
          state.SearchText,
          state.FilterVisited,
          state.FilterFavorites,
          state.DatesFilter,
          state.PlacesFilter,
          loc,
          state.GroupsFilter,
          state.CategoriesFilter,
          state.Section,
          state.OpenTripMapPlacesList,
          state.FilterSearched,
          state.ShowHiddenPlaces,
          state.ScheduleName,
          state.FilterNotVisited,
          state.FilterMustSee,
          state.SchedulesFilter,
          state.GroupsHide,
          state.DistanceFilter,
          state.user_info,
          state.showHiddenPlace,
          state.PlaceTypeFilter
        );
        //if (loc.latitude == 0 && loc.longitude == 0) {
        _MapRegion = guide_obj.places.getMapRegion(null, null);
        //   loc.latitude = _MapRegion.latitude;
        //   loc.longitude = _MapRegion.longitude;
        // }
        startEndDate = guide_obj.schedule.getStartEndDate(state.ScheduleName);
        return {
          ...state,
          guide_id: action.guide_id,
          Guide: guide_obj,
          guideAttributes: guide_obj.attributes,
          GuideSettings: guide_obj.guide_settings,
          PlacesToDisplay: _PlacesToDisplay,
          PlacesByLabelValue: _PlacesByLabelValue,
          initDate: startEndDate["startDate"],
          endDate: startEndDate["endDate"],
          activityIndicator: false,
          MapRegion: _MapRegion,
        };
      }
      _PlacesToDisplay = state.Guide.getPlacesToDisplay(
        state.SortBy,
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        loc,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      _PlacesByLabelValue = state.Guide.getPlacesByLabelValue(
        state.SortBy,
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        loc,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      //if (loc.latitude == 0 && loc.longitude == 0) {
      _MapRegion = state.Guide.places.getMapRegion(null, null);
      //   loc.latitude = _MapRegion.latitude;
      //   loc.longitude = _MapRegion.longitude;
      // }
      startEndDate = state.Guide.schedule.getStartEndDate(state.ScheduleName);
      return {
        ...state,
        PlacesToDisplay: _PlacesToDisplay,
        PlacesByLabelValue: _PlacesByLabelValue,
        activityIndicator: false,
        initDate: startEndDate["startDate"],
        endDate: startEndDate["endDate"],
        MapRegion: _MapRegion,
      };

    case GET_GROUPS_TO_DISPLAY:
      let _GroupsToDisplay = [];
      //console.log(state.guide_id, action.guide_id);
      if (state.guide_id != action.guide_id) {
        let guide_obj = state.GuidesList.create_guide_from_json(
          action.guide_id
        );
        _GroupsToDisplay = guide_obj.getGroupsToDisplay();
        return {
          ...state,
          guide_id: action.guide_id,
          Guide: guide_obj,
          guideAttributes: guide_obj.attributes,
          GuideSettings: guide_obj.guide_settings,
          GroupsToDisplay: _GroupsToDisplay,
          activityIndicator: false,
        };
      }
      _GroupsToDisplay = state.Guide.getGroupsToDisplay();
      return {
        ...state,
        GroupsToDisplay: _GroupsToDisplay,
        activityIndicator: false,
      };

    case GET_CATEGORIES_TO_DISPLAY:
      let _CategoriesToDisplay = [];
      //console.log(state.guide_id, action.guide_id);
      if (state.guide_id != action.guide_id) {
        if (action.guide_id == null) return { ...state };
        let guide_obj = state.GuidesList.create_guide_from_json(
          action.guide_id
        );
        _CategoriesToDisplay = guide_obj.getCategoriesToDisplay();
        return {
          ...state,
          guide_id: action.guide_id,
          Guide: guide_obj,
          guideAttributes: guide_obj.attributes,
          GuideSettings: guide_obj.guide_settings,
          CategoriesToDisplay: _CategoriesToDisplay,
          activityIndicator: false,
        };
      }
      if (state.Guide == null) return { ...state };
      _CategoriesToDisplay = state.Guide.getCategoriesToDisplay();
      return {
        ...state,
        CategoriesToDisplay: _CategoriesToDisplay,
        activityIndicator: false,
      };

    case GET_CHAPTERS_SECTIONS:
      if (state.guide_id != action.guide_id) {
        let guide_obj = state.GuidesList.create_guide_from_json(
          action.guide_id
        );
        return {
          ...state,
          guide_id: action.guide_id,
          Guide: guide_obj,
          guideAttributes: guide_obj.attributes,
          GuideSettings: guide_obj.guide_settings,
          ChaptersSectionsToDisplay: guide_obj.getChaptersSectionsToDisplay(),
          document_html: guide_obj.getDocumentHTML(),
          activityIndicator: false,
        };
      }
      return {
        ...state,
        ChaptersSectionsToDisplay: state.Guide.getChaptersSectionsToDisplay(),
        activityIndicator: false,
      };
    case GET_CHAPTERS_TO_DISPLAY:
      if (state.guide_id != action.guide_id) {
        let guide_obj = state.GuidesList.create_guide_from_json(
          action.guide_id
        );
        return {
          ...state,
          guide_id: action.guide_id,
          Guide: guide_obj,
          guideAttributes: guide_obj.attributes,
          GuideSettings: guide_obj.guide_settings,
          ChaptersToDisplay: guide_obj.getChaptersToDisplay(),
          ChaptersSectionsToDisplay: guide_obj.getChaptersSectionsToDisplay(),
          document_html: guide_obj.getDocumentHTML(),
          activityIndicator: false,
        };
      }
      return {
        ...state,
        ChaptersToDisplay: state.Guide.getChaptersToDisplay(),
        ChaptersSectionsToDisplay: state.Guide.getChaptersSectionsToDisplay(),
        activityIndicator: false,
      };

    case GET_SECTIONS_TO_DISPLAY:
      //console.log("GET_SECTIONS_TO_DISPLAY");
      if (state.guide_id != action.guide_id) {
        //console.log("GET_SECTIONS_TO_DISPLAY2");
        let guide_obj = state.GuidesList.create_guide_from_json(
          action.guide_id
        );
        //console.log("GET_SECTIONS_TO_DISPLAY3");
        return {
          ...state,
          guide_id: action.guide_id,
          Guide: guide_obj,
          guideAttributes: guide_obj.attributes,
          GuideSettings: guide_obj.guide_settings,
          SectionsToDisplay: guide_obj.getSectionsToDisplay(action.chapter_id),
          ChaptersSectionsToDisplay: guide_obj.getChaptersSectionsToDisplay(),
          document_html: guide_obj.getDocumentHTML(),
          activityIndicator: false,
        };
      }
      //console.log("GET_SECTIONS_TO_DISPLAY4");
      return {
        ...state,
        SectionsToDisplay: state.Guide.getSectionsToDisplay(action.chapter_id),
        ChaptersSectionsToDisplay: state.Guide.getChaptersSectionsToDisplay(),
        activityIndicator: false,
      };

    case ADD_SECTION:
      //console.log("ADD_SECTION");
      state.Guide.addSection(action.chapter_id, action.section);
      return {
        ...state,
        SectionsToDisplay: state.Guide.getSectionsToDisplay(action.chapter_id),
        document_html: state.Guide.getDocumentHTML(),
        activityIndicator: false,
      };

    case MODIFY_SECTION:
      state.Guide.modifySection(
        action.chapter_id,
        action.oldSection,
        action.newSection
      );
      return {
        ...state,
        SectionsToDisplay: state.Guide.getSectionsToDisplay(action.chapter_id),
        document_html: state.Guide.getDocumentHTML(),
        activityIndicator: false,
      };

    case GET_SCHEDULE_TO_DISPLAY:
      //console.log(state.guide_id, action.guide_id);
      if (state.guide_id != action.guide_id) {
        let guide_obj = state.GuidesList.create_guide_from_json(
          action.guide_id
        );
        //_ScheduleToDisplay = guide_obj.schedule.getScheduleToDisplay();
        _ScheduleItems = guide_obj.schedule.getScheduleItems(
          state.EventSearchText,
          state.ScheduleName,
          state.Guide.places
        );
        //console.log("_ScheduleToDisplay", _ScheduleToDisplay);
        startEndDate = guide_obj.schedule.getStartEndDate(state.ScheduleName);
        return {
          ...state,
          guide_id: action.guide_id,
          Guide: guide_obj,
          guideAttributes: guide_obj.attributes,
          GuideSettings: guide_obj.guide_settings,
          //ScheduleToDisplay: _ScheduleToDisplay,
          ScheduleItems: _ScheduleItems,
          activityIndicator: false,
          initDate: startEndDate["startDate"],
          endDate: startEndDate["endDate"],
        };
      }
      //_ScheduleToDisplay = state.Guide.schedule.getScheduleToDisplay();
      //console.log("GET_SCHEDULE_TO_DISPLAY", state.EventSearchText, state.ScheduleName);
      _ScheduleItems = state.Guide.schedule.getScheduleItems(
        state.EventSearchText,
        state.ScheduleName,
        state.Guide.places
      );
      startEndDate = state.Guide.schedule.getStartEndDate(state.ScheduleName);
      return {
        ...state,
        // ScheduleToDisplay: _ScheduleToDisplay,
        ScheduleItems: _ScheduleItems,
        activityIndicator: false,
        initDate: startEndDate["startDate"],
        endDate: startEndDate["endDate"],
      };

    case GET_DOCUMENT_TO_DISPLAY:
      let _DocumentToDisplay = "";
      if (state.guide_id != action.guide_id) {
        let guide_obj = state.GuidesList.create_guide_from_json(
          action.guide_id
        );
        _DocumentToDisplay = guide_obj.createHTMLItinerary(
          state.ScheduleName,
          state.GuideSettings.itinerary
        );
        startEndDate = guide_obj.schedule.getStartEndDate(state.ScheduleName);
        // _DocumentToDisplay = guide_obj.guide_document.DocumentHTML;
        return {
          ...state,
          guide_id: action.guide_id,
          Guide: guide_obj,
          guideAttributes: guide_obj.attributes,
          GuideSettings: guide_obj.guide_settings,
          DocumentToDisplay: _DocumentToDisplay,
          activityIndicator: false,
          initDate: startEndDate["startDate"],
          endDate: startEndDate["endDate"],
        };
      }
      //_DocumentToDisplay = state.Guide.guide_document.DocumentHTML;
      _DocumentToDisplay = state.Guide.createHTMLItinerary(
        state.ScheduleName,
        state.GuideSettings.itinerary
      );
      _DocumentToDisplay = _DocumentToDisplay.replace(
        "font-size: 14px",
        "font-size: 175%"
      );
      startEndDate = state.Guide.schedule.getStartEndDate(state.ScheduleName);
      return {
        ...state,
        DocumentToDisplay: _DocumentToDisplay,
        activityIndicator: false,
        initDate: startEndDate["startDate"],
        endDate: startEndDate["endDate"],
      };

    case GET_MAP_TO_DISPLAY:
      //console.log("GET_MAP_TO_DISPLAY");
      let _MapToDisplay = [];
      let _MarkersToDisplay = [];
      if (action.location != null) loc = action.location;
      if (state.guide_id != action.guide_id) {
        let guide_obj = state.GuidesList.create_guide_from_json(
          action.guide_id
        );
        res = guide_obj.preFilterPlaces(
          state.SearchText,
          state.FilterVisited,
          state.FilterFavorites,
          state.DatesFilter,
          state.PlacesFilter,
          loc,
          state.GroupsFilter,
          state.CategoriesFilter,
          state.Section,
          state.OpenTripMapPlacesList,
          state.FilterSearched,
          state.ShowHiddenPlaces,
          state.ScheduleName,
          state.FilterNotVisited,
          state.FilterMustSee,
          state.SchedulesFilter,
          state.GroupsHide,
          state.DistanceFilter,
          state.user_info,
          state.showHiddenPlace,
          state.PlaceTypeFilter
        );
        _MarkersToDisplay = res.filteredPlacesList;
        _MapRegion = guide_obj.places.getMapRegion(_MarkersToDisplay, null);
        _polylines = res.polylines;
        startEndDate = guide_obj.schedule.getStartEndDate(state.ScheduleName);
        return {
          ...state,
          guide_id: action.guide_id,
          Guide: guide_obj,
          guideAttributes: guide_obj.attributes,
          GuideSettings: guide_obj.guide_settings,
          MarkersToDisplay: _MarkersToDisplay,
          polylines: _polylines,
          MapRegion: _MapRegion,
          activityIndicator: false,
          initDate: startEndDate["startDate"],
          endDate: startEndDate["endDate"],
        };
      }
      res = state.Guide.preFilterPlaces(
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        loc,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      _MarkersToDisplay = res.filteredPlacesList;
      let this_MapRegion = state.Guide.places.getMapRegion(
        _MarkersToDisplay,
        null
      );
      _polylines = res.polylines;
      return {
        ...state,
        //MapToDisplay: _MapToDisplay,
        MarkersToDisplay: _MarkersToDisplay,
        polylines: _polylines,
        MapRegion: this_MapRegion,
        activityIndicator: false,
      };

    case SHOW_PLACE_IN_MAP:
      //console.log("SHOW_PLACE_IN_MAP");
      res = state.Guide.preFilterPlaces(
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        loc,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      _MarkersToDisplay = res.filteredPlacesList;
      _polylines = res.polylines;
      return {
        ...state,
        //MapRegion: _MapRegion,
        MarkersToDisplay: _MarkersToDisplay,
        activityIndicator: false,
        polylines: _polylines,
      };

    case TOGGLE_PLACE_AS_FAVORITE:
      state.Guide.places.togglePlaceAsFavorite(action.place);
      _PlacesToDisplay = state.Guide.getPlacesToDisplay(
        state.SortBy,
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        state.CurrentLocation,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      return {
        ...state,
        PlacesToDisplay: _PlacesToDisplay,
        activityIndicator: false,
      };

    case TOGGLE_PLACE_AS_VISITED:
      state.Guide.places.togglePlaceAsVisited(action.place);
      _PlacesToDisplay = state.Guide.getPlacesToDisplay(
        state.SortBy,
        state.SearchText,
        state.FilterVisited,
        state.FilterFavorites,
        state.DatesFilter,
        state.PlacesFilter,
        state.CurrentLocation,
        state.GroupsFilter,
        state.CategoriesFilter,
        state.Section,
        state.OpenTripMapPlacesList,
        state.FilterSearched,
        state.ShowHiddenPlaces,
        state.ScheduleName,
        state.FilterNotVisited,
        state.FilterMustSee,
        state.SchedulesFilter,
        state.GroupsHide,
        state.DistanceFilter,
        state.user_info,
        state.showHiddenPlace,
        state.PlaceTypeFilter
      );
      return {
        ...state,
        PlacesToDisplay: _PlacesToDisplay,
        activityIndicator: false,
      };

    case CLEAR_ALL_FILTERS:
      return {
        ...state,
        FilterVisited: false,
        FilterNotVisited: false,
        FilterFavorites: false,
        ShowHiddenPlaces: false,
        FilterMustSee: false,
        SchedulesFilter: [],
        DatesFilter: [],
        PlacesFilter: [],
        GroupsFilter: [],
        CategoriesFilter: [],
        FilterSearched: "all",
        GroupsHide: [],
        SearchText: "",
        DistanceFilter: -1,
        showHiddenPlace: [],
      };

    case TOGGLE_VISITED_FILTER:
      return { ...state, FilterVisited: action.show };

    case TOGGLE_NOT_VISITED_FILTER:
      return { ...state, FilterNotVisited: action.show };

    case TOGGLE_MUST_SEE_FILTER:
      return { ...state, FilterMustSee: action.show };

    case TOGGLE_FAVORITES_FILTER:
      return { ...state, FilterFavorites: action.show };

    case SET_DATES_FILTER:
      //console.log(action.dates);
      return { ...state, DatesFilter: action.dates };

    case SET_GROUPS_FILTER:
      return { ...state, GroupsFilter: action.groups };

    case SET_GROUPS_HIDE:
      return { ...state, GroupsHide: action.groups };

    case SET_CATEGORIES_FILTER:
      return { ...state, CategoriesFilter: action.categories };

    case SET_SCHEDULES_FILTER:
      //console.log();
      //console.log("action.schedule_names", action.schedule_names);
      let temp = action.schedule_names;
      for (let i = 0; i < temp.length; i++) {
        temp[i].label = temp[i].label.replace(/%20/g, " ");
        temp[i].value = temp[i].value.replace(/%20/g, " ");
      }
      //console.log("temp", temp);
      return { ...state, SchedulesFilter: temp };

    case SET_PLACES_FILTER:
      return { ...state, PlacesFilter: action.places };

    case SET_DISTANCE_FILTER:
      return { ...state, DistanceFilter: action.distance };

    case GET_PLACES_LIST:
      if (state.Guide == null) return { ...state };
      let _ChoosePlacesList = state.Guide.places.getChoosePlacesList();
      return { ...state, ChoosePlacesList: _ChoosePlacesList };

    case GET_DATES_LIST:
      let _ChooseDatesList = state.Guide.getChooseDatesList(state.ScheduleName);
      //console.log("Reducers", _ChooseDatesList);
      return { ...state, ChooseDatesList: _ChooseDatesList };
  }
  return state;
};

const _getPlacesToDisplay = () => {
  return state.Guide.getPlacesToDisplay(
    state.SortBy,
    state.SearchText,
    state.FilterVisited,
    state.FilterFavorites,
    state.DatesFilter,
    state.PlacesFilter,
    loc,
    state.GroupsFilter,
    state.CategoriesFilter,
    state.Section,
    _OpenTripMapPlacesList,
    state.FilterSearched,
    state.ShowHiddenPlaces,
    state.ScheduleName,
    state.FilterNotVisited,
    state.FilterMustSee,
    state.SchedulesFilter,
    state.GroupsHide,
    state.DistanceFilter,
    state.user_info,
    state.showHiddenPlace,
    state.PlaceTypeFilter
  );
};
export default guideReducer;
