import React, { Component } from "react";
import { StyleSheet, View, TextInput, Text } from "react-native";
import Common, { AUTHORIZATION_LEVEL, COLORS } from "../Common/Common";
import { connect } from "react-redux";
import GlobalStyles from "../CommonMobile/GlobalStyles";

class InputField extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    //console.log(this.props.numberOfLines);
    let multiline = false;
    let numberOfLines = 1;
    if (this.props.numberOfLines != null && typeof this.props.numberOfLines !== "undefined") {
      numberOfLines = this.props.numberOfLines;
      if (numberOfLines > 1) multiline = true;
    }
    if (multiline)
      return (
        <View>
          <Text style={styles.text_label_blue}>{this.props.title}</Text>
          <View style={styles.roundedViewOutlineNoMarginTall}>
            <TextInput
              placeholder={this.props.placeholder}
              value={this.props.value}
              onChangeText={this.props.handleChange}
              placeholdeTextColor={COLORS.VERY_LIGHT_GRAY}
              style={GlobalStyles.input}
              multiline={multiline}
              numberOfLines={numberOfLines}
              textAlignVertical="top"
              width={this.props.width}
            ></TextInput>
          </View>
        </View>
      );
    return (
      <View>
        <Text style={styles.text_label_blue}>{this.props.title}</Text>
        <View style={styles.roundedViewOutlineNoMargin}>
          <TextInput
            placeholder={this.props.placeholder}
            value={this.props.value}
            onChangeText={this.props.handleChange}
            placeholdeTextColor={COLORS.VERY_LIGHT_GRAY}
            style={GlobalStyles.input}
            multiline={multiline}
            numberOfLines={numberOfLines}
            textAlignVertical="top"
            width={this.props.width}
          ></TextInput>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  text_label_blue: {
    fontWeight: "bold",
    textAlignVertical: "bottom",
    //minWidth: 350,
    fontSize: 18,
    paddingLeft: 5,
    paddingTop: 5,
    color: COLORS.BLUE,
  },
  roundedViewOutlineNoMargin: {
    marginTop: 1,
    marginBottom: 5,
    marginLeft: 5,
    marginRight: 5,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 5,
    paddingRight: 5,
    backgroundColor: COLORS.WHITE,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.BLUE,
  },
  roundedViewOutlineNoMarginTall: {
    marginTop: 1,
    marginBottom: 5,
    marginLeft: 5,
    marginRight: 5,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 5,
    paddingRight: 5,
    backgroundColor: COLORS.WHITE,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.BLUE,
    minHeight: 150,
  },
});
function mapStateToProps(state) {
  return {};
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(InputField);
