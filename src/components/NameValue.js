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

class NameValue extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    return (
      <View flexDirection="row" alignItems="center">
        <View alignItems="flex-start" justifyContent="flex-start" width={this.props.width}>
          <View justifyContent="flex-start">
            <Text style={GlobalStyles.text_label_blue}>{this.props.name}</Text>
          </View>
        </View>
        <View alignItems="flex-start">
          <Text style={GlobalStyles.infoText}>{this.props.value}</Text>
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
export default connect(mapStateToProps, mapDispatchToProps)(NameValue);
