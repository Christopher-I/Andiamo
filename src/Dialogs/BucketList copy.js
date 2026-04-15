import { Component } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { connect } from "react-redux";
import { addGuide, modifyGuideAttributes, getMapToDisplay, setCurrentLocation } from "../Store/Actions/Actions";
import { COLORS } from "../Common/Common";
import GlobalStyles from "../CommonMobile/GlobalStyles";
import { countries, continents } from "../Data/Countries";
import Section from "../Models/Section";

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
      SectionHTML: "",
      Section: new Section(),
    };

    // const [placesToVisit, SetplacesToVisit] = useState([]);
    //   const [SectionHTML, SetSectionHTML] = useState("");
    //   const [_Section, SetSection] = useState(new Section());

    let stats = this.props.route?.params.stats || [];
    //let onHide = props.onHide;
    //let stats = props.data;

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

      const places = this.props.Guide.places.placesList;
      for (let i = 0; i < places.length; i++) {
        if (places[i].Visited === false) places_to_visit.push(places[i]);
      }
      //SetplacesToVisit(places_to_visit);
      this.setState({ PlacesToVisit: places_to_visit });
      const options = {
        region: "002", // Africa
        colorAxis: { colors: ["#00853f", "black", "#e31b23"] },
        backgroundColor: "#81d4fa",
        datalessRegionColor: "#f8bbd0",
        defaultColor: "#f5f5f5",
      };

      let section = null;
      for (let c = 0; c < this.props.Guide.chapters.length; c++) {
        if (this.props.Guide.chapters[c].Title === "My notes") {
          for (
            let s = 0;
            s < this.props.Guide.chapters[c].sections.length;
            s++
          ) {
            if (this.props.Guide.chapters[c].sections[s].Title === "Notes1") {
              section = this.props.Guide.chapters[c].sections[s];
            }
          }
        }
      }

      if (section === null) {
        const index = this.props.Guide.chapters.findIndex(
          (x) => x.Title === "My notes"
        );
        if (index === -1) this.props.Guide.addChapter("My notes");
        let new_section = new Section(this.props.Guide.chapters, "Notes1");
        new_section.Title = "Notes1";
        new_section.html = "";
        this.props.Guide.addSection("My notes", new_section);
        const index2 = this.props.Guide.chapters[index].sections.findIndex(
          (x) => x.ID == new_section.ID
        );
        if (index2 == -1) section = new_section;
      }
      //SetSectionHTML(section.html);
      //SetSection(section);
      this.setState({ SectionHTML: section.html });
      this.setState({ Section: section });
    }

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

    this.setState({ Continents: visited_continents });

    // let visited_continents = [];
    // let visited_countries = [];
    // let visited_cities = [];
    // let data = [ ["Region", "Cities"]];
    // let countries_per = 0;
    // let continents_per = 0;
    // let not_visited_continents = [];
    // let not_visited_countries = [];
  }

  render() {
    const ChartHTML = `<!DOCTYPE html>
    <html>
    <head>
        <script type="text/javascript" src="https://www.gstatic.com/charts/loader.js"></script>
        <script type="text/javascript">
            google.charts.load('current', {'packages':['geochart']});
            google.charts.setOnLoadCallback(drawRegionsMap);
    
            function drawRegionsMap() {
                var data = google.visualization.arrayToDataTable([
                    ['Country', 'Popularity'],
                    ['Germany', 200],
                    ['United States', 300],
                    ['Brazil', 400],
                    ['Canada', 500],
                    ['France', 600],
                    ['RU', 700]
                ]);
    
                var options = {};
    
                var chart = new google.visualization.GeoChart(document.getElementById('regions_div'));
    
                chart.draw(data, options);
            }
        </script>
    </head>
    <body>
        <div id="regions_div" style="width: 100%; height: 100%;"></div>
    </body>
    </html>`;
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
      <View style={GlobalStyles.container}>
        {/* <WebView
          originWhitelist={['*']}
          source={{ ChartHTML }}
          style={{ flex: 1 }}
        /> */}
        <ScrollView>
          <View style={GlobalStyles.container}>
            <Text
              style={GlobalStyles.text_label_blue}
            >{`Visited Continents ${visited_continents.length}/7 ${continents_per}%`}</Text>
            <Text style={GlobalStyles.text_info_black}>
              {_visited_continents}
            </Text>
            <Text
              style={GlobalStyles.text_label_blue}
            >{`Visited Countries ${visited_countries.length}/${countries.length} ${countries_per}%`}</Text>
            <Text style={GlobalStyles.text_info_black}>
              {_visited_countries}
            </Text>
            <Text style={GlobalStyles.text_label_blue}>Visited Cities</Text>
            <Text style={GlobalStyles.text_info_black}>{_visited_cities}</Text>
            <Text style={GlobalStyles.text_label_blue}>
              Continents not Visited
            </Text>
            <Text style={GlobalStyles.text_info_black}>
              {_not_visited_continents}
            </Text>

            <Text style={GlobalStyles.text_label_blue}>
              Countries not Visited
            </Text>
            <View style={[styles.container, { height: 200, padding: 5 }]}>
              <ScrollView>
                {not_visited_countries.map((country) => (
                  <Text style={styles.menuText}>{country}</Text>
                ))}
              </ScrollView>
            </View>
            {/* <View style={[styles.container, { height: 200, padding: 5 }]}>
              <FlatList
                data={_not_visited_countries}
                renderItem={({item}) => <Text>{item.name}</Text>}
                keyExtractor={item => item.key}
              />
              </View> */}
            {/* <Text style={GlobalStyles.text_info_black}>{_not_visited_countries}</Text> */}
            <Text style={GlobalStyles.text_label_blue}>Bucket list</Text>
            <Text style={GlobalStyles.text_info_black}>{_places_to_visit}</Text>
          </View>
        </ScrollView>
      </View>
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
