import Guide from "../../Models/Guide";
import { GuideText } from "../../Data/GuideText";
export const GET_PLACES_TO_DISPLAY = "GET_PLACES_TO_DISPLAY";
export const GET_GROUPS_TO_DISPLAY = "GET_GROUPS_TO_DISPLAY";
export const GET_CATEGORIES_TO_DISPLAY = "GET_CATEGORIES_TO_DISPLAY";
export const GET_PLACE_DETAIL_TO_DISPLAY = "GET_PLACE_DETAIL_TO_DISPLAY";
export const GET_SCHEDULE_TO_DISPLAY = "GET_SCHEDULE_TO_DISPLAY";
export const GET_DOCUMENT_TO_DISPLAY = "GET_DOCUMENT_TO_DISPLAY";
export const GET_MAP_TO_DISPLAY = "GET_MAP_TO_DISPLAY";
export const DOWNLOAD_GUIDE = "DOWNLOAD_GUIDE";
export const DOWNLOAD_GUIDE_FB = "DOWNLOAD_GUIDE_FB";
export const SET_ACTIVITY_INDICATOR = "SET_ACTIVITY_INDICATOR";
export const SHOW_PLACE_IN_MAP = "SHOW_PLACE_IN_MAP";
export const TOGGLE_PLACE_AS_FAVORITE = "TOGGLE_PLACE_AS_FAVORITE";
export const TOGGLE_PLACE_AS_VISITED = "TOGGLE_PLACE_AS_VISITED";
export const SET_SORT_BY = "SET_SORT_BY";
export const ADD_PLACE = "ADD_PLACE";
export const MODIFY_PLACE = "MODIFY_PLACE";
export const DELETE_PLACE = "DELETE_PLACE";
export const ADD_EVENT = "ADD_EVENT";
export const MODIFY_EVENT = "MODIFY_EVENT";
export const DELETE_EVENT = "DELETE_EVENT";
export const ADD_GUIDE = "ADD_GUIDE";
export const MODIFY_LOCAL_GUIDE = "MODIFY_LOCAL_GUIDE";
export const DELETE_GUIDE = "DELETE_GUIDE";
export const PRELOAD_GUIDE = "PRELOAD_GUIDE";
export const SET_SEARCH_TEXT = "SET_SEARCH_TEXT";
export const TOGGLE_VISITED_FILTER = "TOGGLE_VISITED_FILTER";
export const TOGGLE_FAVORITES_FILTER = "TOGGLE_FAVORITES_FILTER";
export const CLEAR_ALL_FILTERS = "CLEAR_ALL_FILTERS";
export const SET_CURRENT_LOCATION = "SET_CURRENT_LOCATION";
export const SET_DATES_FILTER = "SET_DATES_FILTER";
export const GET_PLACES_LIST = "GET_PLACES_LIST";
export const GET_DATES_LIST = "GET_DATES_LIST";
export const SET_PLACES_FILTER = "SET_PLACES_FILTER";
export const SET_GROUPS_FILTER = "SET_GROUPS_FILTER";
export const SET_GROUPS_HIDE = "SET_GROUPS_HIDE";

