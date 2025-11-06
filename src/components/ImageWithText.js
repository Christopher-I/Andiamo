import { Component } from "react";
import { StyleSheet, View, Image, ImageBackground } from "react-native";
import { Text } from "native-base";
import Common, { COLORS } from "../Common/Common";
import { connect } from "react-redux";

class ImageWithText extends Component {
  constructor(props) {
    super(props);
    //let nav = this.props.nav;
    const cur_screen = this.props.cur_screen;
    this.state = {
      cur_screen: cur_screen,
      //nav: nav,
    };
  }

  getImageURLString = (str) => {
    const img = Common.getImageURL(str, Common.getFBPath(this.props.guide_id, this.props.user_info), true);
    //console.log(`getImageURLString, str :${str}:, img :${img}:`);
    return img;
  };

  render() {
    //console.log("this.props.text", this.props.text);
    return (
      // <View style={{ flex: 1, justifyContent: "center", alignItems: "center", marginTop: 20, height: 150, width: 150 }}>
      <View margin={1}>
        {/* </View>style={GlobalStyles.roundedView}> */}
        {/* <TouchableOpacity onPress={() => this.props.method(this.props.item)}> */}

        <View flex={1} maxHeight={130}>
          {typeof this.getImageURLString(this.props.image_src) !== "string" ? (
            <ImageBackground
              style={styles.image}
              //height={100}
              source={this.getImageURLString(this.props.image_src)}
              //resizeMethod="scale"
            >
              {this.props.selected ? (
                <Image
                  source={require("../assets/images/Check_icon.png")}
                  // style={{
                  //   width: 20,
                  //   height: 20,
                  //   alignItems: "center",
                  //   justifyContent: "center",
                  //   borderWidth: 1,
                  //   borderColor: "#0f0",
                  //   borderRadius: 30,
                  // }}
                />
              ) : null}
            </ImageBackground>
          ) : (
            <ImageBackground
              style={styles.image}
              //height={100}
              source={{ uri: this.getImageURLString(this.props.image_src) }}
              //resizeMethod="scale"
            >
              {this.props.selected ? (
                <Image
                  source={require("../assets/images/Check_icon.png")}
                  // style={{
                  //   width: 20,
                  //   height: 20,
                  //   alignItems: "center",
                  //   justifyContent: "center",
                  //   borderWidth: 1,
                  //   borderColor: "#0f0",
                  //   borderRadius: 30,
                  // }}
                />
              ) : null}
            </ImageBackground>
          )}
        </View>
        <View flex={1} flexDirection="row">
          <View flex={5} justifyContent="flex-start">
            <Text
              style={{ flex: 1, fontSize: this.props.font_size, color: COLORS.BLUE }}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {this.props.text}
            </Text>
          </View>
          {/* <View flex={1} justifyContent="flex-end">
            {this.props.mode == "upload" ? <FontAwesome name="edit" size={20} color={COLORS.BLUE} /> : null}
          </View> */}
        </View>
        {/* <View style={{ position: "absolute" }} flexDirection="row">
          <Text style={{ fontSize: this.props.font_size, color: COLORS.WHITE }}>{this.props.text}</Text>
          {this.props.mode == "upload" ? <Ionicons name="trash-outline" size={30} color={COLORS.WHITE} /> : null}
        </View> */}
        {/* </TouchableOpacity> */}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  buttonContainer: {
    backgroundColor: COLORS.BLUE,
    padding: 15,
    height: 50,
    marginBottom: 20,
  },
  buttonText: {
    textAlign: "center",
    color: COLORS.WHITE,
    fontWeight: "700",
  },
  image: {
    width: 125,
    height: 120,
    resizeMode: "contain",
    borderRadius: 2,
    overflow: "hidden",
    justifyContent:"center",
    alignItems:"center"
  },
});
function mapStateToProps(state) {
  return {
    guide_id: state.theGuideReducer.guide_id,
    user_info: state.theGuideReducer.user_info,
  };
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(ImageWithText);
