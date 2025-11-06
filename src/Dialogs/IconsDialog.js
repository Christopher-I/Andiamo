import { Component } from "react";
import {
  Image,
  StyleSheet,
  FlatList,
  View,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import { MaterialIcons } from "@expo/vector-icons";
import {
  getGroupsToDisplay,
  getPlacesToDisplay,
  getMapToDisplay,
} from "../Store/Actions/Actions";
import { POI_IMAGES, COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";

class IconsDialog extends Component {
  constructor(props) {
    super(props);
    let iconList = [];
    for (var key in POI_IMAGES) {
      iconList.push({
        id: key,
        name: POI_IMAGES[key].name,
        label: POI_IMAGES[key].name,
        value: POI_IMAGES[key].req,
      });
    }
    //if (this.props.Guide !== null) {
    const list_to_display = this.props.Guide.getCustomIconsToDisplay();
    iconList = iconList.concat(list_to_display);
    //}
    iconList.sort((a, b) => (a.name > b.name ? 1 : -1));
    this.state = {
      iconList: iconList,
      filteredIconList: iconList,
      searchTextValue: "",
    };
    // let id = 2;
    // ICON_NAMES.forEach((icon) => {
    //console.log(`${id++}: { name: "${icon}", req: require("../assets/icons/${icon}.png") },`);
    // });
    //console.log(`CategoriesScreen, manufacturer: ${this.props.manufacturer}, model: ${this.props.model}`);
  }

  selectedIcon = (icon) => {
    //console.log("selectedIcon", icon);
    const callback = this.props.route?.params?.callback;
    if (callback != null) callback(icon);
    this.props.navigation.goBack();
  };

  onSearch = (searchText) => {
    return new Promise((resolve, reject) => {
      const _searchText = searchText.toUpperCase();
      let new_list = [];
      this.state.iconList.forEach((icon) => {
        if (icon.name.toUpperCase().includes(_searchText)) new_list.push(icon);
      });
      this.setState({ filteredIconList: new_list });
      resolve();
    });
  };

  onChangeText = (searchText) => {
    return new Promise((resolve, reject) => {
      const _searchText = searchText.toUpperCase();
      let new_list = [];
      this.state.iconList.forEach((icon) => {
        if (icon.name.toUpperCase().includes(_searchText)) new_list.push(icon);
      });
      this.setState({ filteredIconList: new_list });
      resolve();
    });
  };

  afterCancel = () => {
    //console.log("afterCancel");
    return new Promise((resolve, reject) => {
      this.setState({ filteredIconList: this.state.iconList });
      resolve();
    });
  };

  onChangeText = (searchText) => {
    const _searchText = searchText.toUpperCase();
    let new_list = [];
    this.state.iconList.forEach((icon) => {
      if (icon.name.toUpperCase().includes(_searchText)) new_list.push(icon);
    });
    this.setState({ filteredIconList: new_list, searchTextValue: searchText });
  };

  cancelTextSearch = () => {
    this.setState({
      filteredIconList: this.state.iconList,
      searchTextValue: "",
    });
  };

  FlatListItemSeparator = () => {
    return (
      <View style={{ height: 1, width: "100%", backgroundColor: "#607D8B" }} />
    );
  };

  render() {
    if (this.state.iconList == null) return null;
    return (
      <View style={GlobalStyles.container}>
        <View style={GlobalStyles.headerBar}>
          <View flex={1} style={GlobalStyles.headerBgLeft}>
            {/* <Search
              ref="search_box"
              onSearch={this.onSearch}
              placeholder={"Find icon"}
              onChangeText={this.onChangeText}
              afterCancel={this.afterCancel}
              defaultValue={""}
              shadowVisible={false}
            /> */}
            <View flex={4} style={GlobalStyles.roundedViewOutline}>
              <TextInput
                placeholder="Name search"
                value={this.state.searchTextValue}
                onChangeText={this.onChangeText}
                placeholdeTextColor="rgba(255,2555,255,0.7)"
                style={styles.input}
              ></TextInput>
            </View>

            {this.state.searchTextValue != "" ? (
              <View flex={1} marginLeft={10}>
                <TouchableOpacity onPress={() => this.cancelTextSearch()}>
                  <MaterialIcons name="cancel" size={30} color={COLORS.BLUE} />
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        </View>
        {this.props.activityIndicator == true ? (
          <ActivityIndicator size="large" color="#0000ff" />
        ) : (
          <View></View>
        )}
        <FlatList
          data={this.state.filteredIconList}
          keyExtractor={(item, index) => item.id}
          //ItemSeparatorComponent={this.FlatListItemSeparator}
          keyboardShouldPersistTaps="always"
          extraData={this.props.editMode}
          //ListHeaderComponent={this.renderHeader}
          //onDragEnd={({ data }) => this.props.onChecklistReOrder(data)}
          //renderItem={({ item }) =>drag this.renderItem(item)}
          renderItem={({ item, index, drag, isActive }) => (
            <View style={GlobalStyles.roundedView}>
              <View flex={1}>
                <TouchableOpacity onPress={() => this.selectedIcon(item)}>
                  <View flexDirection="row">
                    <View flex={1} flexDirection="row">
                      <View>
                        {typeof item.value != "string" ? (
                          <Image
                            style={styles.image}
                            source={item.value}
                          ></Image>
                        ) : (
                          <Image
                            style={GlobalStyles.icon}
                            source={{ uri: item.value }}
                          ></Image>
                        )}
                        {/* <Image style={styles.image} source={item.value}></Image> */}
                      </View>
                    </View>
                    <View flex={9} justifyContent="flex-start">
                      <Text
                        style={styles.item}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >{`${item.name}`}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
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
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(IconsDialog);
