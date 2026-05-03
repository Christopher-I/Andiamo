import { Component } from "react";
import {
  Platform,
  StyleSheet,
  View,
  Alert,
  TouchableOpacity,
  Dimensions,
  TextInput,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Screen,
  Text,
  Skeleton,
  EmptyState,
} from "../components/primitives";
import TripSegmentedControl from "../Navigation/TripSegmentedControl";
import {
  SEMANTIC_COLORS,
  SPACING,
  RADIUS,
  BORDER_WIDTH,
  FONT_SIZE,
  FONT_WEIGHT,
} from "../theme";
import { connect } from "react-redux";
import { Ionicons, FontAwesome, MaterialIcons } from "@expo/vector-icons";
import {
  getPlacesToDisplay,
  getScheduleToDisplay,
  getDocumentToDisplay,
  getMapToDisplay,
  addEvent,
  deleteEvent,
  setEventSearchText,
  setScheduleName,
  getScheduleNames,
  clearAllFilters,
  setPlacesFilter,
  setDatesFilter,
  setShowHiddenPlace,
  setCenterPlace,
  updateDocHTML,
} from "../Store/Actions/Actions";
import Common, { COLORS } from "../Common/Common";
import Appointment from "../Models/Event";
import { DateTime } from "luxon";
import Prompt from "react-native-prompt-crossplatform";
import BottomNavigation from "../components/BottomNavigation";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import ModalMenu from "../components/ModalMenu";
import {
  DraxProvider,
  DraxView,
  DraxScrollView,
  DraxSnapbackTargetPreset,
} from "react-native-drax";

const SCREEN_HEIGHT = Dimensions.get("screen").height; // device height
const STATUS_BAR_HEIGHT = StatusBar.currentHeight || 24;
const WINDOW_HEIGHT = Dimensions.get("window").height;
const NAV_BAR_HEIGHT = Math.floor(
  SCREEN_HEIGHT - WINDOW_HEIGHT - STATUS_BAR_HEIGHT
);

let { width } = Dimensions.get("window");

class Schedule extends Component {
  constructor(props) {
    super(props);
    //console.log(starEnd.startDate);
    //console.log(this.props.ScheduleName);
    const sname = this.props.ScheduleName.replace(/%20/g, " ");
    const startDate = this.props.Guide.schedule.getFirsEventStartDate(sname);

    //console.log("initial sname", sname);
    //this.props.onGetScheduleNames();
    this.state = {
      startDate: startDate, //Common.formatDateYMD(startdate), //starEnd.startDate,
      //scheduleSections: this.props.Guide.schedule.getScheduleToDisplay2(this.props.ScheduleName),
      ScheduleName: sname,
      visiblePrompt: false,
      newScheduleName: "",
      searchTextValue: "",
      visibleSearch: false,
      visibleModalMenu: false,
      ModalMenuList: [],
      ModalMenuHeading: null,
      ModalMenuImage: null,
      ScheduleAction: "select",
      renderflag: false,
      //items: {},
      //searchText: "",
      //updated: false,
    };
  }

  componentDidMount() {
    this.load();
    this.props.navigation.addListener("willFocus", this.load);
  }

  load = () => {
    // this._unsubscribe = this.props.navigation.addListener("focus", () => {
    this.props.onGetScheduleNames();
    const Itineraries = this.props.Guide.schedule.geScheduleNames();
    let ScheduleName = this.props.ScheduleName;
    ScheduleName = ScheduleName.replace(/%20/g, " ");
    this.setState({ ScheduleName: ScheduleName });
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    if (
      this.props.ScheduleNames.findIndex(
        (x) => x.label == this.props.ScheduleName
      ) == -1
    ) {
      ScheduleName = this.props.ScheduleNames[0].label;
      this.props.onSetScheduleName(ScheduleName);
      this.props.onGetScheduleToDisplay(this.props.guide_id);
    }
    // });
  };

  setScheduleMenuRef;
  showEventDetails = () => {
    //console.log("showEventDetails");

    const html = this._event.createHTML(this.props.Guide.places);
    //this.props.navigation.navigate("EventDetails", { event: this._event });
    this.props.navigation.navigate("HTMLViewer", {
      html: html,
      title: "Event",
    });
  };

  showItinerary = () => {
    //console.log("showEventDetails");
    //global.HTMLContentName = "Itinerary";
    const html = this.props.Guide.createHTMLItinerary(
      this.props.ScheduleName,
      null
    );
    // console.log('showItinerary', html)
    // this.props.onUpdateDocHTML(html);
    // this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
    this.props.navigation.navigate("HTMLViewer", {
      html: html,
      title: "Itinerary",
    });
  };

  copyItineraryToHome = () => {
    const html = this.props.Guide.createHTMLItinerary(
      this.props.ScheduleName,
      null
    );
    this.props.Guide.document = html;
    this.props.onUpdateDocHTML(html);
    this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
  };

  showInMap = () => {
    const places = this._event.get_places(this.props.Guide.places);
    //console.log("showInMap", places.length);
    if (places.length == 0) {
      Alert.alert("No places in event");
      return;
    }
    //console.log("showPlaceInMap", places);
    this.props.onSetShowHiddenPlace(places);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'}, { places: places });
  };

  FilterPlaces = () => {
    const places = this._event.get_places(this.props.Guide.places);
    if (places.length == 0) {
      Alert.alert("No places in event");
      return;
    }
    this.props.onClearAllFilters();
    this.props.onSetPlacesFilter(places);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
  };

  FilterSchedulePlaces = () => {
    const AllScheduledPlaces = this.props.Guide.getAllScheduledPlaces(
      this.props.ScheduleName,
      null
    );
    if (AllScheduledPlaces.length == 0) {
      Alert.alert("No places in event");
      return;
    }
    this.props.onClearAllFilters();
    this.props.onSetPlacesFilter(AllScheduledPlaces);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
  };

  saveAsMainSchedule = () => {
    if (this.props.ScheduleName == "Main") return;
    this.props.Guide.schedule.copySchedule(this.props.ScheduleName, "Main");
  };

