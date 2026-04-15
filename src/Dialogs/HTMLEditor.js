import React, { Component } from "react";
import {
  Platform,
  StyleSheet,
  View,
  Alert,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import {
  showPlaceInMap,
  togglePlaceAsFavorite,
  togglePlaceAsVisited,
  getPlacesToDisplay,
  deletePlace,
  setSortBy,
  toggleFavoritesFilter,
  toggleVisitedFilter,
  setCurrentLocation,
  clearAllFilters,
  getChooseDatesList,
  getChoosePlacesList,
  setPlacesFilter,
  //getDatesToDisplay,
  setDatesFilter,
  getScheduleToDisplay,
  getDocumentToDisplay,
  getMapToDisplay,
} from "../Store/Actions/Actions";
import {
  actions,
  RichEditor,
  RichToolbar,
} from "react-native-pell-rich-editor";
import Clipboard from "expo-clipboard";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { COLORS } from "../Common/Common";

// console.ignoredYellowBox = ["Warning: ..."];
const linkIcon = require("../assets/insert.png");

class HTMLEditorPEP extends Component {
  richText = React.createRef();
  constructor(props) {
    super(props);
    let initHTML = this.props.route?.params?.html || "";
    //console.log("initHTML, before:", initHTML);
    // //initHTML = `<!--background-color: #ff0000; -->${initHTML}`;
    // const token = "background-color: #ffffff;";
    // let bodyStyle = `body { margin: 55px; background-color: #ffffff; color: black; zoom: 35%}`;
    // const index1 = initHTML.indexOf("<!--background-color:");
    // if (index1 != -1) {
    //   const b_color = initHTML.substring(index1 + 4, index1 + token.length + 4);
    //   bodyStyle = `body { margin: 55px; ${b_color} color: black; zoom: 35%}`;
    // }
    // //console.log("bodyStyle", bodyStyle);
    // //console.log(initHTML);
    // const part1Style = `${initHTML}<!---STYLESTART--><style type="text/css">`;
    // let part3Style = `body, td { font:normal normal 100%/1.0 georgia, times new roman, verdana; } a {color: blue; text-decoration: none !important;} a:visited {color: maroon;} a:active {color: red;}
    // a:hover {color: purple; background: #AFB; } .redtext {color: red;}</style><!---STYLEEND-->`;
    // if (Platform.OS == "ios")
    //   part3Style = `body, td { font:normal normal 100%/1.0 georgia, times new roman, verdana; } a {color: blue; text-decoration: none !important;} a:visited {color: maroon;} a:active {color: red;}
    // a:hover {color: purple; background: #AFB; } .redtext {color: red;}</style><!---STYLEEND-->`;
    // //initHTML = `${part1Style} ${bodyStyle} ${part3Style}</head><body><!--START-->${initHTML}<!--FINISH--></body></html>`;
    // initHTML = `${part1Style} ${bodyStyle} ${part3Style}`; //</head><body></body></html>
    let modHtml = this.prepareInitialHTML(initHTML);
    //console.log("modHtml, after:", modHtml);
    this.state = {
      richText: false,
      theme: "theme",
      emojiVisible: false,
      disabled: false,
      initHTML: modHtml,
      mode: "HTML",
      htmlText: modHtml,
    };
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      headerRight: () => (
        <View
          flexDirection="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <View style={{ marginRight: 25 }}>
            <TouchableOpacity onPress={() => this.changeMode(this)}>
              <View justifyContent={"center"} alignItems={"center"}>
                <Ionicons
                  name="document-text-outline"
                  size={30}
                  style={GlobalStyles.iconStyle}
                />
                <Text style={GlobalStyles.iconText}>HTML</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View style={{ marginRight: 25 }}>
            <TouchableOpacity
              onPress={() => {
                this.deleteHTML(this);
              }}
            >
              <View justifyContent={"center"} alignItems={"center"}>
                <Ionicons
                  name="trash"
                  size={30}
                  style={GlobalStyles.iconStyle}
                />
                <Text style={GlobalStyles.iconText}>DELETE</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View style={{ marginRight: 25 }}>
            <TouchableOpacity
              onPress={() => {
                this.copyHTML(this);
              }}
            >
              <View justifyContent={"center"} alignItems={"center"}>
                <Ionicons
                  name="copy-outline"
                  size={30}
                  style={GlobalStyles.iconStyle}
                />
                <Text style={GlobalStyles.iconText}>COPY</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View style={{ marginRight: 25 }}>
            <TouchableOpacity
              onPress={() => {
                this.pasteHTML(this);
              }}
            >
              <View justifyContent={"center"} alignItems={"center"}>
                <FontAwesome
                  name="paste"
                  size={30}
                  style={GlobalStyles.iconStyle}
                />
                <Text style={GlobalStyles.iconText}>PASTE</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View style={{ marginRight: 10 }}>
            <TouchableOpacity
              onPress={() => {
                this.returnHTML(this);
              }}
            >
              <View justifyContent={"center"} alignItems={"center"}>
                <Ionicons
                  name="checkmark"
                  size={30}
                  style={GlobalStyles.iconStyle}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      ),
    });
  }

  copyHTML = async (_this) => {
    let html = _this.state.htmlText;
    html = html.replace(/%7C/g, "|");
    if (_this.state.mode == "HTML")
      html = await _this.richText.current?.getContentHtml();
    Clipboard.setString(html);
  };

  pasteHTML = async (_this) => {
    let html = await Clipboard.getStringAsync();
    html = html.replace(/%7C/g, "|");
    let modHtml = this.prepareInitialHTML(html);
    _this.setState({ htmlText: modHtml, initHTML: modHtml });
    _this.richText.current?.setContentHTML(modHtml);
  };

  // copyToClipboard = () => {
  //   Clipboard.setString('hello world');
  // };

  // fetchCopiedText = async () => {
  //   const text = await Clipboard.getStringAsync();
  //   setCopiedText(text);
  // };

  prepareInitialHTML(initHTML) {
    //console.log("prepareHTML******************************************, before:");
    //initHTML = `<!--background-color: #ff0000; -->${initHTML}`;
    // if (initHTML.includes("<meta http-equiv=")) {
    //console.log("<meta http-equiv=");
    //   return initHTML;
    // }
    const token = "background-color: #ffffff;";
    let bodyStyle = `body { margin: 55px; background-color: #ffffff; color: black; zoom: 35%}`;
    const index1 = initHTML.indexOf("<!--background-color:");
    if (index1 != -1) {
      const b_color = initHTML.substring(index1 + 4, index1 + token.length + 4);
      bodyStyle = `body { margin: 55px; ${b_color} color: black; zoom: 35%}`;
    }
    //console.log("bodyStyle", bodyStyle);
    //console.log(initHTML);
    const part1Style = `${initHTML}<!---STYLESTART--><style type="text/css">`;
    let part3Style = `body, td { font:normal normal 250%/1.2 georgia, times new roman, verdana; } a {color: "#1913AB"; text-decoration: none !important;} a:visited {color: maroon;} a:active {color: red;}
  a:hover {color: purple; background: #AFB; } .redtext {color: red;}</style><!---STYLEEND-->`;
    if (Platform.OS == "ios")
      part3Style = `body, td { font:normal normal 100%/1.2 georgia, times new roman, verdana; } a {color: "#1913AB"; text-decoration: none !important;} a:visited {color: maroon;} a:active {color: red;}
  a:hover {color: purple; background: #AFB; } .redtext {color: red;}</style><!---STYLEEND-->`;
    //initHTML = `${part1Style} ${bodyStyle} ${part3Style}</head><body><!--START-->${initHTML}<!--FINISH--></body></html>`;
    const returnHTML = `${part1Style} ${bodyStyle} ${part3Style}`; //</head><body></body></html>
    //console.log("part1Style:****************************************", part1Style);
    //console.log("bodyStyle:&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&", part1Style);
    //console.log("part3Style:^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^", part1Style);
    return returnHTML;
  }

  modeText = (_this) => {
    return _this.state.mode == "HTML" ? "Text" : "HTML";
  };

  deleteHTML = (_this) => {
    Alert.alert(
      "Confirmation",
      "Confirm Delete All HTML?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "OK", onPress: () => this._deleteHTML(_this) },
      ],
      { cancelable: false }
    );
  };

  _deleteHTML = async (_this) => {
    await _this.richText.current?.setContentHTML("");
    //console.log("deleteHTML");
  };

  editorInitializedCallback = () => {
    //console.log("Editor initialized", this.richText.current);
    this.richText.current?.registerToolbar(function (items) {
      //console.log("Toolbar click, selected items (insert end callback):", items);
    });
    this.setState({ richText: true });
  };
  handleHeightChange = () => {
    //console.log("handleHeightChange");
  };
  handleCustomAction = () => {
    //console.log("handleCustomAction");
  };
  // setBold = () => {
  //console.log("setBold");
  //   this.richText.current.setBold();
  //   //this.richText.current?.insertHTML(`<span style="color: blue; padding:0 10px;">HTML</span>`);
  // };
  // setItalics = () => {
  //console.log("setItalics");
  // };
  getRef = () => {
    return this.richText;
  };
  // returnHTML = async () => {
  //   let html = await this.richText.current?.getContentHtml();
  //console.log("this.richText.current", html);
  //   let callback = this.props.route?.params?.callback", null);
  //   if (callback != null) callback(html);
  //   this.props.navigation.goBack();
  // };

  handleChange = async () => {
    // let html = await this.richText.current?.getContentHtml();
    // mod_html = html.replace(
    //   /border-width: initial; border-style: none; border-color: initial; background-image: none; background-position: initial; background-repeat: initial; background-attachment: initial; background-origin: initial; background-clip: initial; border-radius: 10%; font-size: 110%; padding: 5px; background-size: cover;/g,
    //   `border: none; background: none; border-radius: 10%; font-size: 140%; padding: 5px; background-size: cover;`
    // );
    // this.richText.current?.setContentHTML(mod_html);
    // this.setState({ htmlText: mod_html });
    //console.log("handleChange");
    // let html = await this.richText.current?.getContentHtml();
    ////console.log("handleChange BEFORE", html);
    // setTimeout(() => {
    //   this.fixHTML(html);
    // }, 500);
  };

  fixHTML = (html) => {
    html = html.replace(/<h1><h1>/g, "<h1>");
    html = html.replace(/<h1><h1>/g, "<h1>");
    html = html.replace(/<\/h1><\/h1>/g, "</h1>");
    html = html.replace(/<\/h1><\/h1>/g, "</h1>");
    html = html.replace(/<h3><h3>/g, "<h3>");
    html = html.replace(/<h3><h3>/g, "<h3>");
    html = html.replace(/<\/h3><\/h3>/g, "</h3>");
    html = html.replace(/<\/h3><\/h3>/g, "</h3>");
    //console.log("fixHTML AFTER", html);
    // await this.richText.current?.setContentHtml(html);
    this.setState({ initHTML: html });
  };

  onInsertLink = () => {
    //this._userMenuRef.hide();
    this.props.navigation.navigate("HTMLLinksDialog", {
      callback: this.linksDialogCallback,
    });
  };

  linksDialogCallback = (link) => {
    // if (link.linkUI == "Text only") {
    //   this.richText.current?.insertLink(link.text, link.url);
    // } else if (link.linkUI == "With Image") {
    //   let html = `<a href="${link.url}"><img src="${link.imgURL}" alt="image" style="max-width:100%; width:${link.imageWidth}px; border-radius:10%; margin:10px;"></a>&nbsp;&nbsp;`;
    //   this.richText.current?.insertHTML(html);
    // } else {
    //   let html = `<a href="${link.url}"><button style="border: none; padding:18px; margin:10px; color:white; border-radius:10%; font-size:140%; background-color: #008CBA;">${link.text}</button></a>&nbsp;`;
    //   this.richText.current?.insertHTML(html);
    // }

    let content = "";
    if (link.linkUI === "Text only") {
      content = `<a href="${link.url}">${link.text}<\a>`;
    } else if (link.linkUI === "With Image" && link.text !== "") {
      content = `<a href="${link.url}"><button style="border: none; background: none; border-radius: 10%; font-size: 110%; padding:5px;background-size:cover;"><img style="border-radius: 10%;" src="${link.imgURL}" alt="image" width="350"/><br>${link.text}</button></a>&nbsp;`;
    } else if (link.linkUI === "With Image") {
      content = `<a href="${link.url}"><img src="${link.imgURL}" alt="image" style="max-width: 100%; width:${link.imageWidth}px; border-radius:10%; margin:10px;"></a>&nbsp;&nbsp;`;
    } else if (link.linkUI === "With Icon") {
      content = `<a href="${link.url}"><img src="${link.imgURL}" alt="icon" style="max-width: 100%; margin:10px;"></a>&nbsp;&nbsp;`;
    } else {
      content = `<a href="${link.url}"><button style="border: none; padding: 15px; margin: 10px; color: white; border-radius: 10%; font-size: 110%; background-color: #36D1E5;">${link.text}</button></a>&nbsp;`;
    }
    this.richText.current?.insertHTML(content);
  };

  // _userMenuRef = null;
  // setUserMenuRef = (ref) => {
  //   this._userMenuRef = ref;
  // };
  // onChooseHTMLToAdd = () => {
  //   this._userMenuRef.show();
  // };

  onInsertLink = () => {
    //this._userMenuRef.hide();
    this.props.navigation.navigate("HTMLLinksDialog", {
      callback: this.linksDialogCallback,
    });
  };

  onInsertContent = () => {
    //this._userMenuRef.hide();
    this.props.navigation.navigate("HTMLInsertDialog", {
      callback: this.insertDialogCallback,
    });
  };

  insertDialogCallback = (insert) => {
    //console.log("insertDialogCallback", insert);
    switch (insert.payload.type) {
      case "html":
        this.richText.current?.insertHTML(insert.payload.html);
        break;
      case "url":
        this.richText.current?.insertHTML(insert.payload.url);
        break;
      case "background-color":
        this.setBackgroundColor(insert.payload.html);
        break;
      case "background-image":
        this.setBackgroundImage(insert.payload.html);
        break;
    }
  };
  setBackgroundImage = async (image) => {
    //console.log("setBackgroundImage", image);
    let cur_html = await this.richText.current?.getContentHtml();
    cur_html = cur_html.replace(/%7C/g, "|");
    const start = "<!--START-->";
    const finish = "<!--FINISH-->";
    const index4 = cur_html.indexOf(start);
    const index5 = cur_html.indexOf(finish);
    //console.log("index", index4, index5);
    if (index4 != -1 && index5 != -1) {
      cur_html = cur_html.substring(index4 + start.length, index5);
    }
    if (cur_html == null) return;
    //console.log("setBackgroundimage before", cur_html);
    let index3 = cur_html.indexOf("background-image-->");
    while (index3 != -1) {
      cur_html = cur_html.substring(index3 + 19);
      index3 = cur_html.indexOf("background-image-->");
      //console.log("setBackgroundimage found");
    }
    let initHTML = `${image} ${cur_html}`;
    const token = "background-image: #ffffff;";
    let bodyStyle = `body { margin: 55px; color: black; zoom: 35%}`;
    const index1 = initHTML.indexOf("<!--background-image:");
    if (index1 != -1) {
      token2 = "background-image-->";
      const index2 = initHTML.indexOf("background-image-->");
      const b_image = initHTML.substring(index1 + 4, index1 + index2 - 1);
      bodyStyle = `body { margin: 55px; ${b_image} color: black; zoom: 35%}`;
    }
    //console.log("bodyStyle Image", bodyStyle);
    const part1Style = `<style type="text/css">`;
    const part3Style = `body, td { font:normal normal 250%/1.2 georgia, times new roman, verdana; } a {image: blue; text-decoration: none !important;} a:visited {image: maroon;} a:active {image: red;}
    a:hover {image: purple; background: #AFB; } .redtext {image: red;}</style>`;
    initHTML = `${part1Style} ${bodyStyle} ${part3Style}</head><body><!--START-->${initHTML}<!--FINISH--></body></html>`;

    //console.log("setBackgroundimage after", initHTML);
    //console.log("initHTML", initHTML);
    this.richText.current.setContentHTML(initHTML);
  };

  setBackgroundColor = async (color) => {
    //console.log("setBackgroundColor", color);
    let cur_html = await this.richText.current?.getContentHtml();
    cur_html = cur_html.replace(/%7C/g, "|");
    const start = "<!--START-->";
    const finish = "<!--FINISH-->";
    const index4 = cur_html.indexOf(start);
    const index5 = cur_html.indexOf(finish);
    //console.log("index", index4, index5);
    if (index4 != -1 && index5 != -1) {
      cur_html = cur_html.substring(index4 + start.length, index5);
    }

    if (cur_html == null) return;
    //console.log("setBackgroundColor before", cur_html);
    let index3 = cur_html.indexOf("background-color-->");
    while (index3 != -1) {
      cur_html = cur_html.substring(index3 + 19);
      index3 = cur_html.indexOf("background-color-->");
      //console.log("setBackgroundColor found");
    }
    let initHTML = `${color} ${cur_html}`;
    const token = "background-color: #ffffff;";
    let bodyStyle = `body { margin: 55px; background-color: #ffffff; color: black; zoom: 35%}`;
    const index1 = initHTML.indexOf("<!--background-color:");
    if (index1 != -1) {
      const b_color = initHTML.substring(index1 + 4, index1 + token.length + 4);
      bodyStyle = `body { margin: 55px; ${b_color} color: black; zoom: 35%}`;
    }
    //console.log("bodyStyle", bodyStyle);
    const part1Style = `<style type="text/css">`;
    const part3Style = `body, td { font:normal normal 250%/1.2 georgia, times new roman, verdana; } a {color: blue; text-decoration: none !important;} a:visited {color: maroon;} a:active {color: red;}
    a:hover {color: purple; background: #AFB; } .redtext {color: red;}</style>`;
    initHTML = `${part1Style} ${bodyStyle} ${part3Style}</head><body><!--START-->${initHTML}<!--FINISH--></body></html>`;

    //console.log("setBackgroundColor after", initHTML);
    //console.log("initHTML", initHTML);
    this.richText.current.setContentHTML(initHTML);
  };

  changeMode = async (_this) => {
    if (_this.state.mode == "HTML") {
      let html = await _this.richText.current?.getContentHtml();
      html = html.replace(/%7C/g, "|");
      //let html = _this.getHTML(_this);
      //console.log("html", html);
      //console.log("highlighted", this.richText.current?.highlighted);
      _this.setState({ mode: "Text", htmlText: html });
    } else {
      //console.log(this.richText.current?.highlighted);
      _this.richText.current?.setContentHTML(htmlText);
      _this.setState({ mode: "HTML", initHTML: _this.state.htmlText });
    }
  };

  handleChangeText = (newtext) => {
    this.setState({ htmlText: newtext });
  };

  returnHTML = async (_this) => {
    let isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    let font_size = isMobile ? "100%" : "140%";
    let cur_html = "";
    if (_this.state.mode != "HTML") cur_html = _this.state.htmlText;
    else cur_html = await _this.richText.current?.getContentHtml();
    cur_html = cur_html.replace(/%7C/g, "|");
    //console.log("returnHTML", cur_html);
    //console.log("cur_html", cur_html);
    // const start = "<!--START-->";
    // const finish = "<!--FINISH-->";
    // const index4 = cur_html.indexOf(start);
    // const index5 = cur_html.indexOf(finish);
    ////console.log("index", index4, index5);
    // if (index4 != -1 && index5 != -1) {
    //   cur_html = cur_html.substring(index4 + start.length, index5);
    // }

    //console.log("HTMLEditor returnHTML", cur_html);

    let html1 = "";
    let html2 = "";
    if (typeof cur_html != "undefined" && cur_html != null) {
      const style_start = "<!---STYLESTART-->";
      const style_end = "<!---STYLEEND-->";
      const index = cur_html.indexOf(style_start);
      if (index != -1) {
        html1 = cur_html.substring(0, index);
      }
      const index2 = cur_html.indexOf(style_end);
      if (index2 != -1) {
        html2 = cur_html.substring(index2 + style_end.length);
      }

      if (index != -1 && index2 != -1) cur_html = html1 + html2;
    }

    //const _html = this.prepareReturnHTML(cur_html);

    //BUG FIX
    cur_html = cur_html.replace(/style="font-size: 44px;"/g, "");
    cur_html = cur_html.replace(
      /border-width: initial; border-style: none; border-color: initial; background-image: none; background-position: initial; background-repeat: initial; background-attachment: initial; background-origin: initial; background-clip: initial; border-radius: 10%; font-size: 110%; padding: 5px; background-size: cover;/g,
      `border: none; background: none; border-radius: 10%; font-size: ${font_size}; padding: 5px; background-size: cover;`
    );
    let callback = _this.props.route?.params?.callback;
    if (callback != null) callback(cur_html);

    _this.props.navigation.goBack();
  };

  prepareReturnHTML = (html) => {
    let cur_html = html;
    let html1 = "";
    let html2 = "";
    if (typeof cur_html != "undefined" && cur_html != null) {
      const style_start = "<!---STYLESTART-->";
      const style_end = "<!---STYLEEND-->";
      const index = cur_html.indexOf(style_start);
      if (index != -1) {
        html1 = cur_html.substring(0, index);
      }
      const index2 = cur_html.indexOf(style_end);
      if (index2 != -1) {
        html2 = cur_html.substring(index2 + style_end.length);
      }

      if (index != -1 && index2 != -1) cur_html = html1 + html2;
    }
    return cur_html;
  };

  render() {
    // let initHTML = `<h1>HTML Ipsum Presents</h1>
    //   <p><strong>Pellentesque habitant morbi tristique</strong> senectus et netus et malesuada fames ac turpis egestas. Vestibulum tortor quam, feugiat vitae, ultricies eget, tempor sit amet, ante. Donec eu libero sit amet quam egestas semper. <em>Aenean ultricies mi vitae est.</em> Mauris placerat eleifend leo. Quisque sit amet est et sapien ullamcorper pharetra. Vestibulum erat wisi, condimentum sed, <code>commodo vitae</code>, ornare sit amet, wisi. Aenean fermentum, elit eget tincidunt condimentum, eros ipsum rutrum orci, sagittis tempus lacus enim ac dui. <a href="#">Donec non enim</a> in turpis pulvinar facilisis. Ut felis.</p>
    //   `;
    // if (this.props.Section == null) initHTML = this.props.route?.params?.html", "");
    // else initHTML = this.props.Guide.getsectionHTML(this.props.Section);
    //console.log("this.richText", this.richText);
    return (
      <SafeAreaView style={GlobalStyles.container}>
          {this.state.richText && this.state.mode == "HTML" ? (
            <RichToolbar
              //getEditor={() => this.getRef()}
              style={styles.richTextToolbarStyle}
              editor={this.richText}
              textZoom={100}
              onInsertLink={this.onInsertLink}
              actions={[
                // actions.undo,
                // actions.redo,
                actions.setBold,
                actions.setItalic,
                actions.insertBulletsList,
                actions.insertOrderedList,
                actions.heading1,
                actions.heading3,
                // actions.setStrikethrough,
                //...defaultActions,
                // actions.heading1,
                // actions.heading4,
                //actions.insertImage,
                actions.insertLink,
                "insertMenu",
                //"Save",
              ]}
              iconMap={{
                [actions.heading1]: () => (
                  <Text style={[styles.tib, { color: "#7a7a7e" }]}>H1</Text>
                ),
                [actions.heading3]: () => (
                  <Text style={[styles.tib, { color: "#7a7a7e" }]}>H3</Text>
                ),
                //Save: <Text style={{ color: "black" }}>Save</Text>,
                //insertLink: linkIcon,
                insertMenu: () => (
                  <Text style={[styles.tib2, { color: "#7a7a7e" }]}>+ </Text>
                ), //linkIcon,
              }}
              //Save={this.handleSave}
              //insertLink={this.onInsertLink}
              insertMenu={this.onInsertContent} //{this.onInsert}
            />
          ) : null}
          <ScrollView keyboardDismissMode={"none"}>
            {this.state.mode == "HTML" ? (
              <RichEditor
              style={styles.container}
                // initialFocus={true}
                useContainer={true}
                disabled={false}
                //editorStyle={contentStyle} // default light style
                //containerStyle={themeBg}
                ref={this.richText}
                //style={[styles.rich, themeBg]}
                placeholder={"please input content"}
                initialContentHTML={this.state.initHTML}
                editorInitializedCallback={this.editorInitializedCallback}
                onChange={this.handleChange}
                onHeightChange={this.handleHeightChange}
              />
            ) : (
              <TextInput
                multiline={true}
                //numberOfLines={216}
                placeholder="Info"
                value={this.state.htmlText}
                onChangeText={this.handleChangeText}
                placeholdeTextColor="rgba(255,2555,255,0.7)"
                style={styles.info}
              ></TextInput>
            )}
          </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  tib: {
    textAlign: "center",
    color: "#515156",
    fontSize: 20,
  },
  tib2: {
    textAlign: "center",
    color: "#515156",
    fontSize: 30,
  },
  menu: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#3498db",
  },
  item: {
    fontSize: 20,
    height: 45,
    flex: 1,
  },
  iconText: {
    fontSize: 10,
    textAlign: "center",
  },
  bottomView: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    height: 50,
    minHeight: 50,
    justifyContent: "space-between",
    //position: "absolute",
    bottom: 0,
  },
  richTextToolbarStyle: {
    height: 30, // Example fixed height
    backgroundColor: '#ff0f0',
    justifyContent: 'center', // Centers children vertically
  },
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
    flex: 1,
    //minWidth: 200,
    fontSize: 20,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  info: {
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 10,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  formContainer: {
    flex: 1,
    //padding: 10,
    //width: 200,
  },
  buttonContainer: {
    backgroundColor: "rgba(255,255,255,0.0)",
    padding: 10,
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
    height: 25,
  },
  buttonModContainer: {
    backgroundColor: "#2980b9",
    padding: 15,
  },
  buttonText: {
    textAlign: "center",
    color: "#000000",
    fontWeight: "700",
  },
  image: {
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
});
function mapStateToProps(state) {
  return {
    DocumentToDisplay: state.theGuideReducer.DocumentToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    Authorization: state.theGuideReducer.Authorization,
    FilterVisited: state.theGuideReducer.FilterVisited,
    FilterNotVisited: state.theGuideReducer.FilterNotVisited,
    FilterMustSee: state.theGuideReducer.FilterMustSee,
    FilterFavorites: state.theGuideReducer.FilterFavorites,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onShowPlaceInMap: (place) => dispatch(showPlaceInMap(place)),
    ontogglePlaceAsFavorite: (place) => dispatch(togglePlaceAsFavorite(place)),
    ontogglePlaceAsVisited: (place) => dispatch(togglePlaceAsVisited(place)),
    onSetSortBy: (sortby) => dispatch(setSortBy(sortby)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onDeletePlace: (guide_id) => dispatch(deletePlace(guide_id)),
    onToggleFavoritesFilter: (show) => dispatch(toggleFavoritesFilter(show)),
    onToggleVisitedFilter: (show) => dispatch(toggleVisitedFilter(show)),
    onToggleNotVisitedFilter: (show) => dispatch(toggleNotVisitedFilter(show)),
    onToggleMustSeeFilter: (show) => dispatch(toggleMustSeeFilter(show)),
    onSetCurrentLocation: (location) => dispatch(setCurrentLocation(location)),
    onClearAllFilters: () => dispatch(clearAllFilters()),
    ongetChoosePlacesList: () => dispatch(getChoosePlacesList()),
    ongetChooseDatesList: () => dispatch(getChooseDatesList()),
    onSetPlacesFilter: (places) => dispatch(setPlacesFilter(places)),
    //onGetDatesToDisplay: (dates) => dispatch(getDatesToDisplay(dates)),
    onSetDatesFilter: (dates) => dispatch(setDatesFilter(dates)),
    onGetScheduleToDisplay: (guide_id) =>
      dispatch(getScheduleToDisplay(guide_id)),
    onGetDocumentToDisplay: (guide_id) =>
      dispatch(getDocumentToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(HTMLEditorPEP);
