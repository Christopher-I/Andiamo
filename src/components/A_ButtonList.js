import React, { Component } from "react";
import {
  Platform,
  StyleSheet,
  FlatList,
  View,
  ScrollView,
  Alert,
  TouchableOpacity,
  Linking,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Container, Header, Content, ListItem, CheckBox, Text, Body } from "native-base";
import DraggableFlatList from "react-native-draggable-flatlist";
import Common, { AUTHORIZATION_LEVEL, COLORS } from "../Common/Common";
import { connect } from "react-redux";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import GlobalStyles from "../CommonMobile/GlobalStyles";

class A_ButtonList extends Component {
  constructor(props) {
    super(props);
    //let nav = this.props.nav;
    const cur_screen = this.props.cur_screen;
    this.state = {
      cur_screen: cur_screen,
      //nav: nav,
    };
  }

  render() {
    let comma_list = "";
    this.props.item_list.map((item, index) => {
      comma_list += `${index > 0 ? ", " : ""}${item}`;
    });
    return (
      <View flex={1} flexDirection={"column"}>
        <View flex={1} flexDirection={"row"} alignItems="flex-start">
          <View flex={5}>
            <Text style={GlobalStyles.text_label_blue}>{this.props.title}</Text>
          </View>
          <View flex={1}>
            <View>
              <TouchableOpacity
                onPress={() => {
                  this.props.method(this.props.method_param);
                }}
              >
                <View style={{ marginRight: 30 }}>
                  {this.props.icon}
                  {/* <Ionicons name={this.props.icon_name} size={30} style={GlobalStyles.iconStyle} /> */}
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <View>
          <Text style={GlobalStyles.text_info_gray}>{comma_list}</Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  buttonContainer: {
    backgroundColor: COLORS.BLUE,
    padding: 15,
    height: 50,
    marginBottom: 20,
  },
  buttonText: {
    textAlign: "center",
    color: COLORS.WHITE,
    fontWeight: "700",
  },
});
function mapStateToProps(state) {
  return {};
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(A_ButtonList);