export const SET_CATEGORIES_FILTER = "SET_CATEGORIES_FILTER";
export const SET_EVENT_SEARCH_TEXT = "SET_EVENT_SEARCH_TEXT";
export const SHOW_CALLOUT = "SHOW_CALLOUT";
export const SET_USER_ID = "SET_USER_ID";
export const GET_CHAPTERS_TO_DISPLAY = "GET_CHAPTERS_TO_DISPLAY";
export const GET_SECTIONS_TO_DISPLAY = "GET_SECTIONS_TO_DISPLAY";
export const ADD_SECTION = "ADD_SECTION";
export const MODIFY_SECTION = "MODIFY_SECTION";
export const SELECT_SECTION = "SELECT_SECTION";
export const SET_GUIDE_INFO_ID = "SET_GUIDE_INFO_ID";
export const MODIFY_GUIDE_ATTRIBUTES = "MODIFY_GUIDE_ATTRIBUTES";
export const SET_AUTHORIZATION = "SET_AUTHORIZATION";
export const GET_CHAPTERS_SECTIONS = "GET_CHAPTERS_SECTIONS";
export const REPLACE_SECTIONS = "REPLACE_SECTIONS";
export const REPLACE_CHAPTERS = "REPLACE_CHAPTERS";
export const UPDATE_DOC_HTML = "UPDATE_DOC_HTML";
export const SEARCH_OPENTRIPMAP_PLACES_BB = "SEARCH_OPENTRIPMAP_PLACES_BB";
export const GET_OPENTRIPMAP_PLACE_DETAIL = "GET_OPENTRIPMAP_PLACE_DETAIL";
export const SET_OPENTRIPMAP_PLACES_BB = "SET_OPENTRIPMAP_PLACES_BB";
export const SET_PLACES_SEARCH_MODE = "SET_PLACES_SEARCH_MODE";
export const ADD_SEARCH_RESULT_TO_GUIDE = "ADD_SEARCH_RESULT_TO_GUIDE";
export const SET_SEARCH_RESULTS_FILTER = "SET_SEARCH_RESULTS_FILTER";
export const SET_SCHEDULE_NAME = "SET_SCHEDULE_NAME";
export const GET_SCHEDULE_NAMES = "GET_SCHEDULE_NAMES";
export const SET_SHOW_HIDDEN_PLACES = "SET_SHOW_HIDDEN_PLACES";
export const SET_TRACK_LOCATION = "SET_TRACK_LOCATION";
export const SET_RECORD_LOCATION_PATH = "SET_RECORD_LOCATION_PATH";
export const SET_TRACK_LOCATION_START_TIME = "SET_TRACK_LOCATION_START_TIME";
export const SET_TRACK_LOCATION_LAST_TIME = "SET_TRACK_LOCATION_LAST_TIME";
export const SET_TRACK_LOCATION_PATH = "SET_TRACK_LOCATION_PATH";
export const SET_SHOW_LOCATION = "SET_SHOW_LOCATION";
export const TOGGLE_NOT_VISITED_FILTER = "TOGGLE_NOT_VISITED_FILTER";
export const TOGGLE_MUST_SEE_FILTER = "TOGGLE_MUST_SEE_FILTER";
export const SET_SCHEDULES_FILTER = "SET_SCHEDULES_FILTER";
export const SET_MAP_SEARCH_REGION = "SET_MAP_SEARCH_REGION";
export const SET_DISTANCE_FILTER = "SET_DISTANCE_FILTER";
export const SET_OWNER_INFO = "SET_OWNER_INFO";
export const SET_CREATOR_INFO = "SET_CREATOR_INFO";
export const SET_GUIDE_SORT_OPTION = "SET_GUIDE_SORT_OPTION";
export const SET_FB_CREDENTIALS = "SET_FB_CREDENTIALS";
export const SET_APP_SETTINGS = "SET_APP_SETTINGS";
export const SET_PLACES_ATTRIBUTE = "SET_PLACES_ATTRIBUTE";
export const SET_UPLOAD_FOLDER = "SET_UPLOAD_FOLDER";
export const SET_IMG_DLG_DEV = "SET_IMG_DLG_DEV";
export const SET_IMG_DLG_SRC = "SET_IMG_DLG_SRC";
export const SET_SHOW_HIDDEN_PLACE = "SET_SHOW_HIDDEN_PLACE";
export const SET_CENTER_PLACE = "SET_CENTER_PLACE";
export const SET_PLACE_TYPE_FILTER = "SET_PLACE_TYPE_FILTER";
export const SET_GUIDE_STACK = "SET_GUIDE_STACK";
export const SET_CENTER_LOCATION = "SET_CENTER_LOCATION";
export const SET_GUIDE_SETTINGS = "SET_GUIDE_SETTINGS";
export const SET_CONTENT_FONT_ZOOM = "SET_CONTENT_FONT_ZOOM";
export const SET_GUIDE_TYPE = "SET_GUIDE_TYPE";
export const SET_GUIDE_INFO_ARRAY = "SET_GUIDE_INFO_ARRAY";
export const SET_DIRECTIONS_FROM_LOCATION = "SET_DIRECTIONS_FROM_LOCATION";
export const SET_DIRECTIONS_TO_LOCATION = "SET_DIRECTIONS_TO_LOCATION";
export const SET_DIRECTIONS_WAYPOINTS_LOCATION = "SET_DIRECTIONS_WAYPOINTS_LOCATION";
export const ADD_TO_OPENTRIPMAP_PLACES_BB = "ADD_TO_OPENTRIPMAP_PLACES_BB";
export const DELETE_GUIDE_CONTENT = "DELETE_GUIDE_CONTENT";
export const SET_HTML_TO_DISPLAY = "SET_HTML_TO_DISPLAY";

