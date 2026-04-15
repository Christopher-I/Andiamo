import { Component } from "react";
import {
  Image,
  StyleSheet,
  FlatList,
  View,
  Alert,
  TouchableOpacity,
  TextInput,
} from "react-native";
import {
  Screen,
  Text,
  EmptyState,
} from "../components/primitives";
import {
  SEMANTIC_COLORS,
  SPACING,
  RADIUS,
  BORDER_WIDTH,
  FONT_SIZE,
  FONT_WEIGHT,
  SIZE,
} from "../theme";
import { connect } from "react-redux";
import {
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import {
  getGroupsToDisplay,
  getCategoriesToDisplay,
} from "../Store/Actions/Actions";
import { AUTHORIZATION_LEVEL, COLORS } from "../Common/Common";
import Place from "../Models/Place";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { SafeAreaView } from "react-native-safe-area-context";

// YellowBox.ignoreWarnings([
//   "VirtualizedLists should never be nested", // TODO: Remove when fixed
// ]);

class MultiSelectDialog extends Component {
  constructor(props) {
    super(props);
    let selectectedItems = this.props.route?.params?.selectedItems;
    let selectionList = this.props.route?.params?.selectionList;

    //console.log("selectectedItems", selectectedItems);

    //if Selectionlist is not an array
    if (!Array.isArray(selectionList)) selectionList = [selectionList];

    //if Selectionlist is an array of strings
    if (selectionList.length > 0 && typeof selectionList[0] == "string") {
      let _Selectionlist = [];
      selectionList.forEach((item) => {
        _Selectionlist.push({
          label: item,
          value: item,
        });
      });
      selectionList = _Selectionlist;
    }

    //if id is not in object, add id
    if (selectionList.length > 0 && typeof selectionList[0].id == "undefined") {
      let id = 0;
      selectionList.forEach((item) => {
        item.id = (id++).toString();
      });
    }

    //add checked = false
    let id = 0;
    selectionList.forEach((item) => {
      item.checked = false;
    });

    //if selectectedItems is not an array
    if (!Array.isArray(selectectedItems)) selectectedItems = [selectectedItems];

    //if selectectedItems is an array of strings
    if (selectectedItems.length > 0 && typeof selectectedItems[0] == "string") {
      let _selectectedItems = [];
      selectectedItems.forEach((item) => {
        _selectectedItems.push({
          label: item,
          value: item,
        });
      });
      selectectedItems = _selectectedItems;
    }

    //if id is not in selectectedItems object add id
    if (
      selectectedItems.length > 0 &&
      typeof selectectedItems[0].id == "undefined"
    ) {
      let id = 0;
      selectectedItems.forEach((item) => {
        const index = selectionList.findIndex((x) => x.label == item.label);
        if (index != -1) {
          item.id = selectionList[index].id;
        }
      });
    }

    //Check the items that are selected
    selectectedItems.forEach((item) => {
      if (typeof item.id == "undefined") {
        const index = selectionList.findIndex((x) => x.value === item.value);
        if (index !== -1) selectionList[index].checked = true;
      } else {
        const index = selectionList.findIndex((x) => x.id === item.id);
        if (index !== -1) selectionList[index].checked = true;
      }
    });

    //console.log("selectectedItems", selectectedItems);
    //console.log("selectionList", selectionList);
    let mode = this.props.route?.params?.mode || "multi";
    //console.log("_selectectedItems", _selectectedItems);
    const checked = selectionList.filter((x) => x.checked == true).length;
    this.state = {
      selectectedItems: selectectedItems,
      selectionList: selectionList,
      FilteredSelectionList: selectionList,
      FilterChecked: false,
      searchText: "",
      TotalChecked: checked,
      mode: mode,
    };
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    const _mode = route.params?.mode || "multi";
    console.log("mOde :",_mode)
    navigation.setOptions({
      title: `Select`, // ${_mode == "multi" ? "some" : "one"}`,
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      // headerRight:()=><Text>Welcome</Text>
      headerRight: () => (
        <View style={{  flexDirection: "row" }}>
          {_mode === "multi" ? (
            <TouchableOpacity
              onPress={() => {
                this.clearAll(this);
              }}
            >
              <MaterialCommunityIcons
                name="checkbox-blank-outline"
                size={30}
                color={COLORS.BLUE}
              />
            </TouchableOpacity>
          ) : null}
          {_mode == "multi" ? (
            <TouchableOpacity
              onPress={() => {
                this.ok(this);
              }}
            >
              <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
            </TouchableOpacity>
          ) : null}
        </View>

        // <View >

        //   {/* {_edit_type != null ? (
        //     <View flex={1}>
        //       <TouchableOpacity
        //         onPress={() => {
        //           _edit(_this);
        //         }}
        //       >
        //         <View style={{ marginRight: 30 }}>
        //           <FontAwesome name="edit" size={30} />
        //         </View>
        //       </TouchableOpacity>
        //     </View>
        //   ) : null} */}

        // </View>
      ),
    });
  }

  selectionChanged = (items) => {
    //console.log("selectionChanged", items);
    if (this.state.mode == "multi") this.setState({ selectectedItems: items });
    else {
      if (items.length != 2) this.setState({ selectectedItems: items });
      else {
        let sel = [];
        sel[0] = items[1];
        this.setState({ selectectedItems: sel });
        //console.log(sel);
      }
    }
  };

  cancel = () => {
    this.props.navigation.goBack();
  };

  ok = (_this) => {
    //const setProp = this.props.route?.params?.setProp", null);
    const callBack = this.props.route?.params?.callBack;
    //setProp(this.state.selectectedItems);
    let selected = [];
    _this.state.selectionList.forEach((item) => {
      if (item.checked == true) selected.push(item);
    });
    callBack(selected);
    _this.props.navigation.goBack();
  };

  edit = (_this) => {
    //console.log("edit");
    if (_this.state.edit_type == "group") _this.EditGroups();
    else _this.EditCategories();
  };

  EditGroups = () => {
    //console.log("EditGroups");
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    //console.log("EditGroups 2");
    this.props.onGetGroupsToDisplay(this.props.guide_id);
    this.props.navigation.navigate("Groups", {
      refresh_method: this.refreshData,
    });
  };

  EditCategories = () => {
    if (this.props.user_info.uid == null) {
      Alert.alert("Must be logged in");
      return;
    }
    if (
      this.props.Guide.isAuthorized(
        this.props.Authorization,
        AUTHORIZATION_LEVEL.MODIFY
      ) == false
    ) {
      Alert.alert("Not authorized to change this guide");
      return;
    }
    this.props.onGetCategoriesToDisplay(this.props.guide_id);
    this.props.navigation.navigate("Categories", {
      refresh_method: this.refreshData,
    });
  };

  refreshData = (data) => {
    ///console.log("refreshData", data);
    this.setState({ selectionList: data });
    if (this.state.FilterChecked == true || this.state.searchText != "")
      this.onChangeText(this.state.searchText, this.state.FilterChecked);
  };

  clearAll = () => {
    //console.log("clearAll", this.state.selectionList.length);
    let items = this.state.selectionList;
    let final_state = true;
    for (let i = 0; i < items.length; i++) {
      if (items[i].checked == true) {
        final_state = false;
        break;
      }
    }
    items.forEach((item) => {
      item.checked = final_state;
    });
    this.setState({
      selectionList: items,
      selectectedItems: [],
      TotalChecked: 0,
    });
    if (this.state.FilterChecked == true || this.state.searchText != "")
      this.onChangeText(this.state.searchText, this.state.FilterChecked);
  };

  allNone = () => {
    //console.log("allNone");
    set = false;
    if (this.state.selectectedItems.length == 0) set = true;
    let items = this.state.selectionList;
    items.forEach((item) => {
      item.checked = set;
    });
    // const selectionList = this.props.route?.params?.selectionList", null);
    if (set == true) this.setState({ selectectedItems: selectionList });
    else this.setState({ selectionList: items, selectectedItems: [] });
  };

  selectedItem = (item) => {
    //console.log("selectedItem", item);
    let items = this.state.selectionList;
    let old_value = false;
    const index = items.findIndex((x) => x.id == item.id);
    if (index != -1) old_value = items[index].checked;
    if (this.state.mode == "uni") {
      items.forEach((item) => {
        item.checked = false;
      });
    }
    if (index != -1) items[index].checked = !old_value;
    const checked = items.filter((x) => x.checked == true).length;
    if (this.state.mode == "uni" && checked == 0) return;
    this.setState({ selectionList: items, TotalChecked: checked });
    if (this.state.FilterChecked == true || this.state.searchText != "")
      this.onChangeText(this.state.searchText, this.state.FilterChecked);
    if (this.state.mode == "uni") this.ok(this);
  };

  onFilterChecked = () => {
    this.onChangeText(null, !this.state.FilterChecked);
    this.setState({ FilterChecked: !this.state.FilterChecked });
  };

  // onSearch = (searchText, _FilterChecked) => {
  //   return new Promise((resolve, reject) => {
  //     let new_list = [];
  //     if (searchText == null) searchText = this.state.searchText;
  //     if (_FilterChecked == null) _FilterChecked = this.state.FilterChecked;
  //     const _searchText = searchText.toUpperCase();
  //     this.state.selectionList.forEach((icon) => {
  //       if (_FilterChecked == true && icon.checked == false) return;
  //       if (icon.name.toUpperCase().includes(_searchText)) new_list.push(icon);
  //     });
  //     this.setState({ FilteredSelectionList: new_list, searchText: searchText });
  //     resolve();
  //   });
  // };

  // onChangeText = (searchText) => {
  //   return new Promise((resolve, reject) => {
  //     let new_list = [];
  //     const _searchText = searchText.toUpperCase();
  //     this.state.selectionList.forEach((icon) => {
  //       if (this.state.FilterChecked == true && icon.checked == false) return;
  //       if (icon.name.toUpperCase().includes(_searchText)) new_list.push(icon);
  //     });
  //     this.setState({ FilteredSelectionList: new_list, searchText: searchText });
  //     resolve();
  //   });
  // };

  // afterCancel = () => {
  //   let new_list = [];
  //   if (searchText == null) searchText = this.state.searchText;
  //   if (_FilterChecked == null) _FilterChecked = this.state.FilterChecked;
  //   const _searchText = searchText.toUpperCase();
  //   this.state.selectionList.forEach((icon) => {
  //     if (_FilterChecked == true && icon.checked == false) return;
  //     if (icon.name.toUpperCase().includes(_searchText)) new_list.push(icon);
  //   });
  //   this.setState({ FilteredSelectionList: new_list, searchText: "" });
  // };

  onChangeText = (searchText, _FilterChecked) => {
    //return new Promise((resolve, reject) => {
    let new_list = [];
    if (searchText == null) searchText = this.state.searchText;
    if (_FilterChecked == null) _FilterChecked = this.state.FilterChecked;
    const _searchText = searchText.toUpperCase();
    this.state.selectionList.forEach((icon) => {
      if (_FilterChecked == true && icon.checked == false) return;
      if (icon.label.toUpperCase().includes(_searchText)) new_list.push(icon);
    });
    this.setState({ FilteredSelectionList: new_list, searchText: searchText });
    //resolve();
    //});
  };

  cancelTextSearch = () => {
    this.onChangeText("", null);
    this.setState({ searchText: "" });
  };

  FlatListItemSeparator = () => {
    return (
      <View style={{ height: 1, width: "100%", backgroundColor: "#607D8B" }} />
    );
  };

  _renderItem = ({ item }) => {
    const isMulti = this.state.mode == "multi";
    const poiImage = Place.getItemPOIImage(item.value);
    const hasImage = poiImage != null;
    const imageIsString = typeof poiImage === "string";
    const checkedIcon = isMulti ? "checkbox-marked" : "check-circle";
    const uncheckedIcon = isMulti
      ? "checkbox-blank-outline"
      : "checkbox-blank-circle-outline";

    return (
      <TouchableOpacity
        onPress={() => this.selectedItem(item)}
        accessibilityRole={isMulti ? "checkbox" : "radio"}
        accessibilityState={{ checked: !!item.checked }}
        accessibilityLabel={item.label}
        style={[
          msStyles.row,
          item.checked && msStyles.rowActive,
        ]}
      >
        {hasImage ? (
          <View style={msStyles.iconWell}>
            {imageIsString ? (
              <Image style={msStyles.icon} source={{ uri: poiImage }} />
            ) : (
              <Image style={msStyles.icon} source={poiImage} />
            )}
          </View>
        ) : null}
        <Text
          variant="body"
          numberOfLines={1}
          ellipsizeMode="tail"
          style={msStyles.label}
        >
          {item.label}
        </Text>
        <MaterialCommunityIcons
          name={item.checked ? checkedIcon : uncheckedIcon}
          size={24}
          color={
            item.checked
              ? SEMANTIC_COLORS.accent
              : SEMANTIC_COLORS.onSurfaceFaint
          }
        />
      </TouchableOpacity>
    );
  };

  _renderEmpty = () => (
    <EmptyState
      title="No items to show"
      description="Your search returned no results. Try a different term or clear the search."
    />
  );

  render() {
    const selected = this.state.selectionList.filter((i) => i.checked === true);
    const checked = selected.length;
    const isMulti = this.state.mode == "multi";
    const hasSearch = this.state.searchText != "";
    const list = this.state.FilteredSelectionList || [];
    const isEmpty = list.length === 0;

    return (
      <Screen padded={false} keyboardAvoiding={false} edges={["bottom"]}>
        <View style={msStyles.toolbar}>
          <View style={msStyles.searchField}>
            <MaterialIcons
              name="search"
              size={18}
              color={SEMANTIC_COLORS.onSurfaceMuted}
              style={msStyles.searchIcon}
            />
            <TextInput
              placeholder="Search"
              placeholderTextColor={SEMANTIC_COLORS.onSurfaceFaint}
              value={this.state.searchText}
              onChangeText={this.onChangeText}
              style={msStyles.searchInput}
              accessibilityLabel="Search"
              returnKeyType="search"
            />
            {hasSearch ? (
              <TouchableOpacity
                onPress={() => this.cancelTextSearch()}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <MaterialIcons
                  name="cancel"
                  size={18}
                  color={SEMANTIC_COLORS.onSurfaceMuted}
                />
              </TouchableOpacity>
            ) : null}
          </View>

          {isMulti ? (
            <TouchableOpacity
              onPress={() => this.onFilterChecked()}
              style={[
                msStyles.filterChip,
                this.state.FilterChecked && msStyles.filterChipActive,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Filter ${checked} checked`}
            >
              <MaterialIcons
                name="playlist-add-check"
                size={16}
                color={
                  this.state.FilterChecked
                    ? SEMANTIC_COLORS.onAccent
                    : SEMANTIC_COLORS.onSurface
                }
              />
              <Text
                style={[
                  msStyles.filterChipText,
                  this.state.FilterChecked && {
                    color: SEMANTIC_COLORS.onAccent,
                  },
                ]}
              >
                {checked}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {isEmpty ? (
          this._renderEmpty()
        ) : (
          <FlatList
            data={list}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="always"
            extraData={this.props.editMode}
            renderItem={this._renderItem}
            contentContainerStyle={msStyles.listContent}
            ItemSeparatorComponent={() => <View style={msStyles.separator} />}
          />
        )}
      </Screen>
    );
  }
}

const msStyles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
    backgroundColor: SEMANTIC_COLORS.bg,
    borderBottomWidth: BORDER_WIDTH.thin,
    borderBottomColor: SEMANTIC_COLORS.border,
  },
  searchField: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    height: 40,
  },
  searchIcon: {
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: SEMANTIC_COLORS.onSurface,
    padding: 0,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    height: 40,
    borderRadius: RADIUS.lg,
    backgroundColor: SEMANTIC_COLORS.surface,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: SEMANTIC_COLORS.border,
  },
  filterChipActive: {
    backgroundColor: SEMANTIC_COLORS.accent,
    borderColor: SEMANTIC_COLORS.accent,
  },
  filterChipText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: SEMANTIC_COLORS.onSurface,
  },
  listContent: {
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xxl,
  },
  separator: {
    height: BORDER_WIDTH.thin,
    backgroundColor: SEMANTIC_COLORS.border,
    marginHorizontal: SPACING.xl,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    gap: SPACING.md,
  },
  rowActive: {
    backgroundColor: SEMANTIC_COLORS.accentSubtle,
  },
  iconWell: {
    width: SIZE.icon.md + SPACING.sm,
    height: SIZE.icon.md + SPACING.sm,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.md,
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
  },
  icon: {
    width: SIZE.icon.md,
    height: SIZE.icon.md,
    resizeMode: "contain",
  },
  label: {
    flex: 1,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    //paddingTop: 30,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  inputViews: {
    alignItems: "stretch",
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 20,
    width: "100%",
  },
  input: {
    //flex: 1,
    //minWidth: 200,
    fontSize: 16,
    backgroundColor: "rgba(255,255,255,1)",
    //marginBottom: 10,
  },
  info: {
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 5,
    backgroundColor: "rgba(255,255,255,0.4)",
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
  headerBar: {
    height: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#3498db",
  },
  item: {
    fontWeight: "bold",
    fontSize: 20,
    textAlign: "left",
  },
  buttonModContainer: {
    backgroundColor: "#2980b9",
    padding: 15,
  },
  buttonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },
  image: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    user_info: state.theGuideReducer.user_info,
    Authorization: state.theGuideReducer.Authorization,
    GroupsToDisplay: state.theGuideReducer.GroupsToDisplay,
    CategoriesToDisplay: state.theGuideReducer.CategoriesToDisplay,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetCategoriesToDisplay: (guide_id) =>
      dispatch(getCategoriesToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(MultiSelectDialog);
