import React from "react";
import {
  FlatList,
  Platform,
  Image,
  ImageBackground,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import * as MediaLibrary from "expo-media-library";
import { connect } from "react-redux";

import { COLORS } from "../Common/Common";
import { Ionicons } from "@expo/vector-icons";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { DateTime } from "luxon";
import ModalMenu from "../components/ModalMenu";
import {
  setUploadFolder,
  setImgDlgDev,
  setImgDlgSrc,
} from "../Store/Actions/Actions";

class ImagePickerMulti extends React.Component {
  constructor(props) {
    super(props);
    const multi = this.props.route?.params?.multi || false;
    let initialFileName = this.props.route?.params?.name;
    let initialurlText = this.props.route?.params?.Photo;
    let initialurlTextMedium = this.props.route?.params?.Photo_m;
    let mode = this.props.route?.params?.mode || "upload";
    let initialSource = "Flickr";
    let initialDeviceOrSearch = "Device";
    if (mode == "upload") {
      initialSource = "Saved";
      initialDeviceOrSearch = "Search";
    } else {
      initialDeviceOrSearch = this.props.ImageDialogDeviceOther;
      initialSource = this.props.ImageDialogOtherSource;
    }
    //console.log("mode, initialSource, initialDeviceOrSearch", mode, initialSource, initialDeviceOrSearch);
    this.state = {
      fileName: initialFileName,
      fileNameEntered: "",
      folderName: "",
      //fileSize: fileSize,
      url: null,
      fileList: [],
      visiblePrompt: false,
      searchText: "",
      Flickr: true,
      flickrFilelist: [],
      cloudFileList: [],
      cloudFileListAll: [],
      lastSearchArea: null,
      DeviceOrSearch: initialDeviceOrSearch,
      imageSource: initialSource,
      urlText: initialurlText,
      urlTextMedium: initialurlTextMedium,
      multi: multi,
      logging: "",
      mode: mode,
      ready: false,
      edit_mode: "Image Name", //Folder Name
      visiblePrompt: false,
      visibleModalMenu: false,
      ModalMenuList: [],
      ModalMenuHeading: null,
      ModalMenuImage: null,
      ModalMenuPlace: null,
      defaultName: "",
      newName: "",
      folderFilter: Platform.OS == "ios" ? "Recently Added" : "Live Photos",
      ImagePickerShow: false,
      numColumns: 2,
    };
  }

  componentDidMount() {
    const screen = Dimensions.get("window");
    this.setNumColumns(screen);
    const subscription = Dimensions.addEventListener(
      "change",
      ({ window, screen }) => {
        this.setNumColumns(screen);
      }
    );

    this.getUserImages();
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Device",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View
          flex={1}
          flexDirection="row"
          alignItems="center"
          justifyContent="space-between"
        >
          {this.AnySelected() ? (
            <View flex={1} marginRight={15}>
              <TouchableOpacity
                onPress={() => {
                  this.check_uncheck_all(this);
                }}
              >
                <View justifyContent={"center"} alignItems={"center"}>
                  <Ionicons
                    name="square-outline"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                </View>
              </TouchableOpacity>
            </View>
          ) : null}
          {!this.AnySelected() ? (
            <View flex={1} marginRight={15}>
              <TouchableOpacity
                onPress={() => {
                  this.check_uncheck_all(this);
                }}
              >
                <View justifyContent={"center"} alignItems={"center"}>
                  <Ionicons
                    name="checkbox-outline"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                </View>
              </TouchableOpacity>
            </View>
          ) : null}
          {this.AnySelected() ? (
            <View flex={1} marginRight={15}>
              <TouchableOpacity
                onPress={() => {
                  this.returnSelectedFiles(this);
                }}
              >
                <View style={{ marginRight: 10 }}>
                  <Ionicons
                    name="checkmark"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                </View>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      ),
    });
  }

  setNumColumns = (screen) => {
    //console.log("Screen size", screen.height, screen.width);
    let cols = Math.floor(screen.width / 160);
    this.setState({ numColumns: cols });
    //this.setState({ numColumns: screen.height > screen.width ? 2 : 3 });
    //settimeout(() => this.setState({ forceRender: this.state.forceRender++, numColumns: cols }))
  };

  getUserImages = async () => {
    let ListSize = this.props.route?.params?.ListSize || 1000;
    let albums = await MediaLibrary.getAlbumsAsync({
      includeSmartAlbums: true,
      mediaType: "photo",
      // mediaSubType: "livePhoto",
    });
    //console.log("albums", albums);
    let album = await MediaLibrary.getAlbumAsync(this.state.folderFilter);
    let _recentCameraRoll = await MediaLibrary.getAssetsAsync({
      sortBy: [["creationTime", false]],
      mediaType: ["photo"],
      first: ListSize,
      album: album,
    });
    let recentCameraRoll = [];
    if (typeof _recentCameraRoll.assets[0].mediaSubtypes === "undefined")
      recentCameraRoll = _recentCameraRoll.assets;
    else {
      for (let i = 0; i < _recentCameraRoll.assets.length; i++) {
        //if (_recentCameraRoll.assets[i].mediaSubtypes.includes("livePhoto"))
        recentCameraRoll.push(_recentCameraRoll.assets[i]);
      }
    }
    //console.log("recentCameraRoll", recentCameraRoll);
    this.processImagesResults(recentCameraRoll);
  };

  processImagesResults = (res) => {
    this.setState({ cloudFileList: [] });
    let fileListAll = [];
    console.log(res);
    res.forEach((image) => {
      fileListAll.push({
        name: image.filename,
        folder: "",
        id: image.id,
        //albumId: image.albumId,
        uri: image.uri,
        url: "",
        url_m: "",
        date: image.creationTime,
        exif_data: {},
        type: 0,
        selected: false,
      });
    });
    this.setState({ cloudFileListAll: fileListAll });
    // let fileListFiltered = fileListAll.filter((file) => file.folder == this.state.folderFilter);
    // if (fileListFiltered.length === 0) {
    //   let folders = this.getFolderNames(fileListAll);
    //   if (folders.length !== 0) {
    //     fileListFiltered = fileListAll.filter((file) => file.folder == folders[0]);
    //     //this.setState({ folderFilter: folders[0] });
    //   }
    // }

    this.setState({
      cloudFileList: fileListAll,
      ready: true,
      activityIndicator: false,
    });
  };

  getFolderNames = (files) => {
    let folders = [];
    files.forEach((file) => {
      folders.push(file.folder);
    });
    const uniqueFolders = Array.from(new Set(folders)).sort();
    return uniqueFolders;
  };

  getSelectedFilesList = () => {
    let filesSelected = [];
    this.state.cloudFileList.forEach((x) => {
      if (x.selected === true) filesSelected.push(x);
    });
    return filesSelected;
  };

  NumSelected = () => {
    let num_selected = 0;
    this.state.cloudFileList.forEach((x) => {
      if (x.selected === true) num_selected++;
    });
    return num_selected;
  };

  AnySelected = () => {
    let any_selected = false;
    this.state.cloudFileList.forEach((x) => {
      if (x.selected === true) any_selected = true;
    });
    return any_selected;
  };

  check_uncheck_all = () => {
    const any = this.AnySelected();
    this.state.cloudFileList.forEach((x) => {
      x.selected = !any;
    }); 
  };

  imageSelection = (item) => {
    const index = this.state.cloudFileList.findIndex((x) => x.id === item.id);
    if (index === -1) return;
    let new_item = JSON.parse(JSON.stringify(item));
    new_item.selected = !new_item.selected;
    this.state.cloudFileList[index] = new_item;
    // let newList = [];
    // let any_selected = false;
    // this.state.cloudFileList.forEach((x) => {
    //   newList.push(x);
    //   if (x.selected === true) any_selected = true;
    // }); 
    // this.setState({ cloudFileList: newList });
  };

  getImageStyle = (item) => {
    let image_style = {
      width: 120,
      height: 120,
      resizeMode: "cover",
    };
    if (item.selected)
      image_style = {
        width: 120,
        height: 120,
        resizeMode: "cover",
        borderRadius: 10,
        borderWidth: 2,
        borderColor: COLORS.GREEN,
      };
    return image_style;
  };

  returnSelectedFiles = async (_this) => {
    const callback = _this.props.route?.params?.callback;
    const filesSelected = _this.getSelectedFilesList();
    if (callback !== null) {
      callback(filesSelected);
    }
    _this.props.navigation.goBack();
  };

  _render = 0;
  render() {
    //console.log("Render");
    const mode = this.props.route?.params?.mode || "select";
    let displayFileList = [];
    // if (mode == "upload" || this.state.imageSource != "Flickr") displayFileList = this.state.cloudFileList;
    // else displayFileList = this.state.flickrFileList;
    if (mode === "upload" || this.state.imageSource != "Flickr") {
      displayFileList = this.state.cloudFileList;
      //displayFileList = this.addFolderNames(displayFileList);
      //console.log(displayFileList);
    } else displayFileList = this.state.flickrFileList;

    if (this.state.imageSource == "Guide")
      displayFileList = this.props.Guide.places.getImageList();
    //console.log("displayFileList", displayFileList);
    if (typeof displayFileList == "undefined") displayFileList = [];
    if (this.state.imageSource === "URL") displayFileList = [];
    if (this.state.DeviceOrSearch === "Device") displayFileList = [];
    let method = this.selectFile;
    if (mode == "upload") method = this.onEditMetadata;
    //console.log("this.state.imageSource", this.state.imageSource);r
    // console.log(
    //   "mode, this.state.imageSource, this.state.DeviceOrSearch",
    //   mode,
    //   this.state.imageSource,
    //   this.state.DeviceOrSearch
    // );
    //console.log("displayFileList", displayFileList);
    //console.log("this.state.imageSource", this.state.imageSource);
    //console.log("this.state.DeviceOrSearch", this.state.DeviceOrSearch);

    // if (this.state.ready != true)
    //   return (
    //     <View
    //       style={[GlobalStyles.container, { marginLeft: 10, marginRight: 10 }]}
    //     >
    //       <View style={styles.activity}>
    //         <ActivityIndicator size="large" color="#0000ff" />
    //       </View>
    //       <Text style={styles.textSmall} marginBottom={30}>
    //         Preparing images...
    //       </Text>
    //     </View>
    //   );
    // else 
      if (this.state.cloudFileListAll.length == 0 && mode == "upload")
      return (
        <View
          style={[
            GlobalStyles.container,
            { marginLeft: 10, marginRight: 10, marginTop: 30 },
          ]}
        >
          <ModalMenu
            isVisible={this.state.visibleModalMenu}
            nav={this.state.nav}
            toggleMenu={this.toggleModalMenu}
            ModalMenuPlace={this.state.ModalMenuPlace}
            menuList={this.state.ModalMenuList}
            heading={this.state.ModalMenuHeading}
            menu_image={this.state.ModalMenuImage}
          ></ModalMenu>
          {this.state.ActivityIndicator == true ? (
            <View style={styles.activity}>
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          ) : null}
          <Text style={styles.textSmall} marginBottom={30}>
            No images found.
          </Text>
        </View>
      );
    else if (displayFileList.length === 0 && mode === "upload")
      return (
        <View
          style={[
            GlobalStyles.container,
            { marginLeft: 10, marginRight: 10, marginTop: 30 },
          ]}
        >
          <ModalMenu
            isVisible={this.state.visibleModalMenu}
            nav={this.state.nav}
            toggleMenu={this.toggleModalMenu}
            ModalMenuPlace={this.state.ModalMenuPlace}
            menuList={this.state.ModalMenuList}
            heading={this.state.ModalMenuHeading}
            menu_image={this.state.ModalMenuImage}
          ></ModalMenu>
          {this.state.activityIndicator == true ? (
            <View style={styles.activity}>
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          ) : null}
          <View flexDirection="row" marginBottom={5}>
            <View flex={1}>
              <Text style={GlobalStyles.text_label_blue}>Folder:</Text>
            </View>
            <View flex={3}>
              <Text
                style={GlobalStyles.text_info_black}
              >{`${this.state.folderFilter} (${displayFileList.length})`}</Text>
            </View>
          </View>
          <Text style={styles.textSmall} marginBottom={30}>
            No images in current folder, select another folder.
          </Text>
          <TouchableOpacity
            onPress={() => {
              this.SelectFolderView(this);
              //this.createMainMenu(this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons name="menu" size={30} style={GlobalStyles.iconStyle} />
            </View>
          </TouchableOpacity>
        </View>
      );

    return (
      <View
        style={[
          GlobalStyles.container,
          {
            marginLeft: 10,
            marginRight: 10,
            keyboardDismissMode: "on-drag",
            keyboardShouldPersistTaps: "always",
          },
        ]}
        keyboardShouldPersistTaps="always"
      >
        {this.state.activityIndicator == true ? (
          <View style={styles.activity}>
            <ActivityIndicator size="large" color="#0000ff" />
          </View>
        ) : null}

        <View flexDirection="row" marginBottom={5}>
          <View flex={1}>
            <Text style={GlobalStyles.text_label_blue}>Folder:</Text>
          </View>
          <View flex={3}>
            <Text
              style={GlobalStyles.text_info_black}
            >{`${this.state.folderFilter} (${displayFileList.length})`}</Text>
            {/* <A_Button method={this.selectFolderAdd} text="Folder"></A_Button> */}
          </View>
        </View>

        <FlatList
          keyboardShouldPersistTaps="always"
          key={this.state.numColumns.toString()}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          numColumns={this.state.numColumns}
          data={displayFileList}
          keyExtractor={(item, index) => item.id}
          //extraData={this.props.editMode}
          renderItem={({ item, index, drag, isActive }) => (
            <View key={index.toString()}>
              <View>
                <TouchableOpacity onPress={() => this.imageSelection(item)}>
                  <ImageBackground
                    style={this.getImageStyle(item)}
                    source={{ uri: item.uri }}
                  >
                    {item.selected ? (
                      <Image
                        source={require("../assets/images/Check_icon.png")}
                      />
                    ) : null}
                  </ImageBackground>
                  {/* <Text>{item.name}</Text> */}
                  <View flex={1} flexDirection="row">
                    <View flex={5} justifyContent="flex-start">
                      <Text
                        style={{
                          flex: 1,
                          fontSize: this.props.font_size,
                          color: COLORS.BLUE,
                        }}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {DateTime.fromMillis(item.date).toFormat("FF")}
                      </Text>
                    </View>
                    {/* <View flex={1} justifyContent="flex-end">
            {this.props.mode == "upload" ? <FontAwesome name="edit" size={20} color={COLORS.BLUE} /> : null}
          </View> */}
                  </View>
                  {/* <ImageWithText
                    key={index.toString()}
                    text_size={20}
                    height={110}
                    image_src={item.uri} //{item.url}
                    text={item.name}
                    method={method}
                    item={item}
                    mode={mode}
                  ></ImageWithText> */}
                </TouchableOpacity>
                {/* ) : null} */}
              </View>
            </View>
          )}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    paddingTop: 20,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
  },
  inputViews: {
    alignItems: "stretch",
    marginBottom: 20,
    height: 20,
  },
  inputLabel: {
    fontSize: 18,
    width: 120,
    margin: 10,
  },
  input: {
    textAlignVertical: "top",
    //minWidth: 350,
    margin: 5,
    //marginBottom: 20,
    //height: 20,
    //minWidth: 200,
    fontSize: 16,
    backgroundColor: "rgba(255,255,255,0.4)",
    //padding: 10,
  },
  info: {
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 16,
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
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: "#3498db",
  },
  item: {
    fontWeight: "bold",
    fontSize: 16,
    //height: 25,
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
    //margin: 5,
    width: 120,
    height: 120,
    resizeMode: "cover",
    //marginRight: 5,
  },
  image_t: {
    marginTop: 2,
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
});
function mapStateToProps(state) {
  return {
    MapToDisplay: state.theGuideReducer.MapToDisplay,
    MapRegion: state.theGuideReducer.MapRegion,
    activityIndicator: state.theGuideReducer.activityIndicator,
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
    Flickr: state.theGuideReducer.Flickr,
    guide_id: state.theGuideReducer.guide_id,
    Authorization: state.theGuideReducer.Authorization,
    UploadFolder: state.theGuideReducer.UploadFolder,
    ImageDialogDeviceOther: state.theGuideReducer.ImageDialogDeviceOther,
    ImageDialogOtherSource: state.theGuideReducer.ImageDialogOtherSource,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onSetUploadFolder: (folder) => dispatch(setUploadFolder(folder)),
    onSetImgDlgDev: (value) => dispatch(setImgDlgDev(value)),
    onSetImgDlgSrc: (value) => dispatch(setImgDlgSrc(value)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(ImagePickerMulti);
