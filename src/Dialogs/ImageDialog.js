import React from "react";
import {
  FlatList,
  Platform,
  Image,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import * as MediaLibrary from "expo-media-library";
import { connect } from "react-redux";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import ExifParser from "exif-parser";

import {
  getStorage,
  ref,
  listAll,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

import Common, { COLORS, AUTHORIZATION_LEVEL } from "../Common/Common";
import {
  Ionicons,
  FontAwesome,
  Feather,
  MaterialIcons,
} from "@expo/vector-icons";
import Prompt from "react-native-prompt-crossplatform";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import ImageWithText from "../components/ImageWithText";
import A_Button from "../components/A_Button";
import A_ButtonWithIcon from "../components/A_ButtonWithIcon";
import { Camera } from "expo-camera";
import DataBase from "../dataBase/liquidGuides";
import { DateTime } from "luxon";
import ModalMenu from "../components/ModalMenu";
import Place from "../Models/Place";
import {
  setUploadFolder,
  setImgDlgDev,
  setImgDlgSrc,
} from "../Store/Actions/Actions";
import FolderImage from "../assets/images/folder-icon.jpg";
import FolderBackImage from "../assets/images/folder-back-icon.jpg";
import GoogleSearch from "../Models/GoogleSearch";
import WikiMedia from "../Models/Wikimedia";
import { SafeAreaView } from "react-native-safe-area-context";

class ImageDialog extends React.Component {
  static navigationOptions = ({ navigation, route }) => {
    // if (_mode == "upload")
    return;
    // else
    //   return {
    //     title: "",
    //     headerTintColor: "#2F6FE5",
    //     headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
    //     headerRight: () => (
    //       <View flex={1} flexDirection="row" alignItems="center" justifyContent="space-between">
    //         {any_selected ? (
    //           <View flex={1}>
    //             <TouchableOpacity
    //               onPress={() => {
    //                 _returnSelectedFiles(_this);
    //               }}
    //             >
    //               <View style={{ marginRight: 10 }}>
    //                 <Ionicons name="checkmark" size={30} style={GlobalStyles.iconStyle} />
    //               </View>
    //             </TouchableOpacity>
    //           </View>
    //         ) : null}

    //         {any_selected ? (
    //           <View flex={1} marginLeft={15}>
    //             <TouchableOpacity
    //               onPress={() => {
    //                 check_uncheck_all(_this);
    //               }}
    //             >
    //               <View justifyContent={"center"} alignItems={"center"}>
    //                 <Ionicons name="square-outline" size={30} style={GlobalStyles.iconStyle} />
    //               </View>
    //             </TouchableOpacity>
    //           </View>
    //         ) : null}
    //         {!any_selected ? (
    //           <View flex={1} marginLeft={15}>
    //             <TouchableOpacity
    //               onPress={() => {
    //                 check_uncheck_all(_this);
    //               }}
    //             >
    //               <View justifyContent={"center"} alignItems={"center"}>
    //                 <Ionicons name="checkbox-outline" size={30} style={GlobalStyles.iconStyle} />
    //               </View>
    //             </TouchableOpacity>
    //           </View>
    //         ) : null}
    //         {/* {any_selected ? (
    //           <View flex={1} marginLeft={15}>
    //             <TouchableOpacity
    //               onPress={() => {
    //                 _createImageMenu(_this);
    //               }}
    //             >
    //               <View>
    //                 <Ionicons name="menu" size={30} style={GlobalStyles.iconStyle} />
    //               </View>
    //             </TouchableOpacity>
    //           </View>
    //         ) : null} */}
    //         <View flex={1} marginLeft={15} marginRight={15}>
    //           <TouchableOpacity
    //             onPress={() => {
    //               _SelectFolderView(_this);
    //               //_createMainMenu(_this);
    //             }}
    //           >
    //             <View justifyContent={"center"} alignItems={"center"}>
    //               <FontAwesome name="folder-open-o" size={30} style={GlobalStyles.iconStyle} />
    //               {/* <Ionicons name="menu" size={30} style={GlobalStyles.iconStyle} /> */}
    //             </View>
    //           </TouchableOpacity>
    //         </View>
    //       </View>
    //     ),
    //   };
  };

  constructor(props) {
    super(props);

    let ImageSources = [
      // { label: "Camera", value: "Camera", icon: () => <Icon name="list" size={18} color="#900" /> },
      {
        label: "Device Folder",
        value: "Device Folder",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      // {
      //   label: "Flickr",
      //   value: "Flickr",
      //   icon: () => <Icon name="list" size={18} color="#900" />,
      // },
      {
        label: "Cloud",
        value: "Saved",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "URL",
        value: "URL",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      {
        label: "Guide",
        value: "Guide",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
      // {
      //   label: "Wikimedia",
      //   value: "Wikimedia",
      //   icon: () => <Icon name="list" size={18} color="#900" />,
      // },
      {
        label: "Google",
        value: "Google",
        icon: () => <Icon name="list" size={18} color="#900" />,
      },
    ];
    //ImageSources = ImageSources.sort((a, b) => (a.label.toUpperCase() > b.label.toUpperCase() ? 1 : -1));

    const multi = this.props.route.params.multi || false;
    let initialFileName = this.props.route.params.name || "";
    let initialurlText = this.props.route.params.Photo || "";
    let initialurlTextMedium = this.props.route.params.Photo_m || "";
    let mode = this.props.route.params.mode || "upload";
    let Exif = this.props.route.params.Exif || false;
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
      googleFileList: [],
      wikimediaFileList: [],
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
      folderFilter:
        typeof this.props.UploadFolder === "undefined"
          ? ""
          : this.props.UploadFolder,
      ImagePickerShow: false,
      numColumns: 2,
      ImageSourceSelected: [
        {
          label: "Cloud",
          value: "Cloud",
          icon: () => <Icon name="list" size={18} color="#900" />,
        },
      ],
      ImageSources: ImageSources,
      ShowOnlyWithGPS: false,
      ScreenStatus: "",
      ListSize: 1000,
      folderList: [],
      any_selected: false,
      any_displayed: false,
      only_one_selected: false,
      //ImagesWithExif: [],
    };
    this.handleChangefileName = this.handleChangefileName.bind(this);
    this.deleteFileMedium = this.deleteFileMedium.bind(this);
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
    //this.getFileList(this.getFilesCallback);

    //DataBase.getUserImages(this.props.user_info.uid, this.getFileMetadataCallback);
    let mode = this.props.route.params.mode || "upload";
    if (
      mode === "upload" ||
      this.props.ImageDialogOtherSource === "Saved" ||
      mode === "select"
    )
      this.getUserImages();
    else if (this.props.ImageDialogOtherSource === "Flickr") {
      this.setState({ cloudFileList: this.state.flickrFilelist, ready: true });
    } else if (this.props.ImageDialogOtherSource === "Google") {
      this.setState({ cloudFileList: this.state.googleFileList, ready: true });
    } else if (this.props.ImageDialogOtherSource === "Wikimedia") {
      this.setState({
        cloudFileList: this.state.wikimediaFileList,
        ready: true,
      });
    } else if (this.props.ImageDialogOtherSource === "Guide") {
      const displayFileList = this.props.Guide.places.getImageList();
      this.setState({ cloudFileList: displayFileList, ready: true });
    }
    //setTimeout(this.timeoutFunc, 5000);
    const { navigation, route } = this.props;
    const _mode = route.params.mode || "upload";
    const multi = route.params.multi || false;
    console.log("Params :", this.props.route, multi, mode);
  }
  headerRightOptions = () => {
    const { navigation, route } = this.props;
    const _mode = route.params.mode || "upload";
    const multi = route.params.multi || false;

    return (
      <View style={{ flexDirection: "row", width: "100%",paddingTop:20 }}>
        <View style={{ width: "20%" }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={24} color={COLORS.BLUE} />
          </TouchableOpacity>
        </View>
        <View style={{ width: "80%" }}>
          <View
            style={{
              flexDirection: "row",
              gap: 6,
              alignSelf: "center",
              justifyContent: "space-evenly",
              width: "100%",
            }}
          >
            {this.state.any_selected &&
            _mode == "select" &&
            this.state.DeviceOrSearch !== "Device" ? (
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
            ) : null}
            {(this.state.any_selected && _mode == "upload") ||
            (this.state.only_one_selected && _mode == "select") ? (
              <TouchableOpacity
                onPress={() => {
                  this.createImageMenu(this);
                }}
              >
                <View>
                  <Ionicons
                    name="menu"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                </View>
              </TouchableOpacity>
            ) : null}
            {/* {_mode == "upload" ? (
            <View flex={1} marginRight={15}>
              <TouchableOpacity
                onPress={() => {
                  _onChooseCameraPress(_this);
                }}
              >
                <View>
                  <Ionicons name="camera" size={30} style={GlobalStyles.iconStyle} />
                </View>
              </TouchableOpacity>
            </View>
          ) : null} */}
            {_mode == "upload" && this.state.DeviceOrSearch !== "Device" ? (
              <TouchableOpacity
                onPress={() => {
                  this.onChooseImagePress(this);
                }}
              >
                <View>
                  <Ionicons
                    name="cloud-upload-outline"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                </View>
              </TouchableOpacity>
            ) : null}

            {_mode === "upload" ||
            (this.state.imageSource === "Saved" &&
              this.state.DeviceOrSearch !== "Device") ? (
              <TouchableOpacity
                onPress={() => {
                  this.SelectFolderView(this);
                  //_createMainMenu(_this);
                }}
              >
                <View justifyContent={"center"} alignItems={"center"}>
                  <FontAwesome
                    name="folder-open-o"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                  {/* <Ionicons name="menu" size={30} style={GlobalStyles.iconStyle} /> */}
                </View>
              </TouchableOpacity>
            ) : null}
            {multi &&
            this.state.any_displayed &&
            this.state.DeviceOrSearch !== "Device" ? (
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
            ) : null}
            {multi &&
            !this.state.any_selected &&
            this.state.any_selected &&
            this.state.DeviceOrSearch !== "Device" ? (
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
            ) : null}
            {this.state.DeviceOrSearch !== "Device" &&
            this.state.ShowOnlyWithGPS ? (
              <TouchableOpacity
                onPress={() => {
                  this.setOnlyWithGPSFilter(this);
                }}
              >
                <View justifyContent={"center"} alignItems={"center"}>
                  <MaterialIcons
                    name="location-on"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                </View>
              </TouchableOpacity>
            ) : null}
            {this.state.DeviceOrSearch !== "Device" &&
            !this.state.ShowOnlyWithGPS ? (
              <TouchableOpacity
                onPress={() => {
                  this.setOnlyWithGPSFilter(this);
                }}
              >
                <View justifyContent={"center"} alignItems={"center"}>
                  <MaterialIcons
                    name="location-off"
                    size={30}
                    style={GlobalStyles.iconStyle}
                  />
                </View>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>
    );
  };
  setOnlyWithGPSFilter = (_this) => {
    const new_flag = !_this.state.ShowOnlyWithGPS;
    _this.setState({ ShowOnlyWithGPS: new_flag });
    _this.FilterByFolder(_this.state.cloudFileListAll, new_flag, _this);
  };

  setNumColumns = (screen) => {
    //console.log("Screen size", screen.height, screen.width);
    let cols = Math.floor(screen.width / 160);
    this.setState({ numColumns: cols });
    //this.setState({ numColumns: screen.height > screen.width ? 2 : 3 });
    //settimeout(() => this.setState({ forceRender: this.state.forceRender++, numColumns: cols }))
  };
  getUserImages = () => {
    this.setState({
      activityIndicator: true,
      filesSelected: [],
      ScreenStatus: "Get user Images",
      any_selected: this.AnySelected(),

      any_displayed: this.state.cloudFileList.length > 0,
      only_one_selected: this.OnlyOneSelected(),
    });
    DataBase.getUserImages(
      this.props.user_info.uid,
      this.getFileMetadataCallback
    );
  };

  getFileMetadataCallback = (res) => {
    //console.log("getFileMetadataCallback", res.pass);
    this.setState({ cloudFileList: [] });
    if (res.pass == false) {
      console.log("Error reading images");
      this.setState({ cloudFileList: [], activityIndicator: false });
      return;
    }
    let fileListAll = [];
    let folderList = [];
    res.res.forEach((image) => {
      const meta = {
        name: image.data.name,
        folder: image.data.folder,
        id: image.id,
        url: image.data.url,
        url_m: image.data.url_m,
        date: image.data.date,
        exif_data:
          typeof image.data.exif_data === "undefined"
            ? {}
            : image.data.exif_data,
        type: 0,
        selected: false,
        //user_id: image.data.user_id,
      };
      if (image.data.url === "") {
        meta.type = 1;
        folderList.push(meta);
      } else fileListAll.push(meta);
    });
    //console.log("folderList", folderList);

    ///////***TEst data */
    // folderList = [
    //   {
    //     name: "aTestFolder",
    //     folder: "aTestFolder",
    //     id: "",
    //     url: "",
    //     url_m: "",
    //     date: "",
    //     type: 1,
    //   },
    // ];
    const folders = this.getFolderNames(fileListAll, folderList);
    //console.log("folderFilter", folders, folderList, this.state.folderFilter);
    if (!folders.includes(this.state.folderFilter) || this.state.folderFilter === "") {
      if (folders.length > 0) {
        this.setState({ folderFilter: folders[0] });
        this.props.onSetUploadFolder(folders[0]);
      } else this.setState({ folderFilter: "" });
    }
    //console.log("getFileMetadataCallback", this.state.folderFilter);
    this.setState({ cloudFileListAll: fileListAll, folderList: folderList });
    //console.log("getFileMetadataCallback2", this.state.folderFilter);
    // this.FilterByFolder(fileListAll, this.state.ShowOnlyWithGPS, this);
    setTimeout(() => this.FilterByFolder(fileListAll, this.state.ShowOnlyWithGPS, this), 100);
  };xx

  FilterByFolder = (_fileListAll, loc_flag, _this) => {
    // let _folderFilter = "";
    // const folders = this.getFolderNames(fileListAll, folderList);
    // if(this.state.folderFilter === "") {
    //   if (folders.length > 0) {
    //     _folderFilter = folders[0];
    //   } else _folderFilter = this.state.folderFilter;
    // }

    console.log("FilterByFolder", this.state.folderFilter);
    let locFiltered = [];
    let fileListAll = _fileListAll;
    if (loc_flag) {
      for (let i = 0; i < _fileListAll.length; i++) {
        //if (typeof _fileListAll[i].exif_data !== "undefined" && typeof _fileListAll[i].exif_data.date !== "undefined" && _fileListAll[i].exif_data.latitude !== 0 && _fileListAll[i].exif_data.longitude !== 0 )
        if (
          typeof _fileListAll[i].exif_data !== "undefined" &&
          typeof _fileListAll[i].exif_data.latitude !== "undefined"
        ) {
          if (typeof _fileListAll[i].exif_data.date !== "undefined")
            if (typeof _fileListAll[i].exif_data.latitude !== "undefined") {
              locFiltered.push(_fileListAll[i]);
            }
        }
      }
      fileListAll = locFiltered;
    }
    //console.log("FilterByFolder", fileListAll.length);

    //let Exif = this.props.navigation.getParam("Exif", false);

    let fileListFiltered = fileListAll.filter(
      (file) => file.folder == _this.state.folderFilter
    );
    // if (fileListFiltered.length === 0) {
    //   let folders = _this.getFolderNames(fileListAll);
    //   if (folders.length !== 0) {
    //     fileListFiltered = fileListAll.filter((file) => file.folder == folders[0]);
    //     _this.setState({ folderFilter: folders[0] });
    //   }
    // }
    //console.log(fileListFiltered);
    _this.setState({
      cloudFileList: fileListFiltered,
      ready: true,
      ScreenStatus: "",

      any_displayed: fileListFiltered.length > 0,
    });

    setTimeout(() => _this.setState({ activityIndicator: false }), 1000);
  };

  timeoutFunc = () => {
    this.setState({ ready: true });
  };

  handleChangefileName = (newText) => {
    if (newText != "") {
      var re = /^[a-zA-Z0-9 +(),-_]+$/;
      //console.log(re.test(newText));
      if (!re.test(newText)) return;
    }
    this.setState({ fileName: newText });
  };

  handleChangeURL = (newText) => {
    this.setState({ ...this.state, urlText: newText });
  };

  handleChangeURLMedium = (newText) => {
    this.setState({ ...this.state, urlTextMedium: newText });
  };

  isValid = (name) => {
    var rg1 = /^[^\\/:\*\?"<>\|]+$/; // forbidden characters \ / : * ? " < > |
    var rg2 = /^\./; // cannot start with dot (.)
    var rg3 = /^(nul|prn|con|lpt[0-9]|com[0-9])(\.|$)/i; // forbidden file names
    return rg1.test(name) && !rg2.test(name) && !rg3.test(name);
    // return function isValid(fname) {
    //   return rg1.test(fname) && !rg2.test(fname) && !rg3.test(fname);
    // };
  };

  fileExists = (name) => {
    let _fileList = this.state.fileList;
    const index = _fileList.findIndex((file) => file.name == name);
    return index > -1 ? true : false;
  };

  processImageFiles = (fileList) => {
    let _filelist = [];
    const path = this.folderPath();
    fileList.forEach((file) => {
      let meta_data = {
        date: DateTime.now().toISO({ zone: "utc" }),
        folder: "",
        name: file.name,
        url_m: file.url_m,
        url: file.url,
        user_id: this.props.user_info.uid,
        exif_data: typeof file.exif_data === "undefined" ? {} : file.exif_data,
        type: 0,
        selected: false,
      };
      _filelist.push(meta_data);
      DataBase.addImage(meta_data, this.addImageCallback);
      //console.log(file.name);
    });
  };

  addImageCallback = (res) => {
    //console.log(res);
  };

  getUserImagesCallback = (res) => {
    if (res.pass == false) return;
    // res.res.forEach((image) => {
    //   console.log(image);
    // });
  };

  getFileList = async () => {
    // Create a reference under which you want to list
    if (this.props.user_info.uid == "guest") {
      this.setState({ cloudFileList: [] });
      return;
    }
    let file_path = Common.getFBPath(
      this.props.guide_id,
      this.props.user_info,
      `fb_images`
    );
    if (file_path == null) Alert.alert("Make sure that you are logged in");

    //console.log(file_path);
    //var listRef = storageRef.child(file_path);
    let _fileList = [];
    let _fileList_m = [];

    //var storageRef = firebase.storage().ref(file_path);
    var storage = getStorage();
    var storageRef = ref(storage, file_path);
    listAll(storageRef).then((res) => {
      // for folders
      res.prefixes.forEach((folder) => {
        //console.log(folder);
      });
      // for files like images
      res.items.forEach((item) => {
        //console.log(item.name);
        if (!item.name.includes("_m"))
          _fileList.push({
            name: item.name,
            url: null,
            url_m: null,
          });
      });

      //_fileList.sort((a, b) => a.name.toUpperCase() > b.name.toUpperCase());
      _fileList.forEach((file) => {
        const urls = this.getThumbnailUrl(_fileList, file.name, true);
        file.url = urls.url;
        file.url_m = urls.url_m;
        // let ref = firebase.storage().ref(`${this.folderPath()}${file_name}`);
        // let url = await ref.getDownloadURL();
        // let ref_m = firebase.storage().ref(`${this.folderPath()}${file_name}_m`);
        // let url_m = await ref_m.getDownloadURL();
        // file.url = url;
        // file.url_m = url_m;
      });

      //this.setState({ cloudFileList: _fileList });
      // this.setState({
      //   ready: true,
      // });

      //setTimeout(this.timeoutFunc, 1000);

      //console.log(_fileList);

      //setTimeout(() => this.processImageFiles(_fileList), 10000);
    });

    // function displayImage(imageRef) {
    //   imageRef.getDownloadURL().then(function(url) {
    //     // TODO: Display the image on the UI
    //   }).catch(function(error) {
    //     // Handle any errors
    //   });
    // }
  };

  getFilesCallback = (fileList) => {
    //console.log("fileList", fileList);
    let _fileList = [];
    fileList.forEach((file) => {
      _fileList.push({
        name: file,
        url: null,
      });
    });
    _fileList.forEach((file) => {
      this.getThumbnailUrl(_fileList, _fileList[0].name);
    });
    _fileList.sort((a, b) => a.name.toUpperCase() > b.name.toUpperCase());
    //this.setState({ fileList: fileList });
    this.setState({ cloudFileList: fileList });
    //console.log("_fileList", fileList);
  };

  onChooseCameraPressInstance = () => {
    this.onChooseCameraPress(this);
  };

  onChooseCameraPress = async (_this) => {
    if (_this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert("In GUEST mode", "Must be logged in.");
      return;
    }
    // if (await Camera.isAvailableAsync()) {
    //   Alert.alert("Device has no camera");
    //   return;
    // }

    // if (Platform.OS == "ios") {
    const { camera_status } = await Camera.requestCameraPermissionsAsync();
    //console.log("camera_status", camera_status);
    if (camera_status !== "granted" && typeof camera_status != "undefined") {
      alert(
        "Sorry, we need camera permission to make this work. Check permissions for this app from settings."
      );
      return;
    }
    // if (!_this.isValid(_this.state.fileName) || _this.state.fileName == "") {
    //   Alert.alert("A valid file name is required");
    //   return;
    // }
    // if (_this.fileExists(_this.state.fileName)) {
    //   Alert.alert("File name already exists");
    //   return;
    // }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync(
      false
    );
    //console.log("requestMediaLibraryPermissionsAsync", status);
    _this.setState({ logging: status });
    if (status !== "granted") {
      alert(
        "Sorry, we need media library permission to make this work. Check permissions for this app from settings."
      );
      return;
    }

    // let result = await ImagePicker.launchCameraAsync();

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
      exif: true,
    });
    if (!result.canceled) {
      result.name = "Camera";
      _this.setState({ activityIndicator: true });
      _this.processImage(result, _this, true, 1, 1);
    }

    // const { uri } = await Camera.takePictureAsync();
    // const asset = await MediaLibrary.createAssetAsync(uri);
    // if (asset != null) _this.processImage(asset);

    const mode = _this.props.route.params.mode || "select";
    if (mode == "upload") return;
  };

  base64ToArrayBuffer = (base64) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  };

  onChooseImagePressInstance = async () => {
    if (Platform.OS == "ios") {
      this.onChooseImagePressExpo(this);
      return;
    } else this.onChooseImagePressExpoAndroidFix(this);
    return;

    const res = await DocumentPicker.getDocumentAsync({
      type: "image/*",
      copyToCacheDirectory: true,
      multiple: true,
    });

    if (res.canceled) return;

    const pickedFile = res.assets[0];
    const fileUri = pickedFile.uri;
    console.log(pickedFile);
    if (!pickedFile) return;

    // setPhotoUri(fileUri);
    // setFile({
    //     uri: pickedFile.uri,
    //     type: pickedFile.mimeType,
    //     name: pickedFile.name,
    //     size: pickedFile.size,
    // });
    // setPhotoSrc(fileUri);

    try {
      const fileInfo = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const arrayBuffer = this.base64ToArrayBuffer(fileInfo);
      const parser = ExifParser.create(arrayBuffer);
      const result = parser.parse();

      console.log("Result:", result);

      const exif = result.tags;
      if (!exif) {
        console.error("No EXIF data found");
        return;
      }
    } catch (err) {
      console.error("EXIF parsing failed", err);
    }
  };

  onChooseImagePressExpoAndroidFix = async (_this) => {
    if (_this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert("In GUEST mode", "Must be logged in.");
      return;
    }
    let result = await DocumentPicker.getDocumentAsync({
      type: "image/*",
      copyToCacheDirectory: true,
      multiple: true,
    });
    if (result.canceled) return;

    _this.setState({ activityIndicator: true });
    for (let r = 0; r < result.assets.length; r++) {
      try {
        const fileInfo = await FileSystem.readAsStringAsync(
          result.assets[r].uri,
          {
            encoding: FileSystem.EncodingType.Base64,
          }
        );

        const arrayBuffer = this.base64ToArrayBuffer(fileInfo);
        const parser = ExifParser.create(arrayBuffer);
        const ex_result = parser.parse();

        console.log("Result:", ex_result);

        const exif_result = ex_result.tags;
        if (!exif_result) {
          console.error("No EXIF data found");
          continue;
        }

        console.log("exif_result:", exif_result);
        result.assets[r]["exif"] = exif_result;
      } catch (err) {
        console.error("EXIF parsing failed", err);
      }
    }

    //console.log("result", result);
    //_this.processImage(result, _this);
    //_this.ImagePickerMultiCallbackExpo(result);
    let images = [];
    try {
      let _result = result.assets;
      if (typeof _result === "undefined") _result = [result];
      for (let f = 0; f < _result.length; f++) {
        if (!_result[f].mimeType.includes("image")) continue;
        //console.log("result", _result[f]);
        let date = DateTime.now().toISO();
        let exif_data = {};
        if (typeof _result[f].exif !== "undefined") {
          if (typeof _result[f].exif.DateTimeOriginal !== "undefined") {
            date = DateTime.fromSeconds(
              _result[f].exif.DateTimeOriginal
            ).toISO();
          }
          if (typeof _result[f].exif.GPSLatitude !== "undefined")
            exif_data = {
              latitude: _result[f].exif.GPSLatitude,
              longitude: _result[f].exif.GPSLongitude,
              date: date,
            };
        }
        images.push({
          name: DateTime.fromISO(date).toFormat("FF"), //_result[f].assetId,
          folder: "",
          id: "",
          //albumId: image.albumId,
          uri: _result[f].uri,
          url: "",
          url_m: "",
          date: date,
          exif_data: exif_data,
          type: 0,
          selected: false,
        });
      }
    } catch (e) {
      console.log("Error in onChooseImagePressExpo");
    }
    _this.ImagePickerMultiCallbackExpo(images);

    // const mode = _this.props.navigation.getParam("mode", "select");
    // if (mode == "upload") return;
  };
  onChooseImagePressExpoAndroidFixxxx = async (_this) => {
    if (_this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert("In GUEST mode", "Must be logged in.");
      return;
    }
    let res = await DocumentPicker.getDocumentAsync({
      type: "image/*",
      copyToCacheDirectory: true,
      multiple: true,
    });

    if (!res.canceled) return;
    for (let f = 0; f < res.length; f++) {
      const pickedFile = res.assets[0];
      const fileUri = pickedFile.uri;
      console.log(pickedFile);
      _this.setState({ activityIndicator: true });
      //_this.processImage(result, _this);
      //_this.ImagePickerMultiCallbackExpo(result);
      let images = [];
      try {
        const fileInfo = await FileSystem.readAsStringAsync(fileUri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const arrayBuffer = this.base64ToArrayBuffer(fileInfo);
        const parser = ExifParser.create(arrayBuffer);
        const _result = parser.parse();

        console.log("Result:", _result);

        const exif = _result.tags;
        //if (_result[f].type !== "image") continue;
        //let date = DateTime.now().toISO();
        let exif_data = {};
        if (typeof _result[f].exif !== "undefined") {
          if (typeof _result[f].DateTimeOriginal !== "undefined") {
            var utcSeconds = _result[f].DateTimeOriginal;
            var date = new Date(0);
            date.setUTCSeconds(utcSeconds);
          }
          if (typeof _result[f].GPSLatitude !== "undefined")
            exif_data = {
              latitude: _result[f].GPSLatitude,
              longitude: _result[f].GPSLongitude,
              date: date,
            };
        }
        images.push({
          name: DateTime.fromISO(date).toFormat("FF"), //_result[f].assetId,
          folder: "",
          id: "", //_result[f].assetId,
          //albumId: image.albumId,
          uri: fileUri,
          url: "",
          url_m: "",
          date: date,
          exif_data: exif_data,
          type: 0,
          selected: false,
        });
      } catch (e) {
        console.log("Error in onChooseImagePressExpo");
      }
      _this.ImagePickerMultiCallbackExpo(images);
    }

    // const mode = _this.props.navigation.getParam("mode", "select");
    // if (mode == "upload") return;
  };

  selectListSizesCallBack = (ListSizes) => {
    let ListSize = 1000;
    if (ListSizes.length !== 0) {
      ListSize = parseInt(ListSizes[0].label);
    }
    this.setState({ ListSize: ListSize });
    this.onChooseImagePress(this);
  };

  onChooseImagePressExpo = async (_this) => {
    if (_this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert("In GUEST mode", "Must be logged in.");
      return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      //mediaTypes: ImagePicker.MediaTypeOptions.Images,
      //allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
      exif: true,
      allowsMultipleSelection: true,
      legacy: true,
    });

    if (!result.canceled) {
      console.log("result", result);
      _this.setState({ activityIndicator: true });
      //_this.processImage(result, _this);
      //_this.ImagePickerMultiCallbackExpo(result);
      let images = [];
      try {
        let _result = result.assets;
        console.log("result.assets", result.assets);
        if (typeof _result === "undefined") _result = [result];
        for (let f = 0; f < _result.length; f++) {
          if (_result[f].type !== "image") continue;
          let date = DateTime.now().toISO();
          let exif_data = {};
          if (typeof _result[f].exif !== "undefined") {
            if (typeof _result[f].exif.DateTimeOriginal !== "undefined") {
              let date_array = _result[f].exif.DateTimeOriginal.replace(
                " ",
                ":"
              ).split(":");
              date = DateTime.fromObject({
                year: parseInt(date_array[0]),
                month: parseInt(date_array[1]),
                day: parseInt(date_array[2]),
                hour: parseInt(date_array[3]),
                minute: parseInt(date_array[4]),
                second: parseInt(date_array[5]),
              }).toISO();
            }
            if (typeof _result[f].exif.GPSLatitude !== "undefined")
              exif_data = {
                latitude: _result[f].exif.GPSLatitude,
                longitude: _result[f].exif.GPSLongitude,
                date: date,
              };
          }
          images.push({
            name: DateTime.fromISO(date).toFormat("FF"), //_result[f].assetId,
            folder: "",
            id: _result[f].assetId,
            //albumId: image.albumId,
            uri: _result[f].uri,
            url: "",
            url_m: "",
            date: date,
            exif_data: exif_data,
            type: 0,
            selected: false,
          });
        }
      } catch (e) {
        console.log("Error in onChooseImagePressExpo");
      }
      _this.ImagePickerMultiCallbackExpo(images);
    }

    // const mode = _this.props.navigation.getParam("mode", "select");
    // if (mode == "upload") return;
  };

  onChooseImagePress = async (_this) => {
    if (_this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
      Alert.alert("In GUEST mode", "Must be logged in.");
      return;
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    _this.setState({ logging: status });
    if (status !== "granted") {
      alert(
        "Sorry, we need media library permission to make this work. Check your permissions for this app from settings."
      );
      return;
    }
    _this.props.navigation.navigate("ImagePickerMulti", {
      callback: this.ImagePickerMultiCallback,
      ListSize: this.state.ListSize,
    });
  };

  _image_file_name = "";
  _image_file_name_m = "";

  ImagePickerMultiCallbackExpo = async (images) => {
    console.log("images", images);
    this.setState({ activityIndicator: true, ScreenStatus: "" });
    for (let i = 0; i < images.length; i++) {
      try {
        // let date = DateTime.now().toISO({ zone: "utc" });
        // if (typeof images[i].exif !== "undefined") {
        //   if (typeof _result[f].exif.DateTimeOriginal !== "undefined") {
        //     date = _result[f].exif.DateTimeOriginal;
        //   }
        // }
        // images[i].exif_data = {
        //   latitude: images[i].exif.GPSLatitude,
        //   longitude: images[i].exif.GPSLongitude,
        //   date: date,
        // };
        // images[i].name = images[i].exif.DateTimeOriginal;
      } catch {
        console.log("Error in ImagePickerMultiCallbackExpo");
      }
      //console.log("images[i]", images[i]);
      let res = await this.processImage(
        images[i],
        this,
        i === images.length - 1,
        i + 1,
        images.length
      );
    }
  };

  ImagePickerMultiCallback = async (images) => {
    console.log("ImagePickerMultiCallback1");
    this.setState({ activityIndicator: true, ScreenStatus: "" });
    for (let i = 0; i < images.length; i++) {
      const assetInfo = await MediaLibrary.getAssetInfoAsync(images[i].id, {});
      //console.log("ImagePickerMultiCallback2");
      //console.log("assetInfo", assetInfo);
      try {
        const date = DateTime.fromMillis(assetInfo.creationTime).toISO();
        // if (Platform.OS == "ios") {
        //   images[i].exif_data = {
        //     latitude: assetInfo.exif["{GPS}"].Latitude,
        //     longitude: assetInfo.exif["{GPS}"].Longitude,
        //     date: date,
        //   };
        // } else {
        //   images[i].exif_data = {
        //     latitude: assetInfo.location.latitude,
        //     longitude: assetInfo.location.longitude,
        //     date: date,
        //   };
        // }
        images[i].exif_data = {
          latitude: assetInfo.location.latitude,
          longitude: assetInfo.location.longitude,
          date: date,
        };
        images[i].name = assetInfo.filename;
      } catch {
        console.log("Error in ImagePickerMultiCallback", assetInfo);
      }
      //console.log("ImagePickerMultiCallback3");
      //console.log("assetInfo", assetInfo);
      //console.log("images[i]", images[i]);
      let res = await this.processImage(
        images[i],
        this,
        i === images.length - 1,
        i + 1,
        images.length
      );
    }
  };

  processImage = async (result, _this, refresh, file_num, file_total) => {
    let folder_path = _this.folderPath();
    if (folder_path == null) {
      _this.setState({ activityIndicator: false });
      Alert.alert("Make sure that you are logged in");
      return;
    }
    if (!result.canceled) {
      _this.setState({ activityIndicator: true });
      // let exif_data = {};
      // This is when we get data from ImagePicker.launchImageLibraryAsync
      // let exif_output = result.exif;
      // if (typeof exif_output !== "undefined" && exif_output !== null) {
      //   exif_data.latitude = exif_output.GPSLatitude;
      //   exif_data.longitude = exif_output.GPSLongitude;
      //   exif_data.date = this.encodeDateTime(exif_output.DateTimeOriginal);
      // }

      // Otherwise we have added it to the image result so
      let exif_data = result.exif_data;
      if (typeof exif_data === "undefined" || exif_data === null)
        exif_data = {};
      let new_width = 800;
      //if (result_m.height > result_m.width) new_width = (800 * result_m.width) / result_m.height;
      let result_m = await ImageManipulator.manipulateAsync(
        result.uri,
        [{ resize: { width: new_width } }],
        {
          compress: 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
          //base64: true,
        }
      );

      new_width = 150;
      //if (result_t.height > result_t.width) new_width = (150 * result_t.width) / result_t.height;
      let result_t = await ImageManipulator.manipulateAsync(
        result.uri,
        [{ resize: { width: new_width } }],
        {
          compress: 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
          //base64: true,
        }
      );

      //console.log("result_m", result_m.height, result_m.width, result_m.base64.length);
      console.log("result_t", result_t);

      //_this.uploadImage(result_t.uri, folder_path, _this.state.fileName, "")
      const name_t = DateTime.now().toISO({ zone: "utc" }).toString();
      _this._image_file_name = name_t;
      var storage = getStorage();
      var ref_t = ref(storage, `${folder_path}${name_t}`);
      //var ref_t = firebase.storage().ref().child(`${folder_path}${name_t}`);
      //console.log(folder_path, name_t);
      _this
        .uploadImage(result_t.uri, folder_path, name_t, "")
        .then(() => {
          //Alert.alert("Success");
          //_this.uploadImage(result_m.uri, folder_path, _this.state.fileName, "_m")
          const name_m =
            DateTime.now().toISO({ zone: "utc" }).toString() + "_m";
          _this._image_file_name_m = name_m;
          var ref_m = ref(storage, `${folder_path}${name_m}`);
          //var ref_m = firebase.storage().ref().child(`${folder_path}${name_m}`);
          _this
            .uploadImage(result_m.uri, folder_path, name_m, "")
            .then(() => {
              _this.addMetaData(
                {
                  date: DateTime.now().toISO({ zone: "utc" }),
                  folder: _this.state.folderFilter,
                  name: result.name,
                  url_m: null,
                  url: null,
                  user_id: _this.props.user_info.uid,
                  exif_data: typeof exif_data === "undefined" ? {} : exif_data,
                  // height_m:
                  // width_m:
                  // size_m:
                },
                ref_t,
                ref_m,
                refresh
              );

              const mode = this.props.route.params.mode || "select";
              this.setState({
                ScreenStatus: `Uploaded: ${file_num} of ${file_total}`,
              });
              //console.log("mode", mode);
              if (mode != "upload")
                setTimeout(function () {
                  _this.AutoSelectDeviceImages();
                }, 100);
            })
            .catch((error) => {
              Alert.alert(error.message);
              console.log("processImage Error 1:", error.message);
              _this.setState({ activityIndicator: false });
            });
        })
        .catch((error) => {
          console.log("processImage Error 2:", error.message);
          //Alert.alert(error.message);
          _this.setState({ activityIndicator: false });
        });
    }
  };

  encodeDateTime = (d) => {
    const dd = d.replace(/:/g, ",").replace(" ", ",") + ",000";
    const ddp = dd.split(",");
    //console.log("dd", dd);
    var t = new Date(ddp[0], ddp[1], ddp[2], ddp[3], ddp[4], ddp[5], ddp[6]);

    const lux_time = DateTime.fromJSDate(t).toISO();

    return lux_time;
  };

  addMetaData = async (meta, ref, ref_m, refresh) => {
    //console.log(meta);
    const url = await getDownloadURL(ref);
    const url_m = await getDownloadURL(ref_m);
    meta.url = url;
    meta.url_m = url_m;
    setTimeout(() => {
      this.writeMetaToDB(meta, refresh);
    }, 100);
  };

  writeMetaToDB = (meta, refresh) => {
    //console.log(meta);
    DataBase.addImage(meta, this.addImageCallback);
    const mode = this.props.route.params.mode || "select";
    if (mode != "upload") this.AutoSelectDeviceImages();
    else {
      //this.setState({ activityIndicator: false });
      if (refresh) this.getUserImages();
      //DataBase.getUserImages(this.props.user_info.uid, this.getFileMetadataCallback); //this.getFileList(this.getFilesCallback);
    }
  };

  AutoSelectDeviceImages = async () => {
    this.setState({ activityIndicator: true });
    //console.log("Before getImageUrl");
    //const url = this.getImageUrl(folder_path, this.state.fileName, "", null);
    var storage = getStorage();
    var _ref = ref(storage, `${this.folderPath()}${this._image_file_name}`);
    //let ref = firebase.storage().ref(`${this.folderPath()}${this._image_file_name}`);
    const url = await getDownloadURL(_ref);

    //console.log("url", url);
    //const url_m = this.getImageUrl(folder_path, this.state.fileName, "_m", null);

    _ref = ref(storage, `${this.folderPath()}${this._image_file_name_m}`);
    //ref = firebase.storage().ref(`${this.folderPath()}${this._image_file_name_m}`);
    const url_m = await getDownloadURL(_ref);

    const selectedItem = { name: this.state.fileName, url: url, url_m: url_m };
    //console.log(selectedItem);
    const updateImage = this.props.route.params.updateImage || null;
    if (updateImage != null) updateImage([selectedItem]);
    this.props.navigation.goBack();
    this.setState({ activityIndicator: false });
  };

  imageSaveCallback = (url) => {
    this.setState({ url: url });
    //console.log("imageSaveCallback", url);
  };

  uploadImage = async (uri, file_path, file_name, file_size) => {
    //console.log(file_path, file_name, file_size);
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      var storage = getStorage();
      var _ref = ref(storage, `${file_path}${file_name}${file_size}`);
      //var ref = firebase.storage().ref().child(`${file_path}${file_name}${file_size}`);
      //const _blob = await uploadBytes(_ref, blob);

      await uploadBytes(_ref, blob);
      // .then((snapshot) => {
      //   console.log("Uploaded a blob!");
      //   return snapshot;
      // });
    } catch (error) {
      console.log("uploadImage error:", error.message);
    }
  };

  getImageUrl = async (folder_path, file_name, file_size, callback) => {
    //console.log("getImageUrl", folder_path, file_name, file_size);
    var storage = getStorage();
    var storageRef = ref(storage, `${folder_path}${file_name}${file_size}`);
    //const ref = firebase.storage().ref(`${folder_path}${file_name}${file_size}`);
    const url = await getDownloadURL(storageRef);
    //console.log("getImageUrl", url);
    if (callback != null) callback(url);
    else return url;
  };

  getThumbnailUrl = async (files, file_name, also_m) => {
    //console.log("getThumbnailUrl", `${file_name}`);
    let url = null;
    let url_m = null;
    var storage = getStorage();
    var storageRef = ref(storage, `${this.folderPath()}${file_name}`);
    //const ref = firebase.storage().ref(`${this.folderPath()}${file_name}`);
    url = await getDownloadURL(storageRef);
    const file = files.find((x) => x.name == file_name);
    if (file != null) file.url = url;
    if (also_m) {
      var ref_m = ref(storage, `${this.folderPath()}${file_name}_m`);
      //const ref_m = firebase.storage().ref(`${this.folderPath()}${file_name}_m`);
      url_m = await getDownloadURL(ref_m);
      //const file_m = files.find((x) => x.name == file_name);
      if (file != null) file.url_m = url_m;
    }
    this.setState({ cloudFileList: files });
    return { url: url, url_m: url_m };
  };

  folderPath = () => {
    let folder_path = Common.getFBPath(
      this.props.guide_id,
      this.props.user_info,
      "fb_images"
    );
    if (folder_path == null) {
      //Alert.alert("Make sure that you are logged in");
      return null;
    }
    return folder_path;
  };

  imageFilePath = (file_name, size) => {
    let file_path = this.folderPath();
    if (file_path == null) {
      //Alert.alert("Make sure that you are logged in");
      return null;
    }
    file_path = `${file_path}${file_name}${size}`;
    return file_path;
  };

  // displayImageList = () => {
  //   return this.state.fileList.map((file_name) => {
  //     return (
  //       <View style={{ margin: 10 }}>
  //         <Image
  //           key={file_name}
  //           style={styles.image_t}
  //           source={{
  //             uri:
  //               "https://firebasestorage.googleapis.com/v0/b/liquidguides-2ce60.appspot.com/o/E2Fqqu9FWDgTdpOzdKQOKEdo6wA3%2Ffr9B6WP0Z9IXcrA3m2G9%2Ffb_images%2FBbbbb?alt=media&token=ff47155f-3b6d-4920-b356-07f4fffb115a",
  //           }}
  //         />
  //       </View>
  //     );
  //   });
  // };

  _selected_file = null;

  onDeleteFile = (event) => {
    Alert.alert(
      "Confirmation",
      this.NumSelected() === 1
        ? "Confirm Delete Image?"
        : "Confirm Delete Images?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "OK",
          onPress: () => this.deleteFiles(this.getSelectedFilesList()),
        },
      ],
      { cancelable: false }
    );
  };

  deleteFiles = async (filesToDelete) => {
    this.setState({ ScreenStatus: `Deleting: ${filesToDelete.length} images` });
    for (let i = 0; i < filesToDelete.length; i++) {
      const res = await this.deleteFile(
        filesToDelete[i],
        this.deleteFileMedium,
        this.deleteFileMediumCallback,
        i === filesToDelete.length - 1 ? this.cleanup : null,
        i + 1,
        filesToDelete.length
      );
      this.setState({
        ScreenStatus: `Deleted: ${i + 1} of ${filesToDelete.length}`,
      });
    }
  };

  deleteFile = async (
    file,
    _deleteFileMedium,
    deleteFileMediumCallback,
    cleanup,
    file_num,
    file_total
  ) => {
    this.setState({ activityIndicator: true });
    //setTimeout(this.timeoutFunc, 25000);
    //console.log("deleteFile", event);
    //var ref = ref(storage, `${this.folderPath()}${file_name}`);
    //const storageRef = firebase.storage().ref();
    var storage = getStorage();
    var desertRef = ref(storage, file.url);
    deleteObject(desertRef)
      .then(function () {
        _deleteFileMedium(file, deleteFileMediumCallback, cleanup);
      })
      .catch(function (error) {
        console.log("Error deleting thumbnail image", error.message);
        _deleteFileMedium(file, deleteFileMediumCallback, cleanup);
        //Alert.alert("Error", error.message, [{ Title: "OK", Method: null }]);
      });
  };

  deleteFileMedium = async (file, deleteFileMediumCallback, cleanup) => {
    this.setState({ activityIndicator: true });
    // const storageRef = firebase.storage().ref();
    // var desertRef = await firebase.storage().refFromURL(file.url_m);
    var storage = getStorage();
    var desertRef = ref(storage, file.url_m);
    deleteObject(desertRef)
      .then(function () {
        deleteFileMediumCallback(file, cleanup);
      })
      .catch(function (error) {
        console.log("Error deleting medium image", error.message);
        deleteFileMediumCallback(file, cleanup);
        //Alert.alert("Error", error.message, [{ Title: "OK", Method: null }]);
      });
  };

  // delete image metadata
  deleteFileMediumCallback = async (file, cleanup) => {
    await DataBase.deleteImage(file.id, cleanup);
  };

  cleanup = () => {
    //console.log("***cleanup***");
    this.setState({ ScreenStatus: "" });
    setTimeout(() => this.getUserImages(), 500);
  };

  changeName = () => {
    //console.log("***changeName***");
    this.setState({ visiblePrompt: false });
    if (this.state.edit_mode == "Flickr Search") {
      this.searchFlickrImages(this.state.newName);
      return;
    }
    if (this.state.edit_mode == "Add Folder") {
      this.AddNewFolder();
      return;
    }
    if (this.state.imageSource == "Google") {
      this.setState({ activityIndicator: true });
      GoogleSearch.searchImages(this.state.newName, this.processGoogleImages);
      return;
    }
    if (this.state.imageSource == "Wikimedia") {
      this.setState({ activityIndicator: true });
      WikiMedia.searchImages(this.state.newName, this.processWikimediaImages);
      return;
    }
    setTimeout(() => this.doChangeName(), 200);
  };

  doChangeName = async () => {
    //console.log("***doChangeName1***");
    this.setState({ activityIndicator: true });
    let selected_files = this.getSelectedFilesList();
    //console.log("***doChangeName2***");
    //this.setState({ ScreenStatus: `Renaming: ${selected_files.length} images` });

    //if (selected_files.length > 1) {
    try {
      selected_files = selected_files.sort((a, b) => {
        const at = DateTime.fromISO(a.exif_data.date);
        const bt = DateTime.fromISO(b.exif_data.date);
        return bt - at;
        //return at > bt ? -1 : at < bt ? 0 : 1;
      });
    } catch (e) {
      //console.log("Error:", e);
    }
    //}
    //console.log("***doChangeName3***");
    for (let i = 0; i < selected_files.length; i++) {
      //console.log("***doChangeName4***");
      let new_name = this.state.newName;
      if (selected_files.length > 1 && this.state.edit_mode === "Image Name")
        new_name = `${new_name}${selected_files.length - i}`;
      await this.changeAttributes(
        this.state.edit_mode,
        new_name,
        selected_files[i],
        i === selected_files.length - 1
          ? this.updateFileCallbackCleanup
          : this.updateFileCallback,
        i + 1,
        selected_files.length
      );
      // const callback = i === selected_files.length - 1 ? this.updateFileCallbackCleanup : this.updateFileCallback;
      // const id = selected_files[i].id;
      // delete selected_files[i].id;
      // delete selected_files[i].selected;
      // if (this.state.edit_mode === "Image Name") {
      //   selected_files[i].name = new_name;
      // } else if (this.state.edit_mode === "Folder Name") {
      //   selected_files[i].folder = new_name;
      // }
      // var db = firebase.firestore();
      // await db
      //   .collection("images")
      //   .doc(id)
      //   .update(selected_files[i])
      //   .then(() => {
      //     if (callback !== null) callback({ pass: true, image_id: id, image_meta: selected_files[i] });
      //   })
      //   .catch(function (error) {
      //     console.log("Error updating user image in Firebase:", error.message);
      //     if (callback !== null) callback({ pass: false, res: error });
      //   });
      this.setState({
        ScreenStatus: `Renaming: ${i + 1} of ${selected_files.length}`,
      });
    }
  };

  changeAttributes = async (
    edit_mode,
    newName,
    meta,
    cleanup,
    file_num,
    total_files
  ) => {
    const id = meta.id;
    delete meta.id;
    delete meta.selected;
    if (edit_mode === "Image Name") {
      meta.name = newName;
    } else if (edit_mode === "Folder Name") {
      meta.folder = newName;
    }
    await DataBase.updateImage(id, meta, cleanup);
    //this.setState({ ScreenStatus: `Renaming: ${file_num} of ${total_files}` });
  };

  nameChanged = (text) => {
    this.setState({ newName: text });
  };

  renameImage = () => {
    const selected_files = this.getSelectedFilesList();
    this.setState({
      edit_mode: "Image Name",
      visiblePrompt: true,
      defaultName: selected_files[0].name,
      newName: "",
    });
  };

  changeImageFolder = (_this) => {
    const selected_files = this.getSelectedFilesList();
    let default_name = "";
    if (selected_files.length > 0) default_name = selected_files[0].folder;
    _this.setState({
      edit_mode: "Folder Name",
      visiblePrompt: true,
      defaultName: default_name,
      newName: "",
    });
  };

  // moveImageToFolder = () => {
  //   this.selectFolderMove();
  // };

  handleShowImage = () => {
    const filesSelected = this.getSelectedFilesList();
    const selected_file = filesSelected[0];
    const html = Place.createImageHTML(selected_file.url_m, null, "medium");
    this.props.navigation.navigate("HTMLViewer", {
      html: html,
      title: "Image",
      last_html: "",
    });
  };

  _to_from = "";

  selectFolderAdd = () => {
    this._to_from = "add";
    this.selectFolder(_this);
  };

  selectFolderMove = (_this) => {
    _this._to_from = "move";
    _this.selectFolder(_this);
  };

  SelectFolderView = (_this) => {
    if (_this == null) _this = this;
    _this._to_from = "view";
    _this.selectFolder(_this);
  };

  SelectFolderRename = () => {
    this._to_from = "rename";
    this.setState({
      edit_mode: "Folder Rename",
      visiblePrompt: true,
      defaultName: this.state.folderFilter,
      newName: "",
    });
  };

  selectFolder = (_this) => {
    //console.log("this._to_from", this._to_from);
    const selected_files = this.getSelectedFilesList();
    let selected = "";
    let folder_name = "";
    if (selected_files.length > 0) folder_name = selected_files[0].folder;
    if (_this._to_from === "move") selected = folder_name;
    else if (_this._to_from === "view") selected = _this.state.folderFilter;
    let _folders = [];
    const folders_sorted = _this.getFolderNames(
      _this.state.cloudFileListAll,
      _this.state.folderList
    );
    let id = 1;
    folders_sorted.forEach((folder) =>
      _folders.push({
        label: folder,
        name: folder,
        value: folder,
        id: (id++).toString(),
      })
    );
    _this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: _folders,
      selectedItems: selected,
      callBack: _this.selectFolderCallBack,
      mode: "uni",
      title: "Folders",
      selectText: "Select folder",
    });
  };

  selectFolderCallBack = async (folders) => {
    //console.log("selectFolderCallBack", folders);
    if (folders.length < 1) return;

    if (this._to_from === "move") {
      let selected_files = this.getSelectedFilesList();
      //console.log("move selected_files", selected_files);

      if (selected_files.length === 0) selected_files.push(this._selected_file);
      // this.state.filesSelected.forEach((file) => {
      for (let ix = 0; ix < selected_files.length; ix++) {
        const file = selected_files[ix];
        //console.log("move3");
        if (folders[0].label === file.folder) continue;
        //console.log("move4");
        file.folder = folders[0].label;

        //let meta = file;
        const id = file.id;
        delete file.id;
        delete file.selected;

        file.folder = folders[0].label;
        //console.log("move5", file);
        await DataBase.updateImage(
          id,
          file,
          ix === selected_files.length - 1
            ? this.updateFileCallbackCleanup
            : this.updateFileCallback
        );
        this.setState({
          ScreenStatus: `Moved: ${ix + 1} of ${selected_files.length}`,
        });
      }
    } else if (this._to_from === "view") {
      this.setState({ folderFilter: folders[0].label });
      this.props.onSetUploadFolder(folders[0].label);
      this.getUserImages();
      //DataBase.getUserImages(this.props.user_info.uid, this.getFileMetadataCallback);
    } else {
      //
      //this.setState({ folderName: folders[0].label, folderFilter: folders[0].label });
    }
  };

  updateFileCallback = (res) => {
    if (res.pass == false)
      console.log("Error modifying image", res.error.message);
    //console.log("updateFileCallback");
  };

  updateFileCallbackCleanup = (res) => {
    if (res.pass == false)
      console.log("Error modifying image", res.error.message);
    //console.log("updateFileCallbackCleanup");
    this.getUserImages();
  };

  onEditMetadata = (item) => {
    const multi = this.props.route.params.multi || false;
    if (item === null) return;
    if (item.type !== 0) {
      this.setState({ folderFilter: item.folder });
      this.props.onSetUploadFolder(item.folder);
      this.getUserImages();
      return;
    }
    this._selected_file = item;
    if (multi) {
      this.imageSelection(item);
      return;
    }
    this.createImageMenu(this);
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
    let sel = 0;
    this.state.cloudFileList.forEach((x) => {
      if (x.selected === true) sel++;
    });
    return sel > 0;
  };

  OnlyOneSelected = () => {
    let any_selected = false;
    let sel = 0;
    this.state.cloudFileList.forEach((x) => {
      if (x.selected === true) sel++;
    });
    return sel === 1;
  };

  check_uncheck_all = () => {
    const any = this.AnySelected();
    this.state.cloudFileList.forEach((x) => {
      x.selected = !any;
    });
    this.setState({ any_selected: this.AnySelected() });
  };

  imageSelection = (item) => {
    //console.log("imageSelection", item);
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
    this.setState({
      any_selected: this.AnySelected(),
      only_one_selected: this.OnlyOneSelected(),
    });

    // this.setState({ cloudFileList: newList });
  };

  createImageMenu = (_this) => {
    const num_selected = this.NumSelected();
    const mode = this.props.route.params.mode || "select";
    let menuList = [
      // {
      //   label: num_selected > 1 ? "Select Images" : "Select Image",
      //   method: () => _this.returnSelectedFiles(this),
      //   icon: null,
      //   visible: num_selected > 0 && mode === "select",
      // },
      {
        label: num_selected === 1 ? "Delete Image" : "Delete Images",
        method: _this.onDeleteFile,
        icon: null,
        visible: num_selected > 0 && mode === "upload",
      },
      {
        label: "Rename Image",
        method: _this.renameImage,
        icon: null,
        visible: num_selected === 1 && mode === "upload",
      },
      {
        label: "Rename Images Sequentially",
        method: _this.renameImage,
        icon: null,
        visible: num_selected > 1 && mode === "upload",
      },
      {
        label: "Rename Folder",
        method: () => _this.changeImageFolder(_this),
        icon: null,
        visible: mode === "upload",
      },
      {
        label: "Move to Folder",
        method: () => _this.selectFolderMove(_this),
        icon: null,
        visible: mode === "upload",
      },
      {
        label: "Display Image",
        method: _this.handleShowImage,
        icon: null,
        visible: num_selected === 1,
      },
      {
        label: "Image Info",
        method: _this.handleShowImageInfo,
        icon: null,
        visible: num_selected === 1,
      },
    ];
    _this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Image Menu",
      ModalMenuImage: null,
      ModalMenuPlace: null,
    });
  };

  returnSelectedFiles = (_this) => {
    const updateImage = _this.props.route.params.updateImage || null;
    const filesSelected = _this.getSelectedFilesList();
    if (updateImage !== null) updateImage(filesSelected);
    _this.props.navigation.goBack();
  };

  createMainMenu = (_this) => {
    //console.log("createMainMenu");
    let menuList = [
      {
        label: "Select Folder",
        method: () => SelectFolderView(_this),
        icon: null,
        visible: true,
      },
      // {
      //   label: "Rename Folder",
      //   method: _this.SelectFolderRename,
      //   icon: null,
      //   visible: true,
      // },
    ];
    _this.setState({
      visibleModalMenu: true,
      ModalMenuList: menuList,
      ModalMenuHeading: "Main Menu",
      ModalMenuImage: null,
      ModalMenuPlace: null,
    });
  };

  toggleModalMenu = () => {
    this.setState({ visibleModalMenu: false });
  };

  handleShowImageInfo = async () => {
    const filesSelected = this.getSelectedFilesList();
    const selected_file = filesSelected[0];
    const [width_m, height_m] = await this.getImageSize(selected_file.url_m);
    const [width_t, height_t] = await this.getImageSize(selected_file.url);
    //console.log("selected_file.exif_data", selected_file.exif_data);
    let exif_string = "";
    if (
      typeof selected_file.exif_data !== "undefined" &&
      typeof selected_file.exif_data.latitude !== "undefined"
    ) {
      if (typeof selected_file.exif_data.date !== "undefined")
        exif_string = `Name: ${selected_file.name}`;
      //exif_string += `, Created: ${this.displayDateTime(selected_file.exif_data.date)}`;
      exif_string += `, Created: ${DateTime.fromISO(
        selected_file.exif_data.date
      ).toFormat("FF")}`;
      if (typeof selected_file.exif_data.latitude !== "undefined") {
        // if (typeof selected_file.exif_data.latitude === "string") {
        exif_string += `, Location: ${selected_file.exif_data.latitude},${selected_file.exif_data.longitude}\n`;
        // }
      }
      exif_string += `, Size Image: width: ${width_m}, height: ${height_m}`;
      exif_string += `, Size Thumbnail: width: ${width_t}, height: ${height_t}`;
    }
    if (exif_string === "") exif_string = "No exif data";

    //if (exif === "{}") exif = "No exif data";
    //console.log("exif_string: ", exif_string);
    Alert.alert("Image info", exif_string);
  };

  // getImageSize = async (uri) => {
  //   const size = await Image.getSize(uri);
  //   return size;
  // };
  getImageSize = async (uri) =>
    new Promise((resolve) => {
      Image.getSize(uri, (width, height) => {
        resolve([width, height]);
      });
    });

  displayDateTime = (d) => {
    //2022:08:08 16:43:05
    //new Date(2021, 2, 3, 10, 30, 50, 800);
    // const dd = d.replace(/:/g, ",").replace(" ", ",") + ",000";
    // const ddp = dd.split(",");
    // console.log("dd", dd);
    // var t = new Date(ddp[0], ddp[1], ddp[2], ddp[3], ddp[4], ddp[5], ddp[6]);
    // //var t = DateTime.fromISO(d);
    // // var datestring =
    // //   t.getDate() + "-" + (t.getMonth() + 1) + "-" + t.getFullYear() + " " + t.getHours() + ":" + t.getMinutes();

    // var datestring = t.toString();
    const formatted = `${Common.formatDate(d)} ${Common.formatTime(d)}`;
    return formatted;
  };

  deleteMetadataCallback = () => {
    this.getUserImages();
    //DataBase.getUserImages(this.props.user_info.uid, this.getFileMetadataCallback);
  };

  _selectedItem = "";
  selectFile = (item) => {
    //console.log("selectFile");
    this._selectedItem = item;
    const updateImage = this.props.route.params.updateImage || null;
    const mode = this.props.route.params.mode || "select";
    const multi = this.props.route.params.multi || false;
    //console.log("selectFile", mode, multi);
    if (this._selectedItem.type !== 0 && this.state.imageSource == "Save") {
      this.setState({ folderFilter: this._selectedItem.folder });
      this.props.onSetUploadFolder(this._selectedItem.folder);
      this.getUserImages();
      return;
    }
    if (mode == "upload") return;
    //console.log("selectFile", item);
    const size = this.props.route.params.size || "small";
    if (multi) {
      this.imageSelection(item);
      return;
    }
    if (this.state.imageSource === "Guide") {
      if (updateImage != null) updateImage([this._selectedItem]);
      this.props.navigation.goBack();
      return;
    }

    if (this.state.imageSource == "Flickr") {
      if (updateImage != null) updateImage([this._selectedItem]);
      this.props.navigation.goBack();
      return;
    }
    if (size == "medium") {
      if (updateImage != null) updateImage([this._selectedItem]);
      this.props.navigation.goBack();
      return;
    }
    //Size == small
    if (updateImage != null) updateImage(this._selectedItem);
    this.props.navigation.goBack();
  };

  getImageURLCallback = (url) => {
    const updateImage = this.route.params.updateImage || null;
    this._selectedItem.url_m = url;
    //console.log("this._selectedItem FM medium: ", this._selectedItem);
    if (updateImage != null) updateImage([this._selectedItem]);
    this.props.navigation.goBack();
  };

  selectURL = () => {
    if (this.state.multi == true) {
      if (this.state.urlText == "" || this.state.urlTextMedium == "") {
        Alert.alert("Must supply 2 URLs");
        return;
      }
    }
    let url = this.state.urlText;
    let url_m = this.state.urlTextMedium;
    ////work around because we only ask for one url
    url = url_m;
    /////////
    if (url.includes("https://drive.google.com")) {
      const url_parts = url.split("/");
      url = `https://docs.google.com/uc?export=download&id=${url_parts[5]}`;
    }
    if (url_m.includes("https://drive.google.com")) {
      const url_parts = url_m.split("/");
      url_m = `https://docs.google.com/uc?export=download&id=${url_parts[5]}`;
    }
    const updateImage = this.props.route.params.updateImage || null;
    const image_info = { url: url, url_m: url_m };
    if (updateImage != null) updateImage([image_info]);
    this.props.navigation.goBack();
  };

  searchFlickr = () => {
    //console.log("searchFlickr");
    let editMode = "Flickr Search";
    if (this.state.imageSource === "Google") editMode = "Google Search";
    if (this.state.imageSource === "Wikimedia") editMode = "Wikimedia";
    this.setState({
      edit_mode: editMode,
      visiblePrompt: true,
      defaultName: this.state.fileName,
      newName: this.state.fileName,
    });
  };

  searchFlickrImages = (fileName) => {
    //const fileName = this.state.fileName;
    //this.setState({ fileName: fileNameEntered });
    // if (!this.isValid(fileName) || fileName == "") {
    //   Alert.alert("A valid search string is required");
    //   return;
    // }
    // if (fileName.length < 3) {
    //   Alert.alert("Search text must be at least 3 characters");
    //   return;
    // }
    this.setState({ fileName: fileName });
    this.props.navigation.navigate("MapDialog", {
      updateCoordinate: this.updateMapRegion,
      initialCoordinate: this.state.lastSearchArea,
      type: "map_region",
      initialPoints: null,
    });
  };

  searchGoogleImages = (name) => {
    //console.log("searchFlickr");
    this.setState({
      edit_mode: "Google Search",
      visiblePrompt: true,
      defaultName: this.state.fileName,
      newName: this.state.fileName,
    });
  };

  processGoogleImages = (_fileList) => {
    _fileList.sort((a, b) => {
      if (a.name.toUpperCase() < b.name.toUpperCase()) return -1;
      return a.name.toUpperCase() > b.name.toUpperCase() ? 1 : 0;
    });
    //console.log("processGoogleImages", _fileList);
    this.setState({ googleFileList: _fileList, activityIndicator: false });
  };

  searchWikimediaImages = (name) => {
    //console.log("searchFlickr");
    this.setState({
      edit_mode: "Wikimedia",
      visiblePrompt: true,
      defaultName: this.state.fileName,
      newName: this.state.fileName,
    });
  };

  processWikimediaImages = (_fileList) => {
    _fileList.sort((a, b) => {
      if (a.name.toUpperCase() < b.name.toUpperCase()) return -1;
      return a.name.toUpperCase() > b.name.toUpperCase() ? 1 : 0;
    });
    this.setState({ wikimediaFileList: _fileList, activityIndicator: false });
  };

  getFolderNames = (files, folderList) => {
    if (folderList === null) folderList = this.state.folderList;
    let folders = [];
    files.forEach((file) => {
      if (this.state.ShowOnlyWithGPS) {
        if (
          typeof file.exif_data !== "undefined" &&
          typeof file.exif_data.date !== "undefined"
        )
          folders.push(file.folder);
      } else folders.push(file.folder);
    });
    //console.log("this.state.ShowOnlyWithGPS", this.state.ShowOnlyWithGPS);
    if (!this.state.ShowOnlyWithGPS) {
      folderList.forEach((folder) => {
        folders.push(folder.folder);
        //console.log("folder.folder", folder.folder);
      });
    }

    //console.log("folders", folders);
    const uniqueFolders = Array.from(new Set(folders)).sort();
    return uniqueFolders;
  };

  addFolderNames = (files) => {
    let folders = this.getFolderNames(
      this.state.cloudFileListAll,
      _this.state.folderList
    );
    let folderFiles = [];
    folders.forEach((folder) => {
      if (this.state.folderFilter !== folder)
        folderFiles.push({
          name: folder,
          folder: folder,
          id: "",
          url: "",
          url_m: "",
          date: "",
          type: 1,
        });
    });
    files = folderFiles.concat(files);
    return files;
  };

  updateMapRegion = (MapBoundaries) => {
    //console.log(MapBoundaries);
    this.setState({ lastSearchArea: MapBoundaries });
    this.searchStringSubmitted(MapBoundaries);
  };

  searchTextChanged = (text) => {
    this.setState({ searchText: text });
  };

  searchStringSubmitted = (MapBoundaries) => {
    //console.log(
    //   "searchFlickrPhotos",
    //   `${MapBoundaries.southWest.longitude.toString()},${MapBoundaries.southWest.latitude.toString()},${MapBoundaries.northEast.longitude.toString()},${MapBoundaries.northEast.latitude.toString()}`
    // );
    this.setState({ activityIndicator: true });
    let places = this.props.Flickr.searchPhotos(
      `${MapBoundaries.southWest.longitude.toString()},${MapBoundaries.southWest.latitude.toString()},${MapBoundaries.northEast.longitude.toString()},${MapBoundaries.northEast.latitude.toString()}`,
      //"2.27,48.80,2.42,48.9",
      this.state.fileName,
      "100",
      this.searchFlickrPhotosCallBack
    );
  };
  searchFlickrPhotosCallBack = (flickr_places) => {
    //console.log("searchFlickrPhotosCallBack", flickr_places);
    if (flickr_places == null) {
      this.setState({ activityIndicator: false });
      return;
    }
    let _fileList = [];
    //console.log("searchFlickrPhotosCallBack", flickr_places[0]);
    flickr_places.forEach((photo) => {
      if (typeof photo.title == "undefined") return;
      const url_t =
        "http://farm" +
        photo.farm +
        ".static.flickr.com/" +
        photo.server +
        "/" +
        photo.id +
        "_" +
        photo.secret +
        "_" +
        "t.jpg";
      const url_m =
        "http://farm" +
        photo.farm +
        ".static.flickr.com/" +
        photo.server +
        "/" +
        photo.id +
        "_" +
        photo.secret +
        "_" +
        "z.jpg";
      _fileList.push({
        name: photo.title,
        url: url_t,
        url_m: url_m,
        id: photo.id,
        folder: "",
        date: DateTime.now().toISO(),
        exif_data: {
          latitude: photo.latitude,
          longitude: photo.longitude,
          date: DateTime.now().toISO(),
        },
        type: 0,
        selected: false,
      });
    });
    _fileList.sort((a, b) => a.name.toUpperCase() > b.name.toUpperCase());
    //this.setState({ fileList: _fileList });
    this.setState({
      flickrFilelist: _fileList,
      cloudFileList: _fileList,
      activityIndicator: false,

      any_displayed: this.state.flickrFilelist.length > 0,
    });
  };

  setPhotoSource = (value) => {
    if (this.props.ImageDialogOtherSource === value) return;
    //console.log("setPhotoSource", value);
    if (value == "Saved") {
      if (this.props.Authorization == AUTHORIZATION_LEVEL.GUEST) {
        Alert.alert("In GUEST mode. Must be logged in.");
        return;
      }
      if (this.state.cloudFileListAll.length === 0) {
        this.setState({ cloudFileList: [] });
        this.getUserImages();
      } else {
        this.FilterByFolder(
          this.state.cloudFileListAll,
          this.state.ShowOnlyWithGPS,
          this
        );
      }
    } else if (value === "Guide") {
      const displayFileList = this.props.Guide.places.getImageList();
      this.setState({
        cloudFileList: displayFileList,
        any_displayed: displayFileList.length > 0,
      });
    } else if (value === "Flickr") {
      const displayFileList = this.state.flickrFilelist;
      this.setState({
        cloudFileList: this.state.flickrFilelist,
        any_displayed: displayFileList.length > 0,
      });
    } else if (value === "Google") {
      const displayFileList = this.state.googleFileList;
      this.setState({
        cloudFileList: this.state.googleFileList,
        any_displayed: displayFileList.length > 0,
      });
    } else if (value === "Wikimedia") {
      const displayFileList = this.state.wikimediaFileList;
      this.setState({
        cloudFileList: this.state.wikimediaFileList,
        any_selected: false,

        any_displayed: displayFileList.length > 0,
      });
    }
    this.setState({ imageSource: value });
    this.props.onSetImgDlgSrc(value);
  };

  DeviceOrSearch = (value) => {
    this.setState({ DeviceOrSearch: value });

    this.props.onSetImgDlgDev(value);
  };

  getImageURLString = (file) => {
    if (file.type === 1) {
      //console.log("file.type", file.type);
      return FolderImage;
    }
    //console.log("after file.type", file.type);
    if (file.type === -1) return FolderBackImage;
    const photo_m = file.url_m;
    const photo = file.url;
    let str = photo;
    if (str === "" || typeof str === "undefined" || str === null) str = photo_m;
    //console.log("str", str);
    let img = Common.getImageURL(
      str,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      false
    );
    //if (!img.startsWith("data")) console.log(img);
    return img;
  };

  selectImageSource = () => {
    //console.log("selectLinkType");
    this.props.navigation.navigate("MultiSelectDialog", {
      selectionList: this.state.ImageSources,
      selectedItems: this.state.ImageSourceSelected,
      callBack: this.selectImageSourceCallBack,
      edit_type: "Source",
      title: "Image Source",
      selectText: "Select Source",
      mode: "uni",
    });
  };

  selectImageSourceCallBack = (source) => {
    if (source.length > 0) {
      this.setState({ ImageSourceSelected: source });
      if (source[0].value === "Camera" || source[0].value === "Device Folder") {
        this.DeviceOrSearch("Device");
      } else {
        this.setPhotoSource(source[0].value);
        this.DeviceOrSearch("Search");
      }
    }
  };

  addFolder = () => {
    //Alert.alert("add folder");
    this.setState({
      edit_mode: "Add Folder",
      visiblePrompt: true,
      defaultName: "",
      newName: "",
    });
  };

  AddNewFolder = () => {
    const folders = this.getFolderNames(
      this.state.cloudFileListAll,
      this.state.folderList
    );
    if (folders.includes(this.state.newName)) {
      Alert.alert(
        `Folder: ${this.state.newName} already exists. Choose another name.`
      );
      return;
    }

    //Alert.alert(`add folder: ${this.state.newName}`);
    this.writeMetaToDB(
      {
        date: DateTime.now().toISO({ zone: "utc" }),
        folder: this.state.newName,
        name: this.state.newName,
        url_m: "",
        url: "",
        user_id: this.props.user_info.uid,
        exif_data: {},
      },
      true
    );
  };

  onDeleteFolder = (event) => {
    Alert.alert(
      "Confirmation",
      this.NumSelected() === 1
        ? "Confirm Delete Folder?"
        : "This will delete folder and all files in folder!",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "OK",
          onPress: () => this.deleteFolder(),
        },
      ],
      { cancelable: false }
    );
  };

  deleteFolder = async () => {
    //Alert.alert("delete folder");
    const FolderFilesList = this.getFolderFilesList();
    //console.log("FolderFilesList", FolderFilesList);
    if (FolderFilesList.length !== 0) await this.deleteFiles(FolderFilesList);
    const folders = this.getFolderMetaRecord();
    this.setState({ folderFilter: "" });
    this.props.onSetUploadFolder("");
    if (folders.length > 0)
      await DataBase.deleteImage(folders[0].id, this.folderDeleted);
    //console.log("folders", folders);
  };

  folderDeleted = () => {
    //console.log("***folderDeleted***");
    setTimeout(this.getUserImages, 2000);
  };

  getFolderFilesList = () => {
    let filesSelected = [];
    this.state.cloudFileList.forEach((x) => {
      if (x.folder === this.state.folderFilter && x.type === 0)
        filesSelected.push(x);
    });
    return filesSelected;
  };

  getFolderMetaRecord = () => {
    let filesSelected = [];
    this.state.cloudFileList.forEach((x) => {
      if (x.folder === this.state.folderFilter && x.type === 1)
        filesSelected.push(x);
    });
    this.state.folderList.forEach((x) => {
      if (x.folder === this.state.folderFilter && x.type === 1)
        filesSelected.push(x);
    });
    return filesSelected;
  };

  _render = 0;
  render() {
    //console.log("this.state.imageSource", this.state.imageSource);
    const Exif = this.props.route.params.Exif || false;
    const mode = this.props.route.params.mode || "select";
    let displayFileList = [];
    // if (mode == "upload" || this.state.imageSource != "Flickr") displayFileList = this.state.cloudFileList;
    // else displayFileList = this.state.flickrFileList;
    // if (mode === "upload" || this.state.imageSource != "Flickr") {
    //   displayFileList = this.state.cloudFileList;
    //   //displayFileList = this.addFolderNames(displayFileList);
    //   //console.log(displayFileList);
    // } else displayFileList = this.state.flickrFileList;
    displayFileList = this.state.cloudFileList;
    if (this.state.imageSource === "Google")
      displayFileList = this.state.googleFileList;
    if (this.state.imageSource === "Wikimedia")
      displayFileList = this.state.wikimediaFileList;
    // if (this.state.imageSource == "Guide") displayFileList = this.props.Guide.places.getImageList();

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
    //console.log(displayFileList, displayFileList);
    if (this.props.ImageDialogOtherSource === "Saved") {
      try {
        displayFileList = displayFileList.sort((a, b) => {
          const at = DateTime.fromISO(a.exif_data.date);
          const bt = DateTime.fromISO(b.exif_data.date);
          return bt - at;
          //return at > bt ? -1 : at < bt ? 0 : 1;
        });
      } catch (e) {
        displayFileList = displayFileList.sort(
          (a, b) => a.name.toUpperCase() > b.name.toUpperCase()
        );
      }
    }

    if (this.state.ready != true)
      return (
        <SafeAreaView style={{ flex: 1 }}>
          <View
            style={[
              GlobalStyles.container,
              { marginLeft: 10, marginRight: 10 },
            ]}
          >
            <View style={styles.activity}>
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
            <Text style={styles.textSmall} marginBottom={30}>
              Preparing images...
            </Text>
          </View>
        </SafeAreaView>
      );
    // else if (this.state.cloudFileListAll.length == 0 && mode == "upload")
    //   return (
    //     <View style={[GlobalStyles.container, { marginLeft: 10, marginRight: 10, marginTop: 30 }]}>
    //       <ModalMenu
    //         isVisible={this.state.visibleModalMenu}
    //         nav={this.state.nav}
    //         toggleMenu={this.toggleModalMenu}
    //         ModalMenuPlace={this.state.ModalMenuPlace}
    //         menuList={this.state.ModalMenuList}
    //         heading={this.state.ModalMenuHeading}
    //         menu_image={this.state.ModalMenuImage}
    //       ></ModalMenu>
    //       {this.state.ActivityIndicator == true ? (
    //         <View style={styles.activity}>
    //           <ActivityIndicator size="large" color="#0000ff" />
    //         </View>
    //       ) : null}
    //       <Text style={styles.textSmall} marginBottom={30}>
    //         No images found.
    //       </Text>
    //     </View>
    //   );
    else if (
      this.state.ready === true &&
      displayFileList.length === 0 &&
      mode === "upload"
    )
      return (
        <SafeAreaView style={{ flex: 1 }}>
          <View
            flex={1}
            style={[
              GlobalStyles.container,
              { marginLeft: 10, marginRight: 10, marginTop: 10 },
            ]}
          >
            <this.headerRightOptions />
            <ModalMenu
              isVisible={this.state.visibleModalMenu}
              nav={this.state.nav}
              toggleMenu={this.toggleModalMenu}
              ModalMenuPlace={this.state.ModalMenuPlace}
              menuList={this.state.ModalMenuList}
              heading={this.state.ModalMenuHeading}
              menu_image={this.state.ModalMenuImage}
            ></ModalMenu>
            <Prompt
              title={this.state.edit_mode}
              defaultValue={
                this.state.imageSource === "Flickr" ||
                this.state.imageSource === "Google" ||
                this.state.imageSource === "Wikimedia" ||
                this.state.edit_mode === "Image Name" ||
                this.state.edit_mode === "Folder Name" ||
                this.state.edit_mode === "Add Folder"
                  ? this.state.defaultName
                  : this.state.searchText
              }
              inputPlaceholder=""
              placeholder="Name"
              submitButtonText={"Submit"}
              cancelButtonText={"Cancel"}
              primaryColor={"red"}
              isVisible={this.state.visiblePrompt}
              onChangeText={(text) => {
                this.nameChanged(text);
              }}
              onCancel={() => {
                this.setState({ visiblePrompt: false });
              }}
              onSubmit={() => this.changeName()}
            />
            {this.state.ScreenStatus.length > 0 ? (
              <Text
                style={GlobalStyles.text_info_black}
              >{`${this.state.ScreenStatus}`}</Text>
            ) : null}
            {this.state.activityIndicator == true ? (
              <View style={styles.activity}>
                <ActivityIndicator size="large" color="#0000ff" />
              </View>
            ) : null}
            <View flex={1} flexDirection="row" marginBottom={5}>
              <View flex={2}>
                <Text style={GlobalStyles.text_label_blue}>Folder:</Text>
              </View>
              <View flex={4}>
                <Text
                  style={GlobalStyles.text_info_black}
                >{`${this.state.folderFilter} (${displayFileList.length})`}</Text>
              </View>
              {mode == "upload" ? (
                <View flex={1}>
                  <TouchableOpacity
                    onPress={() => {
                      this.addFolder();
                    }}
                  >
                    <View style={{ marginRight: 10 }}>
                      {/* <Text style={GlobalStyles.text_heading_blue}>+</Text> */}
                      <Feather
                        name="folder-plus"
                        size={30}
                        color={COLORS.BLUE}
                      />
                    </View>
                  </TouchableOpacity>
                </View>
              ) : null}
              {mode == "upload" ? (
                <View flex={1}>
                  <TouchableOpacity
                    onPress={() => {
                      this.onDeleteFolder();
                    }}
                  >
                    <View style={{ marginRight: 10 }}>
                      {/* <Text style={GlobalStyles.text_heading_blue}>-</Text> */}
                      <Feather
                        name="folder-minus"
                        size={30}
                        color={COLORS.BLUE}
                      />
                    </View>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>
            {/* <Text style={styles.textSmall} marginBottom={30}>
            No images in current folder, select another folder.
          </Text> */}
            {/* <TouchableOpacity
            onPress={() => {
              this.SelectFolderView(this);
              //this.createMainMenu(this);
            }}
          >
            <View style={{ marginRight: 30 }}>
              <Ionicons name="menu" size={30} style={GlobalStyles.iconStyle} />
            </View>
          </TouchableOpacity> */}
          </View>
        </SafeAreaView>
      );
    // else if (this.state.ImagePickerShow === true) {
    //   return (
    //     <MultiImagePicker
    //       onSave={(assets) => console.log(assets)}
    //       onCancel={() => console.log("no permissions or user go back")}
    //       multiple
    //     />
    //   );
    // }
    // else if (this.state.ImagePickerShow === true) {
    //   return <ImageBrowser onChange={(num, onSubmit) => {}} callback={(callback) => {}} loadCompleteMetadata={true} />;
    // }

    return (
      <SafeAreaView style={{ flex: 1 }}>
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
          <this.headerRightOptions />
          {this.state.activityIndicator == true ? (
            <View style={styles.activity}>
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          ) : null}

          <Prompt
            title={this.state.edit_mode}
            defaultValue={
              this.state.imageSource === "Flickr" ||
              this.state.imageSource === "Google" ||
              this.state.imageSource === "Wikimedia" ||
              this.state.edit_mode === "Image Name" ||
              this.state.edit_mode === "Folder Name" ||
              this.state.edit_mode === "Add Folder"
                ? this.state.defaultName
                : this.state.searchText
            }
            inputPlaceholder=""
            placeholder="Name"
            submitButtonText={"Submit"}
            cancelButtonText={"Cancel"}
            primaryColor={"red"}
            isVisible={this.state.visiblePrompt}
            onChangeText={(text) => {
              this.nameChanged(text);
            }}
            onCancel={() => {
              this.setState({ visiblePrompt: false });
            }}
            onSubmit={() => this.changeName()}
          />
          <ModalMenu
            isVisible={this.state.visibleModalMenu}
            nav={this.state.nav}
            toggleMenu={this.toggleModalMenu}
            ModalMenuPlace={this.state.ModalMenuPlace}
            menuList={this.state.ModalMenuList}
            heading={this.state.ModalMenuHeading}
            menu_image={this.state.ModalMenuImage}
          ></ModalMenu>
          {/* <Text>{logging}</Text> */}
          {/* <KeyboardAvoidingView> */}

          {mode == "upload" ||
          (this.state.DeviceOrSearch == "Search" &&
            this.state.imageSource == "Saved") ? (
            <View>
              {this.state.ScreenStatus.length > 0 ? (
                <Text
                  style={GlobalStyles.text_info_black}
                >{`${this.state.ScreenStatus}`}</Text>
              ) : null}
              <View flexDirection="row">
                <View flex={2}>
                  <Text style={GlobalStyles.text_label_blue}>Folder:</Text>
                </View>
                <View flex={3}>
                  <Text
                    style={GlobalStyles.text_info_black}
                  >{`${this.state.folderFilter} (${displayFileList.length})`}</Text>
                  {/* <A_Button method={this.selectFolderAdd} text="Folder"></A_Button> */}
                </View>
                {mode == "upload" ? (
                  <View flex={1}>
                    <TouchableOpacity
                      onPress={() => {
                        this.addFolder();
                      }}
                    >
                      <View style={{ marginRight: 10 }}>
                        {/* <Text style={GlobalStyles.text_heading_blue}>+</Text> */}
                        <Feather
                          name="folder-plus"
                          size={30}
                          color={COLORS.BLUE}
                        />
                      </View>
                    </TouchableOpacity>
                  </View>
                ) : null}
                {mode == "upload" ? (
                  <View flex={1}>
                    <TouchableOpacity
                      onPress={() => {
                        this.onDeleteFolder();
                      }}
                    >
                      <View style={{ marginRight: 10 }}>
                        {/* <Text style={GlobalStyles.text_heading_blue}>-</Text> */}
                        <Feather
                          name="folder-minus"
                          size={30}
                          color={COLORS.BLUE}
                        />
                      </View>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            </View>
          ) : null}
          {/* {mode !== "upload" && this.state.DeviceOrSearch == "Search" && this.state.imageSource == "Saved" ? (
          <A_ButtonWithIcon
            text="Select Folder"
            method={this.SelectFolderView}
            // icon={<MaterialIcons name="drive-folder-upload" size={24} color="black" />}
            icon={<FontAwesome name="folder-open-o" size={30} color={COLORS.WHITE} />}
            width={100}
          ></A_ButtonWithIcon>
        ) : null} */}
          {/* {mode == "upload" ? (
            <InputField
              title={"Folder Name"}
              value={this.state.folderName}
              handleChange={this.handleChangeFolderName}
              placeholder={"Enter Folder Name"}
            ></InputField>
          ) : null} */}

          {/* {this.state.imageSource != "URL" ? ( */}
          <FlatList
            keyboardShouldPersistTaps="always"
            ListHeaderComponent={
              <ScrollView keyboardShouldPersistTaps="always">
                <View marginTop={10} keyboardShouldPersistTaps="always">
                  {mode != "upload" && Exif !== true ? (
                    <A_ButtonWithIcon
                      method={this.selectImageSource}
                      icon={null}
                      text={`Source: ${this.state.imageSource}`}
                    ></A_ButtonWithIcon>
                  ) : null}
                  {/* {mode != "upload" ? (
                  <SwitchSelector
                    initial={this.state.DeviceOrSearch == "Device" ? 0 : 1}
                    onPress={(value) => this.DeviceOrSearch(value)}
                    value={this.state.DeviceOrSearch == "Device" ? 0 : 1}
                    height={30}
                    //buttonColor={"#27ae60"}
                    bold={true}
                    buttonColor={COLORS.BLACK}
                    borderColor={COLORS.BLACK}
                    options={[
                      { label: "Device", value: "Device" }, // , imageIcon: linkIcon images.feminino = require('./path_to/assets/img/feminino.png')
                      { label: "Other", value: "Search" }, // , imageIcon: linkIcon images.masculino = require('./path_to/assets/img/masculino.png')
                    ]}
                  />
                ) : null} */}
                </View>
                {/* {mode != "upload" ? ( */}
                {/* {this.state.DeviceOrSearch == "Search" && mode !== "upload" ? (
                <View marginTop={20}>
                  <SwitchSelector
                    initial={
                      this.state.imageSource == "Flickr"
                        ? 0
                        : this.state.imageSource == "Saved"
                        ? 1
                        : this.state.imageSource == "URL"
                        ? 2
                        : 3
                    }
                    onPress={(value) => this.setPhotoSource(value)}
                    value={
                      this.state.imageSource == "Flickr"
                        ? 0
                        : this.state.imageSource == "Saved"
                        ? 1
                        : this.state.imageSource == "URL"
                        ? 2
                        : 3
                    }
                    height={30}
                    //buttonColor={"#27ae60"}
                    bold={true}
                    buttonColor={COLORS.BLACK}
                    borderColor={COLORS.BLACK}
                    options={[
                      { label: "Flickr", value: "Flickr" }, // , imageIcon: linkIcon images.feminino = require('./path_to/assets/img/feminino.png')
                      { label: "Saved", value: "Saved" }, // , imageIcon: linkIcon images.masculino = require('./path_to/assets/img/masculino.png')
                      { label: "URL", value: "URL" }, // , imageIcon: linkIcon images.masculino = require('./path_to/assets/img/masculino.png')
                      { label: "Guide", value: "Guide" }, // , imageIcon: linkIcon images.masculino = require('./path_to/assets/img/masculino.png')
                    ]}
                  />
                </View>
              ) : null} */}
                {/* {mode !== "upload" && this.state.ImageSourceSelected[0].value == "Camera" ? (
                <View flexDirection={"row"} marginTop={10} justifyContent="space-around">
                  <A_ButtonWithIcon
                    method={this.onChooseCameraPressInstance}
                    icon={<Ionicons name="camera" size={30} color={COLORS.WHITE} />}
                    width={100}
                  ></A_ButtonWithIcon>
                </View>
              ) : null} */}
                {mode !== "upload" &&
                this.state.ImageSourceSelected[0].value == "Device Folder" ? (
                  <View
                    flexDirection={"row"}
                    marginTop={10}
                    justifyContent="space-around"
                  >
                    <A_ButtonWithIcon
                      method={this.onChooseImagePressInstance}
                      icon={
                        <FontAwesome
                          name="folder-open-o"
                          size={30}
                          color={COLORS.WHITE}
                        />
                      }
                      width={100}
                    ></A_ButtonWithIcon>
                  </View>
                ) : null}
                {/* {this.state.imageSource == "Flickr" ? (
                
              ) : null} */}
                {mode == "select" &&
                (this.state.imageSource == "Flickr" ||
                  this.state.imageSource === "Google" ||
                  this.state.imageSource === "Wikimedia") &&
                this.state.DeviceOrSearch == "Search" ? (
                  <View flexDirection="row" keyboardShouldPersistTaps="always">
                    {/* <View flex={4} keyboardShouldPersistTaps="always">
                    <InputField
                      title={
                        this.state.DeviceOrSearch == "Search" && this.state.mode !== "upload"
                          ? "Search string"
                          : "File Name"
                      }
                      value={this.state.fileName}
                      handleChange={this.handleChangefileName}
                      placeholder={
                        this.state.DeviceOrSearch == "Search" && this.state.mode !== "upload"
                          ? "Enter search string (req)"
                          : "Enter File Name"
                      }
                    ></InputField>
                  </View> */}
                    <View flex={1} marginLeft={20} marginTop={30}>
                      <TouchableOpacity onPress={() => this.searchFlickr()}>
                        <MaterialIcons name="search" size={30} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : null}
                {mode == "select" &&
                this.state.DeviceOrSearch == "Search" &&
                this.state.imageSource == "URL" ? (
                  <View>
                    {this.state.multi ? (
                      <View>
                        <Text style={GlobalStyles.text_label_blue}>
                          Small image URL ~150px
                        </Text>
                        <View style={GlobalStyles.roundedViewOutlineTall}>
                          <TextInput
                            ref={(ref) => (this.URLTextInput = ref)}
                            placeholder={"Enter small image URL ~150px"}
                            value={this.state.urlText}
                            //autoFocus={true}
                            onChangeText={this.handleChangeURL}
                            multiline={true}
                            numberOfLines={8}
                            placeholdeTextColor="rgba(255,2555,255,0.7)"
                            style={styles.inputMultiLine}
                          ></TextInput>
                        </View>
                      </View>
                    ) : null}
                    <Text style={GlobalStyles.text_label_blue}>
                      Medium image URL ~800px
                    </Text>
                    <View style={GlobalStyles.roundedViewOutlineTall}>
                      <TextInput
                        ref={(ref) => (this.URLTextInput = ref)}
                        placeholder={"Enter medium image URL ~800px"}
                        value={this.state.urlTextMedium}
                        //autoFocus={true}
                        onChangeText={this.handleChangeURLMedium}
                        multiline={true}
                        numberOfLines={8}
                        placeholdeTextColor="rgba(255,2555,255,0.7)"
                        style={styles.inputMultiLine}
                      ></TextInput>
                    </View>

                    <A_Button method={this.selectURL} text="Use URL"></A_Button>
                  </View>
                ) : null}
              </ScrollView>
            }
            key={this.state.numColumns.toString()}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            numColumns={this.state.numColumns}
            data={displayFileList}
            keyExtractor={(item, index) => item.id}
            // ItemSeparatorComponent={this.FlatListItemSeparator}
            //keyboardShouldPersistTaps="always"
            extraData={this.props.editMode}
            renderItem={({ item, index, drag, isActive }) => (
              <View key={index.toString()}>
                <View>
                  {/* {item.url ? ( */}
                  <TouchableOpacity onPress={() => method(item)}>
                    <ImageWithText
                      key={index.toString()}
                      text_size={18}
                      //width={125}
                      height={120}
                      image_src={this.getImageURLString(item)} //{item.url}
                      text={item.name}
                      method={method}
                      item={item}
                      mode={mode}
                      selected={item.selected}
                    ></ImageWithText>
                  </TouchableOpacity>
                  {/* ) : null} */}
                </View>
              </View>
            )}
          />
          {/* ) : null} */}
          {/* </KeyboardAvoidingView> */}
        </View>
      </SafeAreaView>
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
  roundedView: {
    marginTop: 1,
    marginBottom: 1,
    paddingTop: 1,
    paddingBottom: 1,
    marginLeft: 3,
    marginRight: 1,
    backgroundColor: COLORS.WHITE,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: COLORS.WHITE,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 5,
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
  inputMultiLine: {
    textAlignVertical: "top",
    margin: 5,
    minHeigth: 200,
    fontSize: 16,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  inputMultiLineView: {
    minHeigth: 200,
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
    marginTop: 50,
    width: 400,
    height: 400,
    resizeMode: "contain",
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
export default connect(mapStateToProps, mapDispatchToProps)(ImageDialog);
