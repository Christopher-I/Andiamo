import React, { Component } from "react";
import { View, Platform, TouchableHighlight, TouchableOpacity } from "react-native";
import { TouchableNativeFeedback } from "react-native-gesture-handler";
import { Ionicons } from "@expo/vector-icons";

export default class TouchableIcon extends Component {
  handlePress = (e) => {
    if (typeof this.props.onPress === "function") {
      this.props.onPress();
    }
  };
  render() {
    const t_width = this.props.size * 1.2;
    if (Platform.OS == "ios")
      return (
        <TouchableOpacity onPress={this.handlePress}>
          <View width={t_width} alignItems={"center"} /* backgroundColor={"#ff0000"} */>
            <Ionicons name={this.props.name} size={this.props.size} />
          </View>
        </TouchableOpacity>
      );
    else
      return (
        <TouchableNativeFeedback onPress={this.handlePress}>
          <View width={t_width} alignItems={"center"} /* backgroundColor={"#ff0000"} */>
            <Icon name={this.props.name} size={this.props.size} />
          </View>
        </TouchableNativeFeedback>
      );
  }
}