  moveEvents = () => {
    //console.log("moveEvents", this._day_menu_date);
    this.props.navigation.navigate("MoveEvents", {
      mode: "move_day",
      date: this._day_menu_date,
      callback: this.changeStartDateCallback,
    });
  };

  ShiftEvents = (event) => {
    this.props.navigation.navigate("MoveEvents", {
      mode: "shift_events",
      date: DateTime.fromISO(event.Start, { zone: "utc" }), //event.Start.toISO({ zone: "utc" }),
      callback: this.changeStartDateCallback,
    });
  };

  moveAllEvents = () => {
    this.props.navigation.navigate("MoveEvents", {
      mode: "move_all_days",
      date: this._day_menu_date,
      callback: this.changeStartDateCallback,
    });
  };

  changeStartingDate = () => {
    this.props.navigation.navigate("MoveEvents", {
      mode: "change_start_date",
      date: this._day_menu_date,
      callback: this.changeStartDateCallback,
    });
  };

  deleteDaysEvents = (date) => {
    this.props.navigation.navigate("MoveEvents", {
      mode: "delete_day",
      date: this._day_menu_date,
      callback: this.changeStartDateCallback,
    });
  };

  setDayStart = () => {
    this.props.navigation.navigate("MoveEvents", {
      mode: "set_day_start",
      date: this._day_menu_date,
      callback: this.changeStartDateCallback,
    });
    // setMode("set_day_start");
    // const label = section_clicked.Title;
    // console.log(label);
    // let date = new Date(label);
    // date = Common.LuxonDateFromJSDate(date);
    // date = date.plus({ hours: 9 });
    // console.log(date);
    // setParamDate(date);
    // setMoveEventsShow(true);
  };

  changeStartDateCallback = () => {
    this.props.onGetScheduleToDisplay(this.props.guide_id);
  };

  editEventDetails = (_event) => {
    //console.log("this._event['event']", this._event["event"]);
    //console.log(this._event);
    let event = _event;
    if (event === null) event = this._event;
    this.props.navigation.navigate("EventEdit", {
      mode: "MODIFY",
      event: event,
      callback: this.eventEditCallBack,
    });
  };

  addEvent = () => {
    let event = null;
    if (this.props.ScheduleItems.length > 0) {
      const events =
        this.props.ScheduleItems[this.props.ScheduleItems.length - 1].data;
      event = events[events.length - 1];
      //console.log(event);
    }
    this.props.navigation.navigate("EventEdit", {
      mode: "ADD",
      event: event,
      where: "after",
      //dateTime: this.state.startDate, //getInitDate(true),
      callback: this.eventEditCallBack,
    });
  };

  addEventAfter = () => {
    this.props.navigation.navigate("EventEdit", {
      mode: "ADD",
      event: this._event,
      where: "after",
      callback: this.eventEditCallBack,
    });
  };

  addEventBefore = () => {
    this.props.navigation.navigate("EventEdit", {
      mode: "ADD",
      event: this._event,
      where: "before",
      callback: this.eventEditCallBack,
    });
  };

  combineEventBefore = () => {
    this.props.Guide.schedule.combineWithPreviousEvent(
      this._event,
      this.props.ScheduleName
    );
    this.props.onGetScheduleToDisplay(this.props.guide_id);
  };

