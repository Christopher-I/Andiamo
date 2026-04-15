import { Component } from "react";
import {
  Platform,
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  TextInput,
  ScrollView,
} from "react-native";
import { connect } from "react-redux";
import { addGuide, modifyGuideAttributes } from "../Store/Actions/Actions";
import { COLORS } from "../Common/Common";
import DataBase from "../dataBase/liquidGuides";
import { Rating } from "react-native-ratings";
import Review from "../Models/Review";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_Button from "../components/A_Button";

class ReviewDialog extends Component {
  constructor(props) {
    super(props);
    this.state = {
      rating: 3,
      comment: "",
      review: new Review(3, "", this.props.user_info),
    };
    this.handleChangeComment = this.handleChangeComment.bind(this);
  }

  componentDidMount() {
    const { navigation, route } = this.props;
    navigation.setOptions({
      title: "Review Guide",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
      // headerRight: () => (
      //   <View>
      //     <TouchableOpacity
      //       onPress={() => {
      //         _submitReview(_this);
      //       }}
      //     >
      //       <View style={{ marginRight: 30 }}>
      //         <Ionicons name="checkmark" size={30} color={COLORS.BLUE} />
      //       </View>
      //     </TouchableOpacity>
      //   </View>
      // ),
    });
    DataBase.reviewExists(
      this.props.guide_info_id,
      this.props.user_info.uid,
      this.reviewExistsCallback
    );
  }

  reviewExistsCallback = (res) => {
    if (res.pass == false) return;
    this.setState({
      ...this.state,
      review: res.review,
      rating: res.review.rating,
      comment: res.review.comment,
    });
  };

  submitReview = (_this) => {
    if (_this == null) _this = this;
    //console.log("Rating submitted: " + _this.state.rating, _this.state.comment);
    let review = _this.state.review;
    review.rating = _this.state.rating;
    review.comment = _this.state.comment;
    DataBase.addReviewTransaction(
      _this.props.guide_info_id,
      review,
      _this.submitReviewCallback
    );
    _this.props.navigation.goBack();
  };

  submitReviewCallback = (res) => {
    if (res.pass == false) {
      //Alert.alert("Could not submit review... try again", res.error.MESSAGE);
      //console.log("Error submitting Review", res.error.MESSAGE);
      return;
    }
    //console.log("Review submitted successfully");
  };

  handleChangeComment = (newText) => {
    this.setState({ ...this.state, comment: newText });
  };

  ratingCompleted = (rating) => {
    //console.log("Rating is: " + rating);
    this.setState({ ...this.state, rating: rating });
  };

  render() {
    return (
      <View style={GlobalStyles.container}>
        <KeyboardAvoidingView
          keyboardVerticalOffset={80}
          behavior={Platform.OS === "ios" ? "padding" : null}
          style={GlobalStyles.container}
        >
          <ScrollView>
            <Rating
              showRating
              defaultRating={this.state.rating}
              startingValue={this.state.rating}
              type="custom"
              fractions={1}
              ratingColor={COLORS.BLUE}
              ratingTextColor={COLORS.BLUE}
              onFinishRating={this.ratingCompleted}
              style={{ paddingVertical: 10 }}
              minValue={0.1}
            />
            <View margin={20}>
              <Text style={GlobalStyles.text_label_blue}>Comment:</Text>
              <View style={GlobalStyles.roundedViewOutlineTall}>
                <View flex={1}>
                  <TextInput
                    multiline={true}
                    numberOfLines={15}
                    placeholder="Comment"
                    value={this.state.comment}
                    onChangeText={this.handleChangeComment}
                    placeholdeTextColor="rgba(255,2555,255,0.7)"
                    style={GlobalStyles.text_info_gray}
                  ></TextInput>
                </View>
              </View>
            </View>
            <View margin={30}>
              <A_Button method={this.submitReview} text="Done"></A_Button>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }
}

const styles = StyleSheet.create({});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
    guide_info_id: state.theGuideReducer.guide_info_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onAddGuide: (place) => dispatch(addGuide(place)),
    onModifyGuide: (place) => dispatch(ModifyGuide(place)),
    onModifyGuideAttributes: (guide_attributes) =>
      dispatch(modifyGuideAttributes(guide_attributes)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(ReviewDialog);
