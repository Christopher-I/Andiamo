import { Component } from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import { Text } from "native-base";
import { connect } from "react-redux";
//import { ScrollView } from "react-native-gesture-handler";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import TextLink from "../components/TextLink";

class About extends Component {
  constructor(props) {
    super(props);
  }

  url_link = () => {
    const link = "http://www.travelpayouts.com/?marker=292121&locale=en";
    this.props.navigation.navigate("StreetView", {
      place: null,
      mode: "url",
      url_string: link,
      title: "Travel Payouts",
    });
  };

  render() {
    return (
      <ScrollView>
        <View style={GlobalStyles.container}>
          <View margin={10} justifyContent="center">
            <Text style={GlobalStyles.text_label_blue_centered}>Andiamo Places!</Text>
          </View>
          <View margin={10}>
            {/* <Text style={GlobalStyles.blueColor}>View, Create, Share and Monetize Travel Guides</Text> */}
            <Text style={GlobalStyles.blueColor}>
              The Andiamo Places app, allows anyone to view, create, share and monetize free travel guides, for free!
            </Text>
          </View>

          <View margin={10}>
            {/* <Text style={GlobalStyles.blueColor}>
              The Andiamo Places app, allows anyone to view, create, share and monetize free travel guides, for free!
            </Text> */}

            <View margin={5}>
              <Text style={GlobalStyles.grayColor}>
                As a guide user, you can view guides for free. There is no registration required and you are not
                obligated to buy anything or forced to view ads.  However, you should consider buying travel tickets
                from our sponsors for; convenience, savings, keeping our app free and motivating guide creators to
                create more and better guides.
              </Text>
            </View>
            <View margin={5}>
              <Text style={GlobalStyles.grayColor}>
                As a guide creator, you can choose to; keep the guides you create private, share them with a few people,
                or share them with everybody. You can also decide if you want to make money from the guides that you
                create. 
              </Text>
            </View>
          </View>
          <View margin={10}>
            <Text style={GlobalStyles.grayColor}>
              Guide creators can make money by receiving 75% of the commissions on the tickets purchased by anyone
              (including themselves) through any guides that they create using Andiamo Places. Payments are made
              directly by:
            </Text>
            <TextLink method={this.url_link} text="TravelPayouts.com"></TextLink>
            <Text style={GlobalStyles.grayColor}>
              All you need to do, is sign up with TravelPayouts, enter your user marker code into the Andiamo Places
              app, create guides and share them.
            </Text>
            <View margin={5}>
              <Text style={GlobalStyles.grayColor}>
                When guide users buy tickets through the links provided by the app, the guide owner gets 75% of the
                commissions. For example, if 100 purchases are made through your guide, you will receive commission for
                75% of them. Note that the commissions are picked randomly and are not based on the commission amount.
                So you could get more than 75% of the total amount or less.
              </Text>
            </View>
            <View margin={5}>
              <Text style={GlobalStyles.grayColor}>
                Note that the app is ad-free. The user needs to specifically navigate to the "Tickets" screen, if they
                want to purchase tickets.  Because of the flexibility of the app, a guide creator could insert ads into
                their content, however, that is not allowed and could result in the guide being removed or the guide
                owner loosing their account.
              </Text>
            </View>
          </View>
          {/* html_doc += `<p class="c1"><span class="c2">NOTE: If you sign up with TravelPayouts, and enter your user marker code into the Andiamo Places app, you will receive 75% of the commissions for tickets purchased by anyone through any guides that you create using Andiamo Places!</span></p>`;
    html_doc += `<p class="c1"><span class="c2"><a href="http://www.travelpayouts.com/?marker=292121&locale=en">TravelPayouts.com</a></span></p><br/>`; */}

          <View margin={10}>
            <Text style={GlobalStyles.grayColor}>
              In italian, "Andiamo" means "Let's go", so the app name translates to "Let's Go Places!
            </Text>
          </View>
          <View margin={10}>
            <Text style={GlobalStyles.grayColor}>
              We also refer to "Andiamo Places" as the "Andiamo Travel App" because one of the best suited applications
              is for creating travel guides however, Andiamo Places can also be used for creating any "document" where
              places, maps and/or schedules are an essential part of the information.
            </Text>
          </View>
          <View margin={10}>
            <Text margin={30} style={GlobalStyles.blueColor}>
              For example:{" "}
            </Text>
            <View margin={10}>
              <Text style={GlobalStyles.grayColor} margin={30}>
                Hotels and vacation rental owners can provide a detailed guide to their guests with nearby restaurants,
                activities, etc., in order to make their stay more informed, efficient and pleasant.
              </Text>
            </View>
            <View margin={10}>
              <Text margin={30} style={GlobalStyles.grayColor}>
                Realtors can provide their customers a detailed guide to the homes they will be viewing.
              </Text>
            </View>
            <View margin={10}>
              <Text margin={30} style={GlobalStyles.grayColor}>
                A university can provide their students a detailed guide to their campus.
              </Text>
            </View>
            <View margin={10}>
              <Text margin={30} style={GlobalStyles.grayColor}>
                A community can provide their residents a detailed guide to their community.
              </Text>
            </View>
            <View margin={10}>
              <Text margin={30} style={GlobalStyles.grayColor}>
                A golf club can provide golfers a detailed guide to their golf course.
              </Text>
            </View>
            <View margin={10}>
              <Text margin={30} style={GlobalStyles.grayColor}>
                An amusement park can provide customers a detailed guide to the rides and activities.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    //paddingTop: 30,
    justifyContent: "flex-start",
    backgroundColor: "#ffffff",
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
    height: 25,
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
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
});
function mapStateToProps(state) {
  return {};
}
function mapDispatchToProps(dispatch) {
  return {};
}
export default connect(mapStateToProps, mapDispatchToProps)(About);
