import { Component } from "react";
import { StyleSheet, FlatList, View, TouchableOpacity } from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
import {
  getGroupsToDisplay,
  getPlacesToDisplay,
  getMapToDisplay,
} from "../Store/Actions/Actions";
import Common, { COLORS } from "../Common/Common";
import DataBase from "../dataBase/liquidGuides";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import NameValue from "../components/NameValue";

class ReviewsDialog extends Component {
  // static navigationOptions = ({ navigation }) => {
  //   const _showPrompt = route?.params?._showPrompt");
  //   const _this = route?.params?._this");
  //   return {
  //     title: "Groups",
  //     headerRight: () => (
  //       <View>
  //         <TouchableOpacity
  //           onPress={() => {
  //             _showPrompt(true, null, _this);
  //           }}
  //         >
  //           <View style={{ marginRight: 30 }}>
  //             <Ionicons name="add-circle-outline" size={30} />
  //           </View>
  //         </TouchableOpacity>
  //       </View>
  //     ),
  //   };
  // };
  constructor(props) {
    super(props);
    this.state = {
      guide_info_id: null,
      reviews: null,
      //maxChars: 60,
    };
  }

  componentDidMount() {
    const guide_info_id = this.props.route?.params?.guide_info_id;
    this.setState({ activityIndicator: true, guide_info_id: guide_info_id });
    DataBase.getAllGuideReviews(guide_info_id, this.getAllGuideReviewsCallback);
  }

  getAllGuideReviewsCallback = (res) => {
    //console.log("getAllGuideReviewsCallback", res.pass);
    if (res.pass == false) return;
    // res.reviews.forEach((review) => {
    //console.log("review", review.data);
    // });
    res.reviews.forEach((review) => {
      review.data.maxChars = 60;
    });
    this.setState({ activityIndicator: false, reviews: res.reviews });
  };

  viewMore = (comment) => {
    this.props.navigation.navigate("HTMLViewer", {
      html: Common.createHTMLFromText(comment),
      title: "Review Comment",
    });
  };

  FlatListItemSeparator = () => {
    return (
      <View
        style={{
          height: 1,
          width: "100%",
          backgroundColor: COLORS.VERY_LIGHT_GRAY,
        }}
      />
    );
  };

  toggleCommentSize = (item) => {
    //console.log(item);
    let reviews = this.state.reviews;
    const index = reviews.findIndex((x) => x.data.user_id == item.data.user_id);
    if (index == -1) return;
    reviews[index].data.maxChars =
      reviews[index].data.maxChars > 60
        ? 60
        : reviews[index].data.comment.length - 1;
    this.setState({ reviews: reviews });
  };

  render() {
    if (this.state.reviews == null) return null;
    //console.log("this.state.reviews", this.state.reviews);
    return (
      <View style={GlobalStyles.container}>
        {this.props.activityIndicator == true ? (
          <ActivityIndicator size="large" color="#0000ff" />
        ) : (
          <View></View>
        )}
        <FlatList
          data={this.state.reviews}
          keyExtractor={(item, index) => item.id}
          //ItemSeparatorComponent={this.FlatListItemSeparator}
          keyboardShouldPersistTaps="always"
          extraData={this.props.editMode}
          //ListHeaderComponent={this.renderHeader}
          //onDragEnd={({ data }) => this.props.onChecklistReOrder(data)}
          //renderItem={({ item }) =>drag this.renderItem(item)}
          renderItem={({ item, index, drag, isActive }) => (
            <View style={GlobalStyles.roundedView}>
              <View flex={1} flexDirection="column">
                <NameValue
                  name="Rating: "
                  value={item.data.rating.toString()}
                  width={100}
                ></NameValue>
                <NameValue
                  name="User:   "
                  value={item.data.user_name}
                  width={100}
                ></NameValue>
                <NameValue
                  name="Date:   "
                  value={Common.formatDateLuxon(item.data.date)}
                  width={100}
                ></NameValue>
                <View flex={1} alignItems="flex-start">
                  <View>
                    <Text
                      style={GlobalStyles.text_label_blue}
                    >{`Comment:`}</Text>
                  </View>
                </View>
                <View flex={9} alignItems="flex-start">
                  <View alignItems="flex-start">
                    <Text
                      style={GlobalStyles.item_text}
                      numberOfLines={120}
                      ellipsizeMode="tail"
                    >{`${item.data.comment.slice(
                      0,
                      item.data.maxChars
                    )}`}</Text>
                  </View>
                </View>
                {item.data.comment.length > 60 ? (
                  <View>
                    <TouchableOpacity>
                      <View>
                        <Text
                          style={styles.buttonText}
                          onPress={() => this.toggleCommentSize(item)}
                        >
                          {item.data.maxChars == 60 ? "more..." : "less..."}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                ) : null}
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
    flex: 5,
    flexDirection: "column",
    justifyContent: "flex-start",
    backgroundColor: "#3498db",
    height: 50,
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
  comment: {
    fontSize: 20,
    height: 110,
    flex: 1,
    textAlign: "left",
  },
  item: {
    fontSize: 20,
    //height: 30,
    flex: 1,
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
    color: "#0000FF",
    fontWeight: "700",
  },
});
function mapStateToProps(state) {
  return {
    GroupsToDisplay: state.theGuideReducer.GroupsToDisplay,
    Guide: state.theGuideReducer.Guide,
    guide_id: state.theGuideReducer.guide_id,
    user_info: state.theGuideReducer.user_info,
    guide_info_id: state.theGuideReducer.guide_info_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onGetGroupsToDisplay: (guide_id) => dispatch(getGroupsToDisplay(guide_id)),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(ReviewsDialog);