export const deleteGuideContent = () => {
  return { type: DELETE_GUIDE_CONTENT };
};

export const setDirectionsFromLocation = (value) => {
  return { type: SET_DIRECTIONS_FROM_LOCATION, value: value };
};

export const setDirectionsToLocation = (value) => {
  return { type: SET_DIRECTIONS_TO_LOCATION, value: value };
};

export const setDirectionsWaypointsLocation = (value) => {
  return { type: SET_DIRECTIONS_WAYPOINTS_LOCATION, value: value };
};

export const setGuideInfoArray = (value) => {
  return { type: SET_GUIDE_INFO_ARRAY, value: value };
};

export const setGuideType = (value) => {
  return { type: SET_GUIDE_TYPE, value: value };
};

export const setContentFontZoom = (value) => {
  return { type: SET_CONTENT_FONT_ZOOM, value: value };
};

export const setGuideSettings = (value) => {
  return { type: SET_GUIDE_SETTINGS, value: value };
};

export const setGuideStack = (value) => {
  return { type: SET_GUIDE_STACK, value: value };
};

export const setPlaceTypeFilter = (value) => {
  return { type: SET_PLACE_TYPE_FILTER, value: value };
};

export const setCenterPlace = (value) => {
  return { type: SET_CENTER_PLACE, value: value };
};

export const setCenterLocation = (value) => {
  return { type: SET_CENTER_LOCATION, value: value };
};

export const setShowHiddenPlace = (value) => {
  return { type: SET_SHOW_HIDDEN_PLACE, value: value };
};

export const setImgDlgDev = (value) => {
  return { type: SET_IMG_DLG_DEV, value: value };
};

export const setImgDlgSrc = (value) => {
  return { type: SET_IMG_DLG_SRC, value: value };
};

export const setUploadFolder = (folder) => {
  return { type: SET_UPLOAD_FOLDER, folder: folder };
};

export const setAppSettings = (app_settings) => {
  return { type: SET_APP_SETTINGS, app_settings: app_settings };
};

export const setOwnerInfo = (owner_info) => {
  return { type: SET_OWNER_INFO, owner_info: owner_info };
};

export const setCreatorInfo = (creator_info) => {
  return { type: SET_CREATOR_INFO, creator_info: creator_info };
};

export const setFBCredentials = (FBCredentials) => {
  return { type: SET_FB_CREDENTIALS, fb_credentials: fb_credentials };
};

export const setGuideSortOption = (guide_sort_option) => {
  return { type: SET_GUIDE_SORT_OPTION, guide_sort_option: guide_sort_option };
};

export const setMapSearchRegion = (map_search_region) => {
  return { type: SET_MAP_SEARCH_REGION, map_search_region: map_search_region };
};

export const setShowHiddenPlaces = (show_hidden_places) => {
  return { type: SET_SHOW_HIDDEN_PLACES, show_hidden_places: show_hidden_places };
};

export const getScheduleNames = () => {
  return { type: GET_SCHEDULE_NAMES };
};

export const setScheduleName = (schedule_name) => {
  return { type: SET_SCHEDULE_NAME, schedule_name: schedule_name };
};
export const setSchedulesFilter = (schedule_names) => {
  return { type: SET_SCHEDULES_FILTER, schedule_names: schedule_names };
};

export const setSearchResultsFilter = (value) => {
  return { type: SET_SEARCH_RESULTS_FILTER, value: value };
};

