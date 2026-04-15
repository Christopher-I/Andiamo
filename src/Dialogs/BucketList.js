import { Component } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { connect } from "react-redux";
import { addGuide, modifyGuideAttributes, getMapToDisplay, setCurrentLocation } from "../Store/Actions/Actions";
import { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { countries, countries_continents, continents } from "../Data/Countries";
import { WebView } from "react-native-webview";
import Accordion from "../components/Accordion";
import { SafeAreaView } from "react-native-safe-area-context";

let visited_continents = [];
let visited_countries = [];
let visited_cities = [];
let data = [["Region", "Cities"]];
let countries_per = 0;
let continents_per = 0;
let not_visited_continents = [];
let not_visited_countries = [];
let places_to_visit = [];
class BucketList extends Component {
  static navigationOptions = ({ navigation }) => {
    return {
      title: "Bucket List",
      headerTintColor: "#2F6FE5",
      headerBackTitle: "", headerBackButtonDisplayMode: "minimal",
    };
  };
  constructor(props) {
    super(props);

    this.state = {
      Continents: [],
      PlacesToVisit: [],
      regionClicked: "",
      continentClicked: "",
      citiesVisited: 0,
    };

    let stats = this.props.route?.params.stats || [];

    for (let i = 0; i < stats.length; i++) {
      let found = false;
      for (let k = 0; k < data.length; k++) {
        if (data[k][0] === stats[i].Region) {
          found = true;
          data[k][1] += 1;
          break;
        }
      }
      if (!found) {
        data.push([stats[i].Region, 1]);
      }

      const options = {
        region: "002", // Africa
        colorAxis: { colors: ["#00853f", "black", "#e31b23"] },
        backgroundColor: "#81d4fa",
        datalessRegionColor: "#f8bbd0",
        defaultColor: "#f5f5f5",
      };
    }

    const places = this.props.Guide.places.placesList;
    for (let i = 0; i < places.length; i++) {
      const groups = places[i].Group;
      if (groups === null || typeof groups === "undefined") continue;
      for (let g = 0; g < groups.length; g++) {
        let group = this.props.Guide.getGroupByID(groups[g], "guide");
        if (group === null) continue;
        if (group.name === "Bucket List_m") {
          if (
            !places_to_visit.includes(`${places[i].Name}, ${places[i].Country}`)
          )
            places_to_visit.push(`${places[i].Name}, ${places[i].Country}`);
        }
      }

      // if(places[i].Visited === false)
      //   places_to_visit.push(places[i]);
    }
    places_to_visit.sort();
    //this.setState({ PlacesToVisit: places_to_visit });

    for (let i = 0; i < stats.length; i++) {
      if (!visited_continents.includes(stats[i].Continent))
        visited_continents.push(stats[i].Continent);
      if (!visited_countries.includes(stats[i].Country))
        visited_countries.push(stats[i].Country);
      if (!visited_cities.includes(stats[i].City))
        visited_cities.push(stats[i].City);
    }
    countries_per = (
      (visited_countries.length / countries.length) *
      100
    ).toFixed(2);
    continents_per = ((visited_continents.length / 7) * 100).toFixed(2);
    not_visited_continents = [];
    not_visited_countries = [];
    for (let i = 0; i < countries.length; i++)
      if (!visited_countries.includes(countries[i]))
        not_visited_countries.push(countries[i]);

    for (let i = 0; i < continents.length; i++)
      if (!visited_continents.includes(continents[i]))
        not_visited_continents.push(continents[i]);
    visited_continents.sort();
    visited_countries.sort();
    visited_cities.sort();
    not_visited_continents.sort();
    not_visited_countries.sort();

    //this.setState({ Continents: visited_continents });
  }

  GeoChartHTML() {
    const html_doc = `<html>
  <head>
    <script type="text/javascript" src="https://www.gstatic.com/charts/loader.js"></script>
    <script type="text/javascript">
      setTimeout(function() {
      google.charts.load('current', {
        'packages':['geochart'],
      });
      google.charts.setOnLoadCallback(drawRegionsMap);
    }, 200);
		
      function drawRegionsMap() {
        var data = google.visualization.arrayToDataTable(${this.regionsToDisplay()});

        var options = {colors: ['#3598DB', 'blue'], legend: 'none', tooltip: {trigger: 'none'}};
		
        var chart = new google.visualization.GeoChart(document.getElementById('regions_div'));

	//Add a click listener to the chart.
	 google.visualization.events.addListener(chart, 'regionClick', function(eventData) {
		// Get the clicked region's name.
		var region = eventData.region;
		// Do something with the region name, for example, update a different chart or display information.
		//alert('You clicked on: ' + region);
    window.ReactNativeWebView.postMessage(region);
	 });
	
        chart.draw(data, options);
      }
    </script>
  </head>
  <body>
    <div id="regions_div" style="width: 900px; height: 500px;"></div>
  </body>
</html>`;
    //console.log(html_doc)
    return html_doc;
  }

  regionClicked = (region) => {
    //console.log("Region", region);
    let _region = "Unknown";
    let _continent = "Unknown";
    let citiesVisited = 0;
    for (let i = 0; i < countries_continents.length; i++) {
      if (
        countries_continents[i].region.toUpperCase() === region.toUpperCase()
      ) {
        _region = countries_continents[i].country;
        _continent = countries_continents[i].continent;
        break;
      }
    }
    let stats = this.props.route?.params.stats || [];
    for (let i = 0; i < stats.length; i++) {
      if (stats[i].Region.toUpperCase() === region.toUpperCase()) {
        citiesVisited += 1;
      }
    }
    this.setState({
      regionClicked: _region,
      continentClicked: _continent,
      citiesVisited: citiesVisited,
    });
    this.regionsToDisplay();
  };

  regionsToDisplay = () => {
    let stats = this.props.route?.params.stats || [];
    //console.log(stats);
    let data = [];
    for (let i = 0; i < stats.length; i++) {
      let found = false;
      for (let k = 0; k < data.length; k++) {
        if (data[k][0].v.toUpperCase() === stats[i].Region.toUpperCase()) {
          found = true;
          data[k][1] += 1;
          break;
        }
      }
      if (!found) {
        data.push([
          {
            v: stats[i].Region.toUpperCase(),
            f: stats[i].Country,
          },
          1,
        ]);
      }
    }
    const withHeader = [["Regions", "Cities"]].concat(data);
    //console.log(JSON.stringify(withHeader))
    return JSON.stringify(withHeader);
  };

  render() {
    let _visited_continents = visited_continents.join(", ");
    let _visited_countries = visited_countries.join(", ");
    let _visited_cities = visited_cities.join(", ");
    let _not_visited_continents = not_visited_continents.join(", ");
    //let _not_visited_countries = not_visited_countries.join(", ");
    let _places_to_visit = places_to_visit.join(", ");
    let _not_visited_countries = [];
    for (let i = 0; i < not_visited_countries.length; i++)
      _not_visited_countries.push({ name: not_visited_countries[i], key: i });
    //console.log(visited_continents)
    return (
      <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
      <View style={GlobalStyles.container}>
        <View style={{ height: "35%", width: "100%" }}>
          <WebView
            textZoom={100}
            originWhitelist={[
              "placelink:*",
              "http://*",
              "file://*",
              "sms://*",
              "*",
            ]}
            ref={(ref) => (this.webview = ref)}
            source={{ html: this.GeoChartHTML() }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            style={{ marginTop: 20 }}
            onMessage={(event) => {
              this.regionClicked(event.nativeEvent.data);
            }}
          />
        </View>
        <ScrollView nestedScrollEnabled={true}>
          <Text style={GlobalStyles.text_info_black}>
            {
              "Make sure that Places include country, city and Visited=true or false"
            }
          </Text>
          <View style={GlobalStyles.container}>
            {this.state.regionClicked !== "" ? (
              <Text
                style={GlobalStyles.text_info_black}
              >{`Continent: ${this.state.continentClicked}`}</Text>
            ) : null}
            {this.state.regionClicked !== "" ? (
              <Text
                style={GlobalStyles.text_info_black}
              >{`Region: ${this.state.regionClicked}`}</Text>
            ) : null}
            {this.state.regionClicked !== "" ? (
              <Text
                style={GlobalStyles.text_info_black}
              >{`Cities: ${this.state.citiesVisited}`}</Text>
            ) : null}

            <Text
              style={GlobalStyles.text_label_blue}
            >{`Continents Visited ${visited_continents.length}/7 ${continents_per}%`}</Text>
            <Text style={GlobalStyles.text_info_black}>
              {_visited_continents}
            </Text>
            <Text style={GlobalStyles.text_label_blue}>
              Continents not Visited
            </Text>
            <Text style={GlobalStyles.text_info_black}>
              {_not_visited_continents}
            </Text>
            {/* <Text style={GlobalStyles.text_label_blue}>{`Visited Territories ${visited_countries.length}/${countries.length} ${countries_per}%`}</Text> */}
            <Accordion
              title={`Territories Visited ${visited_countries.length}/${countries.length} ${countries_per}%`}
            >
              <View style={[styles.container, { height: 200, padding: 5 }]}>
                <ScrollView nestedScrollEnabled={true}>
                  {visited_countries.map((country, j) => (
                    <Text key={j} style={styles.menuText}>{country}</Text>
                  ))}
                </ScrollView>
              </View>
            </Accordion>
            {/* <Text style={GlobalStyles.text_info_black}>{_visited_countries}</Text> */}
            {/* <Text style={GlobalStyles.text_label_blue}>Visited Cities</Text>
              <Text style={GlobalStyles.text_info_black}>{_visited_cities}</Text> */}

            <Accordion title={`Cities Visited`}>
              <View style={[styles.container, { height: 200, padding: 5 }]}>
                <ScrollView nestedScrollEnabled={true}>
                  {visited_cities.map((country,j) => (
                    <Text key={j} style={styles.menuText}>{country}</Text>
                  ))}
                </ScrollView>
              </View>
            </Accordion>

            {/* <Text style={GlobalStyles.text_label_blue}>Territories not Visited</Text> */}
            <Accordion title="Territories not Visited">
              <View style={[styles.container, { height: 200, padding: 5 }]}>
                <ScrollView nestedScrollEnabled={true}>
                  {not_visited_countries.map((country,j) => (
                    <Text key={j} style={styles.menuText}>{country}</Text>
                  ))}
                </ScrollView>
              </View>
            </Accordion>
            {/* <View style={[styles.container, { height: 200, padding: 5 }]}>
              <FlatList
                data={_not_visited_countries}
                renderItem={({item}) => <Text>{item.name}</Text>}
                keyExtractor={item => item.key}
              />
              </View> */}
            {/* <Text style={GlobalStyles.text_info_black}>{_not_visited_countries}</Text> */}
            {/* <Text style={GlobalStyles.text_label_blue}>Bucket list</Text> */}
            <Accordion title="Bucket list">
              <View style={[styles.container, { height: 200, padding: 5 }]}>
                <ScrollView nestedScrollEnabled={true}>
                  {places_to_visit.map((country, j) => (
                    <Text key={j} style={styles.menuText}>{country}</Text>
                  ))}
                </ScrollView>
              </View>
            </Accordion>
            {/* <Text style={GlobalStyles.text_info_black}>{_places_to_visit}</Text> */}
          </View>
        </ScrollView>
      </View>
      </SafeAreaView>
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
  text_info_black: {
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 5,
  },
  text_label_blue: {
    fontWeight: "bold",
    textAlignVertical: "top",
    minWidth: 350,
    fontSize: 20,
    padding: 5,
    color: COLORS.BLUE,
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
    // fontWeight: "bold",
    fontSize: 20,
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
    width: 150,
    height: 150,
    resizeMode: "contain",
  },
  info: {
    textAlignVertical: "top",
    minWidth: 300,
    fontSize: 20,
    padding: 5,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
});
function mapStateToProps(state) {
  return {
    Guide: state.theGuideReducer.Guide,
    user_info: state.theGuideReducer.user_info,
    guide_id: state.theGuideReducer.guide_id,
  };
}
function mapDispatchToProps(dispatch) {
  return {
    onAddGuide: (place) => dispatch(addGuide(place)),
    onModifyGuide: (place) => dispatch(ModifyGuide(place)),
    onModifyGuideAttributes: (guide_attributes) =>
      dispatch(modifyGuideAttributes(guide_attributes)),
    onGetMapToDisplay: (guide_id) => dispatch(getMapToDisplay(guide_id)),
    onSetCurrentLocation: (location) => dispatch(setCurrentLocation(location)),
  };
}
export default connect(mapStateToProps, mapDispatchToProps)(BucketList);
