import { Component } from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import Common from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";

class GuideDetails extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    let guideAttributes = this.props.route?.params?.guideAttributes 

    guideAttributes = this.props.Guide.classifyAuthorizationInfo(guideAttributes, guideAttributes["user_id"]);
    let countries = "";
    if (typeof guideAttributes["countries"] != "undefined") countries = guideAttributes["countries"].join(", ");
    let cities = "";
    if (typeof guideAttributes["cities"] != "undefined") cities = guideAttributes["cities"].join(", ");

    let textValueLat = "";
    if (typeof guideAttributes.base_location != "undefined" && guideAttributes.base_location != null)
      guideAttributes.base_location.latitude.toFixed(6);
    let textValueLongi = "";
    if (typeof guideAttributes.base_location != "undefined" && guideAttributes.base_location != null)
      guideAttributes.base_location.longitude.toFixed(6);
    //console.log("guideAttributes", guideAttributes);
    return (
      <ScrollView>
        <View style={GlobalStyles.container}>
          {/* <Text style={GlobalStyles.item}>Guide Details</Text> */}
          {/* <Text style={GlobalStyles.item}>{"Name: "}</Text> */}
          <Text style={GlobalStyles.text_label_blue}>Name</Text>
          <Text style={GlobalStyles.text_info_black}>{guideAttributes["guide_name"]}</Text>
          {/* <Text style={GlobalStyles.item}>{"Description: "}</Text> */}
          <Text style={GlobalStyles.text_label_blue} numberOfLines={4} ellipsizeMode="tail">
            Description
          </Text>
          <Text style={GlobalStyles.text_info_black}>{guideAttributes["description"]}</Text>
          {/* <Text style={GlobalStyles.item}>{"Start Date: "}</Text>{" "} */}
          {/* <Text style={GlobalStyles.text_info_black}>{guideAttributes["start_date"]}</Text> */}
          {/* <Text style={GlobalStyles.text_info_black}>{guideAttributes["end_date"]}</Text> */}
          <Text style={GlobalStyles.text_label_blue}>Language</Text>
          <Text style={GlobalStyles.text_info_black}>{guideAttributes["language"]}</Text>
          {/* <View flex={1} flexDirection="row" justifyContent="flex-start" alignItems="center">
            <View flex={1}>
              <Text style={GlobalStyles.text_label_blue}>Language</Text>
            </View>
            <View flex={2}>
              <Text style={GlobalStyles.text_info_black}>{guideAttributes["language"]}</Text>
            </View>
          </View> */}
          <Text style={GlobalStyles.text_label_blue}>Countries</Text>
          <Text style={GlobalStyles.text_info_black}>{countries}</Text>
          <Text style={GlobalStyles.text_label_blue}>Cities</Text>
          <Text style={GlobalStyles.text_info_black}>{cities}</Text>
          <Text style={GlobalStyles.text_label_blue}>Rating</Text>
          <Text style={GlobalStyles.text_info_black}>{guideAttributes.rating.toFixed(2)}</Text>

          <Text style={GlobalStyles.text_label_blue}>Guide Base Location</Text>
          <Text style={GlobalStyles.text_info_black}>{`Latitude: ${textValueLat}`}</Text>
          <Text style={GlobalStyles.text_info_black}>{`Longitude: ${textValueLongi}`}</Text>

          {/* <View flex={1} flexDirection="row" justifyContent="flex-start" alignItems="center">
            <View flex={1}>
              <Text style={GlobalStyles.text_label_blue}>Rating</Text>
            </View>
            <View flex={2}>
              <Text style={GlobalStyles.text_info_black}>{guideAttributes.rating.toFixed(2)}</Text>
            </View>
          </View> */}
          <Text style={GlobalStyles.text_label_blue}>Number of Ratings</Text>
          <Text style={GlobalStyles.text_info_black}>
            {guideAttributes.num_ratings.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
          </Text>
          {/* <View flex={1} flexDirection="row" justifyContent="flex-start" alignItems="center">
            <View flex={2}>
              <Text style={GlobalStyles.text_label_blue}>Number of Ratings</Text>
            </View>
            <View flex={1}>
              <Text style={GlobalStyles.text_info_black}>{guideAttributes.num_ratings.toFixed(2)}</Text>
            </View>
          </View> */}
          <Text style={GlobalStyles.text_label_blue}>Times Read</Text>
          <Text style={GlobalStyles.text_info_black}>
            {guideAttributes.times_read.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
          </Text>
          {/* <View flex={1} flexDirection="row" justifyContent="flex-start" alignItems="center">
            <View flex={2}>
              <Text style={GlobalStyles.text_label_blue}>Times Read</Text>
            </View>
            <View flex={1}>
              <Text style={GlobalStyles.text_info_black}>{guideAttributes.times_read.toString()}</Text>
            </View>
          </View> */}
          {/* <View flex={1} flexDirection="row" justifyContent="flex-start" alignItems="center">
            <View flex={2}>
              <Text style={GlobalStyles.text_label_blue}>Times Copied</Text>
            </View>
            <View flex={1}>
              <Text style={GlobalStyles.text_info_black}>{guideAttributes.times_copied.toString()}</Text>
            </View>
          </View> */}
          <Text style={GlobalStyles.text_label_blue}>Created</Text>
          <Text style={GlobalStyles.text_info_black}>{`${Common.formatDateLuxon(
            guideAttributes["created"]
          )} ${Common.formatTimeLuxon(guideAttributes["created"])}`}</Text>
          <Text style={GlobalStyles.text_label_blue}>Last Read</Text>
          <Text style={GlobalStyles.text_info_black}>{`${Common.formatDateLuxon(
            guideAttributes["read"]
          )} ${Common.formatTimeLuxon(guideAttributes["read"])}`}</Text>
          {/* <Text style={GlobalStyles.text_label_blue}>Last Copied</Text>
          <Text style={GlobalStyles.text_info_black}>{`${Common.formatDateLuxon(guideAttributes["copy"])} ${Common.formatTimeLuxon(
            guideAttributes["copy"]
          )}`}</Text> */}
          <Text style={GlobalStyles.text_label_blue}>Last Modified</Text>
          <Text style={GlobalStyles.text_info_black}>{`${Common.formatDateLuxon(
            guideAttributes["mod"]
          )} ${Common.formatTimeLuxon(guideAttributes["mod"])}`}</Text>
          <Text style={GlobalStyles.text_label_blue}>Owner</Text>
          <Text style={GlobalStyles.text_info_black}>{guideAttributes["owner_name"]}</Text>
          <Text style={GlobalStyles.text_label_blue}>Owner ID</Text>
          <Text style={GlobalStyles.text_info_black}>{guideAttributes["user_id"]}</Text>
          <Text style={GlobalStyles.text_label_blue}>Creator ID</Text>
          <Text style={GlobalStyles.text_info_black}>{guideAttributes["creator_id"]}</Text>
          {/* <Text style={GlobalStyles.text_info_black}>Rating: {guideAttributes["rating"]}</Text> */}
          <Text style={GlobalStyles.text_label_blue}>Guide ID</Text>
          <Text style={GlobalStyles.text_info_black}>{guideAttributes["guide_id"]}</Text>
          <Text style={GlobalStyles.text_label_blue}>Guide Access</Text>
          {guideAttributes.categories.map((cat, index) => (
            <Text key={index} style={GlobalStyles.text_info_black}>{`${cat}`}</Text>
          ))}
        </View>
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({});
function mapStateToProps(state) {
  return {
    GuidesToDisplay: state.theGuideReducer.GuidesToDisplay,
    Guide: state.theGuideReducer.Guide,
  };
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(GuideDetails);