export const addSearchResultToGuide = (place, all) => {
  return { type: ADD_SEARCH_RESULT_TO_GUIDE, place: place, all: all };
};

export const setPlacesSearchMode = (searchMode) => {
  return { type: SET_PLACES_SEARCH_MODE, searchMode: searchMode };
};

export const setOpenTripMapPlacesBB = (places) => {
  return { type: SET_OPENTRIPMAP_PLACES_BB, places: places };
};

export const addToOpenTripMapPlacesBB = (places) => {
  return { type: ADD_TO_OPENTRIPMAP_PLACES_BB, places: places };
};

export const searchOpenTripMapPlacesBB = (bbox, limit, types, rate) => {
  return { type: SEARCH_OPENTRIPMAP_PLACES_BB, bbox: bbox, limit: limit, types: types, rate: rate };
};

export const getOpenTripMapPlaceDetail = (xid) => {
  return { type: GET_OPENTRIPMAP_PLACE_DETAIL, xid: xid };
};

export const updateDocHTML = (html) => {
  return { type: UPDATE_DOC_HTML, html:html };
};

export const setHTMLToDisplay = (html) => {
  return { type: SET_HTML_TO_DISPLAY, html:html };
};

export const replaceChapters = (chapters) => {
  return { type: REPLACE_CHAPTERS, chapters: chapters };
};

export const replaceSections = (chapter_id, sections) => {
  return { type: REPLACE_SECTIONS, chapter_id: chapter_id, sections: sections };
};

export const getChaptersSections = () => {
  return { type: GET_CHAPTERS_SECTIONS };
};

export const setAuthorization = (guide_info, uid) => {
  return { type: SET_AUTHORIZATION, guide_info: guide_info, uid: uid };
};

export const selectSection = (section) => {
  return { type: SELECT_SECTION, section: section };
};

export const addSection = (chapter_id, section) => {
  return { type: ADD_SECTION, chapter_id: chapter_id, section: section };
};

export const modifySection = (chapter_id, oldSection, newSection) => {
  return { type: MODIFY_SECTION, chapter_id: chapter_id, oldSection: oldSection, newSection: newSection };
};

export const setUserInfo = (user_info) => {
  return { type: SET_USER_ID, user_info: user_info };
};

export const setGuideinfoId = (guide_info_id) => {
  return { type: SET_GUIDE_INFO_ID, guide_info_id: guide_info_id };
};

export const getChaptersToDisplay = (guide_id) => {
  return { type: GET_CHAPTERS_TO_DISPLAY, guide_id: guide_id };
};

export const getSectionsToDisplay = (chapter_id, guide_id) => {
  return { type: GET_SECTIONS_TO_DISPLAY, chapter_id: chapter_id, guide_id: guide_id };
};

export const setCurrentLocation = (location) => {
  return { type: SET_CURRENT_LOCATION, location: location };
};

export const setTrackLocation = (value) => {
  return { type: SET_TRACK_LOCATION, value: value };
};

export const setRecordLocationPath = (value) => {
  return { type: SET_RECORD_LOCATION_PATH, value: value };
};

export const setTrackLocationStartTime = (value) => {
  return { type: SET_TRACK_LOCATION_START_TIME, value: value };
};

export const setTrackLocationLastTime = (value) => {
  return { type: SET_TRACK_LOCATION_LAST_TIME, value: value };
};

export const setTrackLocationPath = (value) => {
  return { type: SET_TRACK_LOCATION_PATH, value: value };
};

export const setShowLocation = (value) => {
  return { type: SET_SHOW_LOCATION, value: value };
};

export const clearAllFilters = () => {
  return { type: CLEAR_ALL_FILTERS };
};

export const getChoosePlacesList = () => {
  return { type: GET_PLACES_LIST };
};

export const getChooseDatesList = () => {
  return { type: GET_DATES_LIST };
};

export const setDatesFilter = (dates) => {
  return { type: SET_DATES_FILTER, dates: dates };
};

export const setPlacesFilter = (places) => {
  return { type: SET_PLACES_FILTER, places: places };
};

