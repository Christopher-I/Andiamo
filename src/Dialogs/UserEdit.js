import { Component } from "react";
import { Platform, StyleSheet, View, Alert, KeyboardAvoidingView, ScrollView } from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import DataBase from "../dataBase/liquidGuides";
import { setUserInfo } from "../Store/Actions/Actions";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { COLORS } from "../Common/Common";

class UserEdit extends Component {
  constructor(props) {
    super(props);
    //console.log(typeof this.props.user_info.distance_unit);
    let uid =
      typeof this.props.user_info.uid == "undefined"
        ? ""
        : this.props.user_info.uid;
    let distance_unit =
      typeof this.props.user_info.distance_unit == "undefined"
        ? "miles"
        : this.props.user_info.distance_unit;
    let date_format =
      typeof this.props.user_info.date_format == "undefined"
        ? "Month first"
        : this.props.user_info.date_format;
    let firstName =
      typeof this.props.user_info.first_name == "undefined"
        ? ""
        : this.props.user_info.first_name;
    let lastName =
      typeof this.props.user_info.last_name == "undefined"
        ? ""
        : this.props.user_info.last_name;
    let email =
      typeof this.props.user_info.email == "undefined"
        ? ""
        : this.props.user_info.email;
    let travel_payouts_marker =
      typeof this.props.user_info.travel_payouts_marker == "undefined"
        ? ""
        : this.props.user_info.travel_payouts_marker;
    this.state = {
      uid: uid,
      firstName: firstName,
      lastName: lastName,
      email: email,
      distance_unit: distance_unit,
      date_format: date_format,
      travel_payouts_marker: travel_payouts_marker,
    };
  }
  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "User Details",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      // headerRight: () => (
      //   <View>
      //     <TouchableOpacity
      //       style={GlobalStyles.formContainer}
      //       onPress={() => {
      //         _saveSettings(_this);
      //       }}
      //     >
      //       <View style={{ marginRight: 30 }}>
      //         <Ionicons name="checkmark" size={30} style={GlobalStyles.iconStyle} />
      //       </View>
      //     </TouchableOpacity>
      //   </View>
      // ),
    });
  }
  updateDistanceUnit = (value) => {
    this.setState({ distance_unit: value });
  };
  updateDateFormat = (value) => {
    this.setState({ date_format: value });
  };

  saveSettings = (_this) => {
    if (_this.props.user_info.uid == null) return;
    let user_info = JSON.parse(JSON.stringify(_this.props.user_info));
    //let user_info = {};
    user_info.first_name = _this.state.first_name;
    user_info.last_name = _this.state.last_name;
    user_info.create_date = user_info.travel_payouts_marker =
      _this.state.travel_payouts_marker;
    _this.props.onSetUserInfo(user_info);
    DataBase.updateUser(
      user_info,
      _this.props.user_info.uid,
      _this.updateUserCallback
    );
  };

  updateUserCallback = (res) => {
    if (res.pass == true) {
      this.props.navigation.goBack();
      //console.log("user updated, uid: ", res.res);
    } else Alert.alert("Error updating user");
  };

  render() {
    if (this.props.user_info.uid == null) return null;
    return (
      <View style={GlobalStyles.container}>
        <KeyboardAvoidingView
          keyboardVerticalOffset={80}
          behavior={Platform.OS === "ios" ? "padding" : null}
          style={GlobalStyles.container}
        >
          <ScrollView>
            <View style={GlobalStyles.formContainer}>
              <Text style={GlobalStyles.text_label_blue}>User ID</Text>
              <Text style={GlobalStyles.text_info_black}>{this.state.uid}</Text>
              <Text style={GlobalStyles.text_label_blue}>email</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.email}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>First Name</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.firstName}
              </Text>
              <Text style={GlobalStyles.text_label_blue}>Last Name</Text>
              <Text style={GlobalStyles.text_info_black}>
                {this.state.lastName}
              </Text>
              {/* <Text style={GlobalStyles.text_label_blue}>TravelPayouts marker</Text>
              <Text style={GlobalStyles.text_info_black}>{this.state.travel_payouts_marker}</Text> */}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }
}

const styles = StyleSheet.create({});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(UserEdit);
