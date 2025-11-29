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
import Common, { AUTHORIZATION_LEVEL } from "../Common/Common";
import { COLORS, SPACING, SIZE, FONT_WEIGHT } from "../theme";
import { connect } from "react-redux";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import GlobalStyles from "../CommonMobile/GlobalStyles";
//import { back } from "react-native/Libraries/Animated/src/Easing";

class A_Button extends Component {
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
    let color = this.props.color;
    if (color == null) color = COLORS.BLUE;
    let icon_before = this.props.icon_before;
    return (
      //</View><View style={GlobalStyles.buttonStyle}>
      <View style={[GlobalStyles.buttonStyle, { backgroundColor: color }]}>
        <TouchableOpacity onPress={() => this.props.method()}>
          <View flexDirection="row" justifyContent="flex-start">
            {icon_before ? (
              <View flex={1} marginLeft={30} justifyContent="space-around">
                {icon_before}
              </View>
            ) : null}
            <View flex={16}>
              <Text style={styles.buttonText}>{this.props.text}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  buttonContainer: {
    backgroundColor: COLORS.BLUE,
    padding: SPACING.lg,
    height: SIZE.button.height,
    marginBottom: SPACING.xl,
  },
  buttonText: {
    textAlign: "center",
    color: COLORS.WHITE,
    fontWeight: FONT_WEIGHT.bold,
  },
});
function mapStateToProps(state) {
  return {};
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(A_Button);
