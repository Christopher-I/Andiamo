import { Component } from "react";
import {
  Image,
  StyleSheet,
  FlatList,
  View,
  Alert,
  TouchableOpacity,
} from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
//import prompt from "react-native-prompt-android";
import Prompt from "react-native-prompt-crossplatform";
import {
  getGroupsToDisplay,
  getPlacesToDisplay,
  getMapToDisplay,
} from "../Store/Actions/Actions";
import Place from "../Models/Place";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { COLORS } from "../Common/Common";
import {SafeAreaView} from "react-native-safe-area-context";

class Groups extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visiblePrompt: false,
      group_name: "",
      add: true,
      defaultGroup: "",
    };
    //console.log(`CategoriesScreen, manufacturer: ${this.props.manufacturer}, model: ${this.props.model}`);
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Groups",
      headerTintColor: COLORS.BLUE,
      headerBackTitleVisible: false,
      headerRight: () => (
        <View>
          <TouchableOpacity
            onPress={() => {
              this.showPrompt(true, null, this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons
                name="add-circle-outline"
                size={30}
                color={COLORS.BLUE}
              />
            </View>
          </TouchableOpacity>
        </View>
      ),
    });
  }

  deleteGroup = (group) => {
    Alert.alert(
      "Confirmation",
      "Confirm Delete Group?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._deleteGroup(group) },
      ],
      { cancelable: false }
    );
  };

  _group = null;
  _group_obj = null;
  showPrompt = (add, group, _this) => {
    _this._group_obj = group;
    if (group != null) _this._group = group.name;
    if (add)
      _this.setState({ visiblePrompt: true, add: add, defaultGroup: "" });
    else
      _this.setState({
        visiblePrompt: true,
        add: add,
        defaultGroup: group.name,
      });
  };

  _deleteGroup = (group) => {
    //console.log(`Delete group: ${group.name}`);
    this.props.Guide.deleteGroup(group);
    this.props.onGetGroupsToDisplay(this.props.guide_id);

    const refresh_method = this.props.route?.params?.refresh_method;
    if (refresh_method != null) {
      const gtd = this.props.Guide.getGroupsToDisplay();
      refresh_method(gtd);
    }
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
  };

  addEditGroup = () => {
    if (this.state.add == true) {
      //console.log(`Add group: ${this.state.group_name}`);
      this.props.Guide.addGroup(this.state.group_name);
    } else {
      //console.log(`Edit group: ${this._group} ${this.state.group_name}`);
      this._group_obj.value.name = this.state.group_name;
      this.props.Guide.modifyGroup(this._group_obj.value, this._group_obj.value);
    }
    this.props.onGetGroupsToDisplay(this.props.guide_id);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ visiblePrompt: false });

    const refresh_method = this.props.route?.params?.refresh_method;
    if (refresh_method != null) {
      //console.log(`Add group refresh_method:`);
      const gtd = this.props.Guide.getGroupsToDisplay();
      refresh_method(gtd);
    }
  };

  chooseGroupIcon = (group) => {
    this._group_obj = group;
    //console.log("group", group);
    //console.log("group.value.poi_img", group.value.poi_img);
    this.props.navigation.navigate("IconsDialog", {
      callback: this.chooseGroupIconCallback,
    });
  };

  chooseGroupIconCallback = (icon) => {
    //console.log("poi_img", poi_img);
    this._group_obj.value.poi_img = icon.id;
    this._group_obj.value.url = icon.value;

    this.props.Guide.modifyGroup(this._group_obj.value, this._group_obj.value);
    this.props.onGetGroupsToDisplay(this.props.guide_id);
  };

  catTextChanged = (text) => {
    this.setState({ group_name: text });
  };

  render() {
    // let cats = this.props.GroupsToDisplay;
    // cats.sort((a, b) => (parseInt(a.id) > parseInt(b.id) ? 1 : -1));
    // cats.forEach((item) => {
    //console.log(`{ id: "${item.id}", name: "${item.name}", poi_img: "${item.value.poi_img}" },`);
    // });
    //console.log("GroupsToDisplay", this.props.GroupsToDisplay);
    return (
      <SafeAreaView style={GlobalStyles.container}>
        <Prompt
          title={this.state.add == true ? "Enter Group" : "Edit Group"}
          defaultValue={this.state.defaultGroup}
          inputPlaceholder=""
          placeholder="Group name"
          submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
          isVisible={this.state.visiblePrompt}
          onChangeText={(text) => {
            this.catTextChanged(text);
          }}
          onCancel={() => {
            this.setState({
              promptValue: "",
              visiblePrompt: false,
            });
          }}
          onSubmit={() => this.addEditGroup()}
        />
        <View>
          {this.props.activityIndicator == true ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : (
            <View></View>
          )}
          <FlatList
            data={this.props.GroupsToDisplay}
            keyExtractor={(item, index) => item.id}
            keyboardShouldPersistTaps="always"
            extraData={this.props.editMode}
            renderItem={({ item, index, drag, isActive }) => (
              <View style={GlobalStyles.roundedView}>
                <View flex={1} flexDirection="row" justifyContent="flex-start">
                  <View flex={1}>
                    <TouchableOpacity
                      onPress={() => this.chooseGroupIcon(item)}
                    >
                      {/* {Place.getItemPOIImage(item.value) != null ? ( */}
                      {typeof Place.getItemPOIImage(item.value) != "string" ? (
                        <Image
                          source={Place.getItemPOIImage(item.value)}
                        ></Image>
                      ) : (
                        <Image
                          style={GlobalStyles.icon}
                          source={{ uri: Place.getItemPOIImage(item.value) }}
                        ></Image>
                      )}
                      {/* <Image source={Place.getItemPOIImage(item.value)}></Image> */}
                      {/* ) : (
                        <Text style={{ fontSize: 16 }}>SELECT</Text>
                      )} */}
                    </TouchableOpacity>
                  </View>
                  <View flex={8} justifyContent="flex-start" marginLeft={10}>
                    <TouchableOpacity
                      onPress={() => this.chooseGroupIcon(item)}
                    >
                      <View justifyContent="flex-start" flexDirection="row">
                        <Text
                          style={GlobalStyles.item_text}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >{`${item.name}`}</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                  <View flex={3} flexDirection="row" justifyContent="flex-end">
                    <View
                      flex={1}
                      flexDirection="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <View>
                        <TouchableOpacity
                          onPress={() => this.deleteGroup(item)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={30}
                            color={COLORS.RED}
                          />
                        </TouchableOpacity>
                      </View>
                      <View marginLeft={15} marginRight={5}>
                        <TouchableOpacity
                          onPress={() => this.showPrompt(false, item, this)}
                        >
                          <FontAwesome
                            name="edit"
                            size={30}
                            color={COLORS.BLUE}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            )}
          />
        </View>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({});
function mapStateToProps(state) {
  return {
    GroupsToDisplay: state.theGuideReducer.GroupsToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Groups);