  combineEvents = (action) => {
    let items = this.props.Guide.schedule.getEventsToDisplay(
      this.props.ScheduleName
    );
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: items,
      selectedItems: [],
      callBack: this.combineEventsCallBack,
      edit_type: "Event",
      title: "Events",
      selectText: "Select Events",
      mode: "multi",
    });
  };

  combineEventsCallBack = (events) => {
    if (events.length === 0) return;
    console.log("combineEventsCallBack", events);
    this.props.Guide.schedule.combineWithEvents(this._event, events);
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.updateMainScheduleAndDoc();
  };

  updateMainScheduleAndDoc = () => {
    Alert.alert(
      "Update",
      `Update Main Schedule and Guide document with these changes?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._updateMainScheduleAndDoc() },
      ],
      { cancelable: false }
    );
  };

  _updateMainScheduleAndDoc = () => {
    if (this.props.ScheduleName !== "Main")
      this.props.Guide.schedule.copySchedule(this.props.ScheduleName, "Main");
    const html = this.props.Guide.createHTMLItinerary(
      this.props.ScheduleName,
      null
    );
    this.props.Guide.document = html;
    this.props.onUpdateDocHTML();
  };

  eventEditCallBack = () => {
    //getLatestSchedule(this.state.scheduleName);
    this.props.onGetScheduleToDisplay(this.props.guide_id);
  };

  deleteEvent = () => {
    Alert.alert(
      "Confirmation",
      "Confirm Delete Event?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._deleteEvent() },
      ],
      { cancelable: false }
    );
  };

  _deleteEvent = () => {
    this.props.onDeleteEvent(this._event);
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.onGetScheduleNames();
  };
  _event = null;
  eventClicked = (event) => {
    //console.log(event);
    this._event = event;
    //console.log("eventClicked");
    //console.log("this._event['event']", this._event["event"]);
    //console.log("this._event['event'].Start", this._event["event"].Start);
  };

  renderSection = (section) => {
    //console.log("renderSectionHeader", section);
    <TouchableOpacity onPress={() => this.sectionSelected(section)}>
      return (
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{section.Title}</Text>
      </View>
      );
    </TouchableOpacity>;
  };

  sectionSelected = (date) => {
    //console.log("sectionSelected", date);
    this.createDayMenu(date);
    //console.log("sectionSelected", item.Title, item.data);
    // //const setProp = this.props.route?.params?.setProp
    // const callback = this.props.route?.params?.callback
    // //setProp(this.state.selectectedItems);
    //console.log("sectionSelected", item.ID, item.Title);
    // if (callback != null) callback(item.ID, item.Title);
    // this.props.navigation.goBack();
  };

  handleDragStart = (event) => {
    //e.target.style.backgroundColor = "#ffff";
    //setdragEvent(event);
    //console.log("handleDragStart", event);
  };

  handleDrop = (dragged, dropped) => {
    //console.log("dragged", dragged);
    //console.log("dropped", dropped);
    //if (dragEvent === null) return false;
    //e.target.style.backgroundColor = "#336699";
    this.props.Guide.schedule.reorderEvents(
      dragged,
      dropped,
      this.state.scheduleName
    );
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.setState({ renderflag: !this.state.renderflag });
  };

  _dragIndex = 0;
  handleDragStartDay = (dragDay, index) => {
    this._dragIndex = index;
  };

  handleDropDay = (dragDay, dropDay, dropIndex) => {
    //e.target.style.backgroundColor = "#ffff";if (dragDay === null) return false;
    const dragIndex = this._dragIndex;
    let dayBeforeDragDay = this.props.ScheduleItems[0];
    if (dragIndex > 0)
      dayBeforeDragDay = this.props.ScheduleItems[dragIndex - 1];
    let dayAfterDragDay =
      this.props.ScheduleItems[this.props.ScheduleItems.length - 1];
    if (dragIndex < this.props.ScheduleItems.length - 1)
      dayAfterDragDay = this.props.ScheduleItems[dragIndex + 1];

    //console.log("handleDragEnterDay");
    let dayAfterDropDay =
      this.props.ScheduleItems[this.props.ScheduleItems.length - 1];
    if (dropIndex < this.props.ScheduleItems.length - 1)
      dayAfterDropDay = this.props.ScheduleItems[dropIndex + 1];
    this.props.Guide.schedule.reorderDays(
      dragDay,
      dayBeforeDragDay,
      dayAfterDragDay,
      dropDay,
      dayAfterDropDay,
      this.state.scheduleName,
      dropIndex === this.props.ScheduleItems.length - 1
    );
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.setState({ renderflag: !this.state.renderflag });
    //return DraxSnapbackTargetPreset.None;
  };

  renderItem = (item, key) => {
    const time = `${Common.formatTimeLuxon(
      item.Start,
      null
    )} - ${Common.formatTimeLuxon(item.End, null)}`;

    return (
      <DraxView
        key={key}
        longPressDelay={250}
        payload={item}
        onDragStart={() => this.handleDragStart(item)}
        onReceiveDragDrop={({ dragged: { payload } }) => {
          this.handleDrop(payload, item);
        }}
        onDragDrop={() => DraxSnapbackTargetPreset.None}
      >
        <View style={eventStyles.card}>
          <TouchableOpacity
            onPress={() => this.createEventMenu(item)}
            accessibilityRole="button"
            accessibilityLabel={`${item.Subject}, ${time}`}
            style={eventStyles.cardInner}
          >
            <View style={eventStyles.timeRow}>
              <Text style={eventStyles.timeText}>{time}</Text>
              <View style={{ flex: 1 }} />
              <TouchableOpacity
                onPress={() => this.editEventDetails(item)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Edit event"
                style={eventStyles.iconButton}
              >
                <FontAwesome
                  name="edit"
                  size={16}
                  color={SEMANTIC_COLORS.onSurfaceMuted}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => this._createEventMenu(item)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Event menu"
                style={eventStyles.iconButton}
              >
                <Ionicons
                  name="ellipsis-horizontal"
                  size={18}
                  color={SEMANTIC_COLORS.onSurfaceMuted}
                />
              </TouchableOpacity>
              <View style={eventStyles.dragGrip}>
                <MaterialIcons
                  name="drag-indicator"
                  size={20}
                  color={SEMANTIC_COLORS.onSurfaceFaint}
                />
              </View>
            </View>
            <Text
              variant="body"
              style={eventStyles.subject}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {item.Subject}
            </Text>
          </TouchableOpacity>
        </View>
      </DraxView>
    );
  };

  renderEmptyDate() {
    return (
      <View style={styles.emptyDate}>
        <Text>Nothing Scheduled</Text>
      </View>
    );
  }

  rowHasChanged(r1, r2) {
    return true;
    //return r1.name !== r2.name;
  }

  diff_minutes(dt2, dt1) {
    var diff = (dt2.getTime() - dt1.getTime()) / 1000;
    diff /= 60;
    return Math.abs(Math.round(diff));
  }

  onSearch = (searchText) => {
    //return new Promise((resolve, reject) => {
    //console.log(searchText);
    //this.setState({ searchText: searchText });
    this.props.onSetEventSearchText(searchText.toUpperCase());
    this.props.onGetScheduleToDisplay(this.props.guide_id);

    //getLatestSchedule(this.state.scheduleName);
    //this.loadItems(null);
    //resolve();
    //});
  };

  onChangeText = (searchText) => {
    //return new Promise((resolve, reject) => {
    //this.setState({ searchText: searchText });
    this.props.onSetEventSearchText(searchText.toUpperCase());
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    //getLatestSchedule(this.state.scheduleName);
    //this.loadItems(null);
    //   resolve();
    // });
  };

  afterCancel = () => {
    //console.log("afterCancel");
    //return new Promise((resolve, reject) => {
    //this.setState({ searchText: "" });
    this.props.onSetEventSearchText("");
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    //getLatestSchedule(this.state.scheduleName);
    //this.loadItems(null);
    //   resolve();
    // });
  };

  onChangeText = (searchText) => {
    this.setState({ searchTextValue: searchText });
    this.props.onSetEventSearchText(searchText.toUpperCase());
    this.props.onGetScheduleToDisplay(this.props.guide_id);
  };

  cancelTextSearch = () => {
    this.setState({ searchTextValue: "" });
    this.props.onSetEventSearchText("");
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.setState({ visibleSearch: false });
  };

  makeSearchVisible = () => {
    this.setState({ visibleSearch: true });
  };

  ShowHome = () => {
    this.props.navigation.navigate('BottomTabs', { screen: 'MainScreen'});
  };

  ShowPlaces = () => {
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Places'});
  };

  ShowMap = () => {
    //this.props.onGetMapToDisplay(this.props.guide_id);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
  };

  ShowSchedule = () => {
    this.props.onGetScheduleToDisplay(this.props.guide_id, this.state);
    this.props.navigation.navigate('BottomTabs', { screen: 'Schedule'});
  };

  openMenu = () => {};

  changeSchedule = (item) => {
    //console.log("changeSchedule", item);
    if (item == null) return;
    this.props.onSetScheduleName(item.label);
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    // const startdate = this.props.Guide.schedule.getFirsEventStartDate(scheduleName);
    ////console.log("changeSchedule", Common.formatDateYMD(startdate));
    // this.setState({ startDate: startdate }); //Common.formatDateYMD(startdate) });

    //const sched = this.props.Guide.schedule.getScheduleToDisplay2(scheduleName);
    //this.setState({ scheduleSections: sched });
  };

  purchaseTickets = (item) => {
    //global.HTMLContentName = "Purchase Tickets";
    this.props.navigation.navigate("HTMLViewer", {
      html: Common.purchaseTicketsHTML(this.props.creator_info),
      title: "Purchase tickets",
    });
  };

  navigateBack = () => {
    this.props.navigation.goBack();
  };

  edit_copy_schedule = "edit";

  changeScheduleName = () => {
    if (this.props.ScheduleName === "Main") {
      Alert.alert("Cannot rename the Main schedule");
      return;
    }
    this.edit_copy_schedule = "edit";
    this.setState({ visiblePrompt: true });
  };

  handleAddSchedule = () => {
    this.edit_copy_schedule = "add";
    this.setState({ visiblePrompt: true });
  };

  chooseSchedule = (action) => {
    this.setState({ ScheduleAction: action });
    //console.log("selectLinkType");r
    let items = this.props.ScheduleNames;
    // if (action === "select" || action === "copy") {
    //   items = this.props.ScheduleNames.filter((x) => x.label !== this.props.ScheduleName);
    // }
    // if (action === "delete") {
    //   items = this.props.ScheduleNames.filter((x) => x.label !== "Main");
    // }
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: items,
      selectedItems: this.props.ScheduleName,
      callBack: this.chooseScheduleCallBack,
      edit_type: "Schedule",
      title: "Schedule",
      selectText: "Select Schedule",
      mode: action === "copyFrom" ? "multi" : "uni",
    });
  };

  chooseScheduleCallBack = (schedules) => {
    //console.log(schedules);
    if (this.state.ScheduleAction === "copyFrom") {
      for (let i = 0; i < schedules.length; i++) {
        if (this.props.ScheduleName === schedules[i].label) continue;
        this.props.Guide.schedule.copySchedule(
          schedules[i].label,
          this.props.ScheduleName
        );
      }
    } else if (this.state.ScheduleAction === "select") {
      if (schedules.length > 0) {
        this.props.onSetScheduleName(schedules[0].label);
        this.props.onGetScheduleToDisplay(this.props.guide_id);
      }
    }
    if (this.state.ScheduleAction === "copy") {
      this.props.Guide.schedule.copySchedule(
        this.props.ScheduleName,
        schedules[0].label
      );
    }
    if (this.state.ScheduleAction === "delete") {
      // if (schedules[0].label === "Main") {
      //   Alert.alert("Cannot delete the Main schedule");
      //   return;
      // }
      this.props.Guide.schedule.deleteAllEvents(schedules[0].label);
      this.props.onSetScheduleName("Main");
      this.props.onGetScheduleToDisplay(this.props.guide_id);
      this.props.onGetScheduleNames();
    }
  };

  copySchedule = () => {
    this.edit_copy_schedule = "copy";
    this.setState({ newScheduleName: this.props.ScheduleName + "2" });
    this.setState({ visiblePrompt: true });
  };

  deleteAllEvents = () => {
    Alert.alert(
      "Confirmation",
      `Confirm Delete Schedule: ${this.props.ScheduleName}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this.onDeleteAllEvents() },
      ],
      { cancelable: false }
    );
  };

  onDeleteAllEvents = () => {
    this.props.Guide.schedule.deleteAllEvents(this.props.ScheduleName);
    this.props.onSetScheduleName("Main");
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.onGetScheduleNames();
  };

  editScheduleName = () => {
    this.setState({ visiblePrompt: false });
    if (this.edit_copy_schedule == "copy")
      this.props.Guide.schedule.copySchedule(
        this.props.ScheduleName,
        this.state.newScheduleName
      );
    else if (this.edit_copy_schedule == "add") {
      let new_event = new Appointment();
      new_event.Subject = "New Event";
      new_event.Start = DateTime.now().toISO({ zone: "utc" });
      new_event.End = DateTime.now().toISO({ zone: "utc" });
      new_event.Body = "";
      new_event.Itinerary = this.state.newScheduleName;
      this.props.onAddEvent(new_event);
    } else
      this.props.Guide.schedule.renameSchedule(
        this.props.ScheduleName,
        this.state.newScheduleName,
        this.props.Guide
      );
    this.props.onSetScheduleName(this.state.newScheduleName);
    this.setState({ ScheduleName: this.state.newScheduleName });
    this.props.onGetScheduleToDisplay(this.props.guide_id);
    this.props.onGetScheduleNames();
  };

  textChanged = (newText) => {
    this.setState({ newScheduleName: newText });
  };

  FlatListItemSeparator = () => {
    return (
      <View style={{ height: 1, width: "100%", backgroundColor: "#E5E5E5" }} />
    );
  };

  createScheduleMenu = () => {
    let menuList = [
      {
        label: "Choose Schedule",
        method: () => this.chooseSchedule("select"),
        icon: null,
        visible: this.props.ScheduleNames.length > 1,
      },
      {
        label: "Delete Schedule",
        method: () => this.chooseSchedule("delete"),
        icon: null,
        visible: true,
      },
      {
        label: "Add Schedule",
        method: this.handleAddSchedule,
        icon: null,
        visible: true,
      },
      // {
      //   label: "Rename Schedule",
      //   method: this.changeScheduleName,
      //   icon: this.props.ScheduleNames.length > 1 && this.props.ScheduleName != "Main",
      //   visible: true,
      // },
      // {
      //   label: "Choose Schedule",
      //   method: this.chooseSchedule,
      //   icon: null,
      //   visible: this.props.ScheduleNames.length > 1,
      // },
      // {
      //   label: "Display Itinerary",
      //   method: this.showItinerary,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Change Start Date",
      //   method: this.changeStartingDate,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Move one day",
      //   method: this.moveEvents,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Move all days",
      //   method: this.moveAllEvents,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Delete one day",
      //   method: this.deleteDaysEvents,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Copy Schedule",
      //   method: this.copySchedule,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Delete Schedule",
      //   method: this.deleteAllEvents,
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Rename Schedule",
      //   method: this.changeScheduleName,
      //   icon: this.props.ScheduleNames.length > 1 && this.props.ScheduleName != "Main",
      //   visible: true,
      // },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Schedule Menu",
      ModalMenuImage: (
        <Ionicons
          name="menu"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
    });
  };

  recalculateSchedule = (geography) => {
    this.props.Guide.schedule.recalculateSchedule(
      this.props.ScheduleName,
      this.props.user_info.event_time_rounding,
      this.props.user_info.default_duration,
      this.props.Guide.places,
      geography
    );
    this.props.onGetScheduleToDisplay(this.props.guide_id);
  };

  writeItineraryToGuide = () => {
    const html = this.props.Guide.createHTMLItinerary(
      this.props.ScheduleName,
      null
    );
    this.props.Guide.document = html;
    this.props.onUpdateDocHTML();
  };

  scheduleNameClicked() {
    if (this.props.GuideSettings.mode !== "custom_view") {
      // this._scheduleNameClicked();
      this.createScheduleMenu();
      return;
    }
    //if (place == null) return;
    if (this.props.GuideSettings.mode === "custom_view") {
      //console.log("1");
      if (this.props.GuideSettings.schedule.menu === true) {
        //this._scheduleNameClicked();
        this.createScheduleMenu();
        return;
      }
      if (this.props.GuideSettings.schedule.itinerary === true) {
        this.showItinerary();
        return;
      }
      if (this.props.GuideSettings.schedule.center === true) {
        this.this.showScheduleInMap();
        return;
      }
      if (this.props.GuideSettings.schedule.filter === true) {
        this.FilterSchedulePlaces();
        return;
      }
    }
  }

  _scheduleNameClicked = () => {
    let menuList = [
      // {
      //   label: "Choose Schedule",
      //   method: () => this.chooseSchedule("select"),
      //   icon: null,
      //   visible: this.props.ScheduleNames.length > 1,
      // },
      {
        label: "Display Itinerary",
        method: this.showItinerary,
        icon: null,
        visible: true,
      },
      {
        label: "Copy Itinerary to Home",
        method: this.copyItineraryToHome,
        icon: null,
        visible: true,
      },
      {
        label: "Show Places in Map",
        method: this.showScheduleInMap,
        icon: null,
        visible: true,
      },
      {
        label: "Filter by Places in Schedule",
        method: this.FilterSchedulePlaces,
        icon: null,
        visible: true,
      },

      {
        label: "Change Start Date",
        method: this.changeStartingDate,
        icon: null,
        visible: true,
      },
      {
        label: "Add events to Schedule",
        method: () => this.chooseSchedule("copy"),
        icon: null,
        visible: this.props.ScheduleNames.length > 1,
      },
      {
        label: "Add Events from Schedule(s)",
        method: () => this.chooseSchedule("copyFrom"), //handleCopySchedule,
        icon: null,
        visible: this.props.ScheduleNames.length > 1,
        info: "Add all events from other schedule(s) to this one",
      },
      // {
      //   label: "Delete Schedule",
      //   method: () => this.chooseSchedule("delete"),
      //   icon: null,
      //   visible: true,
      // },
      // {
      //   label: "Add Schedule",
      //   method: this.handleAddSchedule,
      //   icon: null,
      //   visible: true,
      // },
      {
        label: "Rename Schedule",
        method: this.changeScheduleName,
        icon:
          this.props.ScheduleNames.length > 1 &&
          this.props.ScheduleName != "Main",
        visible: true,
      },
      {
        label: "Recalculate Schedule",
        method: () => this.recalculateSchedule(false),
        icon: null,
        visible: true,
      },
      {
        label: "Optimize Schedule by location",
        method: () => this.recalculateSchedule(false),
        icon: null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Schedule Menu",
      ModalMenuImage: (
        <Ionicons
          name="menu"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
    });
  };

  _scheduleMenuClicked = () => {
    let menuList = [
      {
        label: "Choose Schedule",
        method: () => this.chooseSchedule("select"),
        icon: null,
        visible: this.props.ScheduleNames.length > 1,
      },
      {
        label: "Delete Schedule",
        method: () => this.chooseSchedule("delete"),
        icon: null,
        visible: true,
      },
      {
        label: "Add Schedule",
        method: this.handleAddSchedule,
        icon: null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Schedule Menu",
      ModalMenuImage: (
        <Ionicons
          name="menu"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
    });
  };
  createEventMenu(item) {
    this._event = item;
    if (this.props.GuideSettings.mode !== "custom_view") {
      this._createEventMenu(item);
      return;
    }
    //if (place == null) return;
    if (this.props.GuideSettings.mode === "custom_view") {
      //console.log("1");
      if (this.props.GuideSettings.event.menu === true) {
        this._createEventMenu(item);
        return;
      }
      if (this.props.GuideSettings.event.details === true) {
        this.showEventDetails();
        return;
      }
      if (this.props.GuideSettings.event.center === true) {
        this.showInMap();
        return;
      }
      if (this.props.GuideSettings.event.filter === true) {
        this.FilterPlaces();
        return;
      }
    }
  }

  _createEventMenu = (item) => {
    this._event = item;
    let menuList = [
      {
        label: "Center in Map",
        method: this.showInMap,
        icon: null,
        visible: true,
      },
      {
        label: "Filter places in event",
        method: this.FilterPlaces,
        icon: null,
        visible: true,
      },
      {
        label: "Show Details",
        method: this.showEventDetails,
        icon: null,
        visible: true,
      },
      {
        label: "Shift Events",
        method: () => this.ShiftEvents(item),
        icon: null,
        visible: true,
      },
      {
        label: "Edit Event",
        method: () => this.editEventDetails(item),
        icon: null,
        visible: true,
      },
      {
        label: "Delete Event",
        method: this.deleteEvent,
        icon: null,
        visible: true,
      },
      {
        label: "Add Event after",
        method: this.addEventAfter,
        icon: null,
        visible: true,
      },
      {
        label: "Add Event before",
        method: this.addEventBefore,
        icon: null,
        visible: true,
      },
      {
        label: "Combine with Event above",
        method: this.combineEvents,
        icon: null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Event Menu",
      ModalMenuImage: (
        <Ionicons
          name="calendar-sharp"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        ></Ionicons>
      ),
    });
  };

  showPlacesInMap = () => {
    //console.log("showPlacesInMap", this._day_menu_date);
    const label = this._day_menu_title;
    const date = new Date(label);
    const dayTime = date.getTime();
    const day_entry = {
      label: label,
      value: dayTime,
      // id: "9999999",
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
    //console.log("hiddenPlacesToShow", hiddenPlacesToShow);
    this.props.onSetDatesFilter([day_entry]);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
    //this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  showScheduleInMap = () => {
    //console.log("showPlacesInMap", this._day_menu_date);
    const AllScheduledPlaces = this.props.Guide.getAllScheduledPlaces(
      this.props.ScheduleName,
      null
    );
    let hiddenPlacesToShow = [];
    AllScheduledPlaces.forEach((p) => {
      if (p.Hidden === true) hiddenPlacesToShow.push(p);
    });
    this.props.onSetShowHiddenPlace(hiddenPlacesToShow);
    //console.log("hiddenPlacesToShow", hiddenPlacesToShow);
    this.props.navigation.navigate('BottomTabs', { screen: 'Map'}, { places: AllScheduledPlaces });
    //this.props.navigation.navigate('BottomTabs', { screen: 'Map'});
    //this.props.onGetPlacesToDisplay(this.props.guide_id);
  };

  createDayMenu = (date) => {
    this._day_menu_date = date.date;
    this._day_menu_title = date.Title;
    if (this.props.GuideSettings.mode !== "custom_view") {
      this._createDayMenu(date);
      return;
    }
    //if (place == null) return;
    if (this.props.GuideSettings.mode === "custom_view") {
      //console.log("1");
      if (this.props.GuideSettings.day.menu === true) {
        this._createDayMenu(date);
        return;
      }
      if (this.props.GuideSettings.day.center === true) {
        this.this.showPlacesInMap();
        return;
      }
      if (this.props.GuideSettings.day.filter === true) {
        this.showPlacesInMap();
        return;
      }
    }
  };

  _day_menu_date = null;
  _day_menu_title = null;
  _createDayMenu = (date) => {
    this._day_menu_date = date.date;
    this._day_menu_title = date.Title;
    let menuList = [
      {
        label: "Filter by this day",
        method: this.showPlacesInMap,
        icon: null,
        visible: true,
      },
      {
        label: "Move days events",
        method: this.moveEvents,
        icon: null,
        visible: true,
      },
      {
        label: "Set day start time",
        method: this.setDayStart,
        icon: null,
        visible: true,
      },
      {
        label: "Move all events starting",
        method: this.moveAllEvents,
        icon: null,
        visible: true,
      },
      {
        label: "Delete this one day",
        method: this.deleteDaysEvents,
        icon: null,
        visible: true,
      },
    ];
    this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Day Menu",
      ModalMenuImage: (
        <Ionicons
          name="menu"
          size={30}
          style={styles.iconImage}
          marginRight={10}
        />
      ),
    });
  };

  toggleModalMenu = () => {
    this.setState({ visibleModalMenu: false });
  };

  render() {
    //console.log("render", this.props.ScheduleNames);
    //console.log("render", this.props.ScheduleName);
    //const _initdate = this.getInitDate(false);
    //const keys = Object.keys(this.props.ScheduleItems);
    //console.log("render Schedule", this.state.startDate);
    //console.log("render ScheduleItems", this.props.ScheduleItems);
    //console.log("render ScheduleToDisplay", this.props.ScheduleToDisplay);
    //console.log("render this.props.ScheduleName", this.props.ScheduleName, AUTHORIZATION_LEVEL.MODIFY);

    //let scheduleSections = this.props.ChaptersSectionsToDisplay;
    //let scheduleSections = this.props.Guide.schedule.getScheduleToDisplay2(this.props.ScheduleName);
    //for(let i=0; i < this.props.ScheduleItems.

    // if (this.props.ScheduleItems.length === 0 && this.state.ScheduleName !== "Main") {
    //   this.props.onSetScheduleName("Main");
    //   this.setState({ ScheduleName: "Main" });
    // }
    const scheduleItems = this.props.ScheduleItems || [];
    const isLoading = this.props.activityIndicator == true;
    const isEmpty = !isLoading && scheduleItems.length === 0;
    const hasMultipleSchedules = this.props.ScheduleNames && this.props.ScheduleNames.length > 1;
    const showSearch = this.state.visibleSearch == true;

    return (
      <DraxProvider>
        <Screen padded={false} keyboardAvoiding={false}>
          <TripSegmentedControl current="schedule" navigation={this.props.navigation} />
          <View style={schedStyles.toolbar}>
            {!showSearch && this.props.navigation.canGoBack() ? (
              <TouchableOpacity
                onPress={() => this.navigateBack()}
                style={schedStyles.toolButton}
                accessibilityRole="button"
                accessibilityLabel="Back"
              >
                <FontAwesome
                  name="long-arrow-left"
                  size={18}
                  color={SEMANTIC_COLORS.onSurface}
                />
              </TouchableOpacity>
            ) : null}

            {showSearch ? (
              <View style={schedStyles.searchField}>
                <FontAwesome
                  name="search"
                  size={16}
                  color={SEMANTIC_COLORS.onSurfaceMuted}
                  style={schedStyles.searchIcon}
                />
                <TextInput
                  placeholder="Search schedule"
                  placeholderTextColor={SEMANTIC_COLORS.onSurfaceFaint}
                  value={this.state.searchTextValue}
                  onChangeText={this.onChangeText}
                  style={schedStyles.searchInput}
                  accessibilityLabel="Search schedule"
                  returnKeyType="search"
                />
                <TouchableOpacity
                  onPress={() => this.cancelTextSearch()}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                >
                  <MaterialIcons
                    name="cancel"
                    size={18}
                    color={SEMANTIC_COLORS.onSurfaceMuted}
                  />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ flex: 1 }} />
            )}

            {!showSearch ? (
              <TouchableOpacity
                onPress={() => this.makeSearchVisible()}
                style={schedStyles.toolButton}
                accessibilityRole="button"
                accessibilityLabel="Search"
              >
                <FontAwesome
                  name="search"
                  size={16}
                  color={SEMANTIC_COLORS.onSurface}
                />
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              onPress={() => this.addEvent()}
              style={[schedStyles.toolButton, schedStyles.toolButtonPrimary]}
              accessibilityRole="button"
              accessibilityLabel="Add event"
            >
              <Ionicons name="add" size={20} color={SEMANTIC_COLORS.onAccent} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => this.createScheduleMenu()}
              style={schedStyles.toolButton}
              accessibilityRole="button"
              accessibilityLabel="Schedule menu"
            >
              <Ionicons
                name="ellipsis-horizontal"
                size={18}
                color={SEMANTIC_COLORS.onSurface}
              />
            </TouchableOpacity>
          </View>

          <ModalMenu
            isVisible={this.state.visibleModalMenu}
            nav={this.state.nav}
            toggleMenu={this.toggleModalMenu}
            place={this._place}
            menuList={this.state.ModalMenuList}
            heading={this.state.ModalMenuHeading}
            menu_image={this.state.ModalMenuImage}
          />
          <Prompt
            title={
              this.edit_copy_schedule === "add"
                ? "Add schedule"
                : "Rename schedule"
            }
            submitButtonText="Save"
            cancelButtonText="Cancel"
            primaryColor={SEMANTIC_COLORS.accent}
            defaultValue={this.state.newScheduleName}
            inputPlaceholder=""
            placeholder="Schedule name"
            isVisible={this.state.visiblePrompt}
            onChangeText={(text) => this.textChanged(text)}
            onCancel={() =>
              this.setState({ promptValue: "", visiblePrompt: false })
            }
            onSubmit={() => this.editScheduleName()}
          />

          <View style={schedStyles.scheduleNameRow}>
            <TouchableOpacity
              onPress={() => this._scheduleNameClicked()}
              accessibilityRole="button"
              accessibilityLabel={`Schedule ${this.props.ScheduleName}`}
              style={schedStyles.schedulePill}
            >
              <Ionicons
                name="calendar-outline"
                size={14}
                color={SEMANTIC_COLORS.accent}
                style={{ marginRight: SPACING.xs }}
              />
              <Text
                style={schedStyles.scheduleName}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {this.props.ScheduleName}
              </Text>
            </TouchableOpacity>
            {hasMultipleSchedules ? (
              <TouchableOpacity
                onPress={() => this.chooseSchedule("select")}
                style={schedStyles.scheduleSwitch}
                accessibilityRole="button"
                accessibilityLabel="Switch schedule"
              >
                <Ionicons
                  name="swap-horizontal"
                  size={16}
                  color={SEMANTIC_COLORS.onSurface}
                />
              </TouchableOpacity>
            ) : null}
          </View>

          {isLoading ? (
            <View style={schedStyles.loadingBlock}>
              {[0, 1, 2].map((i) => (
                <View key={i} style={schedStyles.loadingDay}>
                  <Skeleton width="40%" height={16} />
                  <View style={{ height: SPACING.md }} />
                  <Skeleton width="100%" height={48} radius={RADIUS.md} />
                  <View style={{ height: SPACING.sm }} />
                  <Skeleton width="100%" height={48} radius={RADIUS.md} />
                </View>
              ))}
            </View>
          ) : isEmpty ? (
            <EmptyState
              title="No events yet"
              description="Add an event from the toolbar or import one from a place to start planning your day."
              actionLabel="Add event"
              onAction={() => this.addEvent()}
            />
          ) : (
            <DraxScrollView contentContainerStyle={schedStyles.scrollContent}>
              {scheduleItems.map((section, i) => (
                <View key={`V${i}`} style={schedStyles.daySection}>
                  <DraxView
                    key={`D${i}`}
                    longPressDelay={250}
                    payload={section}
                    onDragStart={() => this.handleDragStartDay(section, i)}
                    onReceiveDragDrop={({ dragged: { payload } }) => {
                      this.handleDropDay(payload, section, i);
                    }}
                    onDragDrop={() => DraxSnapbackTargetPreset.None}
                  >
                    <View style={schedStyles.dayHeader}>
                      <TouchableOpacity
                        onPress={() => this.sectionSelected(section)}
                        style={{ flex: 1 }}
                        accessibilityRole="header"
                        accessibilityLabel={section.Title}
                      >
                        <Text
                          style={schedStyles.dayTitle}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {section.Title}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => this._createDayMenu(section)}
                        style={schedStyles.dayMenuButton}
                        accessibilityRole="button"
                        accessibilityLabel={`Menu for ${section.Title}`}
                        hitSlop={10}
                      >
                        <Ionicons
                          name="ellipsis-horizontal"
                          size={16}
                          color={SEMANTIC_COLORS.onSurfaceMuted}
                        />
                      </TouchableOpacity>
                      <MaterialIcons
                        name="drag-indicator"
                        size={20}
                        color={SEMANTIC_COLORS.onSurfaceFaint}
                      />
                    </View>
                  </DraxView>
                  <View style={schedStyles.dayItems}>
                    {section.data.map((item, j) =>
                      this.renderItem(item, `D2${i}${j}`)
                    )}
                  </View>
                </View>
              ))}
            </DraxScrollView>
          )}
        </Screen>
      </DraxProvider>
    );
  }
}