export const setCategoriesFilter = (categories) => {
  return { type: SET_CATEGORIES_FILTER, categories: categories };
};

export const setGroupsFilter = (groups) => {
  return { type: SET_GROUPS_FILTER, groups: groups };
};

export const setDistanceFilter = (distance) => {
  return { type: SET_DISTANCE_FILTER, distance: distance };
};

export const setGroupsHide = (groups) => {
  return { type: SET_GROUPS_HIDE, groups: groups };
};

export const toggleFavoritesFilter = (show) => {
  return { type: TOGGLE_FAVORITES_FILTER, show: show };
};

export const setPlacesAttribute = (places, attribute) => {
  return { type: SET_PLACES_ATTRIBUTE, places: places, attribute: attribute };
};

export const toggleVisitedFilter = (show) => {
  return { type: TOGGLE_VISITED_FILTER, show: show };
};

export const toggleNotVisitedFilter = (show) => {
  return { type: TOGGLE_NOT_VISITED_FILTER, show: show };
};

export const toggleMustSeeFilter = (show) => {
  return { type: TOGGLE_MUST_SEE_FILTER, show: show };
};

export const addGuide = (guide) => {
  return { type: ADD_GUIDE, guide: guide };
};

export const modifyGuide = (guide) => {
  return { type: MODIFY_LOCAL_GUIDE, guide: guide };
};

export const modifyGuideAttributes = (guide_attributes) => {
  return { type: MODIFY_GUIDE_ATTRIBUTES, guide_attributes: guide_attributes };
};

export const deleteGuide = (guide) => {
  return { type: DELETE_GUIDE, guide: guide };
};

export const modifyPlace = (place) => {
  return { type: MODIFY_PLACE, place: place };
};

export const addPlace = (place) => {
  return { type: ADD_PLACE, place: place };
};

export const deletePlace = (place) => {
  return { type: DELETE_PLACE, place: place };
};

export const modifyEvent = (event) => {
  return { type: MODIFY_EVENT, event: event };
};

export const addEvent = (event) => {
  return { type: ADD_EVENT, event: event };
};

export const deleteEvent = (event) => {
  return { type: DELETE_EVENT, event: event };
};

export const setSortBy = (sortby) => {
  return { type: SET_SORT_BY, sortby: sortby };
};
export const setSearchText = (searchText) => {
  return { type: SET_SEARCH_TEXT, searchText: searchText };
};

export const setEventSearchText = (searchText) => {
  return { type: SET_EVENT_SEARCH_TEXT, searchText: searchText };
};

export const togglePlaceAsFavorite = (place) => {
  return { type: TOGGLE_PLACE_AS_FAVORITE, place: place };
};
export const togglePlaceAsVisited = (place) => {
  return { type: TOGGLE_PLACE_AS_VISITED, place: place };
};

export const showPlaceInMap = (place) => {
  return { type: SHOW_PLACE_IN_MAP, place: place };
};

export const showCallout = (_showCallout) => {
  return { type: SHOW_CALLOUT, showCallout: _showCallout };
};

export const getGroupsToDisplay = (guide_id) => {
  return { type: GET_GROUPS_TO_DISPLAY, guide_id: guide_id };
};

export const getCategoriesToDisplay = (guide_id) => {
  return { type: GET_CATEGORIES_TO_DISPLAY, guide_id: guide_id };
};

export const getPlacesToDisplay = (guide_id, location) => {
  return { type: GET_PLACES_TO_DISPLAY, guide_id: guide_id, location };
};

export const getPlaceDetailToDisplay = (guide_id) => {
  return { type: GET_PLACES_TO_DISPLAY, guide_id: guide_id };
};

export const getScheduleToDisplay = (guide_id, schedule_name) => {
  return { type: GET_SCHEDULE_TO_DISPLAY, guide_id: guide_id, schedule_name: schedule_name };
};

export const getDocumentToDisplay = (guide_id) => {
  return { type: GET_DOCUMENT_TO_DISPLAY, guide_id: guide_id };
};

