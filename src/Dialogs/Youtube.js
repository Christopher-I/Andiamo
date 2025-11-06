// import React, { Component, Button } from "react";
// import { Platform, StyleSheet, FlatList, View, Alert, TouchableOpacity } from "react-native";
// import { Container, Header, Content, ListItem, CheckBox, Text, Body } from "native-base";
// import DraggableFlatList from "react-native-draggable-flatlist";
// import { connect } from "react-redux";
// import { Ionicons } from "@expo/vector-icons";
// // import {
// //   toggleEditMode
// // } from "../store/actions/checkList";
// import TouchableIcon from "../components/TouchableIcon";
// // import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";
// import Menu, { MenuItem, MenuDivider } from "react-native-material-menu";
// import YoutubePlayer from "react-native-youtube-iframe";

// class Youtube extends Component {
//   constructor(props) {
//     super(props);
//     let youtube_id = this.props.route?.params?.youtube_id || "6y_eL_0sQQw"
//     this.state = {
//       youtube_id: youtube_id,
//       playing: false,
//     };
//   }

//   onStateChange = (state) => {
//     if (state === "ended") {
//       this.setState({ playing: false });
//       Alert.alert("video has finished playing!");
//     }
//   };

//   togglePlaying = () => {
//     this.setState({ playing: !this.state.playing });
//   };

//   render() {
//     return (
//       <View>
//         <YoutubePlayer height={300} play={true} videoId={this.state.youtube_id} onChangeState={this.onStateChange()} />

//         {/* <TouchableOpacity>
//           <View style={styles.buttonModContainer}>
//             <Text style={styles.buttonText} onPress={() => this.togglePlaying()}>
//               {this.state.playing ? "pause" : "play"}
//             </Text>
//           </View>
//         </TouchableOpacity> */}
//         {/* <Button title={this.state.playing ? "pause" : "play"} onPress={this.togglePlaying()} /> */}
//       </View>
//     );
//   }
// }

// const styles = StyleSheet.create({
//   flatList: {
//     flex: 9,
//     alignSelf: "stretch",
//     flex: 10,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#e5e5e5",
//   },
//   bottomView: {
//     flex: 1,
//     flexDirection: "row",
//     width: "100%",
//     height: 50,
//     justifyContent: "space-between",
//     //position: "absolute",
//     bottom: 0,
//   },
//   container: {
//     flex: 1,
//     justifyContent: "flex-start",
//     backgroundColor: "#e5e5e5",
//   },
//   headerBar: {
//     height: 60,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#3498db",
//   },
//   headerBgLeft: {
//     flex: 5,
//     flexDirection: "column",
//     justifyContent: "flex-start",
//     backgroundColor: "#3498db",
//     height: 50,
//   },
//   headerBgRight: {
//     flex: 5,
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     backgroundColor: "#3498db",
//     alignItems: "center",
//     height: 50,
//   },
//   headerText: {
//     fontSize: 20,
//     textAlign: "center",
//     margin: 10,
//     fontWeight: "bold",
//   },
//   iconText: {
//     fontSize: 10,
//     textAlign: "center",
//   },
//   itemPercent: {
//     fontSize: 18,
//     height: 45,
//     color: "#16a085",
//   },
//   item: {
//     fontSize: 20,
//     height: 45,
//     flex: 1,
//   },
//   editIcons: {
//     padding: 5,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   formContainer: {
//     flex: 2,
//     padding: 30,
//     width: 300,
//   },
//   buttonContainer: {
//     backgroundColor: "#2980b9",
//     paddingVertical: 15,
//   },
//   buttonText: {
//     textAlign: "center",
//     color: "#FFFFFF",
//     fontWeight: "700",
//   },
//   buttonModContainer: {
//     backgroundColor: "#2980b9",
//     padding: 15,
//   },
// });
// function mapStateToProps(state) {
//   return {
//     DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
//   };
// }
// function mapDispatchToProps(dispatch) {
//   return {};
// }
// export default connect(mapStateToProps, mapDispatchToProps)(Youtube);
