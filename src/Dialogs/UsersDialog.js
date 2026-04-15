import { Component } from "react";
import {
  StyleSheet,
  FlatList,
  View,
  Alert,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";

import User from "../Models/User";

class UsersDialog extends Component {
  constructor(props) {
    super(props);
    const _users = this.props.route?.params?.users || [];
    //console.log("users", _users);
    this.state = {
      visiblePrompt: false,
      Users: _users,
      uidText: "",
    };
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Select Users",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.returnUsers(this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
            </View>
          </TouchableOpacity>
        </View>
      ),
    });
  }

  addUser = (inputs) => {
    //console.log("Add user");
    if (this.state.uidText === "") {
      Alert.alert("Must enter a User ID");
      return;
    }
    if (this.state.uidText === this.props.user_info.uid) {
      Alert.alert("Cannot add your own user ID");
      return;
    }
    const index = this.state.Users.findIndex(
      (x) => x.toUpperCase() === inputs[0].value.toUpperCase()
    );
    if (index !== -1) {
      if (this.state.uidText === this.props.user_info.uid) {
        Alert.alert("User is already in list");
        return;
      }
    }
    User.findUserByUID(this.state.uidText, this.findUserByUIDCallback);
  };

  uidChanged = (text) => {
    this.setState({ uidText: text });
  };

  findUserByUIDCallback = async (res) => {
    //console.log("findUserByUIDCallback");
    if (res.pass === true) {
      //console.log("user found");
      const user_info = res.res;
      let users = [...this.state.Users];
      users.push({
        label: `${user_info.first_name}, ${user_info.last_name}`,
        value: user_info.uid,
        name: user_info.uid,
      });
      this.setState({ Users: users });
    } else {
      Alert.alert("User not found");
      // if (this.state.uidText === this.props.user_info.uid) {
      //   Alert.alert("User not found");
      //   return;
      // }
    }
  };

  deleteUser = (user_value) => {
    this._deleteUser(user_value);
    // this.MyAlert("Confirmation", "Confirm Delete User?", [
    //   { Title: "OK", Method: () => this._deleteUser(user_value) },
    //   { Title: "CANCEL", Method: null },
    // ]);
  };

  _deleteUser = (user_value) => {
    let users = this.state.Users;
    const index = users.findIndex((c) => c.value === user_value);
    if (index === -1) return;
    users.splice(index, 1);
    this.setState({ Users: users });
  };

  returnUsers = (_this) => {
    const callback = _this.props.route?.params?.callback;
    if (callback != null) callback(_this.state.Users);
    _this.props.navigation.goBack();
  };

  render() {
    return (
      <View style={GlobalStyles.container}>
        {/* {this.props.activityIndicator == true ? <ActivityIndicator size="large" color="#0000ff" /> : <View></View>} */}

        <View style={styles.headerBar} backgroundColor={"#ffffff"}>
          <View
            style={{
              flex: 3,
              marginLeft: 5,
              flexDirection: "row",
              alignItems: "center",
            }}
            backgroundColor={"#ffffff"}
          >
            <View flex={5} style={GlobalStyles.roundedViewOutlineSkinny}>
              <TextInput
                placeholder="Add User by ID "
                onChangeText={this.uidChanged}
                placeholdeTextColor="rgba(255,2555,255,0.7)"
                style={GlobalStyles.searchText}
              ></TextInput>
            </View>

            <View flex={1} marginLeft={10}>
              <TouchableOpacity onPress={() => this.addUser()}>
                <FontAwesome name="plus" size={30} color={COLORS.BLUE} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <FlatList
          data={this.state.Users}
          keyExtractor={(item, index) => item.value}
          //ItemSeparatorComponent={this.FlatListItemSeparator}
          keyboardShouldPersistTaps="always"
          extraData={this.props.editMode}
          //ListHeaderComponent={this.renderHeader}
          //onDragEnd={({ data }) => this.props.onChecklistReOrder(data)}
          //renderItem={({ item }) =>drag this.renderItem(item)}
          renderItem={({ item, index, drag, isActive }) => (
            <View style={GlobalStyles.roundedView}>
              <View flex={1} flexDirection="row" justifyContent="flex-start">
                <View flex={8} justifyContent="flex-start" marginLeft={10}>
                  <View justifyContent="flex-start" flexDirection="row">
                    <Text
                      style={GlobalStyles.item_text}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >{`${item.label}`}</Text>
                  </View>
                </View>
                <View flex={3} flexDirection="row" justifyContent="flex-end">
                  <TouchableOpacity onPress={() => this.deleteUser(item.value)}>
                    <Ionicons
                      name="trash-outline"
                      size={30}
                      color={COLORS.RED}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  flatList: {
    flex: 9,
    alignSelf: "stretch",
    flex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e5e5e5",
  },
  bottomView: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    //position: "absolute",
    bottom: 0,
  },
  container: {
    flex: 1,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  headerBar: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#3498db",
  },
  headerBgLeft: {
    flex: 6,
    flexDirection: "row",
    justifyContent: "flex-start",
    backgroundColor: "#3498db",
    alignItems: "center",
    height: 50,
    marginRight: 50,
  },
  headerBgRight: {
    flex: 5,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: "#3498db",
    alignItems: "center",
    height: 50,
  },
  headerText: {
    fontSize: 20,
    textAlign: "center",
    margin: 10,
    fontWeight: "bold",
  },
  iconText: {
    fontSize: 10,
    textAlign: "center",
  },
  itemPercent: {
    fontSize: 18,
    height: 45,
    color: "#16a085",
  },
  item: {
    flex: 1,
    fontSize: 20,
    height: 30,
  },
  editIcons: {
    padding: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formContainer: {
    flex: 2,
    padding: 30,
    width: 300,
  },
  buttonContainer: {
    backgroundColor: "#2980b9",
    paddingVertical: 15,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
  input: {
    //flex: 1,
    //minWidth: 200,
    fontSize: 20,
    backgroundColor: "rgba(255,255,255,1)",
    //marginBottom: 10,
  },
});
function mapStateToProps(state) {
  return {
    GroupsToDisplay: state.theGuideReducer.GroupsToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    user_info: state.theGuideReducer.user_info,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(UsersDialog);
