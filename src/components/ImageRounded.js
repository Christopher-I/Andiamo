import { Component } from "react";
import { StyleSheet, View, Image } from "react-native";
import Common, { COLORS } from "../Common/Common";
import { connect } from "react-redux";
import GlobalStyles from "../CommonMobile/GlobalStyles";

class ImageRounded extends Component {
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
    const img = Common.getImageURL(
      str,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      true
    );
    //console.log(`getImageURLString, str :${str}:, img :${img}:`);
    return img;
  };

  render() {
    //console.log(this.props.mode);
    // let mod_style = GlobalStyles.rounded_image_medium;
    // mod_style.width = this.props.width;
    // mod_style.height = this.props.height;

    return (
      <View>
        {typeof this.getImageURLString(this.props.image_src) !== "string" ? (
          <Image
            style={GlobalStyles.rounded_image_large}
            source={this.getImageURLString(this.props.image_src)}
          ></Image>
        ) : (
          <Image
            style={GlobalStyles.rounded_image_large}
            source={{ uri: this.getImageURLString(this.props.image_src) }}
          ></Image>
        )}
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
export default connect(mapStateToProps, mapDispatchToProps)(ImageRounded);
