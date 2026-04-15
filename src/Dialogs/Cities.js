import { Component } from "react";
import {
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
import { getCategoriesToDisplay } from "../Store/Actions/Actions";
import { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { SafeAreaView } from "react-native-safe-area-context";

class Cities extends Component {
  constructor(props) {
    super(props);
    let categories = this.props.route?.params.cities || [];
    //console.log("categories", categories);
    // categories = categories.split(",");
    this.state = {
      visiblePrompt: false,
      category: "",
      add: true,
      defaultCategory: "",
      Categories: categories,
    };
    //console.log(`CategoriesScreen, manufacturer: ${this.props.manufacturer}, model: ${this.props.model}`);
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Cities",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View  flexDirection="row" alignItems="center">
          <View flex={1}>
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
          <View flex={1}>
            <TouchableOpacity
              onPress={() => {
                this.modifyCities(this);
              }}
            >
              <View style={{ marginRight: 30 }}>
                <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      ),
    });
  }
  deleteCategory = (category) => {
    Alert.alert(
      "Confirmation",
      "Confirm Delete City?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._deleteCategory(category) },
      ],
      { cancelable: false }
    );
  };

  showPrompt = (add, category, _this) => {
    //console.log(`showPrompt category: ${category}`);
    if (add)
      _this.setState({ visiblePrompt: true, add: add, defaultCategory: "" });
    else
      _this.setState({
        visiblePrompt: true,
        add: add,
        defaultCategory: category,
      });
  };

  _deleteCategory = (category) => {
    //console.log(`Delete category: ${category}`);
    let categories = this.state.Categories;
    const index = categories.findIndex((c) => c == category);
    if (index == -1) return;
    //console.log(`Before delete categories before: `, categories);
    categories.splice(index, 1);
    this.setState({ Categories: categories });
    //console.log(`After delete categories before: `, categories);
    //this.props.Guide.deleteCategory(category);
    //this.props.onGetCategoriesToDisplay(this.props.guide_id);
  };

  addEditCategory = (_this) => {
    if (_this.state.add == true) {
      //console.log(`Add category: ${_this.state.category}`);
      let categories = _this.state.Categories;
      const index = categories.findIndex(
        (x) => x.toUpperCase() == _this.state.category.toUpperCase()
      );
      if (index != -1) {
        Alert.alert("City is already in list");
        return;
      }
      categories.push(_this.state.category);
      _this.setState({ Categories: categories });
      //_this.props.Guide.addCategory(_this.state.category);
    } else {
      //console.log(`Edit category: ${_this.state.defaultCategory}`);
      let categories = _this.state.Categories;
      const index = categories.findIndex(
        (c) => c == _this.state.defaultCategory
      );
      if (index == -1) return;
      categories[index] = _this.state.category;
      _this.setState({ Categories: categories });
      //_this.props.Guide.modifyCategory(_this._category, _this.state.category);
    }
    //_this.props.onGetCategoriesToDisplay(_this.props.guide_id);
    _this.setState({ visiblePrompt: false });
  };

  catTextChanged = (text) => {
    this.setState({ category: text });
  };

  modifyCities = (_this) => {
    const callback = _this.props.route?.params?.callback;
    if (callback != null) callback(_this.state.Categories);
    _this.props.navigation.goBack();
  };

  FlatListItemSeparator = () => {
    return (
      <View style={{ height: 1, width: "100%", backgroundColor: "#607D8B" }} />
    );
  };

  render() {
    let Categories = [];
    let id = 0;
    let _categories = this.state.Categories.sort();
    _categories.forEach((category) => {
      Categories.push({
        id: (id++).toString(),
        name: category,
        label: category,
        value: category,
      });
    });

    return (
      <SafeAreaView style={GlobalStyles.container}>
        <Prompt
          title={this.state.add == true ? "Enter City" : "Edit City"}
          defaultValue={this.state.defaultCategory}
          inputPlaceholder=""
          placeholder="City name"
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
          onSubmit={() => this.addEditCategory(this)}
        />
        <View>
          <FlatList
            data={Categories}
            keyExtractor={(item, index) => item.id}
            ItemSeparatorComponent={this.FlatListItemSeparator}
            keyboardShouldPersistTaps="always"
            extraData={this.props.editMode}
            renderItem={({ item, index, drag, isActive }) => (
              <View style={GlobalStyles.roundedView}>
                <View flex={1} flexDirection="row" justifyContent="flex-start">
                  <View flex={8} justifyContent="flex-start" marginLeft={10}>
                    <View justifyContent="flex-start" flexDirection="row">
                      <Text
                        style={GlobalStyles.item_text}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >{`${item.name}`}</Text>
                    </View>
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
                          onPress={() => this.deleteCategory(item.name)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={30}
                            color={COLORS.RED}
                          />
                        </TouchableOpacity>
                      </View>
                      <View marginLeft={20}>
                        <TouchableOpacity
                          onPress={() =>
                            this.showPrompt(false, item.name, this)
                          }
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
    height: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#3498db",
  },
  headerBgLeft: {
    flex: 5,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: "#3498db",
    height: 50,
  },
  headerBgRight: {
    flex: 5,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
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
    fontSize: 20,
    height: 45,
    flex: 1,
  },
  editIcons: {
    padding: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formContainer: {
    flex: 1,
    padding: 10,
    //width: 200,
  },
  buttonContainer: {
    backgroundColor: "#3498db",
    padding: 10,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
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
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(Cities);