const schedStyles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
    backgroundColor: SEMANTIC_COLORS.bg,
    borderBottomWidth: BORDER_WIDTH.thin,
    borderBottomColor: SEMANTIC_COLORS.border,
  },
  toolButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: SEMANTIC_COLORS.surface,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: SEMANTIC_COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  toolButtonPrimary: {
    backgroundColor: SEMANTIC_COLORS.accent,
    borderColor: SEMANTIC_COLORS.accent,
  },
  searchField: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    height: 40,
  },
  searchIcon: {
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: SEMANTIC_COLORS.onSurface,
    padding: 0,
  },
  scheduleNameRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
  },
  schedulePill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.lg,
    backgroundColor: SEMANTIC_COLORS.accentSubtle,
  },
  scheduleName: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: SEMANTIC_COLORS.accent,
  },
  scheduleSwitch: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: SEMANTIC_COLORS.surface,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: SEMANTIC_COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  daySection: {
    marginBottom: SPACING.xl,
  },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  dayTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: SEMANTIC_COLORS.onBackground,
    letterSpacing: -0.3,
  },
  dayMenuButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  dayItems: {
    marginTop: SPACING.sm,
  },
  loadingBlock: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  loadingDay: {
    marginBottom: SPACING.xl,
  },
});

