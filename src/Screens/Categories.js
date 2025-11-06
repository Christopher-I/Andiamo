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
  getCategoriesToDisplay,
  getPlacesToDisplay,
  getMapToDisplay,
} from "../Store/Actions/Actions";
import Place from "../Models/Place";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { COLORS } from "../Common/Common";
import {SafeAreaView} from "react-native-safe-area-context";

class Categories extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visiblePrompt: false,
      category_name: "",
      add: true,
      defaultCategory: "",
    };
    //console.log(`CategoriesScreen, manufacturer: ${this.props.manufacturer}, model: ${this.props.model}`);
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Categories",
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

  deleteCategory = (item) => {
    Alert.alert(
      "Confirmation",
      "Confirm Delete Category?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._deleteCategory(item) },
      ],
      { cancelable: false }
    );
  };

  _category = null;
  _category_obj = null;
  showPrompt = (add, category, _this) => {
    _this._category_obj = category;
    if (category != null) _this._category = category.name;
    if (add)
      _this.setState({ visiblePrompt: true, add: add, defaultCategory: "" });
    else
      _this.setState({
        visiblePrompt: true,
        add: add,
        defaultCategory: category.name,
      });
  };

  _deleteCategory = (category) => {
    //console.log("_deleteCategory", category);
    this.props.Guide.deleteCategory(category);
    this.props.onGetCategoriesToDisplay(this.props.guide_id);

    const refresh_method = this.route?.params?.refresh_method;
    if (refresh_method != null) {
      const gtd = this.props.Guide.getCategoriesToDisplay();
      refresh_method(gtd);
    }
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
  };

  addEditCategory = () => {
    if (this.state.add == true) {
      //console.log(`Add category: ${this.state.category_name}`);
      this.props.Guide.addCategory(this.state.category_name);
    } else {
      console.log(`Edit category: ${this._category} ${this.state.category_name}`, this._category_obj);
      this._category_obj.value.name = this.state.category_name;
      this.props.Guide.modifyCategory(this._category_obj.value, this._category_obj.value);
    }
    this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.onGetPlacesToDisplay(this.props.guide_id);
    this.props.onGetMapToDisplay(this.props.guide_id);
    this.setState({ visiblePrompt: false });

    const refresh_method = this.props.route?.params?.refresh_method;
    if (refresh_method != null) {
      const gtd = this.props.Guide.onGetCategoriesToDisplay();
      refresh_method(gtd);
    }
  };

  catTextChanged = (text) => {
    this.setState({ category_name: text });
  };

  _category_obj = null;

  chooseItemIcon = (category) => {
    this._category_obj = category;
    //console.log("group", group);
    //console.log("group.value.poi_img", group.value.poi_img);
    this.props.navigation.navigate("IconsDialog", {
      callback: this.chooseItemIconCallback,
    });
  };

  chooseItemIconCallback = (icon) => {
    //console.log("poi_img", poi_img);
    this._category_obj.value.poi_img = icon.id;
    this._category_obj.value.url = icon.value;

    this.props.Guide.modifyCategory(
      this._category_obj.value,
      this._category_obj.value
    );
    this.props.onGetCategoriesToDisplay(this.props.guide_id);
  };

  FlatListItemSeparator = () => {
    return (
      <View style={{ height: 1, width: "100%", backgroundColor: "#607D8B" }} />
    );
  };

  render() {
    return (
      <SafeAreaView style={GlobalStyles.container}>
        <Prompt
          title={this.state.add == true ? "Enter Category" : "Edit Category"}
          defaultValue={this.state.defaultCategory}
          inputPlaceholder=""
          submitButtonText={"Submit"}
          cancelButtonText={"Cancel"}
          primaryColor={"red"}
          placeholder="Category name"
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
          onSubmit={() => this.addEditCategory()}
        />
        <View>
          {this.props.activityIndicator == true ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : (
            <View></View>
          )}
          <FlatList
            data={this.props.CategoriesToDisplay}
            keyExtractor={(item, index) => item.id}
            keyboardShouldPersistTaps="always"
            extraData={this.props.editMode}
            renderItem={({ item, index, drag, isActive }) => (
              <View style={GlobalStyles.roundedView}>
                <View flex={1} flexDirection="row" justifyContent="flex-start">
                  <View flex={1}>
                    <TouchableOpacity onPress={() => this.chooseItemIcon(item)}>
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
                    <TouchableOpacity onPress={() => this.chooseItemIcon(item)}>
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
                          onPress={() => this.deleteCategory(item)}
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
    CategoriesToDisplay: state.theGuideReducer.CategoriesToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetCategoriesToDisplay: (guide_id) =>
      dispatch(getCategoriesToDisplay(guide_id)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Categories);
