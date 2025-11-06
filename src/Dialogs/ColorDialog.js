import { Component } from "react";
import { StyleSheet, View, Button } from "react-native";
import { connect } from "react-redux";
import ColorPicker, { Panel1, Swatches, Preview, OpacitySlider, HueSlider } from 'reanimated-color-picker';
import GlobalStyles from "../CommonMobile/GlobalStyles";
import A_Button from "../components/A_Button";

class ColorDialog extends Component {
  constructor(props) {
    super(props);
    let initial_color = this.props.route?.params?.initial_color || "#000000";
    //initial_color = toHsv(initial_color);
    //initial_color.a = 0;

    console.log("initial_color", initial_color);
    this.state = {
      defaultColor: initial_color,
      selectedColor: initial_color
    };
  }

  returnColor = () => {
    console.log("returnColor", this.state.selectedColor);
    const callBack = this.props.route?.params?.callBack;
    if (callBack != null) callBack(this.state.selectedColor);
    this.props.navigation.goBack();
  };

  onColorChange = (color) => {
    console.log("onColorChange", color);
    this.setState({ selectedColor: color.hex });
  };

  render() {
    //console.log();
    return (
      <View style={GlobalStyles.container}>
        <ColorPicker
          //defaultColor={this.state.defaultColor}
          //hideSliders={true}
          // oldColor={this.state.defaultColor}
          // onColorSelected={(color) => this.returnColor(color)}
          //onColorChange={(color) => this.onColorChange(color)}
          // style={{ flex: 1 }}
            style={styles.colorPicker}
            value={this.state.defaultColor}
          //oldColor={this.state.defaultColor}
          onComplete={this.onColorChange}
          //style={{ flex: 1 }}
          >
            <Preview />
            {/* <Panel1 /> */}
            {/* <HueSlider /> */}
            {/* <OpacitySlider /> */}
            <Swatches />
          </ColorPicker>
          <A_Button
            method={this.returnColor}
            text="Close"
          ></A_Button>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    paddingTop: 30,
    justifyContent: "flex-start",
    backgroundColor: "#e5e5e5",
    margin: 5,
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
export default connect(mapStateToProps, mapDispatchToProps)(ColorDialog);