export const getMapToDisplay = (guide_id) => {
  return { type: GET_MAP_TO_DISPLAY, guide_id: guide_id };
};

export const setActivityIndicator = (value) => {
  return { type: SET_ACTIVITY_INDICATOR, value: value };
};

export const preloadGuide = (guide_id) => {
  const guide_obj = new Guide(guide_id);
  const decoded = guide_obj.decodeGuide(GuideText);
  if (decoded == true) {
    guide_obj.schedule.getPlaces_InSchedule();
    return { type: PRELOAD_GUIDE, guide_id: guide_id, guide_json: GuideText, guide_obj: guide_obj };
  }
};

export const downloadGuideFb = (guide_id, guide_json, guide_obj, guide_attributes) => {
  return {
    type: DOWNLOAD_GUIDE_FB,
    guide_id: guide_id,
    guide_json: guide_json,
    guide_obj: guide_obj,
    guide_attributes: guide_attributes,
  };
};

export const downloadGuideLegacy = (guide_id, guide_json, guide_obj, guide_attributes) => {
  return {
    type: DOWNLOAD_GUIDE,
    guide_id: guide_id,
    guide_json: guide_json,
    guide_obj: guide_obj,
    guide_attributes: guide_attributes,
  };
};

export function DownloadGuide(guide_id) {
  return (dispatch) => {
    var request = new XMLHttpRequest();
    request.onreadystatechange = function () {
      if (request.readyState == 4) {
        // The request is done; did it work?
        if (request.status === 200) {
          if (request.responseText != null) {
            //console.log("###################################################");
            // console.log(request.responseText);
            //console.log("###################################################");
            const guide_json = request.responseText;
            const guide_obj = new Guide(guide_id);
            const decoded = guide_obj.decodeGuide(request.responseText);
            if (decoded == true) {
              //console.log("DownloadGuide 3");
              guide_obj.schedule.getPlaces_InSchedule();
              dispatch({
                type: DOWNLOAD_GUIDE,
                guide_id: guide_id,
                guide_json: guide_json,
                guide_obj: guide_obj,
                guide_attributes: guide_obj.attributes,
              });
            } else {
              //console.log("DownloadGuide 4");
              dispatch({
                type: SET_ACTIVITY_INDICATOR,
                value: false,
              });
            }
          }
        } else {
          console.warn("error downloading guide!", request.status);
          dispatch({
            type: SET_ACTIVITY_INDICATOR,
            value: false,
          });
        }
      }
    };
    request.open("GET", `http://www.liquidguides.com/database/download_GuideSections.php?guide_id=${guide_id}`);
    request.send();
  };
}

export const DownloadGuide_OLD = (guide_id) => {
  //console.log("DownloadGuide");
  return (dispatch) => {
    var request = new XMLHttpRequest();
    request.onreadystatechange = (e) => {
      if (request.readyState !== 4) {
        //console.log("DownloadGuide 2", request.readyState);
        return;
      }
      //console.log("request.readyState", request.readyState);
      if (request.status === 200) {
        if (request.responseText != null) {
          //console.log("###################################################");
          // console.log(request.responseText);
          //console.log("###################################################");
          const guide_json = request.responseText;
          const guide_obj = new Guide(guide_id);
          const decoded = guide_obj.decodeGuide(request.responseText);
          if (decoded == true) {
            //console.log("DownloadGuide 3");
            guide_obj.schedule.getPlaces_InSchedule();
            dispatch({
              type: DOWNLOAD_GUIDE,
              guide_id: guide_id,
              guide_json: guide_json,
              guide_obj: guide_obj,
              guide_attributes: guide_obj.attributes,
            });
          } else {
            //console.log("DownloadGuide 4");
            dispatch({
              type: SET_ACTIVITY_INDICATOR,
              value: false,
            });
          }
        }
      } else {
        console.warn("error downloading guide!", request.status);
        dispatch({
          type: SET_ACTIVITY_INDICATOR,
          value: false,
        });
      }
    };
    request.open("GET", `http://www.liquidguides.com/database/download_GuideSections.php?guide_id=${guide_id}`);
    request.send();
  };
};
