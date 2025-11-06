import { Component } from "react";
import { StyleSheet, View, TouchableOpacity } from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { setDatesFilter } from "../Store/Actions/Actions";
//import { MultipleSelectPicker } from "react-native-multi-select-picker";
import { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_ButtonWithIcon from "../components/A_ButtonWithIcon";
import { SafeAreaView } from "react-native-safe-area-context";
// import { YellowBox } from "react-native";

// YellowBox.ignoreWarnings([
//   "VirtualizedLists should never be nested", // TODO: Remove when fixed
// ]);

class DateTimeSelection extends Component {
  constructor(props) {
    super(props);
    const mode = this.props.route?.params?.mode || "DateTime";
    const date = this.props.route?.params?.date;
    //var ldate = DateTime.now();
    //if (date != null) ldate = DateTime.fromISO(date, { zone: "utc" });
    //console.log("DATETIMESELECTION", mode, date);
    //
    let ldate = date;
    //ldate = ldate.plus({ days: 0, minutes: date.offset });
    this.state = {
      selectectedItems: this.props.DatesFilter,
      Year: date.year,
      Month: date.month,
      Day: date.day,
      Hour: date.hour,
      Minute: date.minute,
      mode: mode,
      DateComponent: "year",
    };
    // this.state = {
    //   selectectedItems: this.props.DatesFilter,
    //   Year: date.getFullYear(),
    //   Month: date.getMonth() + 1,
    //   Day: date.getDate(),
    //   Hour: date.getHours(),
    //   Minute: date.getMinutes(),
    //   mode: mode,
    //   DateComponent: "year",
    // };
    console.log("date", date);
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Dates",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.ok(this);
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

  // selectionChanged = (dates) => {
  //console.log(dates);
  //   //this.setState({ selectectedItems: dates });
  //   this.props.onSetDatesFilter(dates);
  // };

  selectionChanged = (dates) => {
    this.setState({ selectectedItems: dates });
  };

  cancel = () => {
    this.props.navigation.goBack();
  };

  ok = (_this) => {
    const setProp = _this.props.route?.params?.setProp;
    const callback = _this.props.route?.params?.callback;
    // let selectedDate = DateTime.fromObject(
    //   {
    //     year: _this.state.Year,
    //     month: _this.state.Month,
    //     day: _this.state.Day,
    //     hour: _this.state.Hour,
    //     minute: _this.state.Minute,
    //   },
    //   { zone: "utc" }
    // );
    // let selectedDate = DateTime.fromObject(
    //   {
    //     year: _this.state.Year,
    //     month: _this.state.Month,
    //     day: _this.state.Day,
    //     hour: _this.state.Hour,
    //     minute: _this.state.Minute,
    //   },
    //   { zone: "utc" }
    // );
    // console.log("selectedDates", selectedDate2, selectedDate);
    // let selectedDatetime = DateTime.local(
    //   _this.state.Year,
    //   _this.state.Month,
    //   _this.state.Day,
    //   _this.state.Hour,
    //   _this.state.Minute
    // );
    //setProp(selectedDatetime);
    //console.log("this.state.selectectedDates", _this.state.selectectedItems);
    let selectedDate = {
      year: _this.state.Year,
      month: _this.state.Month,
      day: _this.state.Day,
      hour: _this.state.Hour,
      minute: _this.state.Minute,
    };
    if (callback != null) callback(selectedDate);
    console.log("selectedDatetime", selectedDate);
    //_this.props.onGetPlacesToDisplay(_this.props.guide_id);
    _this.props.navigation.goBack();
  };

  allNone = () => {
    if (this.state.selectectedItems.length == 0)
      this.setState({ selectectedItems: this.props.ChooseDatesList });
    else this.setState({ selectectedItems: [] });
  };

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
    if (this.state.DateComponent == "year")
      this.setState({ Year: ret[0].value });
    else if (this.state.DateComponent == "month") {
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

  render() {
    //try {
    console.log(
      "mode",
      this.state.mode,
      "date_time",
      this.state.Month,
      this.state.Day,
      this.state.Year,
      this.state.Hour,
      this.state.Minute
    );
    let date_time = `   ${this.state.Month}/${this.state.Day}/${this.state.Year}`;
    if (this.state.mode == "DateTime")
      date_time =
        date_time +
        ` ${this.state.Hour}:${this.state.Minute.toString().padStart(2, "0")}`;
    //} catch (e) {}
    return (
      <SafeAreaView style={GlobalStyles.container}>
        {/* <View style={styles.headerBar}>
          <View flex={2}>
            <TouchableOpacity style={styles.formContainer}>
              <View style={styles.buttonContainer}>
                <Text style={styles.buttonText} onPress={() => this.cancel()}>
                  CANCEL
                </Text>
              </View>
            </TouchableOpacity>
          </View>
          <View flex={2}>
            <TouchableOpacity style={styles.formContainer}>
              <View style={styles.buttonContainer}>
                <Text style={styles.buttonText} onPress={() => this.ok()}>
                  OK
                </Text>
              </View>
            </TouchableOpacity>
          </View>
          <View flex={1} paddingLeft={20}>
            <TouchableOpacity
              onPress={() => {
                this.allNone();
              }}
            >
              <Ionicons name="checkmark-circle-outline" size={30} />
            </TouchableOpacity>
          </View>
        </View> */}
        <A_ButtonWithIcon
          text={`Select Year: ${this.state.Year}`}
          method={() => this.selectDateComponent("year")}
          //icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
          width={100}
        ></A_ButtonWithIcon>
        <A_ButtonWithIcon
          text={`Select month: ${this.state.Month}`}
          method={() => this.selectDateComponent("month")}
          //icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
          width={100}
        ></A_ButtonWithIcon>
        <A_ButtonWithIcon
          text={`Select day: ${this.state.Day}`}
          method={() => this.selectDateComponent("day")}
          //icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
          width={100}
        ></A_ButtonWithIcon>
        {this.state.mode == "DateTime" ? (
          <A_ButtonWithIcon
            text={`Select hour: ${this.state.Hour}`}
            method={() => this.selectDateComponent("hour")}
            //icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
            width={100}
          ></A_ButtonWithIcon>
        ) : null}

        {this.state.mode == "DateTime" ? (
          <A_ButtonWithIcon
            text={`Select minute: ${this.state.Minute.toString().padStart(
              2,
              "0"
            )}`}
            method={() => this.selectDateComponent("minute")}
            //icon={<FontAwesome name="map-marker" size={30} color={COLORS.WHITE} />}
            width={100}
          ></A_ButtonWithIcon>
        ) : null}
        <Text>{date_time}</Text>
        {/* <View>
          <MultipleSelectPicker
            items={this.props.ChooseDatesList}
            onSelectionsChange={(ele) => this.selectionChanged(ele)}
            selectedItems={this.state.selectectedItems}
            buttonStyle={{ height: 100, justifyContent: "center", alignItems: "center" }}
            buttonText="hello"
            checkboxStyle={{ height: 20, width: 20 }}
          />
        </View> */}
      </SafeAreaView>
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
    justifyContent: "flex-start",
    alignItems: "flex-start",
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
    //paddingTop: 40,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  headerBar: {
    height: 80,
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
    fontWeight: "bold",
    fontSize: 20,
    height: 25,
  },
  info: {
    paddingLeft: 15,
    fontSize: 15,
    height: 60,
  },
  editIcons: {
    padding: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formContainer: {
    flex: 1,
    padding: 10,
    width: 150,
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
  image: {
    width: 80,
    height: 80,
    resizeMode: "contain",
  },
});
function mapStateToProps(state) {
  return {
    ChooseDatesList: state.theGuideReducer.ChooseDatesList,
    DatesFilter: state.theGuideReducer.DatesFilter,
    DatesToDisplay: state.theGuideReducer.DatesToDisplay,
    guide_id: state.theGuideReducer.guide_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(DateTimeSelection);