const eventStyles = StyleSheet.create({
  card: {
    backgroundColor: SEMANTIC_COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: SEMANTIC_COLORS.border,
    marginBottom: SPACING.sm,
  },
  cardInner: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  timeText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: SEMANTIC_COLORS.onSurface,
    letterSpacing: -0.2,
  },
  iconButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.sm,
  },
  dragGrip: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: SPACING.xs,
  },
  subject: {
    color: SEMANTIC_COLORS.onSurfaceMuted,
  },
});

const styles = StyleSheet.create({
  bottomView: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    //position: "absolute",
    //bottom: 40,
  },
  bottomView_ios: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 70,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },
  roundedViewOutline: {
    marginTop: 5,
    paddingTop: 5,
    paddingBottom: 5,
    marginLeft: 5,
    marginRight: 5,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#3598DB",
  },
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
  container: {
    flex: 1,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  headerBar: {
    //height: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  headerBgLeft: {
    flex: 6,
    flexDirection: "row",
    justifyContent: "flex-start",
    backgroundColor: "#ffffff",
    alignItems: "center",
    height: 50,
  },
  headerBgRight: {
    flex: 4,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: "#ffffff",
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
    color: COLORS.GRAY,
  },
  timeText: {
    fontSize: 18,
    fontWeight: "bold",
  },
  infoText: {
    fontSize: 18,
    color: "#707070",
  },
  iconImage: {
    color: COLORS.GRAY,
  },
  itemPercent: {
    fontSize: 18,
    height: 45,
    color: "#16a085",
  },
  // item: {
  //   fontSize: 20,
  //   //height: 45,
  //   flex: 1,
  // },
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
    padding: 5,
    marginRight: 10,
    marginTop: 5,
    marginLeft: 10,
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
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    //position: "absolute",
    bottom: 0,
  },
  bottomViewios: {
    //flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 70,
    justifyContent: "space-between",
    position: "absolute",
    bottom: 0,
  },
  SectionList: {
    alignSelf: "stretch",
    flex: 100,
    flexDirection: "row",
    //justifyContent: "space-between",
    justifyContent: "center",
    alignItems: "flex-start",
    backgroundColor: "#e5e5e5",
    marginBottom: Platform.OS === "android" ? 0 : 50,
  },
  SectionListcontainer: {
    flex: 1,
    paddingTop: 22,
  },
  sectionHeader: {
    paddingTop: 2,
    paddingLeft: 10,
    paddingBottom: 2,
    fontSize: 18,
    fontWeight: "bold",
    backgroundColor: "#fdcb6e", //"#3498db",
  },
  SectionListItem: {
    paddingTop: 5,
    paddingLeft: 30,
    paddingBottom: 5,
    fontSize: 18,
  },
  input: {
    //flex: 1,
    //minWidth: 200,
    fontSize: 20,
    backgroundColor: "rgba(255,255,255,1)",
    //marginBottom: 10,
  },
  titleContainer: {
    shadowColor: "#00000021",
    // shadowOffset: {
    //   width: 2,
    // },
    // shadowOpacity: 0.5,
    // shadowRadius: 4,
    // marginVertical: 8,
    backgroundColor: COLORS.VERY_LIGHT_GRAY,
    padding: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3598DB",
    backgroundColor: COLORS.VERY_LIGHT_GRAY,
    paddingLeft: 10,
  },
});
function mapStateToProps(state) {
  return {
    ScheduleToDisplay: state.theGuideReducer.ScheduleToDisplay,
    ScheduleItems: state.theGuideReducer.ScheduleItems,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    initDate: state.theGuideReducer.initDate,
    SearchText: state.theGuideReducer.SearchText,
    ScheduleName: state.theGuideReducer.ScheduleName,
    ScheduleNames: state.theGuideReducer.ScheduleNames,
    user_info: state.theGuideReducer.user_info,
    ChaptersSectionsToDisplay: state.theGuideReducer.ChaptersSectionsToDisplay,
    Authorization: state.theGuideReducer.Authorization,
    owner_info: state.theGuideReducer.owner_info,
    creator_info: state.theGuideReducer.creator_info,
    GuideSettings: state.theGuideReducer.GuideSettings,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetScheduleToDisplay: (guide_id) =>
      dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onDeleteEvent: (event, schedule_name) =>
      dispatch(deleteEvent(event, schedule_name)),
    onSetEventSearchText: (searchText) =>
      dispatch(setEventSearchText(searchText)),
    onSetScheduleName: (schedule_name) =>
      dispatch(setScheduleName(schedule_name)),
    onGetScheduleNames: () => dispatch(getScheduleNames()),
    onClearAllFilters: () => dispatch(clearAllFilters()),
    onSetPlacesFilter: (places) => dispatch(setPlacesFilter(places)),
    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
    onSetShowHiddenPlace: (value) => dispatch(setShowHiddenPlace(value)),
    onAddEvent: (event) => dispatch(addEvent(event)),
    onSetCenterPlace: (value) => dispatch(setCenterPlace(value)),
    onUpdateDocHTML: (html) => dispatch(updateDocHTML(html)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Schedule);
