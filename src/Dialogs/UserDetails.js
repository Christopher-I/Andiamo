import React, { Component } from "react";
import { Platform, StyleSheet, FlatList, View, Alert, TouchableOpacity, ScrollView } from "react-native";
import { Container, Header, Content, ListItem, CheckBox, Text, Body } from "native-base";
import DraggableFlatList from "react-native-draggable-flatlist";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
// import {
//   toggleEditMode
// } from "../store/actions/checkList";
import TouchableIcon from "../components/TouchableIcon";
import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";

class UserDetails extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    //console.log(this.props.user_info);
    if (this.props.user_info.uid == null) return;

    return (
      <ScrollView>
        <View style={styles.container}>
          {/* <Text style={styles.item}>Guide Details</Text> */}
          {/* <Text style={styles.item}>{"Name: "}</Text> */}
          <Text style={styles.info}>User ID: {this.props.user_info.uid}</Text>
          <Text style={styles.info}>email: {this.props.user_info.email}</Text>
          {/* <Text style={styles.item}>{"Description: "}</Text> */}
          {/* <Text style={styles.info}>Description: {guideAttributes["description"]}</Text> */}
          {/* <Text style={styles.item}>{"Start Date: "}</Text>{" "} */}
          {/* <Text style={styles.info}>{guideAttributes["start_date"]}</Text> */}
          {/* <Text style={styles.info}>{guideAttributes["end_date"]}</Text> */}
          {/* <Text style={styles.info}>Language: {guideAttributes["language"]}</Text> */}
          {/* <Text style={styles.info}>Countries: {countries}</Text>
          <Text style={styles.info}>Cities: {cities}</Text>
          <Text style={styles.info}>Modified: {guideAttributes["mod"]}</Text>
          <Text style={styles.info}>Owner: {guideAttributes["owner_name"]}</Text> */}
          {/* <Text style={styles.info}>Rating: {guideAttributes["rating"]}</Text> */}
          {/* <Text style={styles.info}>Guide ID: {guideAttributes["guide_id"]}</Text> */}
        </View>
      </ScrollView>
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
    //marginTop: 100,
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
    fontWeight: "bold",
    fontSize: 30,
    height: 45,
  },
  info: {
    paddingLeft: 15,
    fontSize: 15,
    height: 40,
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
});
function mapStateToProps(state) {
  return {
    GuidesToDisplay: state.theGuideReducer.GuidesToDisplay,
    user_info: state.theGuideReducer.user_info,
  };
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(UserDetails);
