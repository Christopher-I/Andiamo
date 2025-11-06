import React, { Component } from "react";
import { View, Platform, TouchableHighlight, TouchableOpacity, Text } from "react-native";
import { TouchableNativeFeedback } from "react-native-gesture-handler";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Common, { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";

export default class CheckItem extends Component {
  handlePress = (e) => {
    if (typeof this.props.onPress === "function") {
      this.props.onPress();
    }
  };
  render() {
    return (
      <TouchableOpacity onPress={this.handlePress}>
        <View flexDirection="row" justifyContent="flex-start" paddingBottom={10}>
          {this.props.value == true && this.props.type == "radio" ? (
            <MaterialCommunityIcons name={"check-circle"} size={30} color={COLORS.BLUE} />
          ) : null}
          {(this.props.value == false || typeof this.props.value == "undefined") && this.props.type == "radio" ? (
            <MaterialCommunityIcons name={"checkbox-blank-circle-outline"} size={30} color={COLORS.BLUE} />
          ) : null}
          {this.props.value == true && this.props.type == "check" ? (
            <MaterialCommunityIcons name={"checkbox-marked"} size={30} color={COLORS.BLUE} />
          ) : null}
          {(this.props.value == false || typeof this.props.value == "undefined") && this.props.type == "check" ? (
            <MaterialCommunityIcons name={"checkbox-blank-outline"} size={30} color={COLORS.BLUE} />
          ) : null}
          <Text style={GlobalStyles.text_label_blue}>{this.props.text}</Text>
        </View>
      </TouchableOpacity>
    );
  }
}
