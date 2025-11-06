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

class TextLink extends Component {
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
    return (
      <View>
        <TouchableOpacity onPress={() => this.props.method()}>
          <View>
            <Text style={GlobalStyles.linkText}>{this.props.text}</Text>
          </View>
        </TouchableOpacity>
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
export default connect(mapStateToProps, mapDispatchToProps)(TextLink);
