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
import { Ionicons, FontAwesome, FontAwesome5, Feather } from "@expo/vector-icons";
import GlobalStyles from "../CommonMobile/GlobalStyles";

class A_ButtonWithIcon extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    let text = this.props.text;
    if (text == null) text = "";
    let width = this.props.width;
    if (width == null) width = "100";
    let button_style = this.props.button_style;
    if (button_style == null) button_style = GlobalStyles.buttonStyle;
    return (
      <View style={button_style} margin={5}>
        <TouchableOpacity onPress={() => this.props.method()}>
          <View>
            <TouchableOpacity
              onPress={() => {
                this.props.method(this.props.method_param);
              }}
            >
              <View flexDirection="row">
                {this.props.text != "" ? (
                  <View flex={3}>
                    <Text style={styles.buttonText}>{text}</Text>
                  </View>
                ) : null}

                <View Flex={1} justifyContent="center" marginLeft={50} marginRight={50}>
                  {this.props.icon}
                </View>
              </View>
            </TouchableOpacity>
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
export default connect(mapStateToProps, mapDispatchToProps)(A_ButtonWithIcon);
